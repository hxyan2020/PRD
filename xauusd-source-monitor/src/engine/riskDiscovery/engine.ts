import { SIM_MONITORS } from './simMonitors'
import type {
  DiscoveryCandidate,
  DiscoveryMethod,
  DiscoveryReviewAction,
  DiscoveryScan,
  DiscoverySuggestion,
  SimMonitor,
} from './types'

type RawCandidate = {
  method: DiscoveryMethod
  scenario: string
  proposed_indicator: string
  proposed_dimension: string
  score: number
  severity: 'WARN' | 'BREACH'
  product: string
  evidence: Record<string, unknown>
  window_start: string
  window_end: string
}

function mulberry32(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

function mean(xs: number[]) {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0
}

function std(xs: number[]) {
  if (xs.length < 2) return 0
  const m = mean(xs)
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1))
}

function percentile(xs: number[], p: number) {
  if (!xs.length) return 0
  const sorted = [...xs].sort((a, b) => a - b)
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * p)))
  return sorted[idx]
}

function newId(prefix: string) {
  const rand = Math.random().toString(16).slice(2, 10).toUpperCase()
  return `${prefix}-${rand}`
}

function slugPart(s: string) {
  return s
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28)
}

function monitorIdFor(c: RawCandidate) {
  return `M2-DISC-${slugPart(c.method).slice(0, 8)}-${slugPart(c.proposed_indicator).slice(0, 14)}`
}

function skillCodeFor(c: RawCandidate) {
  return `SKILL-DISC-${slugPart(c.method).slice(0, 8)}-${slugPart(c.proposed_indicator).slice(0, 14)}`
}

/** Build a deterministic 48-point simulated feature window with late spikes. */
export function sampleFeatureWindow(
  monitors: SimMonitor[] = SIM_MONITORS,
  seed = 20261208,
) {
  const rand = mulberry32(seed)
  const now = Date.now()
  const points: Array<Record<string, number>> = []
  for (let i = 0; i < 48; i++) {
    const point: Record<string, number> = { t: now - (47 - i) * 5 * 60 * 1000 }
    for (const r of monitors) {
      const base = r.last_value
      const noise =
        (Math.sin(i / 3 + r.monitor_id.length) + rand() - 0.4) *
        Math.max(0.5, Math.abs(base) * 0.04)
      const spike =
        i >= 40 &&
        (r.monitor_id.includes('LP') ||
          r.monitor_id.includes('HEDGE') ||
          r.monitor_id.includes('MRG') ||
          r.monitor_id.includes('FEED'))
          ? Math.abs(base) * 0.22 + (r.threshold_warn ?? 1) * 0.15
          : 0
      point[r.monitor_id] = Math.round((base + noise + spike) * 1000) / 1000
    }
    points.push(point)
  }
  return { rows: monitors, points }
}

export function discoverCandidates(
  monitors: SimMonitor[] = SIM_MONITORS,
  seed = 20261208,
): RawCandidate[] {
  const { rows, points } = sampleFeatureWindow(monitors, seed)
  if (!rows.length || points.length < 10) return []

  const out: RawCandidate[] = []
  const split = Math.floor(points.length * 0.6)
  const recent = points.slice(-8)
  const baseline = points.slice(0, split)

  // Method 1 — Isolation-style multivariate score
  {
    let best: {
      score: number
      monitor_id: string
      name: string
      domain: string
      product: string
    } | null = null
    for (const r of rows) {
      const series = points.map((p) => p[r.monitor_id] ?? 0)
      const base = series.slice(0, split)
      const m = mean(base)
      const s = Math.max(std(base), 1e-6)
      const recentMax = Math.max(...series.slice(-6).map((v) => Math.abs((v - m) / s)))
      if (!best || recentMax > best.score) {
        best = {
          score: recentMax,
          monitor_id: r.monitor_id,
          name: r.name,
          domain: r.domain_code,
          product: r.product.includes('Crypto') ? 'CRYPTO' : 'CFD',
        }
      }
    }
    if (best && best.score >= 2.2) {
      out.push({
        method: 'isolation_forest',
        scenario: `Joint anomaly: ${best.name} z=${best.score.toFixed(2)} vs historical baseline (unknown combination / distribution shift).`,
        proposed_indicator: `${best.name} multivariate anomaly score`,
        proposed_dimension: best.domain,
        score: best.score,
        severity: best.score >= 3.5 ? 'BREACH' : 'WARN',
        product: best.product,
        evidence: {
          anchor_monitor: best.monitor_id,
          z_score: best.score,
          method_note: 'Simplified isolation / extreme z proxy on simulated Monitor 2.0 series',
        },
        window_start: new Date(recent[0].t).toISOString(),
        window_end: new Date(recent[recent.length - 1].t).toISOString(),
      })
    }
  }

  // Method 2 — CUSUM
  {
    const lp = rows.find((r) => r.monitor_id.includes('LP') || r.name.toLowerCase().includes('reject'))
    if (lp) {
      const series = points.map((p) => p[lp.monitor_id] ?? 0)
      const mu = mean(series.slice(0, Math.min(24, split)))
      const sd = Math.max(std(series.slice(0, Math.min(24, split))), 1e-6)
      let cusum = 0
      let peak = 0
      const k = 0.5
      for (const v of series) {
        const z = (v - mu) / sd
        cusum = Math.max(0, cusum + z - k)
        peak = Math.max(peak, cusum)
      }
      if (peak >= 3) {
        out.push({
          method: 'cusum',
          scenario: `Sustained regime shift on ${lp.name} (CUSUM peak ${peak.toFixed(2)}).`,
          proposed_indicator: `${lp.name} CUSUM regime score`,
          proposed_dimension: lp.domain_code,
          score: peak,
          severity: peak >= 6 ? 'BREACH' : 'WARN',
          product: lp.product.includes('Crypto') ? 'CRYPTO' : 'CFD',
          evidence: { anchor_monitor: lp.monitor_id, cusum_peak: peak, baseline_mean: mu },
          window_start: new Date(recent[0].t).toISOString(),
          window_end: new Date(recent[recent.length - 1].t).toISOString(),
        })
      }
    }
  }

  // Method 3 — Joint distance
  {
    const a = rows.find((r) => r.monitor_id.includes('LP') || r.monitor_id.includes('FEED'))
    const b = rows.find((r) => r.monitor_id.includes('HEDGE') || r.monitor_id.includes('EQ'))
    if (a && b) {
      const sa = points.map((p) => p[a.monitor_id] ?? 0)
      const sb = points.map((p) => p[b.monitor_id] ?? 0)
      const za = (v: number) =>
        (v - mean(sa.slice(0, split))) / Math.max(std(sa.slice(0, split)), 1e-6)
      const zb = (v: number) =>
        (v - mean(sb.slice(0, split))) / Math.max(std(sb.slice(0, split)), 1e-6)
      const dist = Math.hypot(za(sa[sa.length - 1]), zb(sb[sb.length - 1]))
      if (dist >= 2.5) {
        out.push({
          method: 'mahalanobis',
          scenario: `Jointly unusual state: ${a.name} × ${b.name} distance ${dist.toFixed(2)}.`,
          proposed_indicator: `${a.name} × ${b.name} joint distance`,
          proposed_dimension: a.domain_code,
          score: dist,
          severity: dist >= 4 ? 'BREACH' : 'WARN',
          product: 'CFD',
          evidence: { monitors: [a.monitor_id, b.monitor_id], joint_distance: dist },
          window_start: new Date(recent[0].t).toISOString(),
          window_end: new Date(recent[recent.length - 1].t).toISOString(),
        })
      }
    }
  }

  // Method 4 — Local outlier ratio
  {
    let bestRatio = 0
    let hit = rows[0]
    for (const r of rows) {
      const v = points[points.length - 1][r.monitor_id] ?? 0
      const warn = Math.max(Math.abs(r.threshold_warn ?? 1), 1e-6)
      const ratio = Math.abs(v) / warn
      if (ratio > bestRatio) {
        bestRatio = ratio
        hit = r
      }
    }
    if (bestRatio >= 1.15) {
      out.push({
        method: 'lof',
        scenario: `Peer-relative local outlier: ${hit.name} at ${bestRatio.toFixed(2)}× warn threshold.`,
        proposed_indicator: `${hit.name} local outlier ratio`,
        proposed_dimension: hit.domain_code,
        score: bestRatio,
        severity: bestRatio >= 1.6 ? 'BREACH' : 'WARN',
        product: hit.product.includes('Crypto') ? 'CRYPTO' : 'CFD',
        evidence: { anchor_monitor: hit.monitor_id, warn_ratio: bestRatio },
        window_start: new Date(recent[0].t).toISOString(),
        window_end: new Date(recent[recent.length - 1].t).toISOString(),
      })
    }
  }

  // Method 5 — Subgroup slice
  {
    const groups = new Map<string, number[]>()
    for (const r of rows) {
      const key = `${r.product}|${r.domain_code}`
      const series = points.map((p) => p[r.monitor_id] ?? 0)
      const recentMean = mean(series.slice(-6))
      const baseMean = mean(series.slice(0, split))
      const lift =
        baseMean === 0 ? recentMean : (recentMean - baseMean) / Math.max(Math.abs(baseMean), 1e-6)
      const arr = groups.get(key) || []
      arr.push(lift)
      groups.set(key, arr)
    }
    let bestKey = ''
    let bestLift = 0
    for (const [k, lifts] of groups) {
      const m = mean(lifts)
      if (m > bestLift) {
        bestLift = m
        bestKey = k
      }
    }
    if (bestKey && bestLift >= 0.18) {
      const [product, domain] = bestKey.split('|')
      out.push({
        method: 'subgroup',
        scenario: `Hidden slice lift in ${product} / ${domain} (relative +${(bestLift * 100).toFixed(0)}%).`,
        proposed_indicator: `${domain} slice stress index`,
        proposed_dimension: domain,
        score: bestLift,
        severity: bestLift >= 0.35 ? 'BREACH' : 'WARN',
        product: product.includes('Crypto') ? 'CRYPTO' : 'CFD',
        evidence: { slice: bestKey, relative_lift: bestLift },
        window_start: new Date(recent[0].t).toISOString(),
        window_end: new Date(recent[recent.length - 1].t).toISOString(),
      })
    }
  }

  // Method 6 — Lead-lag sequence
  {
    const lead = rows.find((r) => r.monitor_id.includes('LP') || r.monitor_id.includes('FEED'))
    const lag = rows.find((r) => r.monitor_id.includes('HEDGE') || r.monitor_id.includes('MRG'))
    if (lead && lag) {
      const la = points.map((p) => p[lead.monitor_id] ?? 0)
      const lb = points.map((p) => p[lag.monitor_id] ?? 0)
      const qA = percentile(la.slice(0, split), 0.9)
      const qB = percentile(
        lb.slice(0, split).map((v, i, arr) => (i ? v - arr[i - 1] : 0)),
        0.9,
      )
      let hits = 0
      let cond = 0
      for (let i = 1; i < la.length - 3; i++) {
        if (la[i] > qA) {
          cond++
          const delta = lb[i + 2] - lb[i]
          if (delta > qB) hits++
        }
      }
      const rate = cond ? hits / cond : 0
      if (rate >= 0.35 && cond >= 2) {
        out.push({
          method: 'sequence',
          scenario: `Lead-lag: elevated ${lead.name} precedes ${lag.name} rise (P=${rate.toFixed(2)}, n=${cond}).`,
          proposed_indicator: `${lead.name}→${lag.name} precursor rate`,
          proposed_dimension: lag.domain_code,
          score: rate,
          severity: rate >= 0.55 ? 'BREACH' : 'WARN',
          product: 'CFD',
          evidence: {
            lead: lead.monitor_id,
            lag: lag.monitor_id,
            conditional_rate: rate,
            support: cond,
          },
          window_start: new Date(baseline[0].t).toISOString(),
          window_end: new Date(recent[recent.length - 1].t).toISOString(),
        })
      }
    }
  }

  // Method 7 — Correlation network shift
  {
    const pick = rows
      .filter((r) =>
        ['LP', 'HEDGE', 'FEED', 'MRG', 'EQ', 'CRYPTO'].some((k) => r.monitor_id.includes(k)),
      )
      .slice(0, 5)
    if (pick.length >= 3) {
      const corr = (xs: number[], ys: number[]) => {
        const mx = mean(xs)
        const my = mean(ys)
        let num = 0
        let dx = 0
        let dy = 0
        for (let i = 0; i < xs.length; i++) {
          const a = xs[i] - mx
          const b = ys[i] - my
          num += a * b
          dx += a * a
          dy += b * b
        }
        return num / Math.max(Math.sqrt(dx * dy), 1e-9)
      }
      let maxShift = 0
      let pair = ''
      for (let i = 0; i < pick.length; i++) {
        for (let j = i + 1; j < pick.length; j++) {
          const a = pick[i].monitor_id
          const b = pick[j].monitor_id
          const refA = baseline.map((p) => p[a] ?? 0)
          const refB = baseline.map((p) => p[b] ?? 0)
          const winA = points.slice(-16).map((p) => p[a] ?? 0)
          const winB = points.slice(-16).map((p) => p[b] ?? 0)
          const shift = Math.abs(corr(winA, winB) - corr(refA, refB))
          if (shift > maxShift) {
            maxShift = shift
            pair = `${a}↔${b}`
          }
        }
      }
      if (maxShift >= 0.35) {
        out.push({
          method: 'corr_network',
          scenario: `Correlation network shift ${maxShift.toFixed(2)} on ${pair}.`,
          proposed_indicator: `Cross-indicator dependency shift (${pair})`,
          proposed_dimension: 'MODEL_AI',
          score: maxShift,
          severity: maxShift >= 0.55 ? 'BREACH' : 'WARN',
          product: 'CFD',
          evidence: { pair, corr_shift: maxShift },
          window_start: new Date(recent[0].t).toISOString(),
          window_end: new Date(recent[recent.length - 1].t).toISOString(),
        })
      }
    }
  }

  return out
}

export function runDiscoveryScan(opts: {
  monitors?: SimMonitor[]
  actor?: string
  trigger?: string
  seed?: number
  existing?: DiscoveryCandidate[]
}): { scan: DiscoveryScan; candidates: DiscoveryCandidate[]; created: number } {
  const raw = discoverCandidates(opts.monitors ?? SIM_MONITORS, opts.seed ?? Date.now() % 1_000_000)
  const scanId = newId('DSC')
  const started = new Date().toISOString()
  const byMethod = new Map<DiscoveryMethod, number>()
  const maxByMethod = new Map<DiscoveryMethod, number>()
  for (const c of raw) {
    byMethod.set(c.method, (byMethod.get(c.method) ?? 0) + 1)
    maxByMethod.set(c.method, Math.max(maxByMethod.get(c.method) ?? 0, c.score))
  }

  const existingKeys = new Set(
    (opts.existing ?? [])
      .filter((c) => c.status !== 'DISMISSED' && c.status !== 'REJECTED')
      .map((c) => `${c.method}::${c.proposed_indicator}`),
  )

  const createdRows: DiscoveryCandidate[] = []
  for (const c of raw) {
    const key = `${c.method}::${c.proposed_indicator}`
    if (existingKeys.has(key)) continue
    const max = maxByMethod.get(c.method) || c.score || 1
    createdRows.push({
      candidate_id: newId('CND'),
      scan_id: scanId,
      approach: 'data',
      method: c.method,
      scenario: c.scenario,
      proposed_indicator: c.proposed_indicator,
      proposed_dimension: c.proposed_dimension,
      proposed_monitor_id: monitorIdFor(c),
      proposed_skill_code: skillCodeFor(c),
      score: c.score,
      relative_score: c.score / Math.max(max, 1e-9),
      severity: c.severity,
      product: c.product,
      evidence: { ...c.evidence, approach: 'data' },
      status: 'DISCOVERED',
      review_note: null,
      reviewed_by: null,
      reviewed_at: null,
      skill_code: null,
      monitor_id: null,
      window_start: c.window_start,
      window_end: c.window_end,
      created_at: started,
    })
  }

  const scan: DiscoveryScan = {
    scan_id: scanId,
    started_at: started,
    finished_at: new Date().toISOString(),
    status: 'DONE',
    trigger_mode: opts.trigger ?? 'PARALLEL',
    actor: opts.actor ?? 'desk-sim',
    candidates_new: createdRows.length,
    methods: [...byMethod.keys()],
    approach: 'data',
  }

  return { scan, candidates: createdRows, created: createdRows.length }
}

export function mockAnalyse(c: DiscoveryCandidate): DiscoverySuggestion {
  return {
    assessment: `Simulated review of ${c.method}: score ${c.score.toFixed(3)} (${c.severity}). Evidence suggests a distribution / regime shift that is not covered by a named known risk rule yet.`,
    possible_root_causes: [
      'Upstream LP / feed degradation not captured by single-threshold monitors',
      'Correlated stress across hedge and pricing that only appears jointly',
      'Demo injection spike in late window (expected for simulated data)',
    ],
    proposed_risk_scenario: c.scenario,
    proposed_indicator_formula: `${c.proposed_indicator} = f(${JSON.stringify(c.evidence).slice(0, 120)}…)`,
    proposed_dimensions: [c.proposed_dimension, c.product],
    recommended_validation_steps: [
      'Replay last 48×5m simulated window against production-like thresholds',
      'Confirm maker≠checker before promoting to Monitor 2.0',
      'Shadow-run 24h; require RO sign-off that this is a true new risk',
    ],
    limitations: [
      'This desk run uses simulated Monitor 2.0 series only (no live SQLite).',
      'MOCK analyse never calls an LLM; treat as structured drafting aid.',
    ],
    priority: c.severity === 'BREACH' ? 'P1' : 'P2',
    confidence: c.relative_score >= 0.8 ? 'medium-high' : 'medium',
    analysis_source: 'MOCK',
  }
}

export function applyReview(
  c: DiscoveryCandidate,
  action: DiscoveryReviewAction,
  opts: { reviewer: string; note?: string },
): DiscoveryCandidate {
  const reviewed_at = new Date().toISOString()
  const note = opts.note?.trim() || null
  const base = { review_note: note, reviewed_by: opts.reviewer, reviewed_at }
  if (action === 'DISMISS') {
    return { ...c, ...base, status: 'REJECTED' }
  }
  if (action === 'ASK_MORE_INFO') {
    return { ...c, ...base, status: 'INDETERMINATE' }
  }
  if (action === 'START_REVIEW') {
    return { ...c, ...base, status: 'UNDER_REVIEW' }
  }
  if (action === 'APPROVE_FOR_VALIDATION') {
    return { ...c, ...base, status: 'APPROVED_FOR_VALIDATION' }
  }
  if (action === 'RUN_BACKTEST') {
    return {
      ...c,
      ...base,
      status: 'APPROVED_FOR_VALIDATION',
      evidence: {
        ...c.evidence,
        backtest: {
          at: reviewed_at,
          result: 'PASS_SHADOW',
          note: note || 'Historical backtest / shadow stub (read-only)',
        },
      },
    }
  }
  if (action === 'MARK_VALIDATED') {
    return { ...c, ...base, status: 'VALIDATED' }
  }
  if (action === 'MARK_READY') {
    return { ...c, ...base, status: 'READY_FOR_PRODUCTION' }
  }
  // APPROVE_FOR_MONITORING — promote into simulated Monitor 2.0 (no auto PE change).
  return {
    ...c,
    ...base,
    status: 'DEPLOYED',
    review_note: note ?? 'Deployed to simulated Monitor 2.0 (maker≠checker; no PE mutation).',
    skill_code: c.proposed_skill_code,
    monitor_id: c.proposed_monitor_id,
  }
}

export const METHOD_LABEL: Record<DiscoveryMethod, { en: string; zh: string }> = {
  isolation_forest: { en: 'Isolation Forest', zh: '孤立森林' },
  cusum: { en: 'CUSUM regime', zh: 'CUSUM 体制' },
  mahalanobis: { en: 'Joint distance', zh: '联合距离' },
  lof: { en: 'Local outlier', zh: '局部离群' },
  subgroup: { en: 'Subgroup slice', zh: '子群切片' },
  sequence: { en: 'Lead-lag sequence', zh: '领先—滞后' },
  corr_network: { en: 'Corr. network', zh: '相关网络' },
  scenario_reverse: { en: 'Scenario reverse', zh: '场景反推' },
  coverage_gap: { en: 'Coverage gap', zh: '覆盖缺口' },
  synthetic_sim: { en: 'Synthetic sim', zh: '合成模拟' },
}

export const APPROACH_LABEL = {
  data: { en: 'Data-driven', zh: '数据驱动' },
  knowledge: { en: 'Knowledge-driven', zh: '知识驱动' },
} as const
