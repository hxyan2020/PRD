import { classifyAsset } from './assetClass'
import { configKeyForRow } from './crawlServers'
import { DEFAULT_QUOTE_BASE } from './quoteServers'
import { suggestSourceId } from './quoteSources'
import type { ArchiveSnap, PriceAlarmState, QuoteRow, SymbolConfig } from './types'

const KEY = 'cfd-desk-price-alarm-v1'
const ARCHIVE_MAX = 48

export const DEFAULT_THRESHOLD_PCT = 5

export function defaultState(): PriceAlarmState {
  return {
    apiUrl: DEFAULT_QUOTE_BASE,
    crawlAllServers: true,
    globalThresholdPct: DEFAULT_THRESHOLD_PCT,
    lastAcceptedMaxPriceTime: null,
    configs: {},
    archive: [],
    lastLive: null,
    lastLiveAt: null,
    staleAlarm: false,
    staleAlarmDismissed: false,
    lastServerResults: [],
    lastScanSummary: null,
  }
}

export function loadState(): PriceAlarmState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw) as PriceAlarmState
    return { ...defaultState(), ...parsed, configs: parsed.configs || {} }
  } catch {
    return defaultState()
  }
}

export function saveState(state: PriceAlarmState): void {
  try {
    const slim: PriceAlarmState = {
      ...state,
      archive: state.archive.slice(0, ARCHIVE_MAX),
    }
    localStorage.setItem(KEY, JSON.stringify(slim))
  } catch {
    /* quota */
  }
}

export function ensureConfigs(rows: QuoteRow[], existing: Record<string, SymbolConfig>): Record<string, SymbolConfig> {
  const next = { ...existing }
  for (const r of rows) {
    const key = configKeyForRow(r)
    if (next[key]) continue
    const assetClass = classifyAsset(r.symbol)
    const sourceId = suggestSourceId(r.symbol, assetClass)
    next[key] = {
      symbol: key,
      assetClass,
      sourceId,
      thresholdPct: null,
      notes: '',
      alarmDismissed: false,
      needsReview: false,
      serverUno: r.serverUno,
      serverName: r.serverName,
    }
  }
  return next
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
