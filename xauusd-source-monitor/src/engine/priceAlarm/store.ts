import { bareSymbol, classifyAsset, matchSymbol } from './assetClass'
import { lookupSymbolAssetType } from './symbolAssetTypes'
import { syncBareGroupConfigs } from './bareGroup'
import { configKeyForRow } from './crawlServers'
import { DEFAULT_QUOTE_BASE, serverNameOf } from './quoteServers'
import { staleLagMinutesToMs } from './parseQuoteApi'
import { suggestSourceId } from './quoteSources'
import type { ArchiveSnap, PriceAlarmState, QuoteRow, SymbolConfig } from './types'

/** Fill baseSymbol + catalog serverName on rows restored from older localStorage / archive. */
export function hydrateQuoteRow(r: QuoteRow): QuoteRow {
  const serverUno = r.serverUno
  return {
    ...r,
    baseSymbol: bareSymbol(r.symbol) || r.baseSymbol || r.symbol,
    serverName:
      serverUno != null && Number.isFinite(serverUno) ? serverNameOf(serverUno) : r.serverName,
  }
}

const KEY = 'cfd-desk-price-alarm-v1'
const ARCHIVE_MAX = 48

export const DEFAULT_THRESHOLD_PCT = 5
/** Default minutes for our / market priceTime stale alarms. */
export const DEFAULT_STALE_LAG_MINUTES = 15

function clampStaleMinutes(n: unknown, fallback = DEFAULT_STALE_LAG_MINUTES): number {
  const v = Number(n)
  if (!Number.isFinite(v) || v <= 0) return fallback
  return Math.min(24 * 60, Math.max(1, Math.round(v)))
}

/** Per-symbol override or global minutes → ms for our priceTime stale checks. */
export function ourStaleLagMsFor(
  cfg: SymbolConfig | undefined,
  globalMinutes: number,
): number {
  const m = cfg?.ourStaleLagMinutes
  if (m != null && Number.isFinite(m) && m > 0) return staleLagMinutesToMs(m)
  return staleLagMinutesToMs(globalMinutes)
}

/** Per-symbol override or global minutes → ms for market priceTime stale checks. */
export function marketStaleLagMsFor(
  cfg: SymbolConfig | undefined,
  globalMinutes: number,
): number {
  const m = cfg?.marketStaleLagMinutes
  if (m != null && Number.isFinite(m) && m > 0) return staleLagMinutesToMs(m)
  return staleLagMinutesToMs(globalMinutes)
}

export function defaultState(): PriceAlarmState {
  return {
    apiUrl: DEFAULT_QUOTE_BASE,
    crawlAllServers: true,
    crawlServerNames: [],
    hourlyAutoPull: true,
    globalThresholdPct: DEFAULT_THRESHOLD_PCT,
    ourStaleLagMinutes: DEFAULT_STALE_LAG_MINUTES,
    marketStaleLagMinutes: DEFAULT_STALE_LAG_MINUTES,
    lastAcceptedMaxPriceTime: null,
    configs: {},
    archive: [],
    lastLive: null,
    lastLiveAt: null,
    staleAlarm: false,
    staleAlarmDismissed: false,
    lastServerResults: [],
    lastScanSummary: null,
    scanLogs: [],
    spreadLogs: [],
    opLogs: [],
  }
}

/**
 * Session live snapshot fields — filled only after Pull API / JSON paste / sample
 * in this page lifetime. Never restore on reload (no auto-fill / auto peer fetch).
 */
const SESSION_LIVE_RESET: Pick<
  PriceAlarmState,
  | 'lastLive'
  | 'lastLiveAt'
  | 'lastServerResults'
  | 'lastScanSummary'
  | 'staleAlarm'
  | 'staleAlarmDismissed'
> = {
  lastLive: null,
  lastLiveAt: null,
  lastServerResults: [],
  lastScanSummary: null,
  staleAlarm: false,
  staleAlarmDismissed: false,
}

export function loadState(): PriceAlarmState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw) as PriceAlarmState
    const archive = (parsed.archive || []).map((a) => ({
      ...a,
      rows: (a.rows || []).map(hydrateQuoteRow),
    }))
    return {
      ...defaultState(),
      ...parsed,
      crawlServerNames: Array.isArray(parsed.crawlServerNames)
        ? parsed.crawlServerNames.map(String).filter(Boolean)
        : [],
      // Empty candidates ⇒ always crawl the full ServerUno↔name catalog.
      crawlAllServers: !(
        Array.isArray(parsed.crawlServerNames) &&
        parsed.crawlServerNames.map(String).filter(Boolean).length > 0
      ),
      hourlyAutoPull: parsed.hourlyAutoPull !== false,
      ourStaleLagMinutes: clampStaleMinutes(parsed.ourStaleLagMinutes),
      marketStaleLagMinutes: clampStaleMinutes(parsed.marketStaleLagMinutes),
      archive,
      configs: parsed.configs || {},
      scanLogs: parsed.scanLogs || [],
      spreadLogs: parsed.spreadLogs || [],
      opLogs: parsed.opLogs || [],
      // Always start Monitor empty — do not hydrate prior lastLive / scan.
      ...SESSION_LIVE_RESET,
    }
  } catch {
    return defaultState()
  }
}

export function saveState(state: PriceAlarmState): void {
  try {
    const slim: PriceAlarmState = {
      ...state,
      // Do not persist live monitor rows — reload must not auto-fill or auto-pull peers.
      ...SESSION_LIVE_RESET,
      // Keep archive metadata; drop heavy quote payloads after a few snaps to leave room for logs
      archive: state.archive.slice(0, ARCHIVE_MAX).map((a, i) =>
        i < 8
          ? a
          : {
              ...a,
              rows: [],
            },
      ),
      scanLogs: (state.scanLogs || []).slice(0, 120),
      spreadLogs: (state.spreadLogs || []).slice(0, 400),
      opLogs: (state.opLogs || []).slice(0, 800),
    }
    localStorage.setItem(KEY, JSON.stringify(slim))
  } catch {
    /* quota — drop older archive rows and retry once */
    try {
      const slim: PriceAlarmState = {
        ...state,
        ...SESSION_LIVE_RESET,
        archive: state.archive.slice(0, 8).map((a) => ({ ...a, rows: a.rows.slice(0, 20) })),
        scanLogs: (state.scanLogs || []).slice(0, 60),
        spreadLogs: (state.spreadLogs || []).slice(0, 200),
        opLogs: (state.opLogs || []).slice(0, 400),
      }
      localStorage.setItem(KEY, JSON.stringify(slim))
    } catch {
      /* ignore */
    }
  }
}

export function ensureConfigs(rows: QuoteRow[], existing: Record<string, SymbolConfig>): Record<string, SymbolConfig> {
  const next = { ...existing }
  for (const r of rows) {
    const key = configKeyForRow(r)
    const matchSym = matchSymbol(r)
    const catalog = lookupSymbolAssetType(r.symbol) || lookupSymbolAssetType(matchSym)
    const assetClass = catalog?.assetClass ?? classifyAsset(r.symbol)
    const sourceId = suggestSourceId(matchSym, assetClass)
    const typeName = catalog?.typeName ?? null
    const cur = next[key]
    if (!cur) {
      next[key] = {
        symbol: key,
        assetClass,
        assetTypeName: typeName,
        sourceId,
        thresholdPct: null,
        notes: '',
        alarmDismissed: false,
        needsReview: false,
        serverUno: r.serverUno,
        serverName: r.serverName,
      }
      continue
    }
    // After load: always refresh book type / class when catalog hits.
    // Otherwise upgrade unmatched / empty source via classifier.
    if (catalog) {
      const classChanged = cur.assetClass !== assetClass
      next[key] = {
        ...cur,
        assetClass,
        assetTypeName: typeName,
        sourceId:
          !cur.sourceId || cur.assetClass === 'unmatched' || classChanged
            ? sourceId || cur.sourceId
            : cur.sourceId,
        serverUno: r.serverUno ?? cur.serverUno,
        serverName: r.serverName ?? cur.serverName,
      }
    } else if (cur.assetClass === 'unmatched' || !cur.sourceId || !cur.assetTypeName) {
      next[key] = {
        ...cur,
        assetClass: assetClass !== 'unmatched' ? assetClass : cur.assetClass,
        assetTypeName: typeName ?? cur.assetTypeName ?? null,
        sourceId: cur.sourceId || sourceId,
        serverUno: r.serverUno ?? cur.serverUno,
        serverName: r.serverName ?? cur.serverName,
      }
    }
  }
  // AUDCAD / AUDCAD.c / AUDCAD+ → same peer source + class
  return syncBareGroupConfigs(rows, next)
}

export function pushArchive(
  state: PriceAlarmState,
  snap: Omit<ArchiveSnap, 'id'>,
): PriceAlarmState {
  const entry: ArchiveSnap = {
    ...snap,
    id: `snap-${snap.fetchedAt}-${Math.random().toString(36).slice(2, 8)}`,
  }
  return {
    ...state,
    archive: [entry, ...state.archive].slice(0, ARCHIVE_MAX),
  }
}
