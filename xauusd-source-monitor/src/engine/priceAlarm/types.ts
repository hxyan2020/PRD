export type AssetClass =
  | 'forex'
  | 'crypto'
  | 'commodity'
  | 'equity'
  | 'index'
  | 'unmatched'

export type SourceKind = 'exchange' | 'broker' | 'lp' | 'data_vendor' | 'aggregator'

export interface QuoteRow {
  symbol: string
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
}

export interface SymbolConfig {
  /** `${serverUno}::${symbol}` when multi-server; else symbol */
  symbol: string
  assetClass: AssetClass
  /** Manual override of auto match; empty = unmatched / none */
  sourceId: string | null
  /** null = use global */
  thresholdPct: number | null
  notes: string
  /** User dismissed active spread alarm */
  alarmDismissed: boolean
  /** Yellow review flag from initial large spread */
  needsReview: boolean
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
  maxPriceTime?: string
}

export interface PriceAlarmState {
  /** Base URL or template with {serverUno} / ServerUno= */
  apiUrl: string
  /** Crawl every catalog ServerUno (default true) */
  crawlAllServers: boolean
  globalThresholdPct: number
  lastAcceptedMaxPriceTime: string | null
  configs: Record<string, SymbolConfig>
  archive: ArchiveSnap[]
  lastLive: QuoteRow[] | null
  lastLiveAt: number | null
  staleAlarm: boolean
  staleAlarmDismissed: boolean
  lastServerResults?: ServerCrawlResult[]
}
