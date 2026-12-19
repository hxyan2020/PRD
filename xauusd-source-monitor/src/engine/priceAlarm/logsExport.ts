/**
 * Filter + export Price Alarm logs (op / spread / scan) for ops review.
 * Times are interpreted in Asia/Singapore (SGT).
 */
import type {
  AlarmFeedback,
  AssetClass,
  OpLogEntry,
  OpLogStream,
  ScanLogEntry,
  SpreadLogEntry,
  SymbolConfig,
} from './types'
import { lookupSymbolAssetType } from './symbolAssetTypes'
import { downloadCsv, csvEscape } from './monitorCsv'
import { exportLogsJson } from './logs'
import { serverBrandOf, serverRegionOf } from './quoteServers'

export type LogsAlarmTypeFilter =
  | 'all'
  | 'alert'
  | 'compare'
  | 'pull'
  | 'source_switch'
  | 'manual'
  | 'feedback'
  | 'spread_breach'
  | 'spread_run'
  | 'scan'

export type LogsExportFilters = {
  /** Inclusive YYYY-MM-DD in SGT */
  dateFrom: string
  dateTo: string
  /** Optional HH:mm in SGT (empty = no bound) */
  timeFrom: string
  timeTo: string
  /** Substring match on symbol / key / detail */
  symbol: string
  /** Mid-spread % bounds (empty = open) */
  spreadMin: string
  spreadMax: string
  alarmType: LogsAlarmTypeFilter
  /** Asset/book region (US / HK / FX / …) or empty */
  region: string
  /** Book type name substring or exact class */
  assetType: string
  /** Trading brand from Server↔Brand map (Vantage / Infinox / …) or empty */
  brand: string
  /** Server geography (New York / Hong Kong / London / …) or empty */
  serverRegion: string
  /** Limit streams when exporting op logs; empty = all streams */
  streams: OpLogStream[] | 'all'
}

export type FlatLogRow = {
  id: string
  at: number
  kind: 'op' | 'spread' | 'scan'
  stream: string
  action: string
  symbol: string
  key: string
  detail: string
  spreadPct: number | null
  thresholdPct: number | null
  trigger: string
  assetType: string
  assetClass: string
  region: string
  brand: string
  serverRegion: string
  feedback: string
  sourceId: string
  server: string
  accepted: string
}

export const DEFAULT_LOGS_EXPORT_FILTERS: LogsExportFilters = {
  dateFrom: '',
  dateTo: '',
  timeFrom: '',
  timeTo: '',
  symbol: '',
  spreadMin: '',
  spreadMax: '',
  alarmType: 'all',
  region: '',
  assetType: '',
  brand: '',
  serverRegion: '',
  streams: 'all',
}

/**
 * Trading brand for a server.
 * Prefer ops Server↔Brand map (Vantage / Infinox / …); fall back to serverName.
 */
export function brandOf(
  serverName?: string | null,
  serverUno?: number | null,
  serverLabel?: string | null,
): string {
  const mapped = serverBrandOf(serverUno, serverName)
  if (mapped) return mapped
  const n = (serverName || '').trim()
  if (n) return n
  const fromLabel = (serverLabel || '').split('·').pop()?.trim() || ''
  if (fromLabel && !/^\d+$/.test(fromLabel)) {
    const fromMapped = serverBrandOf(null, fromLabel)
    if (fromMapped) return fromMapped
    return fromLabel
  }
  return serverUno != null && Number.isFinite(serverUno) ? String(serverUno) : ''
}

/** Server geography from ops map (New York / Hong Kong / …). */
export function serverRegionLabelOf(
  serverName?: string | null,
  serverUno?: number | null,
  serverLabel?: string | null,
): string {
  const mapped = serverRegionOf(serverUno, serverName)
  if (mapped) return mapped
  const fromLabel = (serverLabel || '').split('·').pop()?.trim() || ''
  if (fromLabel) return serverRegionOf(null, fromLabel)
  return ''
}

const SGT = 'Asia/Singapore'

function sgtParts(ms: number): { date: string; hm: string } {
  const d = new Date(ms)
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: SGT,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
  const hm = new Intl.DateTimeFormat('en-GB', {
    timeZone: SGT,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d)
  return { date, hm }
}

/** Derive region label from official book type / class. */
export function regionFromAssetType(typeName: string | null | undefined, ac?: AssetClass): string {
  const t = (typeName || '').trim()
  const lower = t.toLowerCase()
  if (/^us\b|245 us|247 product/i.test(t) || lower.includes('us stock')) return 'US'
  if (/hk\s*stock/i.test(t)) return 'HK'
  if (/eu\s*stock/i.test(t)) return 'EU'
  if (/uk\s*stock/i.test(t)) return 'UK'
  if (/au\s*stock/i.test(t)) return 'AU'
  if (/jp\s*stock/i.test(t)) return 'JP'
  if (/kr\s*stock/i.test(t)) return 'KR'
  if (/uae\s*stock/i.test(t)) return 'UAE'
  if (/stock/i.test(t) && !ac) return 'Equity'
  if (ac === 'forex' || lower === 'forex') return 'FX'
  if (ac === 'crypto' || lower.includes('crypto')) return 'Crypto'
  if (ac === 'commodity' || /gold|silver|metal|oil|commodity/i.test(t)) return 'Commodity'
  if (ac === 'index' || lower === 'index') return 'Index'
  if (ac === 'equity') return 'Equity'
  return t ? 'Other' : ''
}

function enrichSymbol(
  symbolOrKey: string | undefined,
  configs: Record<string, SymbolConfig>,
): {
  assetType: string
  assetClass: string
  region: string
  feedback: string
  brand: string
  serverRegion: string
  serverName: string
  serverUno?: number
} {
  const raw = (symbolOrKey || '').trim()
  if (!raw) {
    return {
      assetType: '',
      assetClass: '',
      region: '',
      feedback: '',
      brand: '',
      serverRegion: '',
      serverName: '',
    }
  }
  const cfg =
    configs[raw] ||
    Object.values(configs).find((c) => c.symbol === raw || raw.endsWith(`::${c.symbol}`))
  const bare = raw.includes('::') ? raw.split('::').pop() || raw : raw
  const catalog = lookupSymbolAssetType(bare)
  const typeName = cfg?.assetTypeName || catalog?.typeName || ''
  const ac = (cfg?.assetClass || catalog?.assetClass || '') as AssetClass | ''
  const feedback = (cfg?.alarmFeedback as AlarmFeedback | null | undefined) || null
  const serverName = cfg?.serverName || ''
  const serverUno = cfg?.serverUno
  return {
    assetType: typeName || (ac && ac !== 'unmatched' ? ac : ''),
    assetClass: ac || '',
    region: regionFromAssetType(typeName, ac || undefined),
    feedback: feedback || '',
    brand: brandOf(serverName, serverUno),
    serverRegion: serverRegionLabelOf(serverName, serverUno),
    serverName,
    serverUno,
  }
}

export function flattenLogs(args: {
  opLogs: OpLogEntry[]
  spreadLogs: SpreadLogEntry[]
  scanLogs: ScanLogEntry[]
  configs: Record<string, SymbolConfig>
}): FlatLogRow[] {
  const rows: FlatLogRow[] = []
  for (const e of args.opLogs || []) {
    const en = enrichSymbol(e.key || e.symbol, args.configs)
    const serverLabel =
      e.serverUno != null
        ? `${e.serverUno}${e.serverName ? ` · ${e.serverName}` : ''}`
        : e.serverName || ''
    const brand = brandOf(e.serverName || en.serverName, e.serverUno ?? en.serverUno, serverLabel)
    const serverRegion = serverRegionLabelOf(
      e.serverName || en.serverName,
      e.serverUno ?? en.serverUno,
      serverLabel,
    )
    rows.push({
      id: e.id,
      at: e.at,
      kind: 'op',
      stream: e.stream,
      action: e.action,
      symbol: e.symbol || '',
      key: e.key || '',
      detail: e.detail || '',
      spreadPct:
        typeof e.meta?.spreadPct === 'number'
          ? e.meta.spreadPct
          : typeof e.meta?.vsSourceSpreadPct === 'number'
            ? e.meta.vsSourceSpreadPct
            : null,
      thresholdPct: typeof e.meta?.thresholdPct === 'number' ? e.meta.thresholdPct : null,
      trigger: String(e.meta?.trigger || ''),
      assetType: en.assetType,
      assetClass: en.assetClass,
      region: en.region,
      brand,
      serverRegion,
      feedback:
        typeof e.meta?.alarmFeedback === 'string'
          ? e.meta.alarmFeedback
          : en.feedback,
      sourceId: e.sourceId || e.toSourceId || '',
      server: serverLabel,
      accepted: '',
    })
  }
  for (const e of args.spreadLogs || []) {
    const en = enrichSymbol(e.key || e.symbol, args.configs)
    const serverLabel =
      e.serverUno != null
        ? `${e.serverUno}${e.serverName ? ` · ${e.serverName}` : ''}`
        : e.serverName || ''
    const brand = brandOf(e.serverName || en.serverName, e.serverUno ?? en.serverUno, serverLabel)
    const serverRegion = serverRegionLabelOf(
      e.serverName || en.serverName,
      e.serverUno ?? en.serverUno,
      serverLabel,
    )
    rows.push({
      id: e.id,
      at: e.at,
      kind: 'spread',
      stream: 'spread',
      action: e.kind,
      symbol: e.symbol || '',
      key: e.key || '',
      detail:
        e.kind === 'run'
          ? `checked ${e.checked ?? 0} · breaches ${e.breachCount ?? 0}`
          : e.note || e.trigger || '',
      spreadPct: e.vsSourceSpreadPct ?? e.internalSpreadPct ?? null,
      thresholdPct: e.thresholdPct ?? null,
      trigger: e.trigger || '',
      assetType: en.assetType,
      assetClass: en.assetClass,
      region: en.region,
      brand,
      serverRegion,
      feedback: en.feedback,
      sourceId: e.sourceId || '',
      server: serverLabel,
      accepted: '',
    })
  }
  for (const e of args.scanLogs || []) {
    rows.push({
      id: e.id,
      at: e.at,
      kind: 'scan',
      stream: 'scan',
      action: e.source,
      symbol: '',
      key: '',
      detail: e.reason || `symbols ${e.summary?.symbolCount ?? 0}`,
      spreadPct: null,
      thresholdPct: null,
      trigger: '',
      assetType: '',
      assetClass: '',
      region: '',
      brand: '',
      serverRegion: '',
      feedback: '',
      sourceId: '',
      server: '',
      accepted: e.accepted ? 'Y' : 'N',
    })
  }
  return rows.sort((a, b) => b.at - a.at)
}

function parseNum(s: string): number | null {
  const t = s.trim()
  if (!t) return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

function matchesAlarmType(row: FlatLogRow, alarmType: LogsAlarmTypeFilter): boolean {
  if (alarmType === 'all') return true
  if (alarmType === 'feedback') {
    return row.action === 'alarm_feedback' || Boolean(row.feedback)
  }
  if (alarmType === 'spread_breach') return row.kind === 'spread' && row.action === 'breach'
  if (alarmType === 'spread_run') return row.kind === 'spread' && row.action === 'run'
  if (alarmType === 'scan') return row.kind === 'scan'
  if (alarmType === 'alert') return row.stream === 'alert'
  if (alarmType === 'compare') return row.stream === 'compare'
  if (alarmType === 'pull') return row.stream === 'pull'
  if (alarmType === 'source_switch') return row.stream === 'source_switch'
  if (alarmType === 'manual') return row.stream === 'manual'
  return true
}

export function filterFlatLogs(rows: FlatLogRow[], f: LogsExportFilters): FlatLogRow[] {
  const symQ = f.symbol.trim().toUpperCase()
  const regionQ = f.region.trim().toUpperCase()
  const typeQ = f.assetType.trim().toUpperCase()
  const brandQ = f.brand.trim().toUpperCase()
  const serverRegionQ = f.serverRegion.trim().toUpperCase()
  const spreadMin = parseNum(f.spreadMin)
  const spreadMax = parseNum(f.spreadMax)
  const timeFrom = f.timeFrom.trim()
  const timeTo = f.timeTo.trim()

  return rows.filter((row) => {
    const { date, hm } = sgtParts(row.at)
    if (f.dateFrom && date < f.dateFrom) return false
    if (f.dateTo && date > f.dateTo) return false
    if (timeFrom && hm < timeFrom) return false
    if (timeTo && hm > timeTo) return false

    if (symQ) {
      const hay = `${row.symbol} ${row.key} ${row.detail}`.toUpperCase()
      if (!hay.includes(symQ)) return false
    }

    if (spreadMin != null || spreadMax != null) {
      if (row.spreadPct == null || !Number.isFinite(row.spreadPct)) return false
      if (spreadMin != null && row.spreadPct < spreadMin) return false
      if (spreadMax != null && row.spreadPct > spreadMax) return false
    }

    if (!matchesAlarmType(row, f.alarmType)) return false

    if (f.streams !== 'all' && row.kind === 'op') {
      if (!f.streams.includes(row.stream as OpLogStream)) return false
    }

    if (regionQ && row.region.toUpperCase() !== regionQ && !row.region.toUpperCase().includes(regionQ)) {
      return false
    }

    if (typeQ) {
      const hay = `${row.assetType} ${row.assetClass}`.toUpperCase()
      if (!hay.includes(typeQ)) return false
    }

    if (brandQ) {
      const hay = `${row.brand} ${row.server}`.toUpperCase()
      if (row.brand.toUpperCase() !== brandQ && !hay.includes(brandQ)) return false
    }

    if (serverRegionQ) {
      const hay = row.serverRegion.toUpperCase()
      if (hay !== serverRegionQ && !hay.includes(serverRegionQ)) return false
    }

    return true
  })
}

const FLAT_CSV_KEYS: (keyof FlatLogRow)[] = [
  'id',
  'at',
  'kind',
  'stream',
  'action',
  'symbol',
  'key',
  'detail',
  'spreadPct',
  'thresholdPct',
  'trigger',
  'assetType',
  'assetClass',
  'region',
  'brand',
  'serverRegion',
  'feedback',
  'sourceId',
  'server',
  'accepted',
]

export function flatLogsToCsv(rows: FlatLogRow[]): string {
  const headers = [
    'id',
    'at_sgt',
    'at_iso',
    'kind',
    'stream',
    'action',
    'symbol',
    'key',
    'detail',
    'spread_pct',
    'threshold_pct',
    'trigger',
    'asset_type',
    'asset_class',
    'region',
    'brand',
    'server_region',
    'feedback',
    'source_id',
    'server',
    'accepted',
  ]
  const body = rows.map((r) => {
    const { date, hm } = sgtParts(r.at)
    const cells = [
      r.id,
      `${date} ${hm} SGT`,
      new Date(r.at).toISOString(),
      r.kind,
      r.stream,
      r.action,
      r.symbol,
      r.key,
      r.detail,
      r.spreadPct != null ? String(r.spreadPct) : '',
      r.thresholdPct != null ? String(r.thresholdPct) : '',
      r.trigger,
      r.assetType,
      r.assetClass,
      r.region,
      r.brand,
      r.serverRegion,
      r.feedback,
      r.sourceId,
      r.server,
      r.accepted,
    ]
    return cells.map(csvEscape).join(',')
  })
  return `\uFEFF${[headers.join(','), ...body].join('\r\n')}\r\n`
}

export function exportFilteredLogsCsv(rows: FlatLogRow[], filename?: string): void {
  const name =
    filename ||
    `price-alarm-logs-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.csv`
  downloadCsv(flatLogsToCsv(rows), name)
}

export function exportFilteredLogsJson(
  payload: {
    exportedAt: string
    filters: LogsExportFilters
    rows: FlatLogRow[]
    opLogs: OpLogEntry[]
    spreadLogs: SpreadLogEntry[]
    scanLogs: ScanLogEntry[]
  },
  filename?: string,
): void {
  const name =
    filename ||
    `price-alarm-logs-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`
  exportLogsJson(payload, name)
}

export function uniqueRegions(rows: FlatLogRow[]): string[] {
  return [...new Set(rows.map((r) => r.region).filter(Boolean))].sort()
}

export function uniqueAssetTypes(rows: FlatLogRow[]): string[] {
  return [...new Set(rows.map((r) => r.assetType).filter(Boolean))].sort()
}

export function uniqueBrands(rows: FlatLogRow[]): string[] {
  return [...new Set(rows.map((r) => r.brand).filter(Boolean))].sort()
}

export function uniqueServerRegions(rows: FlatLogRow[]): string[] {
  return [...new Set(rows.map((r) => r.serverRegion).filter(Boolean))].sort()
}

/** Exported for tests — keep FLAT_CSV_KEYS referenced. */
export function flatLogFieldCount(): number {
  return FLAT_CSV_KEYS.length
}
