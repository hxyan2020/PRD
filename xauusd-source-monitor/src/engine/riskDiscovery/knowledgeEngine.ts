/**
 * Approach B — Knowledge-driven discovery:
 * RAG-like KB retrieval (local) → scenario reverse engineering →
 * coverage check vs Monitor 2.0 → synthetic simulation → candidates.
 */
import { KB_DOCS, KB_SCENARIOS } from './knowledgeBase'
import type {
  CoverageGapRow,
  DiscoveryCandidate,
  DiscoveryMethod,
  DiscoveryScan,
  DiscoverySuggestion,
  SimMonitor,
} from './types'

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

/** Local “RAG”: rank KB docs by keyword overlap with a scenario. */
export function retrieveKbForScenario(scenarioId: string, zh = false) {
  const sc = KB_SCENARIOS.find((s) => s.id === scenarioId)
  if (!sc) return []
  const bag = `${sc.failureMode} ${sc.rootCause} ${sc.affectedComponent} ${sc.monitoringGap}`.toLowerCase()
  return KB_DOCS.map((d) => {
    const text = `${d.title} ${d.summary} ${d.category}`.toLowerCase()
    let score = 0
    for (const w of bag.split(/\W+/).filter((x) => x.length > 3)) {
      if (text.includes(w)) score += 1
    }
    if (d.category === 'fmea' || d.category === 'incident') score += 0.5
    return { doc: d, score, title: zh ? d.titleZh : d.title, summary: zh ? d.summaryZh : d.summary }
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
}

export function buildCoverageMatrix(monitors: SimMonitor[]): CoverageGapRow[] {
  const ids = new Set(monitors.map((m) => m.monitor_id))
  return KB_SCENARIOS.map((sc) => {
    const present = sc.existingMonitors.filter((id) => ids.has(id))
    return {
      scenario_id: sc.id,
      failure_mode: sc.failureMode,
      existing_monitors: present,
      gap: sc.hasGap,
      gap_summary: sc.monitoringGap,
    }
  })
}

/**
 * Synthetic simulation (deterministic, no production injection).
 * Returns whether the gap is confirmed (existing L1 alone insufficient).
 */
export function runSyntheticSimulation(scenarioId: string): {
  ok: boolean
  existingFired: boolean
  gapConfirmed: boolean
  detail: string
  detailZh: string
} {
  const sc = KB_SCENARIOS.find((s) => s.id === scenarioId)
  if (!sc) {
    return {
      ok: false,
      existingFired: false,
      gapConfirmed: false,
      detail: 'Unknown scenario',
      detailZh: '未知场景',
    }
  }
  const existingFired = !sc.hasGap
  const gapConfirmed = sc.hasGap
  return {
    ok: true,
    existingFired,
    gapConfirmed,
    detail: gapConfirmed
      ? `Synthetic sim confirms monitoring gap for ${sc.id}; existing L1 insufficient.`
      : `Synthetic sim: existing L1 covers ${sc.id} (control).`,
    detailZh: gapConfirmed
      ? `合成模拟确认 ${sc.id} 存在监控缺口；现有 L1 不足。`
      : `合成模拟：现有 L1 已覆盖 ${sc.id}（对照）。`,
  }
}

export function runKnowledgeDiscovery(opts: {
  monitors: SimMonitor[]
  actor?: string
  existing?: DiscoveryCandidate[]
  zh?: boolean
}): {
  scan: DiscoveryScan
  candidates: DiscoveryCandidate[]
  created: number
  coverage: CoverageGapRow[]
} {
  const zh = opts.zh ?? false
  const coverage = buildCoverageMatrix(opts.monitors)
  const scanId = newId('KBD')
  const started = new Date().toISOString()
  const existingKeys = new Set(
    (opts.existing ?? [])
      .filter((c) => {
        const s = c.status
        return s !== 'REJECTED' && s !== 'DISMISSED'
      })
      .map((c) => c.kb_scenario_id || `${c.method}::${c.proposed_indicator}`),
  )

  const created: DiscoveryCandidate[] = []
  const methods = new Set<DiscoveryMethod>()

  for (const sc of KB_SCENARIOS) {
    if (!sc.hasGap) continue
    if (existingKeys.has(sc.id)) continue

    const sim = runSyntheticSimulation(sc.id)
    const retrieved = retrieveKbForScenario(sc.id, zh)
    const method: DiscoveryMethod = sim.gapConfirmed ? 'coverage_gap' : 'scenario_reverse'
    methods.add(method)
    methods.add('synthetic_sim')

    const score = sc.severity === 'BREACH' ? 0.92 : 0.78
    const proposed = zh ? sc.proposedDetectionZh : sc.proposedDetection
    const scenario = zh
      ? `${sc.failureModeZh} — 缺口：${sc.monitoringGapZh}`
      : `${sc.failureMode} — gap: ${sc.monitoringGap}`

    created.push({
      candidate_id: newId('CND'),
      scan_id: scanId,
      approach: 'knowledge',
      method,
      scenario,
      proposed_indicator: proposed,
      proposed_dimension: sc.affectedComponent,
      proposed_monitor_id: `M2-DISC-KB-${slugPart(sc.id)}`,
      proposed_skill_code: `SKILL-DISC-KB-${slugPart(sc.id)}`,
      score,
      relative_score: score,
      severity: sc.severity,
      product: 'CFD',
      evidence: {
        kb_scenario_id: sc.id,
        retrieved_docs: retrieved.map((r) => r.doc.id),
        simulation: sc.simulationInput,
        simulation_result: sim.detail,
        existing_monitors: sc.existingMonitors,
        required_data: sc.requiredData,
        expected_outcome: zh ? sc.expectedOutcomeZh : sc.expectedOutcome,
        approach: 'knowledge',
      },
      status: 'DISCOVERED',
      review_note: null,
      reviewed_by: null,
      reviewed_at: null,
      skill_code: null,
      monitor_id: null,
      window_start: started,
      window_end: started,
      created_at: started,
      failure_mode: zh ? sc.failureModeZh : sc.failureMode,
      monitoring_gap: zh ? sc.monitoringGapZh : sc.monitoringGap,
      simulation_outcome: zh ? sim.detailZh : sim.detail,
      kb_scenario_id: sc.id,
    })
  }

  const scan: DiscoveryScan = {
    scan_id: scanId,
    started_at: started,
    finished_at: new Date().toISOString(),
    status: 'DONE',
    trigger_mode: 'KNOWLEDGE_REVERSE',
    actor: opts.actor ?? 'desk-sim',
    candidates_new: created.length,
    methods: [...methods],
    approach: 'knowledge',
  }

  return { scan, candidates: created, created: created.length, coverage }
}

export function mockAnalyseKnowledge(c: DiscoveryCandidate): DiscoverySuggestion {
  return {
    assessment: `Knowledge reverse-engineering of ${c.kb_scenario_id ?? c.candidate_id}: ${c.failure_mode ?? c.scenario}. Monitoring gap: ${c.monitoring_gap ?? 'n/a'}.`,
    possible_root_causes: [
      c.failure_mode || 'Derived failure mode from KB / FMEA',
      'Composite path risk not covered by single-threshold L1',
      'SOP may lack standby freshness / oscillation checks',
    ],
    proposed_risk_scenario: c.scenario,
    proposed_indicator_formula: c.proposed_indicator,
    proposed_dimensions: [c.proposed_dimension, 'PRICING', 'LIQUIDITY'],
    recommended_validation_steps: [
      'Historical replay of similar fallback windows (read-only)',
      'Synthetic simulation in isolated env (never inject into production quote path)',
      'Shadow / UAT against live read replica before Monitor 2.0 publish',
      'Pricing + Risk Ops maker≠checker sign-off',
    ],
    limitations: [
      'KB-derived scenarios may be unreal or unobservable without required fields.',
      'Simulation is deterministic desk stub — not a full PE/MT digital twin.',
      'Does not modify PE config or production quotes.',
    ],
    priority: c.severity === 'BREACH' ? 'P1' : 'P2',
    confidence: 'medium',
    analysis_source: 'KNOWLEDGE_MOCK',
  }
}

export { KB_DOCS, KB_SCENARIOS }
