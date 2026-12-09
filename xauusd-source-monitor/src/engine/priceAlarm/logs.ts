import type {
  ScanLogEntry,
  ScanLogSource,
  ScanSummary,
  SpreadLogEntry,
} from './types'

export const SCAN_LOG_MAX = 120
export const SPREAD_LOG_MAX = 400

function rid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function makeScanLog(opts: {
  at: number
  source: ScanLogSource
  apiUrl: string
  accepted: boolean
  reason?: string
  summary: ScanSummary
}): ScanLogEntry {
  return {
    id: rid('scan'),
    at: opts.at,
    source: opts.source,
    apiUrl: opts.apiUrl,
    accepted: opts.accepted,
    reason: opts.reason,
    summary: opts.summary,
  }
}

export function makeSpreadRunLog(opts: {
  at: number
  checked: number
  breachCount: number
  thresholdPct: number
}): SpreadLogEntry {
  return {
    id: rid('spr'),
    at: opts.at,
    kind: 'run',
    checked: opts.checked,
    breachCount: opts.breachCount,
    thresholdPct: opts.thresholdPct,
  }
}

export function makeSpreadBreachLog(opts: {
  at: number
  key: string
  symbol: string
  serverUno?: number
  serverName?: string
  bid: number
  ask: number
  priceTime: string
  internalSpreadPct: number
  vsSourceSpreadPct: number | null
  sourceId: string | null
  sourceMid: number | null
  thresholdPct: number
  trigger: 'internal' | 'vs_source' | 'both'
  note?: string
  comparedSources?: SpreadLogEntry['comparedSources']
}): SpreadLogEntry {
  return {
    id: rid('spb'),
    at: opts.at,
    kind: 'breach',
    key: opts.key,
    symbol: opts.symbol,
    serverUno: opts.serverUno,
    serverName: opts.serverName,
    bid: opts.bid,
    ask: opts.ask,
    priceTime: opts.priceTime,
    internalSpreadPct: opts.internalSpreadPct,
    vsSourceSpreadPct: opts.vsSourceSpreadPct,
    sourceId: opts.sourceId,
    sourceMid: opts.sourceMid,
    thresholdPct: opts.thresholdPct,
    trigger: opts.trigger,
    note: opts.note,
    ...(opts.comparedSources?.length ? { comparedSources: opts.comparedSources } : {}),
  }
}

export function prependScanLog(
  logs: ScanLogEntry[] | undefined,
  entry: ScanLogEntry,
): ScanLogEntry[] {
  return [entry, ...(logs || [])].slice(0, SCAN_LOG_MAX)
}

export function prependSpreadLogs(
  logs: SpreadLogEntry[] | undefined,
  entries: SpreadLogEntry[],
): SpreadLogEntry[] {
  if (!entries.length) return logs || []
  return [...entries, ...(logs || [])].slice(0, SPREAD_LOG_MAX)
}

export function exportLogsJson(payload: unknown, filename: string): void {
  if (typeof document === 'undefined') return
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
