import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useLocale } from '../i18n/locale'
import {
  AO_API_FREQUENCY_OPTIONS,
  AO_SIZE_WARN_BYTES,
  analyzeLocally,
  answerUploadedDataQuestion,
  aoReportMarkdownToHtml,
  applyAoApiFieldFilter,
  applyAoApiQueryFilter,
  applyRetrieveConditions,
  withAoApiQuery,
  apiSourceSettingsReady,
  assessQuestionScope,
  aoApiFrequencyLabel,
  aoApiFrequencyMs,
  aoGroundedAskPrompt,
  buildAoFollowUpContext,
  buildCharts,
  buildCompareRowsChart,
  buildComprehensiveAoReport,
  buildDatasetTableProfiles,
  buildLargeDataCompressOptions,
  buildRetrieveConditions,
  buildSuggestedQuestions,
  compressDatasetsForContinue,
  estimateDatasetsBytes,
  exceedsAoSizeWarn,
  followUpAlertOptimize,
  formatAoAuditLog,
  formatAoBytes,
  initialStatusSteps,
  needsLargeDataOptimize,
  parseCsvFile,
  parseCsvText,
  parseJsonPayload,
  makeAoAuditEntry,
  pushAoAudit,
  totalRowCount,
  type AnalysisResult,
  type AoApiPullFrequency,
  type AoApiSourceConfig,
  type AoAuditEntry,
  type AoAuditKind,
  type AoCompressOptionId,
  type AoFollowUpTurn,
  type AoQuestionId,
  type AoReportBundle,
  type ChartSpec,
  type DatasetTableProfile,
  type IngestedDataset,
  type AoSuggestedQuestion,
  type RetrieveCondition,
  type StatusStep,
} from '../lib/alertOptimize'
import { hasLlmCredentials, PERM_VERCEL_ORIGIN, runLlm } from '../copilot/engine/llm'
import { loadSettings } from '../copilot/storage'

function fmtAxis(n: number, span = Number.POSITIVE_INFINITY): string {
  if (!Number.isFinite(n)) return ''
  const abs = Math.abs(n)
  if (span < Math.max(abs, 1) * 0.08) {
    const digits = span < 1 ? 2 : 1
    return n.toFixed(digits)
  }
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (abs >= 10_000) return `${Math.round(n / 1000)}k`
  if (abs >= 1000) return `${(n / 1000).toFixed(1)}k`
  if (abs >= 100) return String(Math.round(n))
  if (Number.isInteger(n)) return String(n)
  return String(Number(n.toPrecision(3)))
}

function axisRange(values: number[], zeroBased: boolean): { min: number; max: number } {
  const finite = values.filter((v) => Number.isFinite(v))
  if (!finite.length) return { min: 0, max: 1 }
  const lo = Math.min(...finite)
  const hi = Math.max(...finite)
  if (zeroBased || (lo >= 0 && hi > 0 && lo <= hi * 0.2)) {
    return { min: 0, max: hi <= 0 ? 1 : hi }
  }
  const pad = (hi - lo) * 0.12 || Math.abs(hi) * 0.05 || 1
  return { min: lo - pad, max: hi + pad }
}

function MiniChart({ chart }: { chart: ChartSpec }) {
  const w = 420
  const h = chart.kind === 'heatmap' || chart.kind === 'radar' || chart.kind === 'pie' ? 220 : 210
  if (chart.kind === 'pie') return <PieChart chart={chart} w={w} h={h} />
  if (chart.kind === 'radar') return <RadarChart chart={chart} w={w} h={h} />
  if (chart.kind === 'heatmap' && chart.heat) return <HeatChart chart={chart} w={w} h={h} />
  return <AxisChart chart={chart} w={w} h={h} />
}

function AxisChart({ chart, w, h }: { chart: ChartSpec; w: number; h: number }) {
  const padL = 58
  const padR = 16
  const padT = 16
  const padB = 58
  const n = Math.max(chart.values.length, 1)
  const { min, max } = axisRange(chart.values, chart.zeroBased !== false)
  const span = max - min || 1
  const plotW = w - padL - padR
  const plotH = h - padT - padB
  const yOf = (v: number) => padT + plotH - ((v - min) / span) * plotH
  const xOf = (i: number) =>
    chart.kind === 'line'
      ? padL + (n === 1 ? plotW / 2 : (i * plotW) / (n - 1))
      : padL + ((i + 0.5) * plotW) / n
  const integerScale =
    chart.zeroBased !== false &&
    span <= 8 &&
    chart.values.every((v) => Number.isInteger(v))
  const ticks = integerScale
    ? Array.from({ length: Math.floor(max) - Math.ceil(min) + 1 }, (_, i) => Math.ceil(min) + i)
    : [0, 1, 2, 3].map((i) => min + (span * i) / 3)
  const labelStep = n > 8 ? Math.ceil(n / 6) : 1
  const barW = plotW / n
  return (
    <svg className="ao-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={chart.title}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} y1={yOf(t)} x2={padL + plotW} y2={yOf(t)} stroke="currentColor" opacity={0.15} />
          <text x={padL - 6} y={yOf(t) + 3} textAnchor="end" fontSize="11" fill="currentColor">
            {fmtAxis(t, span)}
          </text>
        </g>
      ))}
      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="currentColor" opacity={0.35} />
      <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="currentColor" opacity={0.35} />
      {chart.yLabel ? (
        <text
          x={14}
          y={padT + plotH / 2}
          textAnchor="middle"
          fontSize="11"
          fill="currentColor"
          transform={`rotate(-90 14 ${padT + plotH / 2})`}
        >
          {chart.yLabel}
        </text>
      ) : null}
      {chart.kind === 'line' ? (
        <>
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            points={chart.values.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ')}
          />
          {chart.values.map((v, i) => (
            <circle key={i} cx={xOf(i)} cy={yOf(v)} r="3" fill="currentColor" />
          ))}
        </>
      ) : (
        chart.values.map((v, i) => {
          const y = yOf(Math.max(v, min))
          const base = yOf(min)
          return (
            <rect
              key={i}
              x={padL + i * barW + 3}
              y={Math.min(y, base)}
              width={Math.max(2, barW - 6)}
              height={Math.max(0, Math.abs(base - y))}
              rx="2"
              fill="currentColor"
              opacity={0.8}
            />
          )
        })
      )}
      {chart.labels.map((lab, i) =>
        i % labelStep === 0 || i === n - 1 ? (
          <text
            key={lab + i}
            x={xOf(i)}
            y={padT + plotH + 14}
            textAnchor="end"
            fontSize="10"
            fill="currentColor"
            transform={`rotate(-32 ${xOf(i)} ${padT + plotH + 14})`}
          >
            {lab.length > 14 ? `${lab.slice(0, 12)}…` : lab}
          </text>
        ) : null,
      )}
      {chart.xLabel ? (
        <text x={padL + plotW / 2} y={h - 6} textAnchor="middle" fontSize="11" fill="currentColor">
          {chart.xLabel}
        </text>
      ) : null}
    </svg>
  )
}

const PIE_COLORS = ['#0f766e', '#b45309', '#1d4ed8', '#be123c', '#65a30d', '#7c3aed', '#0e7490']

function PieChart({ chart, w, h }: { chart: ChartSpec; w: number; h: number }) {
  const total = chart.values.reduce((a, b) => a + b, 0) || 1
  const cx = 100
  const cy = h / 2
  const r = 68
  let angle = -Math.PI / 2
  const slices = chart.values.map((v, i) => {
    const sweep = (v / total) * Math.PI * 2
    const start = angle
    angle += sweep
    const large = sweep > Math.PI ? 1 : 0
    const x1 = cx + r * Math.cos(start)
    const y1 = cy + r * Math.sin(start)
    const x2 = cx + r * Math.cos(start + sweep)
    const y2 = cy + r * Math.sin(start + sweep)
    const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`
    return { d, color: PIE_COLORS[i % PIE_COLORS.length], label: chart.labels[i] || '', pct: Math.round((v / total) * 100) }
  })
  return (
    <svg className="ao-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={chart.title}>
      {slices.map((s, i) => (
        <path key={i} d={s.d} fill={s.color} />
      ))}
      {slices.map((s, i) => (
        <g key={`l-${i}`}>
          <rect x={190} y={28 + i * 22} width={12} height={12} fill={s.color} rx="2" />
          <text x={208} y={38 + i * 22} fontSize="12" fill="currentColor">
            {`${s.label} ${s.pct}%`}
          </text>
        </g>
      ))}
    </svg>
  )
}

function RadarChart({ chart, w, h }: { chart: ChartSpec; w: number; h: number }) {
  const axes = chart.labels
  const series = chart.series?.length ? chart.series : [{ name: '', values: chart.values }]
  const n = Math.max(axes.length, 3)
  const cx = 150
  const cy = h / 2 + 4
  const R = 72
  const pt = (i: number, ratio: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
    return [cx + R * ratio * Math.cos(a), cy + R * ratio * Math.sin(a)]
  }
  return (
    <svg className="ao-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={chart.title}>
      {[0.25, 0.5, 0.75, 1].map((level) => (
        <polygon
          key={level}
          fill="none"
          stroke="currentColor"
          opacity={0.2}
          points={Array.from({ length: n }, (_, i) => pt(i, level).join(',')).join(' ')}
        />
      ))}
      {axes.map((lab, i) => {
        const [x, y] = pt(i, 1.18)
        return (
          <text key={lab} x={x} y={y} textAnchor="middle" fontSize="11" fill="currentColor">
            {lab}
          </text>
        )
      })}
      {series.map((s, si) => (
        <polygon
          key={s.name || si}
          fill={PIE_COLORS[si % PIE_COLORS.length]}
          fillOpacity={0.2}
          stroke={PIE_COLORS[si % PIE_COLORS.length]}
          strokeWidth="2"
          points={s.values.map((v, i) => pt(i, Math.max(0, Math.min(100, v)) / 100).join(',')).join(' ')}
        />
      ))}
      {series.map((s, si) => (
        <text key={`n-${s.name}`} x={w - 12} y={h - 16 - (series.length - 1 - si) * 16} textAnchor="end" fontSize="11" fill={PIE_COLORS[si % PIE_COLORS.length]}>
          {s.name}
        </text>
      ))}
    </svg>
  )
}

function HeatChart({ chart, w, h }: { chart: ChartSpec; w: number; h: number }) {
  const heat = chart.heat!
  const rows = heat.rows
  const cols = heat.cols
  const flat = heat.values.flat()
  const max = Math.max(...flat, 1)
  const padL = 108
  const padT = 36
  const cellW = Math.min(64, (w - padL - 12) / Math.max(1, cols.length))
  const cellH = Math.min(36, (h - padT - 16) / Math.max(1, rows.length))
  return (
    <svg className="ao-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={chart.title}>
      {cols.map((c, ci) => (
        <text key={c} x={padL + ci * cellW + cellW / 2} y={22} textAnchor="middle" fontSize="11" fill="currentColor">
          {c}
        </text>
      ))}
      {rows.map((r, ri) => (
        <g key={r}>
          <text x={padL - 8} y={padT + ri * cellH + cellH / 2 + 4} textAnchor="end" fontSize="11" fill="currentColor">
            {r}
          </text>
          {cols.map((_, ci) => {
            const v = heat.values[ri]?.[ci] ?? 0
            const t = v / max
            return (
              <g key={ci}>
                <rect
                  x={padL + ci * cellW}
                  y={padT + ri * cellH}
                  width={cellW - 3}
                  height={cellH - 3}
                  rx="3"
                  fill="#0f766e"
                  opacity={0.12 + t * 0.88}
                />
                <text
                  x={padL + ci * cellW + (cellW - 3) / 2}
                  y={padT + ri * cellH + (cellH - 3) / 2 + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fill={t > 0.55 ? '#f8fafc' : 'currentColor'}
                >
                  {v}
                </text>
              </g>
            )
          })}
        </g>
      ))}
    </svg>
  )
}

function ChartsGallery({
  charts,
  emptyLabel,
}: {
  charts: ChartSpec[]
  emptyLabel: string
}) {
  if (!charts.length) {
    return <p className="ao-muted">{emptyLabel}</p>
  }
  return (
    <div className="ao-charts">
      {charts.map((c) => (
        <figure key={c.id} className="ao-chart-card">
          <figcaption>
            <strong>{c.title}</strong>
            {c.kindLabel ? <span className="ao-chart-kind">{c.kindLabel}</span> : null}
          </figcaption>
          {c.subtitle ? <p className="ao-muted ao-chart-sub">{c.subtitle}</p> : null}
          <MiniChart chart={c} />
        </figure>
      ))}
    </div>
  )
}

function reportInline(text: string) {
  const bits = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return bits.map((bit, i) => {
    if (bit.startsWith('**') && bit.endsWith('**')) return <strong key={i}>{bit.slice(2, -2)}</strong>
    if (bit.startsWith('`') && bit.endsWith('`')) return <code key={i}>{bit.slice(1, -1)}</code>
    return <span key={i}>{bit}</span>
  })
}

type ReportBlock =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'checks'; items: { text: string; checked: boolean }[] }
  | { type: 'table'; rows: string[][] }
  | { type: 'pre'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'chart'; spec: ChartSpec }

function parseReportMarkdown(markdown: string): {
  title: string
  meta: string[]
  sections: { heading: string; blocks: ReportBlock[] }[]
} {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  let title = ''
  const meta: string[] = []
  const sections: { heading: string; blocks: ReportBlock[] }[] = []
  let current = sections[0]
  let list: string[] | null = null
  let checks: { text: string; checked: boolean }[] | null = null
  let table: string[][] | null = null
  let pre: string[] | null = null
  let preKind: 'pre' | 'chart' | null = null

  const flushList = () => {
    if (list?.length && current) current.blocks.push({ type: 'ul', items: list })
    list = null
  }
  const flushChecks = () => {
    if (checks?.length && current) current.blocks.push({ type: 'checks', items: checks })
    checks = null
  }
  const flushTable = () => {
    if (table?.length && current) current.blocks.push({ type: 'table', rows: table })
    table = null
  }
  const ensure = () => {
    if (!current) {
      current = { heading: '', blocks: [] }
      sections.push(current)
    }
  }

  for (const raw of lines) {
    const line = raw.trimEnd()
    if (preKind) {
      if (line.startsWith('```')) {
        ensure()
        if (preKind === 'chart') {
          try {
            current.blocks.push({ type: 'chart', spec: JSON.parse(pre?.join('\n') || '{}') as ChartSpec })
          } catch {
            current.blocks.push({ type: 'pre', text: pre?.join('\n') || '' })
          }
        } else if (current) {
          current.blocks.push({ type: 'pre', text: pre?.join('\n') || '' })
        }
        pre = null
        preKind = null
      } else pre?.push(line)
      continue
    }
    if (line.startsWith('```')) {
      flushList()
      flushChecks()
      flushTable()
      ensure()
      preKind = line.slice(3).trim() === 'ao-chart' ? 'chart' : 'pre'
      pre = []
      continue
    }
    if (!line.trim()) {
      flushList()
      flushChecks()
      flushTable()
      continue
    }
    if (line.startsWith('# ')) {
      flushList()
      flushChecks()
      flushTable()
      title = line.slice(2).trim()
      continue
    }
    if (line.startsWith('## ')) {
      flushList()
      flushChecks()
      flushTable()
      current = { heading: line.slice(3).trim(), blocks: [] }
      sections.push(current)
      continue
    }
    if (line.startsWith('### ')) {
      flushList()
      flushChecks()
      flushTable()
      ensure()
      current.blocks.push({ type: 'h3', text: line.slice(4).trim() })
      continue
    }
    if (/^\|/.test(line)) {
      const cells = line
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim())
      if (cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c))) continue
      flushList()
      flushChecks()
      if (!table) table = []
      table.push(cells)
      continue
    }
    const checkLine = line.match(/^[-*]\s+\[([ xX])\]\s+(.*)$/)
    if (checkLine) {
      flushList()
      flushTable()
      ensure()
      if (!checks) checks = []
      checks.push({ checked: checkLine[1]!.toLowerCase() === 'x', text: checkLine[2] || '' })
      continue
    }
    if (/^[-*]\s+/.test(line)) {
      flushChecks()
      flushTable()
      const item = line.replace(/^[-*]\s+/, '')
      if (!current) {
        meta.push(item)
        continue
      }
      if (!list) list = []
      list.push(item)
      continue
    }
    flushList()
    flushChecks()
    flushTable()
    ensure()
    current.blocks.push({ type: 'p', text: line.trim() })
  }
  flushList()
  flushChecks()
  flushTable()
  return { title, meta, sections }
}

function ReportDocument({ markdown }: { markdown: string }) {
  const doc = parseReportMarkdown(markdown)
  const [tickFor, setTickFor] = useState(markdown)
  const [ticked, setTicked] = useState<Record<string, boolean>>({})
  if (tickFor !== markdown) {
    setTickFor(markdown)
    setTicked({})
  }
  return (
    <article className="ao-report-doc">
      <header className="ao-report-doc-head">
        <h3>{doc.title || 'Report'}</h3>
        {doc.meta.length ? (
          <ul className="ao-report-meta">
            {doc.meta.map((item, i) => (
              <li key={i}>{reportInline(item)}</li>
            ))}
          </ul>
        ) : null}
      </header>
      {doc.sections.map((section, si) => (
        <section
          key={si}
          className={
            /^(附件|Appendix)/.test(section.heading)
              ? 'ao-report-section ao-report-appendix'
              : 'ao-report-section'
          }
        >
          {section.heading ? <h4>{section.heading}</h4> : null}
          {section.blocks.map((block, bi) => {
            if (block.type === 'chart') {
              if (!block.spec?.labels || !block.spec.values) return null
              return (
                <figure key={bi} className="ao-report-chart">
                  <figcaption>
                    <strong>{block.spec.title}</strong>
                    {block.spec.kindLabel ? <span className="ao-chart-kind">{block.spec.kindLabel}</span> : null}
                  </figcaption>
                  {block.spec.subtitle ? <p className="ao-chart-sub">{block.spec.subtitle}</p> : null}
                  <MiniChart chart={block.spec} />
                </figure>
              )
            }
            if (block.type === 'h3') return <h5 key={bi}>{reportInline(block.text)}</h5>
            if (block.type === 'checks') {
              return (
                <ul key={bi} className="ao-report-checks">
                  {block.items.map((item, ii) => {
                    const id = `${section.heading}:${item.text}`
                    const on = ticked[id] ?? item.checked
                    return (
                      <li key={ii}>
                        <label className="ao-report-check">
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() => setTicked((prev) => ({ ...prev, [id]: !on }))}
                          />
                          <span>{reportInline(item.text)}</span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              )
            }
            if (block.type === 'ul') {
              return (
                <ul key={bi}>
                  {block.items.map((item, ii) => (
                    <li key={ii}>{reportInline(item)}</li>
                  ))}
                </ul>
              )
            }
            if (block.type === 'table') {
              const [head, ...body] = block.rows
              return (
                <div key={bi} className="ao-report-table-scroll">
                  <table>
                    {head ? (
                      <thead>
                        <tr>
                          {head.map((cell, ci) => (
                            <th key={ci}>{reportInline(cell)}</th>
                          ))}
                        </tr>
                      </thead>
                    ) : null}
                    <tbody>
                      {body.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td key={ci}>{reportInline(cell)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            }
            if (block.type === 'pre') return <pre key={bi}>{block.text}</pre>
            if (block.type !== 'p') return null
            return <p key={bi}>{reportInline(block.text)}</p>
          })}
        </section>
      ))}
    </article>
  )
}

async function fetchViaProxy(
  url: string,
  headersJson: string,
  opts?: { acceptLarge?: boolean },
): Promise<{
  text: string
  json: unknown
  truncated?: boolean
  error?: string
  needsConfirm?: boolean
  sizeWarnBytes?: number
  contentLength?: number
}> {
  const settings = loadSettings()
  const base = (settings.proxyBase || PERM_VERCEL_ORIGIN).replace(/\/$/, '')
  let headers: Record<string, string> = {}
  if (headersJson.trim()) {
    try {
      headers = JSON.parse(headersJson) as Record<string, string>
    } catch {
      return { text: '', json: null, error: 'API headers must be valid JSON object' }
    }
  }
  const deskToken =
    (typeof localStorage !== 'undefined' && localStorage.getItem('vex_desk_token')) ||
    (import.meta as { env?: { VITE_DESK_GATEWAY_TOKEN?: string } }).env?.VITE_DESK_GATEWAY_TOKEN ||
    ''
  const r = await fetch(`${base}/api/alert-optimize`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(deskToken ? { 'x-desk-token': deskToken } : {}),
    },
    body: JSON.stringify({
      action: 'fetch',
      url,
      headers,
      acceptLarge: Boolean(opts?.acceptLarge),
    }),
  })
  const body = (await r.json()) as {
    ok?: boolean
    text?: string
    json?: unknown
    truncated?: boolean
    error?: string
    needsConfirm?: boolean
    sizeWarn?: { bytes?: number }
    contentLength?: number
  }
  if (body.needsConfirm) {
    return {
      text: '',
      json: null,
      needsConfirm: true,
      sizeWarnBytes: Number(body.sizeWarn?.bytes || body.contentLength || 0),
      contentLength: body.contentLength,
    }
  }
  if (!r.ok || body.ok === false) {
    return { text: '', json: null, error: body.error || `HTTP ${r.status}` }
  }
  return {
    text: body.text || '',
    json: body.json ?? null,
    truncated: Boolean(body.truncated),
    sizeWarnBytes: body.sizeWarn?.bytes,
    contentLength: body.contentLength,
  }
}

const AO_DEMO_NAME = 'xauusdt-perp-alerts.csv'
/** Sample XAUUSDT perpetual desk alerts: mark/index, funding, liquidation, book. */
const AO_DEMO_CSV = `symbol,contract_type,alert_name,trigger_value,threshold,valid,mark_price,index_price,funding_bps,open_interest_usd,spread_bps,depth_usd,ts
XAUUSDT,perpetual,mark_index_dev,12.5,8,误报,2650.2,2648.4,1.2,48000000,3.2,120000,2026-03-01T01:00:00Z
XAUUSDT,perpetual,mark_index_dev,22.1,8,有效,2654.0,2648.1,1.8,47500000,2.1,98000,2026-03-01T02:00:00Z
XAUUSDT,perpetual,funding_spike,3.2,5,有效,2651.0,2650.6,9.8,49000000,9.8,250000,2026-03-01T03:00:00Z
XAUUSDT,perpetual,mark_index_dev,,8,误报,2649.5,2649.2,0.4,48200000,4.0,110000,2026-03-01T04:00:00Z
XAUUSDT,perpetual,funding_spike,9.9,5,,2652.2,2651.8,11.2,50100000,11.2,80000,2026-03-01T05:00:00Z
XAUUSDT,perpetual,liq_cluster,1.1,2,有效,2647.8,2647.6,1.5,46000000,1.5,500000,2026-03-01T06:00:00Z
XAUUSDT,perpetual,mark_index_dev,18.4,8,有效,2658.1,2653.2,2.4,51000000,6.4,76000,2026-03-01T07:00:00Z
XAUUSDT,perpetual,funding_spike,1.2,5,误报,2650.4,2650.1,14.5,48800000,14.5,42000,2026-03-01T08:00:00Z
XAUUSDT,perpetual,liq_cluster,4.8,2,有效,2646.2,2646.0,2.2,45500000,2.2,310000,2026-03-01T09:00:00Z
XAUUSDT,perpetual,mark_index_dev,7.4,8,误报,2649.0,2648.6,0.8,47900000,3.8,145000,2026-03-01T10:00:00Z
XAUUSDT,perpetual,funding_spike,15.6,5,有效,2655.5,2654.9,18.1,52000000,18.1,36000,2026-03-01T11:00:00Z
XAUUSDT,perpetual,liq_cluster,0.6,2,误报,2648.3,2648.1,1.1,47000000,1.1,620000,2026-03-01T12:00:00Z`

type ApiDraft = {
  id: string
  url: string
  name: string
  headersJson: string
  frequency: AoApiPullFrequency | ''
  fieldFilter: string
  fieldFilterConfirmed: boolean
  symbol: string
  dateFrom: string
  dateTo: string
}

function blankApiDraft(name = ''): ApiDraft {
  return {
    id: `apidraft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    url: '',
    name,
    headersJson: '{}',
    frequency: '',
    fieldFilter: '',
    fieldFilterConfirmed: false,
    symbol: '',
    dateFrom: '',
    dateTo: '',
  }
}

type SizeWarnPending =
  | { kind: 'files'; files: File[]; bytes: number }
  | { kind: 'api'; acceptLarge: boolean; bytes: number; apiConfigId?: string }
  | { kind: 'analyze'; bytes: number }

export function AlertOptimizePage() {
  const { t, lang } = useLocale()
  const { canConfigure } = useAuth()
  const canAnalysis = canConfigure('analysis')
  const appLang = lang

  const mode = 'general' as const
  const [datasets, setDatasets] = useState<IngestedDataset[]>([])
  const [demoActive, setDemoActive] = useState(false)
  const [demoBusy, setDemoBusy] = useState(false)
  const [auditOpen, setAuditOpen] = useState(false)
  const [apiDrafts, setApiDrafts] = useState<ApiDraft[]>(() => [blankApiDraft('V Exchange API')])
  const [apiSources, setApiSources] = useState<AoApiSourceConfig[]>([])
  const [apiPullBusyId, setApiPullBusyId] = useState<string | null>(null)
  /** Step-③ ask box (must stay about uploaded data). */
  const [askDraft, setAskDraft] = useState('')

  const [profiles, setProfiles] = useState<DatasetTableProfile[]>([])
  const [retrieveConds, setRetrieveConds] = useState<RetrieveCondition[]>([])
  const [filteredDatasets, setFilteredDatasets] = useState<IngestedDataset[] | null>(null)
  const [retrieveSkipped, setRetrieveSkipped] = useState(false)
  const [askBusy, setAskBusy] = useState(false)

  const [steps, setSteps] = useState<StatusStep[]>(() => initialStatusSteps(appLang, 'general'))
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [followUps, setFollowUps] = useState<AoFollowUpTurn[]>([])
  const [followUpDraft, setFollowUpDraft] = useState('')
  const [followBusy, setFollowBusy] = useState(false)
  const [copyFlash, setCopyFlash] = useState(false)
  const [error, setError] = useState('')
  const [sizeWarn, setSizeWarn] = useState<SizeWarnPending | null>(null)
  /** User resolved large-data compress step (or continued full). */
  const [largeDataAck, setLargeDataAck] = useState(false)
  const [compressBusy, setCompressBusy] = useState(false)
  const [compressNote, setCompressNote] = useState('')
  const [auditLog, setAuditLog] = useState<AoAuditEntry[]>([])
  const [compareChart, setCompareChart] = useState<ChartSpec | null>(null)
  const [reportBundle, setReportBundle] = useState<AoReportBundle | null>(null)
  const [reportBusy, setReportBusy] = useState(false)
  /** Preset question that seeded the current Q&A → report template. */
  const [selectedQuestionId, setSelectedQuestionId] = useState<AoQuestionId | null>(null)
  const apiSourcesRef = useRef(apiSources)
  apiSourcesRef.current = apiSources

  const workingDatasets = filteredDatasets ?? datasets
  const stepCharts = useMemo(
    () => buildCharts(workingDatasets, appLang),
    [workingDatasets, appLang],
  )
  const suggestedQuestions = useMemo(
    () => buildSuggestedQuestions(workingDatasets, appLang),
    [workingDatasets, appLang],
  )
  const enabledRetrieveCount = useMemo(
    () => retrieveConds.filter((c) => c.enabled).length,
    [retrieveConds],
  )
  const workingBytes = useMemo(() => estimateDatasetsBytes(workingDatasets), [workingDatasets])
  const largeDataPending = needsLargeDataOptimize(workingDatasets) && !largeDataAck
  const compressOptions = useMemo(
    () => (largeDataPending ? buildLargeDataCompressOptions(workingDatasets, appLang) : []),
    [largeDataPending, workingDatasets, appLang],
  )

  useEffect(() => {
    if (!auditOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAuditOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [auditOpen])

  useEffect(() => {
    // Fresh / still-large uploads need a compress pick; slim working sets auto-ack.
    setLargeDataAck(!needsLargeDataOptimize(datasets))
    if (!datasets.length) setCompressNote('')
  }, [datasets])

  const appendAudit = useCallback((kind: AoAuditKind, action: string, detail?: string) => {
    setAuditLog((prev) => pushAoAudit(prev, kind, action, detail))
  }, [])

  const setStep = useCallback(
    (id: string, patch: Partial<StatusStep>) => {
      setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
      if (patch.state) {
        const detail = [patch.state, patch.detail].filter(Boolean).join(' · ')
        setAuditLog((prev) => pushAoAudit(prev, 'step', `step_${id}`, detail))
      }
    },
    [],
  )

  const keepWorkingSet = useRef(false)
  const refreshAutoTools = useCallback(
    (list: IngestedDataset[]) => {
      if (keepWorkingSet.current) return
      setProfiles(buildDatasetTableProfiles(list, appLang))
      setRetrieveConds(list.flatMap((d) => buildRetrieveConditions(d, appLang)))
      setFilteredDatasets(null)
      setRetrieveSkipped(false)
    },
    [appLang],
  )

  useEffect(() => {
    refreshAutoTools(datasets)
  }, [datasets, refreshAutoTools])

  const ingestCsvFiles = async (files: File[]) => {
    setError('')
    const next: IngestedDataset[] = []
    for (const file of files) {
      try {
        next.push(await parseCsvFile(file, file.name))
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
        appendAudit('system', 'ingest_csv_error', `${file.name}: ${e instanceof Error ? e.message : String(e)}`)
      }
    }
    if (!next.length) return
    appendAudit(
      'human',
      'ingest_csv',
      next.map((d) => `${d.name} (${d.rowCount}×${d.columns.length})`).join('; '),
    )
    keepWorkingSet.current = false
    setDemoActive(false)
    setDatasets((d) => [...d.filter((x) => x.name !== AO_DEMO_NAME), ...next])
    setResult(null)
    setReportBundle(null)
    setSelectedQuestionId(null)
  }

  const onCsvFiles = async (files: FileList | null) => {
    if (!files?.length) return
    const list = Array.from(files)
    const bytes = list.reduce((n, f) => n + (f.size || 0), 0)
    if (exceedsAoSizeWarn(bytes)) {
      appendAudit('system', 'size_warn_prompt', `files ${formatAoBytes(bytes)}`)
      setSizeWarn({ kind: 'files', files: list, bytes })
      return
    }
    await ingestCsvFiles(list)
  }

  const ingestApiFromConfig = async (
    cfg: AoApiSourceConfig,
    opts?: { acceptLarge?: boolean; replaceDatasetId?: string },
  ) => {
    const url = cfg.url.trim()
    if (!url) return
    if (!apiSourceSettingsReady(cfg)) {
      setError(t('aoApiNeedSettings'))
      appendAudit('system', 'api_settings_required', url.slice(0, 120))
      return
    }
    setError('')
    setApiPullBusyId(cfg.id)
    const nameHint = cfg.name.trim() || 'API'
    try {
      const {
        text,
        json,
        error: err,
        truncated,
        needsConfirm,
        sizeWarnBytes,
      } = await fetchViaProxy(withAoApiQuery(url, cfg), cfg.headersJson, {
        acceptLarge: Boolean(opts?.acceptLarge),
      })
      if (needsConfirm) {
        appendAudit(
          'system',
          'size_warn_prompt',
          `api ${formatAoBytes(sizeWarnBytes || AO_SIZE_WARN_BYTES + 1)}`,
        )
        setSizeWarn({
          kind: 'api',
          acceptLarge: true,
          bytes: sizeWarnBytes || AO_SIZE_WARN_BYTES + 1,
          apiConfigId: cfg.id,
        })
        return
      }
      if (err) {
        setError(err)
        appendAudit('system', 'ingest_api_error', err)
        setApiSources((prev) =>
          prev.map((s) => (s.id === cfg.id ? { ...s, lastError: err } : s)),
        )
        return
      }
      let ds: IngestedDataset
      if (json != null) {
        ds = parseJsonPayload(json, nameHint, url)
      } else if (/,/.test(text.split('\n')[0] || '') && text.includes('\n')) {
        ds = parseCsvText(text, nameHint || url)
        ds.kind = 'api'
        ds.sourceLabel = url
      } else {
        ds = parseJsonPayload({ raw: text.slice(0, 200_000) }, nameHint || 'API', url)
        ds.issues.push(t('aoApiNonJson'))
      }
      const allColumns = ds.columns.slice()
      ds = applyAoApiQueryFilter(applyAoApiFieldFilter(ds, cfg.fieldFilter), cfg)
      ds.apiSourceId = cfg.id
      if (truncated) {
        ds.issues.push(
          'Preprocess: upstream proxy streamed a memory-safe window; agent full-scanned every row in that window',
        )
      }
      if (sizeWarnBytes && exceedsAoSizeWarn(sizeWarnBytes)) {
        ds.issues.push(
          t('aoSizeWarnIssue').replace('{size}', formatAoBytes(sizeWarnBytes)),
        )
      }
      const replaceId = opts?.replaceDatasetId || cfg.datasetId
      appendAudit(
        'human',
        replaceId ? 'api_repull' : 'ingest_api',
        `${ds.name} ← ${url.slice(0, 100)} · freq=${cfg.frequency || '—'} · fields=${cfg.fieldFilter.trim() || '*'} · ${ds.rowCount}×${ds.columns.length}`,
      )
      setDatasets((prev) => {
        if (replaceId) {
          const idx = prev.findIndex((d) => d.id === replaceId)
          if (idx >= 0) {
            const copy = prev.slice()
            ds = { ...ds, id: replaceId }
            copy[idx] = ds
            return copy
          }
        }
        const existing = prev.find((d) => d.apiSourceId === cfg.id)
        if (existing) {
          return prev.map((d) => (d.apiSourceId === cfg.id ? { ...ds, id: existing.id } : d))
        }
        return [...prev, ds]
      })
      setApiSources((prev) => {
        const has = prev.some((s) => s.id === cfg.id)
        const base = has ? prev : [...prev, cfg]
        return base.map((s) =>
          s.id === cfg.id
            ? {
                ...s,
                datasetId: replaceId || s.datasetId || ds.id,
                lastColumns: allColumns,
                lastFetchedAt: Date.now(),
                lastError: undefined,
              }
            : s,
        )
      })
      setResult(null)
      setFollowUps([])
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setError(msg)
      appendAudit('system', 'ingest_api_error', msg)
      setApiSources((prev) =>
        prev.map((s) => (s.id === cfg.id ? { ...s, lastError: msg } : s)),
      )
    } finally {
      setApiPullBusyId(null)
    }
  }

  const patchApiDraft = (id: string, patch: Partial<ApiDraft>) => {
    setApiDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  }

  const addApi = async (form: ApiDraft) => {
    const url = form.url.trim()
    if (!url) return
    const draft: AoApiSourceConfig = {
      id: `apisrc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      url,
      name: form.name.trim() || 'API',
      headersJson: form.headersJson,
      frequency: form.frequency,
      fieldFilter: form.fieldFilter,
      fieldFilterConfirmed: form.fieldFilterConfirmed,
      symbol: form.symbol.trim(),
      dateFrom: form.dateFrom,
      dateTo: form.dateTo,
    }
    if (!apiSourceSettingsReady(draft)) {
      setError(t('aoApiNeedSettings'))
      appendAudit('system', 'api_settings_required', url.slice(0, 120))
      return
    }
    setApiSources((prev) => {
      const same = prev.find((s) => s.url === url)
      if (same) {
        return prev.map((s) =>
          s.id === same.id
            ? {
                ...s,
                name: draft.name,
                headersJson: draft.headersJson,
                frequency: draft.frequency,
                fieldFilter: draft.fieldFilter,
                fieldFilterConfirmed: draft.fieldFilterConfirmed,
                symbol: draft.symbol,
                dateFrom: draft.dateFrom,
                dateTo: draft.dateTo,
              }
            : s,
        )
      }
      return [...prev, draft]
    })
    appendAudit(
      'human',
      'api_settings_set',
      `freq=${draft.frequency} · fields=${draft.fieldFilter.trim() || '(all)'} · ${url.slice(0, 100)}`,
    )
    const existing = apiSources.find((s) => s.url === url)
    const cfg = existing
      ? {
          ...existing,
          name: draft.name,
          headersJson: draft.headersJson,
          frequency: draft.frequency,
          fieldFilter: draft.fieldFilter,
          fieldFilterConfirmed: draft.fieldFilterConfirmed,
          symbol: draft.symbol,
          dateFrom: draft.dateFrom,
          dateTo: draft.dateTo,
        }
      : draft
    await ingestApiFromConfig(cfg, { acceptLarge: false })
  }

  const patchApiSource = (id: string, patch: Partial<AoApiSourceConfig>) => {
    setApiSources((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }

  const saveApiSourceSettings = async (id: string, alsoPull: boolean) => {
    const cfg = apiSources.find((s) => s.id === id)
    if (!cfg) return
    if (!cfg.frequency) {
      setError(t('aoApiNeedFrequency'))
      return
    }
    const next: AoApiSourceConfig = { ...cfg, fieldFilterConfirmed: true }
    setApiSources((prev) => prev.map((s) => (s.id === id ? next : s)))
    appendAudit(
      'human',
      'api_settings_edit',
      `${cfg.name} · freq=${next.frequency} · fields=${next.fieldFilter.trim() || '(all)'}`,
    )
    setError('')
    if (alsoPull) {
      await ingestApiFromConfig(next, {
        acceptLarge: false,
        replaceDatasetId: next.datasetId,
      })
    }
  }

  // Scheduled API pulls from user-confirmed frequency settings
  useEffect(() => {
    const timers: number[] = []
    for (const src of apiSources) {
      const ms = aoApiFrequencyMs(src.frequency)
      if (!ms || !apiSourceSettingsReady(src)) continue
      const handle = window.setInterval(() => {
        const live = apiSourcesRef.current.find((s) => s.id === src.id)
        if (!live || apiPullBusyId) return
        void ingestApiFromConfig(live, {
          acceptLarge: true,
          replaceDatasetId: live.datasetId,
        })
      }, ms)
      timers.push(handle)
    }
    return () => {
      for (const h of timers) window.clearInterval(h)
    }
    // Re-bind when frequency list identity changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiSources.map((s) => `${s.id}:${s.frequency}:${s.fieldFilterConfirmed}`).join('|')])

  const removeDataset = (id: string) => {
    const hit = datasets.find((d) => d.id === id)
    appendAudit('human', 'remove_dataset', hit ? `${hit.name} (${hit.id})` : id)
    if (hit?.name === AO_DEMO_NAME) setDemoActive(false)
    keepWorkingSet.current = false
    setDatasets((d) => d.filter((x) => x.id !== id))
    if (hit?.apiSourceId) {
      setApiSources((prev) =>
        prev.map((s) => (s.id === hit.apiSourceId ? { ...s, datasetId: undefined } : s)),
      )
    }
    setResult(null)
  }

  const patchCond = (id: string, patch: Partial<RetrieveCondition>) => {
    setRetrieveConds((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }

  const applyRetrieve = () => {
    if (largeDataPending) {
      setError(t('aoCompressNeedPick'))
      appendAudit('system', 'retrieve_blocked', t('aoCompressNeedPick'))
      return
    }
    const before = totalRowCount(datasets)
    const next = applyRetrieveConditions(datasets, retrieveConds)
    const after = totalRowCount(next)
    const n = retrieveConds.filter((c) => c.enabled).length
    appendAudit(
      'human',
      'retrieve_apply',
      `${n} condition(s) · rows ${before} → ${after}`,
    )
    setFilteredDatasets(next)
    setProfiles(buildDatasetTableProfiles(next, appLang))
    setRetrieveSkipped(false)
    setCompareChart(
      buildCompareRowsChart({
        id: `retrieve_${Date.now()}`,
        title: t('aoChartRetrieveCompare'),
        beforeLabel: t('aoChartBefore'),
        afterLabel: t('aoChartAfter'),
        before,
        after,
      }),
    )
  }

  const applyCompressOption = (id: AoCompressOptionId) => {
    if (!datasets.length || compressBusy) return
    setCompressBusy(true)
    setError('')
    try {
      const beforeRows = totalRowCount(datasets)
      const { datasets: next, note } = compressDatasetsForContinue(datasets, id, appLang)
      const afterRows = totalRowCount(next)
      appendAudit(
        'human',
        'compress_option',
        `${id} · rows ${beforeRows} → ${afterRows} · ${note}`,
      )
      if (id !== 'continue_full') {
        setCompareChart(
          buildCompareRowsChart({
            id: `compress_${Date.now()}`,
            title: t('aoChartCompressCompare'),
            beforeLabel: t('aoChartBefore'),
            afterLabel: t('aoChartAfter'),
            before: beforeRows,
            after: afterRows,
          }),
        )
      }
      if (id === 'continue_full') {
        setLargeDataAck(true)
        setCompressNote(note)
      } else {
        setDatasets(next)
        setFilteredDatasets(null)
        setRetrieveSkipped(false)
        setResult(null)
        setFollowUps([])
        setCompressNote(note)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      appendAudit('system', 'compress_error', e instanceof Error ? e.message : String(e))
    } finally {
      setCompressBusy(false)
    }
  }

  const resetRetrieve = () => {
    appendAudit('human', 'retrieve_reset', 'cleared filters / working set')
    setFilteredDatasets(null)
    setProfiles(buildDatasetTableProfiles(datasets, appLang))
    setRetrieveConds((prev) => prev.map((c) => ({ ...c, enabled: false })))
    setRetrieveSkipped(false)
    setCompareChart(null)
  }

  const skipRetrieve = () => {
    appendAudit('human', 'retrieve_skip', 'using full uploaded tables')
    setFilteredDatasets(null)
    setProfiles(buildDatasetTableProfiles(datasets, appLang))
    setRetrieveConds((prev) => prev.map((c) => ({ ...c, enabled: false })))
    setRetrieveSkipped(true)
    setCompareChart(null)
  }

  const priorFromChat = (): AnalysisResult | null => {
    if (result) return result
    const lastAssistant = [...followUps].reverse().find((t) => t.role === 'assistant')
    if (!lastAssistant?.content) return null
    return {
      readback: [],
      charts: [],
      answer: lastAssistant.content,
      dataIssues: [],
      assumptions: [],
      preprocessNotes: [],
      optimizeSuggestions: [],
      reportMarkdown: lastAssistant.content,
    }
  }

  const askAboutData = async (preset?: string, questionId?: AoQuestionId) => {
    const q = (preset ?? askDraft).trim()
    if (!workingDatasets.length) {
      setError(t('aoNeedData'))
      return
    }
    if (largeDataPending) {
      setError(t('aoCompressNeedPick'))
      appendAudit('system', 'ask_blocked', t('aoCompressNeedPick'))
      return
    }
    if (!q) {
      setError(t('aoNeedQuestion'))
      return
    }
    if (preset) setAskDraft(preset)
    if (questionId) {
      setSelectedQuestionId(questionId)
      setReportBundle(null)
    }
    const conversationStarted = followUps.some((t) => t.role === 'assistant')
    appendAudit(
      'human',
      conversationStarted ? 'ask_followup' : questionId || preset ? 'ask_suggested' : 'ask_question',
      questionId ? `${questionId}: ${q.slice(0, 200)}` : q.slice(0, 240),
    )
    setAskBusy(true)
    setError('')
    setRunning(true)
    setSteps(initialStatusSteps(appLang, mode).map((s) => ({ ...s, state: 'pending' as const })))
    setStep('ingest', { state: 'done', detail: `${workingDatasets.length}` })
    setStep('profile', { state: 'done' })
    setStep('retrieve', {
      state: 'done',
      detail: retrieveSkipped
        ? t('aoRetrieveSkipped')
        : enabledRetrieveCount
          ? t('aoRetrieveApplied').replace('{n}', String(enabledRetrieveCount))
          : t('aoRetrieveReady'),
    })
    setStep('question', {
      state: 'running',
      detail: conversationStarted ? `${t('aoContinueAsk')}: ${q.slice(0, 60)}` : q.slice(0, 80),
    })

    try {
      const scope = assessQuestionScope(q, workingDatasets, appLang, { conversationStarted })
      const prior = priorFromChat()
      const grounded = answerUploadedDataQuestion({
        question: q,
        datasets: workingDatasets,
        lang: appLang,
        priorResult: prior,
        conversationStarted,
      })
      // Only hard-refuse when scope says out (including off-topic).
      if (!scope.inScope || grounded.outOfScope) {
        setStep('question', { state: 'error', detail: t('aoOutOfScopeShort') })
        setStep('draft', { state: 'done', detail: t('aoOutOfScopeShort') })
        setFollowUps((prev) => [
          ...prev,
          { role: 'user', content: q, at: Date.now() },
          { role: 'assistant', content: grounded.answer, at: Date.now() + 1 },
        ])
        appendAudit('system', 'ask_refused', scope.reason || t('aoOutOfScopeShort'))
        setAskDraft('')
        return
      }

      setStep('question', { state: 'done', detail: scope.matched.slice(0, 4).join(', ') })
      setStep('draft', { state: 'running' })

      const settings = loadSettings()
      const localReply =
        prior && conversationStarted
          ? followUpAlertOptimize({
              question: q,
              result: prior,
              datasets: workingDatasets,
              lang: appLang,
              mode,
              conversationStarted: true,
            })
          : grounded.answer
      let reply: string = localReply
      // Preset questions stay on the computed table answer. A free-text LLM reply was drifting off the question.
      if (!questionId && settings.provider !== 'rules' && hasLlmCredentials(settings)) {
        try {
          const ctxBase =
            prior ||
            analyzeLocally({ datasets: workingDatasets, question: q, lang: appLang })
          const threadDigest = followUps
            .slice(-6)
            .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content.slice(0, 500)}`)
            .join('\n')
          const ctx = [
            buildAoFollowUpContext({
              mode,
              result: ctxBase,
              datasets: workingDatasets,
              question: q,
              lang: appLang,
            }),
            threadDigest
              ? `\n## Prior Q&A turns\n${threadDigest}`
              : '',
          ]
            .filter(Boolean)
            .join('\n')
          reply = await runLlm({
            settings,
            lang: appLang,
            userPrompt: [
              aoGroundedAskPrompt(appLang),
              conversationStarted
                ? appLang === 'en'
                  ? 'This is a follow-up. Continue from the prior turns; stay on uploaded data only.'
                  : '这是追问：请承接上一轮问答继续回答，仍只能依据已上传数据。'
                : '',
              '',
              q,
            ]
              .filter(Boolean)
              .join('\n'),
            skillContext: conversationStarted
              ? '(alert-optimize grounded follow-up)'
              : '(alert-optimize grounded ask)',
            kbContext: ctx,
            priorMessages: followUps.slice(-10).map((m) => ({ role: m.role, content: m.content })),
          })
        } catch (llmErr) {
          reply = localReply
          appendAudit(
            'system',
            'ask_llm_fallback',
            llmErr instanceof Error ? llmErr.message : String(llmErr),
          )
        }
      }

      const askedAt = Date.now()
      setFollowUps((prev) => [
        ...prev,
        { role: 'user', content: q, at: askedAt },
        { role: 'assistant', content: reply, at: askedAt + 1 },
      ])
      if (questionId) {
        const local = analyzeLocally({ datasets: workingDatasets, question: q, lang: appLang })
        setResult(local)
        setReportBundle(
          buildComprehensiveAoReport({
            mode,
            lang: appLang,
            datasets: workingDatasets,
            profiles: profiles.length ? profiles : buildDatasetTableProfiles(workingDatasets, appLang),
            result: local,
            followUps: [
              { role: 'user', content: q, at: askedAt },
              { role: 'assistant', content: reply, at: askedAt + 1 },
            ],
            retrieveDetail: retrieveDetailForReport,
            questionId,
          }),
        )
      }
      appendAudit('system', 'ask_answered', `chars=${reply.length}`)
      setStep('draft', { state: 'done' })
      setAskDraft('')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      appendAudit('system', 'ask_error', e instanceof Error ? e.message : String(e))
      setStep('draft', { state: 'error', detail: String(e) })
    } finally {
      setAskBusy(false)
      setRunning(false)
    }
  }

  const confirmSizeWarn = async () => {
    const pending = sizeWarn
    setSizeWarn(null)
    if (!pending) return
    appendAudit('human', 'size_warn_accept', `${pending.kind} · ${formatAoBytes(pending.bytes)}`)
    if (pending.kind === 'files') {
      await ingestCsvFiles(pending.files)
      return
    }
    if (pending.kind === 'api') {
      const cfg =
        (pending.apiConfigId && apiSources.find((s) => s.id === pending.apiConfigId)) ||
        apiSources[apiSources.length - 1]
      if (cfg) {
        await ingestApiFromConfig(cfg, {
          acceptLarge: true,
          replaceDatasetId: cfg.datasetId,
        })
      }
      return
    }
    if (pending.kind === 'analyze') {
      await runAnalyze({ skipSizeWarn: true })
    }
  }

  const dismissSizeWarn = () => {
    if (sizeWarn) {
      appendAudit('human', 'size_warn_dismiss', `${sizeWarn.kind} · ${formatAoBytes(sizeWarn.bytes)}`)
    }
    setSizeWarn(null)
  }

  const runAnalyze = async (opts?: {
    skipSizeWarn?: boolean
    question?: string
    datasets?: IngestedDataset[]
    retrieveDetail?: string
  }): Promise<AnalysisResult | null> => {
    const active = opts?.datasets ?? workingDatasets
    if (!opts?.skipSizeWarn && needsLargeDataOptimize(active) && !largeDataAck) {
      setError(t('aoCompressNeedPick'))
      appendAudit('system', 'analyze_blocked', t('aoCompressNeedPick'))
      return null
    }
    const presetQuestion = opts?.question?.trim() || ''

    appendAudit(
      'human',
      'analyze_start',
      `mode=${mode} · datasets=${active.length} · rows=${totalRowCount(active)}`,
    )
    setRunning(true)
    setResult(null)
    setFollowUps([])
    setFollowUpDraft('')
    setError('')
    setSteps(initialStatusSteps(appLang, mode).map((s) => ({ ...s, state: 'pending' as const })))

    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

    try {
      setStep('ingest', { state: 'running' })
      await sleep(220)
      if (!active.length) {
        setStep('ingest', { state: 'error', detail: t('aoNeedData') })
        setError(t('aoNeedData'))
        setRunning(false)
        return null
      }
      const rows = totalRowCount(active)
      const rawRows = active.reduce(
        (n, d) => n + (d.preprocess?.originalRowCount || d.rowCount),
        0,
      )
      setStep('ingest', {
        state: 'done',
        detail: `${active.length} · raw ${rawRows} → work ${rows}`,
      })

      setStep('profile', { state: 'running' })
      await sleep(200)
      const nextProfiles = buildDatasetTableProfiles(active, appLang)
      setProfiles(nextProfiles)
      setStep('profile', {
        state: 'done',
        detail: nextProfiles
          .map((p) => `${p.purposeKind} · ${p.rowCount} rows · missing ${p.missing.length}`)
          .join('; '),
      })

      setStep('retrieve', { state: 'running' })
      await sleep(120)
      setStep('retrieve', {
        state: 'done',
        detail:
          opts?.retrieveDetail ||
          (retrieveSkipped
            ? t('aoRetrieveSkipped')
            : enabledRetrieveCount
              ? t('aoRetrieveApplied').replace('{n}', String(enabledRetrieveCount))
              : t('aoRetrieveReady')),
      })

      const askText = presetQuestion || askDraft.trim()
      setStep('question', { state: 'running', detail: askText.slice(0, 80) || '—' })
      await sleep(160)
      if (askText) {
        const scope = assessQuestionScope(askText, active, appLang)
        if (!scope.inScope) {
          setStep('question', { state: 'error', detail: t('aoOutOfScopeShort') })
          setError(t('aoOutOfScopeShort'))
          setRunning(false)
          return null
        }
        const shown = scope.matched.filter((m) => m !== 'meta')
        setStep('question', {
          state: 'done',
          detail: (shown.length ? shown : scope.matched).slice(0, 4).join(', '),
        })
      } else {
        setStep('question', { state: 'done', detail: t('aoQuestionOptionalForReport') })
      }

      setStep('draft', { state: 'running' })
      await sleep(200)
      const local = analyzeLocally({ datasets: active, question: askText, lang: appLang })
      setResult(local)
      const bundle = assembleReportBundle(local)
      setReportBundle(bundle)
      appendAudit('system', 'analyze_done', `answer_chars=${local.answer.length}`)
      appendAudit('system', 'report_ready', `${bundle.templateId} · chars=${bundle.markdown.length}`)
      setStep('draft', { state: 'done' })
      return local
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      appendAudit('system', 'analyze_error', e instanceof Error ? e.message : String(e))
      setSteps((prev) =>
        prev.map((s) =>
          s.state === 'running' ? { ...s, state: 'error', detail: String(e) } : s,
        ),
      )
      return null
    } finally {
      setRunning(false)
    }
  }

  const startDemo = async () => {
    if (running || askBusy || demoBusy) return
    setDemoBusy(true)
    const demo = [parseCsvText(AO_DEMO_CSV, AO_DEMO_NAME)]
    const allConds = demo.flatMap((d) => buildRetrieveConditions(d, appLang))
    const focus = allConds.find((c) => c.column === 'alert_name')
    const enabledConds = allConds.map((c) =>
      focus && c.id === focus.id ? { ...c, enabled: true, op: 'eq' as const, value: 'mark_index_dev' } : c,
    )
    const filtered = applyRetrieveConditions(demo, enabledConds)
    const beforeRows = totalRowCount(demo)
    const afterRows = totalRowCount(filtered)
    const nextProfiles = buildDatasetTableProfiles(filtered, appLang)
    const presets = buildSuggestedQuestions(demo, appLang)
    const preset = presets[0]
    const question = preset?.question || ''
    const retrieveDetail = `已套用 alert_name=mark_index_dev · ${beforeRows} → ${afterRows} 行`
    keepWorkingSet.current = true
    setDemoActive(true)
    setDatasets(demo)
    setProfiles(nextProfiles)
    setRetrieveConds(enabledConds)
    setFilteredDatasets(filtered)
    setRetrieveSkipped(false)
    setCompareChart(
      buildCompareRowsChart({
        id: `demo_retrieve_${Date.now()}`,
        title: t('aoChartRetrieveCompare'),
        beforeLabel: t('aoChartBefore'),
        afterLabel: t('aoChartAfter'),
        before: beforeRows,
        after: afterRows,
      }),
    )
    setSelectedQuestionId(preset?.id ?? null)
    setReportBundle(null)
    setFollowUps([])
    try {
      const local = await runAnalyze({
        skipSizeWarn: true,
        question,
        datasets: filtered,
        retrieveDetail,
      })
      if (!local) return
      let clock = Date.now()
      const turns: AoFollowUpTurn[] = []
      for (const item of presets) {
        const grounded = answerUploadedDataQuestion({
          question: item.question,
          datasets: filtered,
          lang: appLang,
        })
        turns.push({ role: 'user', content: item.question, at: clock })
        turns.push({ role: 'assistant', content: grounded.answer, at: clock + 1 })
        clock += 2
      }
      setFollowUps(turns)
      const merged = { ...local, answer: turns.find((t) => t.role === 'assistant')?.content || local.answer }
      setResult(merged)
      setReportBundle(
        buildComprehensiveAoReport({
          mode,
          lang: appLang,
          datasets: filtered,
          profiles: nextProfiles,
          result: merged,
          followUps: turns,
          steps: initialStatusSteps(appLang, mode).map((s) => ({
            ...s,
            state: 'done' as const,
            detail:
              s.id === 'question' ? question.slice(0, 80) : s.id === 'ingest' ? `${demo.length}` : undefined,
          })),
          retrieveDetail,
          charts: local.charts?.length ? local.charts : buildCharts(filtered, appLang),
          audit: [
            makeAoAuditEntry('human', 'demo_run', retrieveDetail),
            makeAoAuditEntry('system', 'ask_answered', question.slice(0, 160)),
          ],
          questionId: preset?.id ?? null,
        }),
      )
    } finally {
      setDemoBusy(false)
    }
  }

  const retrieveDetailForReport = useMemo(() => {
    if (retrieveSkipped) return t('aoRetrieveSkipped')
    if (enabledRetrieveCount) {
      return t('aoRetrieveApplied').replace('{n}', String(enabledRetrieveCount))
    }
    return t('aoRetrieveReady')
  }, [retrieveSkipped, enabledRetrieveCount, t])

  const fullReport = reportBundle?.markdown || ''

  const auditLogText = useMemo(() => formatAoAuditLog(auditLog, appLang), [auditLog, appLang])

  const assembleReportBundle = useCallback(
    (base?: AnalysisResult | null): AoReportBundle => {
      return buildComprehensiveAoReport({
        mode,
        lang: appLang,
        datasets: workingDatasets,
        profiles,
        result: base ?? result,
        followUps,
        audit: auditLog,
        steps,
        retrieveDetail: retrieveDetailForReport,
        charts: result?.charts?.length ? result.charts : stepCharts,
        questionId: selectedQuestionId,
      })
    },
    [
      mode,
      appLang,
      workingDatasets,
      profiles,
      result,
      followUps,
      auditLog,
      steps,
      retrieveDetailForReport,
      stepCharts,
      selectedQuestionId,
    ],
  )

  const generateFullReport = async () => {
    if (!workingDatasets.length) {
      setError(t('aoNeedData'))
      return
    }
    if (largeDataPending) {
      setError(t('aoCompressNeedPick'))
      return
    }
    setReportBusy(true)
    setError('')
    appendAudit('human', 'report_generate', mode)
    try {
      let base = result
      if (!base) {
        base = analyzeLocally({
          datasets: workingDatasets,
          question:
            askDraft ||
            [...followUps].reverse().find((x) => x.role === 'user')?.content ||
            '',
          lang: appLang,
        })
        setResult(base)
        setStep('draft', { state: 'done', detail: t('aoGenReport') })
      }
      const bundle = assembleReportBundle(base)
      setReportBundle(bundle)
      appendAudit(
        'system',
        'report_ready',
        `${bundle.templateId} · chars=${bundle.markdown.length}`,
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      appendAudit('system', 'report_error', e instanceof Error ? e.message : String(e))
    } finally {
      setReportBusy(false)
    }
  }

  const copyAuditLog = async () => {
    if (!auditLogText) return
    try {
      await navigator.clipboard.writeText(auditLogText)
      appendAudit('human', 'audit_copy', `${auditLog.length} entries`)
      setCopyFlash(true)
      window.setTimeout(() => setCopyFlash(false), 1600)
    } catch {
      setError(t('aoCopyFail'))
    }
  }

  const sendFollowUp = async () => {
    if (!followUpDraft.trim() || followBusy) return
    const q = followUpDraft.trim()
    appendAudit('human', 'report_followup', q.slice(0, 240))
    setFollowBusy(true)
    setError('')
    try {
      const conversationStarted = followUps.some((t) => t.role === 'assistant') || !!result
      const scope = assessQuestionScope(q, workingDatasets, appLang, { conversationStarted })
      if (!scope.inScope) {
        const refused = answerUploadedDataQuestion({
          question: q,
          datasets: workingDatasets,
          lang: appLang,
          priorResult: result,
          conversationStarted,
        })
        const refusedAt = Date.now()
        const refusedTurns: AoFollowUpTurn[] = [
          ...followUps,
          { role: 'user', content: q, at: refusedAt },
          { role: 'assistant', content: refused.answer, at: refusedAt + 1 },
        ]
        setFollowUps(refusedTurns)
        setReportBundle(
          buildComprehensiveAoReport({
            mode,
            lang: appLang,
            datasets: workingDatasets,
            profiles: profiles.length ? profiles : buildDatasetTableProfiles(workingDatasets, appLang),
            result,
            followUps: refusedTurns,
            audit: auditLog,
            retrieveDetail: retrieveDetailForReport,
            questionId: selectedQuestionId,
          }),
        )
        appendAudit('system', 'report_followup_refused', t('aoOutOfScopeShort'))
        setFollowUpDraft('')
        return
      }

      const settings = loadSettings()
      const localReply = result
        ? followUpAlertOptimize({
            question: q,
            result,
            datasets: workingDatasets,
            lang: appLang,
            mode,
            conversationStarted: true,
          })
        : answerUploadedDataQuestion({
            question: q,
            datasets: workingDatasets,
            lang: appLang,
            conversationStarted,
          }).answer
      let reply: string = localReply
      if (settings.provider !== 'rules' && hasLlmCredentials(settings) && result) {
        try {
          const ctx = buildAoFollowUpContext({
            mode,
            result,
            datasets: workingDatasets,
            question: askDraft,
            lang: appLang,
          })
          reply = await runLlm({
            settings,
            lang: appLang,
            userPrompt: [aoGroundedAskPrompt(appLang), '', q].join('\n'),
            skillContext: '(alert-optimize grounded follow-up)',
            kbContext: ctx,
            priorMessages: followUps.slice(-8).map((m) => ({ role: m.role, content: m.content })),
          })
        } catch (llmErr) {
          reply = localReply
          appendAudit(
            'system',
            'report_followup_llm_fallback',
            llmErr instanceof Error ? llmErr.message : String(llmErr),
          )
        }
      }
      const answeredAt = Date.now()
      const nextTurns: AoFollowUpTurn[] = [
        ...followUps,
        { role: 'user', content: q, at: answeredAt },
        { role: 'assistant', content: reply, at: answeredAt + 1 },
      ]
      setFollowUps(nextTurns)
      const local =
        result || analyzeLocally({ datasets: workingDatasets, question: q, lang: appLang })
      setReportBundle(
        buildComprehensiveAoReport({
          mode,
          lang: appLang,
          datasets: workingDatasets,
          profiles: profiles.length ? profiles : buildDatasetTableProfiles(workingDatasets, appLang),
          result: local,
          followUps: nextTurns,
          audit: auditLog,
          retrieveDetail: retrieveDetailForReport,
          questionId: selectedQuestionId,
        }),
      )
      appendAudit('system', 'report_followup_answered', `chars=${reply.length}`)
      setFollowUpDraft('')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      appendAudit('system', 'report_followup_error', e instanceof Error ? e.message : String(e))
    } finally {
      setFollowBusy(false)
    }
  }

  const copyOutput = async () => {
    const text = reportBundle?.plainText || fullReport
    if (!text) {
      await generateFullReport()
      return
    }
    try {
      await navigator.clipboard.writeText(text)
      appendAudit('human', 'export_copy', `chars=${text.length}`)
      setCopyFlash(true)
      setTimeout(() => setCopyFlash(false), 1600)
    } catch {
      setError(t('aoCopyFail'))
    }
  }

  const downloadReportMd = () => {
    if (!fullReport || !reportBundle) return
    const blob = new Blob([fullReport], { type: 'text/markdown;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${reportBundle.fileStem}.md`
    a.click()
    URL.revokeObjectURL(a.href)
    appendAudit('human', 'export_download_md', a.download)
  }

  const downloadReportPdf = () => {
    if (!fullReport || !reportBundle) return
    const title = reportBundle.templateLabel
    const html = aoReportMarkdownToHtml(fullReport, title)
    const w = window.open('', '_blank')
    if (!w) {
      setError(t('aoPdfPopupBlocked'))
      appendAudit('system', 'export_pdf_blocked', 'popup')
      return
    }
    w.document.open()
    w.document.write(html)
    w.document.close()
    w.document.title = title
    window.setTimeout(() => {
      try {
        w.focus()
        w.print()
      } catch {
        /* user can print manually */
      }
    }, 250)
    appendAudit('human', 'export_pdf', reportBundle.fileStem)
  }

  const renderAssistantBody = (text: string) => {
    const blocks = text.split(/\n\n+/)
    return blocks.map((block, i) => {
      const lines = block.split('\n').map((l) => l.trimEnd())
      const isList = lines.some((l) => /^[-*]\s+/.test(l))
      if (isList) {
        const title = lines.find((l) => /^#{1,3}\s+/.test(l) || (!/^[-*]\s+/.test(l) && l.trim()))
        const items = lines.filter((l) => /^[-*]\s+/.test(l))
        return (
          <div key={i} className="ao-answer-block">
            {title && !/^[-*]\s+/.test(title) ? (
              <p
                className="ao-answer-heading"
                dangerouslySetInnerHTML={{
                  __html: title
                    .replace(/^#{1,3}\s+/, '')
                    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                    .replace(/`([^`]+)`/g, '<code>$1</code>'),
                }}
              />
            ) : null}
            <ul>
              {items.map((item, j) => (
                <li
                  key={j}
                  dangerouslySetInnerHTML={{
                    __html: item
                      .replace(/^[-*]\s+/, '')
                      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                      .replace(/`([^`]+)`/g, '<code>$1</code>'),
                  }}
                />
              ))}
            </ul>
          </div>
        )
      }
      return (
        <p
          key={i}
          dangerouslySetInnerHTML={{
            __html: block
              .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
              .replace(/`([^`]+)`/g, '<code>$1</code>'),
          }}
        />
      )
    })
  }

  return (
    <div className="alert-optimize-page">
      <header className="investigate-head">
        <div>
          <h2>{t('aoTitle')}</h2>
          <p className="sub">{t('aoSub')}</p>
          <div className="copilot-actions ao-head-actions">
            <button
              type="button"
              className="archive-btn primary-archive"
              disabled={running || askBusy || demoBusy || !canAnalysis}
              onClick={() => void startDemo()}
            >
              {t('aoDemoRun')}
            </button>
            <button
              type="button"
              className={`archive-btn${auditOpen ? ' on' : ''}`}
              aria-haspopup="dialog"
              aria-expanded={auditOpen}
              aria-controls="ao-audit-dialog"
              onClick={() => setAuditOpen(true)}
            >
              {t('aoAuditTitle')}
            </button>
          </div>
          {demoActive ? (
            <p className="ao-size-banner" role="status">
              {t('aoDemoNote')}
            </p>
          ) : null}
        </div>
      </header>

      <p className="ao-muted ao-limits-hint">{t('aoLimitsHint')}</p>
      {workingDatasets.length && exceedsAoSizeWarn(workingBytes) && !largeDataPending ? (
        <p className="ao-size-banner" role="status">
          {t('aoSizeBanner')
            .replace('{size}', formatAoBytes(workingBytes))
            .replace('{limit}', formatAoBytes(AO_SIZE_WARN_BYTES))}
        </p>
      ) : null}

      {sizeWarn ? (
        <section className="panel ao-size-warn" role="alertdialog" aria-labelledby="ao-size-warn-title">
          <h2 id="ao-size-warn-title">{t('aoSizeWarnTitle')}</h2>
          <p>
            {t('aoSizeWarnBody')
              .replace('{size}', formatAoBytes(sizeWarn.bytes))
              .replace('{limit}', formatAoBytes(AO_SIZE_WARN_BYTES))}
          </p>
          <p className="ao-muted">{t('aoSizeWarnHintCompress')}</p>
          <div className="copilot-actions">
            <button type="button" className="archive-btn primary-archive" onClick={() => void confirmSizeWarn()}>
              {t('aoSizeWarnContinue')}
            </button>
            <button type="button" className="archive-btn" onClick={dismissSizeWarn}>
              {t('aoSizeWarnRefine')}
            </button>
          </div>
        </section>
      ) : null}

      {largeDataPending ? (
        <section className="panel ao-compress" role="region" aria-labelledby="ao-compress-title">
          <h2 id="ao-compress-title">{t('aoCompressTitle')}</h2>
          <p>
            {t('aoCompressBody')
              .replace('{size}', formatAoBytes(workingBytes))
              .replace('{rows}', String(totalRowCount(workingDatasets).toLocaleString()))
              .replace('{limit}', formatAoBytes(AO_SIZE_WARN_BYTES))}
          </p>
          <p className="sub">{t('aoCompressSub')}</p>
          <div className="ao-compress-list">
            {compressOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="ao-compress-option"
                disabled={compressBusy}
                onClick={() => applyCompressOption(opt.id)}
              >
                <strong>{opt.label}</strong>
                <span className="ao-muted">{opt.detail}</span>
                <em className="ao-compress-effect">{opt.effectHint}</em>
              </button>
            ))}
          </div>
          {compressBusy ? <p className="ao-muted">{t('aoCompressWorking')}</p> : null}
        </section>
      ) : null}
      {compressNote && !largeDataPending ? (
        <section className="panel ao-compress-done">
          <p className="ao-muted ao-compress-note" role="status">
            {compressNote}
          </p>
          {compareChart ? (
            <>
              <h3 className="ao-charts-heading">{t('aoChartsCompress')}</h3>
              <ChartsGallery charts={[compareChart]} emptyLabel={t('aoNoCharts')} />
            </>
          ) : null}
        </section>
      ) : null}

      <section className="panel ao-ingest">
        <h2>{t('aoIngestTitle')}</h2>
        <p className="sub">{t('aoIngestSub')}</p>
        {!canAnalysis ? <p className="banner-warn">{t('accessDenied')}</p> : null}
        <div className="ao-ingest-methods">
          <div className="ao-method-card ao-method-file">
            <span className="ao-method-kicker">{t('aoMethodFile')}</span>
            <h3>{t('aoCsvUpload')}</h3>
            <p className="ao-muted ao-method-hint">{t('aoCsvMethodHint')}</p>
            <label className="ao-file-pick">
              <input
                type="file"
                accept=".csv,text/csv"
                multiple
                disabled={!canAnalysis}
                onChange={(e) => void onCsvFiles(e.target.files)}
              />
            </label>
          </div>
          <div className="ao-method-card ao-method-api">
            <span className="ao-method-kicker">{t('aoMethodApi')}</span>
            <h3>{t('aoFetchApi')}</h3>
            <p className="ao-muted ao-method-hint">{t('aoApiMethodHint')}</p>
            <div className="ao-api-drafts">
              {apiDrafts.map((draft, index) => (
                <div key={draft.id} className="ao-api-draft">
                  <div className="ao-api-draft-head">
                    <span>{t('aoApiUrl')}{apiDrafts.length > 1 ? ` ${index + 1}` : ''}</span>
                    {apiDrafts.length > 1 ? (
                      <button
                        type="button"
                        className="ao-api-remove"
                        onClick={() => setApiDrafts((prev) => prev.filter((d) => d.id !== draft.id))}
                      >
                        {t('aoRemove')}
                      </button>
                    ) : null}
                  </div>
                  <input
                    type="url"
                    value={draft.url}
                    placeholder="https://…"
                    onChange={(e) => patchApiDraft(draft.id, { url: e.target.value })}
                  />
                  <div className="ao-api-query">
                    <p className="ao-method-hint">{t('aoApiQueryTitle')}</p>
                    <div className="ao-api-query-grid">
                      <label className="ao-field">
                        <span>{t('aoApiDateFrom')}</span>
                        <input
                          type="date"
                          value={draft.dateFrom}
                          onChange={(e) => patchApiDraft(draft.id, { dateFrom: e.target.value })}
                        />
                      </label>
                      <label className="ao-field">
                        <span>{t('aoApiDateTo')}</span>
                        <input
                          type="date"
                          value={draft.dateTo}
                          onChange={(e) => patchApiDraft(draft.id, { dateTo: e.target.value })}
                        />
                      </label>
                    </div>
                    <label className="ao-field">
                      <span>{t('aoApiSymbol')}</span>
                      <input
                        type="text"
                        value={draft.symbol}
                        placeholder="XAUUSDT"
                        onChange={(e) => patchApiDraft(draft.id, { symbol: e.target.value })}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={draft.name}
                    placeholder={t('aoApiNamePh')}
                    onChange={(e) => patchApiDraft(draft.id, { name: e.target.value })}
                  />
                  <textarea
                    rows={3}
                    value={draft.headersJson}
                    onChange={(e) => patchApiDraft(draft.id, { headersJson: e.target.value })}
                    placeholder='{"Authorization":"Bearer …"}'
                    aria-label={t('aoApiHeaders')}
                  />
                  {draft.url.trim() ? (
                    <div className="ao-api-invite">
                      <p className="ao-muted">{t('aoApiInvite')}</p>
                      <label className="ao-field">
                        <span>{t('aoApiFrequency')}</span>
                        <select
                          className="ao-select"
                          value={draft.frequency}
                          onChange={(e) =>
                            patchApiDraft(draft.id, {
                              frequency: (e.target.value || '') as AoApiPullFrequency | '',
                            })
                          }
                        >
                          <option value="">{t('aoApiFrequencyUnset')}</option>
                          {AO_API_FREQUENCY_OPTIONS.map((o) => (
                            <option key={o.id} value={o.id}>
                              {appLang === 'en' ? o.en : o.zh}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="ao-field">
                        <span>{t('aoApiFieldFilter')}</span>
                        <textarea
                          rows={2}
                          value={draft.fieldFilter}
                          onChange={(e) =>
                            patchApiDraft(draft.id, {
                              fieldFilter: e.target.value,
                              fieldFilterConfirmed: false,
                            })
                          }
                          placeholder={t('aoApiFieldFilterPh')}
                        />
                      </label>
                      <label className="ao-api-confirm">
                        <input
                          type="checkbox"
                          checked={draft.fieldFilterConfirmed}
                          onChange={(e) =>
                            patchApiDraft(draft.id, { fieldFilterConfirmed: e.target.checked })
                          }
                        />
                        <span>
                          {draft.fieldFilter.trim()
                            ? t('aoApiFieldFilterConfirm')
                            : t('aoApiFieldFilterConfirmAll')}
                        </span>
                      </label>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    className="archive-btn"
                    disabled={
                      !draft.url.trim() ||
                      !draft.frequency ||
                      !draft.fieldFilterConfirmed ||
                      apiPullBusyId != null ||
                      !canAnalysis
                    }
                    onClick={() => void addApi(draft)}
                  >
                    {apiPullBusyId ? t('aoApiPulling') : t('aoFetchApi')}
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="ao-api-add"
                aria-label={t('aoApiAdd')}
                disabled={!canAnalysis}
                onClick={() => setApiDrafts((prev) => [...prev, blankApiDraft()])}
              >
                +
              </button>
            </div>
          </div>
        </div>
        {datasets.length ? (
          <ul className="ao-dataset-list">
            {datasets.map((d) => (
              <li key={d.id}>
                <strong>{d.name}</strong>
                <span className="ao-muted">
                  {' '}
                  · {d.kind} · {d.rowCount}×{d.columns.length} · {d.sourceLabel.slice(0, 48)}
                </span>
                <button type="button" className="archive-btn" onClick={() => removeDataset(d.id)}>
                  {t('aoRemove')}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ao-muted">{t('aoNoDatasets')}</p>
        )}
        {error && !running ? <p className="ao-error">{error}</p> : null}
      </section>

      {apiSources.length ? (
        <section className="panel ao-api-settings">
          <h2>{t('aoApiSettingsTitle')}</h2>
          <p className="sub">{t('aoApiSettingsSub')}</p>
          {apiSources.map((src) => (
            <article key={src.id} className="ao-api-source-card">
              <header>
                <h3>{src.name}</h3>
                <span className="ao-muted ao-break-url">{src.url}</span>
              </header>
              <div className="ao-api-query">
                <div className="ao-api-query-grid">
                  <label className="ao-field">
                    <span>{t('aoApiDateFrom')}</span>
                    <input
                      type="date"
                      value={src.dateFrom || ''}
                      onChange={(e) => patchApiSource(src.id, { dateFrom: e.target.value })}
                    />
                  </label>
                  <label className="ao-field">
                    <span>{t('aoApiDateTo')}</span>
                    <input
                      type="date"
                      value={src.dateTo || ''}
                      onChange={(e) => patchApiSource(src.id, { dateTo: e.target.value })}
                    />
                  </label>
                </div>
                <label className="ao-field">
                  <span>{t('aoApiSymbol')}</span>
                  <input
                    type="text"
                    value={src.symbol || ''}
                    placeholder="XAUUSDT"
                    onChange={(e) => patchApiSource(src.id, { symbol: e.target.value })}
                  />
                </label>
              </div>
              <label className="ao-field">
                <span>{t('aoApiFrequency')}</span>
                <select
                  className="ao-select"
                  value={src.frequency}
                  onChange={(e) =>
                    patchApiSource(src.id, {
                      frequency: (e.target.value || '') as AoApiPullFrequency | '',
                    })
                  }
                >
                  <option value="">{t('aoApiFrequencyUnset')}</option>
                  {AO_API_FREQUENCY_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {appLang === 'en' ? o.en : o.zh}
                    </option>
                  ))}
                </select>
              </label>
              <label className="ao-field">
                <span>{t('aoApiFieldFilter')}</span>
                <textarea
                  rows={2}
                  value={src.fieldFilter}
                  onChange={(e) =>
                    patchApiSource(src.id, {
                      fieldFilter: e.target.value,
                      fieldFilterConfirmed: false,
                    })
                  }
                  placeholder={t('aoApiFieldFilterPh')}
                />
              </label>
              {src.lastColumns?.length ? (
                <p className="ao-muted ao-api-cols">
                  {t('aoApiLastColumns')}: {src.lastColumns.slice(0, 16).join(', ')}
                  {src.lastColumns.length > 16 ? '…' : ''}
                </p>
              ) : null}
              <p className="ao-muted">
                {t('aoApiCurrent')
                  .replace('{freq}', aoApiFrequencyLabel(src.frequency, appLang))
                  .replace(
                    '{fields}',
                    src.fieldFilterConfirmed
                      ? src.fieldFilter.trim() || t('aoApiFieldsAll')
                      : t('aoApiFieldsUnconfirmed'),
                  )}
                {src.lastFetchedAt
                  ? ` · ${t('aoApiLastPull')}: ${new Date(src.lastFetchedAt).toLocaleString()}`
                  : ''}
                {src.lastError ? ` · ${src.lastError}` : ''}
              </p>
              <div className="copilot-actions">
                <button
                  type="button"
                  className="archive-btn"
                  disabled={!src.frequency || apiPullBusyId === src.id}
                  onClick={() => void saveApiSourceSettings(src.id, false)}
                >
                  {t('aoApiSaveSettings')}
                </button>
                <button
                  type="button"
                  className="archive-btn primary-archive"
                  disabled={!src.frequency || apiPullBusyId === src.id}
                  onClick={() => void saveApiSourceSettings(src.id, true)}
                >
                  {apiPullBusyId === src.id ? t('aoApiPulling') : t('aoApiSaveAndPull')}
                </button>
                <button
                  type="button"
                  className="archive-btn"
                  disabled={!apiSourceSettingsReady(src) || apiPullBusyId === src.id}
                  onClick={() =>
                    void ingestApiFromConfig(src, {
                      acceptLarge: false,
                      replaceDatasetId: src.datasetId,
                    })
                  }
                >
                  {t('aoApiPullNow')}
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {profiles.length ? (
        <section className="panel ao-profile">
          <h2>{t('aoProfileTitle')}</h2>
          <p className="sub">{t('aoProfileSub')}</p>
          {filteredDatasets ? (
            <p className="ao-muted">
              {t('aoRetrieveActive')
                .replace('{n}', String(enabledRetrieveCount))
                .replace(
                  '{rows}',
                  String(totalRowCount(filteredDatasets)),
                )}
            </p>
          ) : null}
          {profiles.map((p) => (
            <article key={p.datasetId} className="ao-profile-card">
              <header>
                <h3>{p.name}</h3>
                <span className="ao-muted">
                  {p.kind} · {p.purposeKind}
                </span>
              </header>
              <ul className="ao-readback">
                {p.summaryLines.map((line, i) => (
                  <li
                    key={i}
                    dangerouslySetInnerHTML={{
                      __html: line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'),
                    }}
                  />
                ))}
              </ul>
              <div className="ao-header-chips" aria-label={t('aoHeadersLabel')}>
                {p.headers.map((h) => (
                  <code key={h}>{h}</code>
                ))}
              </div>
              <div className="ao-row-preview">
                <h4>{t('aoPreviewTop')}</h4>
                <div className="ao-row-preview-scroll">
                  <table className="ao-row-preview-table">
                    <thead>
                      <tr>
                        {p.rowPreview.headers.map((h) => (
                          <th key={`t-${h}`}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {p.rowPreview.top.length ? (
                        p.rowPreview.top.map((row, ri) => (
                          <tr key={`top-${ri}`}>
                            {p.rowPreview.headers.map((h) => (
                              <td key={`t-${ri}-${h}`}>{row[h] ?? ''}</td>
                            ))}
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={Math.max(1, p.rowPreview.headers.length)} className="ao-muted">
                            {t('aoPreviewEmpty')}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <h4>{t('aoPreviewBottom')}</h4>
                <div className="ao-row-preview-scroll">
                  <table className="ao-row-preview-table">
                    <thead>
                      <tr>
                        {p.rowPreview.headers.map((h) => (
                          <th key={`b-${h}`}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {p.rowPreview.bottom.length ? (
                        p.rowPreview.bottom.map((row, ri) => (
                          <tr key={`bot-${ri}`}>
                            {p.rowPreview.headers.map((h) => (
                              <td key={`b-${ri}-${h}`}>{row[h] ?? ''}</td>
                            ))}
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={Math.max(1, p.rowPreview.headers.length)} className="ao-muted">
                            {t('aoPreviewEmpty')}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </article>
          ))}
          <h3 className="ao-charts-heading">{t('aoChartsProfile')}</h3>
          <ChartsGallery charts={stepCharts} emptyLabel={t('aoNoCharts')} />
          {compareChart ? (
            <>
              <h3 className="ao-charts-heading">{t('aoChartsStepCompare')}</h3>
              <ChartsGallery charts={[compareChart]} emptyLabel={t('aoNoCharts')} />
            </>
          ) : null}
        </section>
      ) : null}

      {datasets.length && !largeDataPending ? (
        <section className="panel ao-retrieve">
          <h2>{t('aoRetrieveTitle')}</h2>
          <p className="sub">{t('aoRetrieveSub')}</p>
          {retrieveSkipped ? (
            <p className="ao-muted">{t('aoRetrieveSkipped')}</p>
          ) : null}
          {retrieveConds.length ? (
            <div className="ao-retrieve-list">
              {retrieveConds.map((c) => (
                <div key={c.id} className={`ao-retrieve-row${c.enabled ? ' on' : ''}`}>
                  <label className="ao-retrieve-enable">
                    <input
                      type="checkbox"
                      checked={c.enabled}
                      onChange={(e) => patchCond(c.id, { enabled: e.target.checked })}
                      disabled={retrieveSkipped}
                    />
                    <strong>{c.column}</strong>
                  </label>
                  <select
                    className="ao-select ao-retrieve-op"
                    value={c.op}
                    disabled={retrieveSkipped}
                    onChange={(e) =>
                      patchCond(c.id, { op: e.target.value as RetrieveCondition['op'] })
                    }
                  >
                    {(
                      [
                        'eq',
                        'neq',
                        'contains',
                        'in',
                        'gt',
                        'gte',
                        'lt',
                        'lte',
                        'between',
                        'empty',
                        'not_empty',
                      ] as const
                    ).map((op) => (
                      <option key={op} value={op}>
                        {op}
                      </option>
                    ))}
                  </select>
                  {c.op !== 'empty' && c.op !== 'not_empty' ? (
                    <input
                      type="text"
                      list={c.suggestions?.length ? `${c.id}-sug` : undefined}
                      value={c.value}
                      disabled={retrieveSkipped}
                      onChange={(e) => patchCond(c.id, { value: e.target.value })}
                      placeholder={c.fieldKind}
                    />
                  ) : null}
                  {c.op === 'between' ? (
                    <input
                      type="text"
                      value={c.valueTo || ''}
                      disabled={retrieveSkipped}
                      onChange={(e) => patchCond(c.id, { valueTo: e.target.value })}
                      placeholder="to"
                    />
                  ) : null}
                  {c.suggestions?.length ? (
                    <datalist id={`${c.id}-sug`}>
                      {c.suggestions.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  ) : null}
                  {c.hint ? <span className="ao-muted ao-retrieve-hint">{c.hint}</span> : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="ao-muted">{t('aoRetrieveEmpty')}</p>
          )}
          <div className="copilot-actions">
            <button
              type="button"
              className="archive-btn primary-archive"
              onClick={applyRetrieve}
              disabled={!retrieveConds.length || retrieveSkipped}
            >
              {t('aoRetrieveApply')}
            </button>
            <button type="button" className="archive-btn" onClick={skipRetrieve}>
              {t('aoRetrieveSkip')}
            </button>
            <button type="button" className="archive-btn" onClick={resetRetrieve}>
              {t('aoRetrieveReset')}
            </button>
          </div>
          {filteredDatasets ? (
            <div className="ao-retrieve-full">
              <h3 className="ao-charts-heading">{t('aoRetrieveFullTable')}</h3>
              {filteredDatasets.map((ds) => (
                <div key={ds.id} className="ao-retrieve-full-block">
                  <p className="ao-muted">
                    {ds.name} · {ds.rowCount} × {ds.columns.length}
                  </p>
                  <div className="ao-row-preview-scroll">
                    <table className="ao-row-preview-table">
                      <thead>
                        <tr>
                          {ds.columns.map((h) => (
                            <th key={h}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {ds.rows.length ? (
                          ds.rows.map((row, ri) => (
                            <tr key={ri}>
                              {ds.columns.map((h) => (
                                <td key={`${ri}-${h}`}>{row[h] ?? ''}</td>
                              ))}
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={Math.max(1, ds.columns.length)} className="ao-muted">
                              {t('aoPreviewEmpty')}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
          {compareChart && filteredDatasets ? (
            <>
              <h3 className="ao-charts-heading">{t('aoChartsRetrieve')}</h3>
              <ChartsGallery charts={[compareChart]} emptyLabel={t('aoNoCharts')} />
            </>
          ) : null}
        </section>
      ) : null}

      {datasets.length && !largeDataPending ? (
        <section className="panel ao-ask">
          <h2>{t('aoAskTitle')}</h2>
          <p className="sub">
            {followUps.some((t) => t.role === 'assistant') ? t('aoAskContinueSub') : t('aoAskSub')}
          </p>
          {followUps.length ? (
            <div className="ao-followup-thread ao-ask-thread">
              {followUps.map((turn, i) => (
                <div key={`${turn.at}-${i}`} className={`ao-followup-turn ao-followup-${turn.role}`}>
                  <div className="ao-followup-role">
                    {turn.role === 'user' ? t('aoFollowUpYou') : t('aoFollowUpAssistant')}
                  </div>
                  <div className="ao-followup-body">
                    {turn.role === 'assistant' ? renderAssistantBody(turn.content) : <p>{turn.content}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
          {suggestedQuestions.length ? (
            <div className={`ao-suggest${followUps.length ? ' ao-suggest-follow' : ''}`}>
              <p className="ao-muted ao-suggest-label">
                {followUps.length ? t('aoSuggestMore') : t('aoSuggestTitle')}
              </p>
              <p className="ao-muted ao-suggest-map-hint">{t('aoSuggestTemplateHint')}</p>
              <div className="ao-suggest-catalog" role="list">
                {suggestedQuestions.map((s: AoSuggestedQuestion) => {
                  const active = selectedQuestionId === s.id
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`ao-suggest-card${active ? ' on' : ''}`}
                      role="listitem"
                      disabled={askBusy || running}
                      title={s.question}
                      onClick={() => void askAboutData(s.question, s.id)}
                    >
                      <strong>{s.label}</strong>
                      <span className="ao-suggest-template">{s.templateBlurb}</span>
                      <em className="ao-muted">{s.question.slice(0, 120)}{s.question.length > 120 ? '…' : ''}</em>
                    </button>
                  )
                })}
              </div>
              {selectedQuestionId ? (
                <p className="ao-muted ao-suggest-active">
                  {t('aoActiveQuestionTemplate')}:{' '}
                  <strong>
                    {suggestedQuestions.find((s) => s.id === selectedQuestionId)?.templateBlurb ||
                      selectedQuestionId}
                  </strong>
                  {followUps.some((turn) => turn.role === 'user') ? (
                    <> — {t('aoReportWillCustomize')}</>
                  ) : null}
                </p>
              ) : null}
            </div>
          ) : null}
          <textarea
            className="ao-question"
            rows={followUps.length ? 3 : 4}
            value={askDraft}
            onChange={(e) => setAskDraft(e.target.value)}
            placeholder={
              followUps.some((t) => t.role === 'assistant') ? t('aoAskContinuePh') : t('aoAskPh')
            }
            disabled={askBusy}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                void askAboutData()
              }
            }}
          />
          <div className="copilot-actions">
            <button
              type="button"
              className="archive-btn primary-archive"
              disabled={askBusy || running || !askDraft.trim()}
              onClick={() => void askAboutData()}
            >
              {askBusy
                ? t('aoAskSending')
                : followUps.some((turn) => turn.role === 'assistant')
                  ? t('aoContinueAsk')
                  : t('aoAskSend')}
            </button>
            <button
              type="button"
              className="archive-btn"
              disabled={askBusy || running || reportBusy || !workingDatasets.length}
              onClick={() => void generateFullReport()}
            >
              {reportBusy ? t('aoGenReportWorking') : t('aoGenReportDoneAsking')}
            </button>
          </div>
          <p className="ao-muted">{t('aoGenReportHint')}</p>
          {error && !result ? <p className="ao-error">{error}</p> : null}
        </section>
      ) : null}

      <section className={`panel thinking-panel${running ? ' thinking-live' : ''}`}>
        <h4>{t('aoLiveStatus')}</h4>
        <ol className="ao-steps">
          {steps.map((s) => (
            <li key={s.id} className="ao-step-box" data-state={s.state}>
              <span className="ao-step-mark">
                {s.state === 'done' ? '✓' : s.state === 'running' ? '…' : s.state === 'error' ? '!' : '○'}
              </span>
              <span>{s.label}</span>
              {s.detail ? <em className="ao-muted"> — {s.detail}</em> : null}
            </li>
          ))}
        </ol>
      </section>

      {fullReport ? (
        <section className="panel ao-output-frame">
          <h2>{t('aoOutputTitle')}</h2>
          <ReportDocument markdown={fullReport} />
        </section>
      ) : null}

      {result ? (
        <>
          <section className="panel ao-followup">
            <h2>{t('aoFollowUpTitle')}</h2>
            <p className="sub">{t('aoFollowUpSub')}</p>
            <textarea
              className="ao-question"
              rows={3}
              value={followUpDraft}
              onChange={(e) => setFollowUpDraft(e.target.value)}
              placeholder={t('aoFollowUpPh')}
              disabled={followBusy}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault()
                  void sendFollowUp()
                }
              }}
            />
            <div className="copilot-actions">
              <button
                type="button"
                className="archive-btn primary-archive"
                disabled={followBusy || !followUpDraft.trim()}
                onClick={() => void sendFollowUp()}
              >
                {followBusy ? t('aoFollowUpSending') : t('aoFollowUpSend')}
              </button>
            </div>
          </section>

          <section className="panel ao-export">
            <h2>{t('aoExportTitle')}</h2>
            <p className="sub">{t('aoExportIncludesFollowUp')}</p>
            {reportBundle ? (
              <p className="ao-muted">
                {t('aoReportTemplate')}: <strong>{reportBundle.templateLabel}</strong> (
                <code>{reportBundle.templateId}</code>)
                {reportBundle.customized ? ` · ${t('aoReportCustomized')}` : ''}
                {reportBundle.followUpThemes?.length
                  ? ` · ${reportBundle.followUpThemes.join(', ')}`
                  : ''}
              </p>
            ) : (
              <p className="ao-muted">{t('aoGenReportHint')}</p>
            )}
            <div className="copilot-actions">
              <button
                type="button"
                className="archive-btn primary-archive"
                disabled={reportBusy || !workingDatasets.length}
                onClick={() => void generateFullReport()}
              >
                {reportBusy ? t('aoGenReportWorking') : t('aoGenReport')}
              </button>
              <button
                type="button"
                className="archive-btn"
                disabled={!fullReport}
                onClick={() => void copyOutput()}
              >
                {copyFlash ? t('aoCopied') : t('aoCopy')}
              </button>
              <button
                type="button"
                className="archive-btn"
                disabled={!fullReport}
                onClick={downloadReportMd}
              >
                {t('aoDownloadMd')}
              </button>
              <button
                type="button"
                className="archive-btn"
                disabled={!fullReport}
                onClick={downloadReportPdf}
              >
                {t('aoDownloadPdf')}
              </button>
            </div>
          </section>
        </>
      ) : null}

      {!result && workingDatasets.length && !largeDataPending ? (
        <section className="panel ao-export">
          <h2>{t('aoExportTitle')}</h2>
          <p className="sub">{t('aoGenReportHint')}</p>
          {reportBundle ? (
            <p className="ao-muted">
              {t('aoReportTemplate')}: <strong>{reportBundle.templateLabel}</strong> (
              <code>{reportBundle.templateId}</code>)
              {reportBundle.customized ? ` · ${t('aoReportCustomized')}` : ''}
            </p>
          ) : null}
          <div className="copilot-actions">
            <button
              type="button"
              className="archive-btn primary-archive"
              disabled={reportBusy}
              onClick={() => void generateFullReport()}
            >
              {reportBusy ? t('aoGenReportWorking') : t('aoGenReport')}
            </button>
            <button
              type="button"
              className="archive-btn"
              disabled={!fullReport}
              onClick={() => void copyOutput()}
            >
              {copyFlash ? t('aoCopied') : t('aoCopy')}
            </button>
            <button type="button" className="archive-btn" disabled={!fullReport} onClick={downloadReportMd}>
              {t('aoDownloadMd')}
            </button>
            <button type="button" className="archive-btn" disabled={!fullReport} onClick={downloadReportPdf}>
              {t('aoDownloadPdf')}
            </button>
          </div>
        </section>
      ) : null}
      {auditOpen ? (
        <div className="ao-audit-backdrop" onClick={() => setAuditOpen(false)}>
          <section
            id="ao-audit-dialog"
            className="panel ao-audit ao-audit-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ao-audit-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ao-audit-dialog-head">
              <h3 id="ao-audit-title">{t('aoAuditTitle')}</h3>
              <button type="button" className="archive-btn" onClick={() => setAuditOpen(false)}>
                {t('menuClose')}
              </button>
            </div>
            <p className="sub">{t('aoAuditSub')}</p>
            <pre className="ao-audit-log" aria-live="polite">
              {auditLogText || t('aoAuditEmpty')}
            </pre>
            <div className="copilot-actions">
              <button
                type="button"
                className="archive-btn"
                disabled={!auditLog.length}
                onClick={() => void copyAuditLog()}
              >
                {copyFlash ? t('aoCopied') : t('aoAuditCopy')}
              </button>
              <button
                type="button"
                className="archive-btn"
                disabled={!auditLog.length}
                onClick={() => {
                  setAuditLog([
                    makeAoAuditEntry('human', 'audit_clear', `${auditLog.length} entries cleared`),
                  ])
                }}
              >
                {t('aoAuditClear')}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  )
}
