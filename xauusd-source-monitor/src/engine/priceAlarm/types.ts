export type AssetClass =
  | 'forex'
  | 'crypto'
  | 'commodity'
  | 'equity'
  | 'index'
  | 'unmatched'

export type SourceKind = 'exchange' | 'broker' | 'lp' | 'data_vendor' | 'aggregator'

/** Hytech Quote Hub distributor region (must match Hub console). */
export type QuoteHubRegion = 'London' | 'Hong Kong' | 'tokyo' | 'New York'

export interface QuoteHubRef {
  region: QuoteHubRegion
  /** Exact LP / source name in Quote Hub catalog */
  source: string
  /** Corner badge label — always "Quote Hub" */
  badge: 'Quote Hub'
}

export interface QuoteRow {
  symbol: string
  /**
   * Symbol with everything after the first `.` removed (无后缀商品).
   * Used for asset-class + peer-market matching.
   */
  baseSymbol: string
  bid: number
  ask: number
  /** Raw priceTime from API (e.g. 20261208061800) */
  priceTime: number | string
  /** Normalized ISO-ish or display string */
  priceTimeLabel: string
  /** Quote API ServerUno */
  serverUno?: number
  /** Catalog server_name for ServerUno */
  serverName?: string
}

export interface QuoteSourceMeta {
  id: string
  name: string
  nameZh: string
  kind: SourceKind
  /** Lower = more popular */
  popularity: number
  introEn: string
  introZh: string
  /** Public HTTP(S) quote endpoint template; empty if none */
  publicApi: string
  sessionHours: string
  closedWhen: string
  weekendHoliday: string
  feeTier: string
  quoteFrequency: string
  /** How we live-fetch mid when possible */
  liveFetch?: 'binance' | 'okx' | 'yahoo' | 'frankfurter' | 'none'
  symbolHint?: string
  /**
   * When set, this peer is a Hytech Quote Hub feed and must stay region-bound.
   * Non–Quote-Hub sources (Yahoo / Binance / …) leave this undefined.
   */
  quoteHub?: QuoteHubRef
}

/** Human-in-the-loop label for an active alarm (latest wins). */
export type AlarmFeedback = 'correct' | 'suspect' | 'wrong'

export interface SymbolConfig {
  /** `${serverUno}::${symbol}` when multi-server; else symbol */
  symbol: string
  assetClass: AssetClass
  /**
   * Official book type name from 无后缀商品 map (e.g. US Stock, 247 Product).
   * Shown in the monitor table; drives assetClass when present.
   */
  assetTypeName?: string | null
  /** Manual override of auto match; empty = unmatched / none */
  sourceId: string | null
  /**
   * Preferred failover walk order (source ids). When set, peers are tried in this
   * sequence (primary still forced first). Null/omit → catalog popularity.
   */
  sourceOrder?: string[] | null
  /** null = use global */
  thresholdPct: number | null
  /** null = use global ourStaleLagMinutes */
  ourStaleLagMinutes?: number | null
  /** null = use global marketStaleLagMinutes */
  marketStaleLagMinutes?: number | null
  notes: string
  /**
   * User dismissed active spread alarm.
   * Also set when latest feedback is `wrong` (false positive).
   */
  alarmDismissed: boolean
  /** Yellow review flag from initial large spread */
  needsReview: boolean
  /**
   * Latest human alarm label (正确 / 疑似 / 错误). Re-edits overwrite;
   * every change is also appended to op logs.
   */
  alarmFeedback?: AlarmFeedback | null
  /** ms epoch of the latest alarmFeedback edit */
  alarmFeedbackAt?: number | null
  /** Free-text reason under the 正确/疑似/错误 buttons */
  alarmFeedbackNote?: string | null
  serverUno?: number
  serverName?: string
}

export interface SpreadSample {
  at: number
  apiMid: number
  sourceMid: number | null
  spreadPct: number | null
  internalSpreadPct: number
  sourceId: string | null
  sourceError?: string
}

export interface ArchiveSnap {
  id: string
  fetchedAt: number
  apiUrl: string
  accepted: boolean
  reason?: string
  maxPriceTime: string
  rows: QuoteRow[]
}

export interface ServerCrawlResult {
  serverUno: number
  serverName: string
  ok: boolean
  rowCount: number
  error?: string
  /** Latest quote priceTime on this source (upload / feed clock). */
  maxPriceTime?: string
  /** When this agent last pulled this source (ms epoch). */
  pulledAt?: number
}

/** Colored strip shown after every crawl / paste / sample load. */
export interface ScanSummary {
  scannedAt: number
  symbolCount: number
  /** Quote API: bid/ask missing or ≤0 */
  noPriceCount: number
  /** Quote API: priceTime empty / unchanged vs prior */
  notUpdatedCount: number
  /** Peer/友商: no usable live market mid (filled after live refresh) */
  peerNoPriceCount?: number
  /**
   * Peer/友商 context: API priceTime far behind scan while a peer mid exists
   * (stale quote compared to live market).
   */
  peerNotUpdatedCount?: number
  serverCount: number
  healthyServerCount: number
  unhealthyServerCount: number
  unhealthyServers: Array<{
    serverUno: number
    serverName: string
    rowCount: number
    error?: string
    maxPriceTime?: string
    pulledAt?: number
  }>
  maxPriceTime: string
}

export type ScanLogSource = 'crawl' | 'paste' | 'sample' | 'force'

/** Durable scan history (slim — summary only, no full quote rows). */
export interface ScanLogEntry {
  id: string
  at: number
  source: ScanLogSource
  apiUrl: string
  accepted: boolean
  reason?: string
  summary: ScanSummary
}

/** Spread / 价差 history — run summary or per-symbol breach. */
export interface SpreadLogEntry {
  id: string
  at: number
  kind: 'run' | 'breach'
  /** Present on run */
  checked?: number
  breachCount?: number
  thresholdPct?: number
  /** Present on breach */
  key?: string
  symbol?: string
  serverUno?: number
  serverName?: string
  bid?: number
  ask?: number
  priceTime?: string
  internalSpreadPct?: number
  vsSourceSpreadPct?: number | null
  sourceId?: string | null
  sourceMid?: number | null
  /**
   * Peers walked for this symbol (failover): sourceId + mid/spread/error.
   * Used so the final alert can list every compared 友商源.
   */
  comparedSources?: Array<{
    sourceId: string
    mid?: number | null
    spreadPct?: number | null
    error?: string
    name?: string
  }>
  trigger?: 'internal' | 'vs_source' | 'both'
  note?: string
}

/**
 * Independent desk event streams. Entries from the same cycle share one `at`
 * so pull / compare / alert / source_switch / manual can be correlated.
 */
export type OpLogStream = 'pull' | 'compare' | 'alert' | 'source_switch' | 'manual'

export interface OpLogEntry {
  id: string
  /** Shared batch timestamp (ms) across streams for one cycle */
  at: number
  stream: OpLogStream
  /** Machine-readable action, e.g. desk_pull / mid_compare / lark_push */
  action: string
  /** Short human detail (zh on desk) */
  detail: string
  symbol?: string
  key?: string
  serverUno?: number
  serverName?: string
  sourceId?: string | null
  fromSourceId?: string | null
  toSourceId?: string | null
  meta?: Record<string, string | number | boolean | null | undefined>
}

export interface PriceAlarmState {
  /** Base URL or template with {serverUno} / ServerUno= */
  apiUrl: string
  /** Crawl every catalog ServerUno (default true) — used when crawlServerNames is empty */
  crawlAllServers: boolean
  /**
   * Candidate server_name values for on-demand pull.
   * Empty → pull all catalog servers (整点/默认全量).
   */
  crawlServerNames: string[]
  /**
   * When true and apiUrl is set, desk auto-pulls all mapped servers at each
   * Asia/Singapore hour, runs peer compare, and pushes anomalies to Lark.
   */
  hourlyAutoPull: boolean
  globalThresholdPct: number
  /**
   * Our Quote API priceTime lag vs scan (minutes) → 我方价格未更新.
   * Default 15.
   */
  ourStaleLagMinutes: number
  /**
   * |our priceTime − market priceTime| (minutes) → 市场价格未更新.
   * Default 15.
   */
  marketStaleLagMinutes: number
  lastAcceptedMaxPriceTime: string | null
  configs: Record<string, SymbolConfig>
  archive: ArchiveSnap[]
  lastLive: QuoteRow[] | null
  lastLiveAt: number | null
  staleAlarm: boolean
  staleAlarmDismissed: boolean
  lastServerResults?: ServerCrawlResult[]
  /** Latest post-scan stats strip */
  lastScanSummary?: ScanSummary | null
  scanLogs?: ScanLogEntry[]
  spreadLogs?: SpreadLogEntry[]
  /** Independent streams: pull / compare / alert / source_switch / manual */
  opLogs?: OpLogEntry[]
}
