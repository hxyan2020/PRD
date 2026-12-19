import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  assetClassLabel,
  bareGroupKey,
  bareSymbol,
  classifyAsset,
  matchSymbol,
} from '../engine/priceAlarm/assetClass'
import { canonicalRowsByBareGroup, syncBareGroupConfigs } from '../engine/priceAlarm/bareGroup'
import { assetTypeLabel, lookupSymbolAssetType } from '../engine/priceAlarm/symbolAssetTypes'
import {
  configKeyForRow,
  crawlQuoteServers,
  formatCrawlFailureLog,
} from '../engine/priceAlarm/crawlServers'
import { SAMPLE_API_URL, SAMPLE_QUOTE_SUMMARY } from '../engine/priceAlarm/fixture'
import { ensureDeskToken } from '../engine/priceAlarm/deskProxy'
import {
  fetchBestSourceMid,
  type ComparedSourceAttempt,
  resolveSourceApiForSymbol,
  viaMatchesSource,
} from '../engine/priceAlarm/liveQuotes'
import {
  formatClosedWindowTip,
  isPeerMarketClosed,
  peerMarketClosedStatus,
  SESSION_SPECS,
  sessionKindForSource,
} from '../engine/priceAlarm/marketHours'
import {
  formatMarketPriceTime,
  formatMid,
  formatPriceTime,
  formatSpreadPct,
  internalSpreadPct,
  isMarketPriceNotUpdated,
  isOurPriceNotUpdated,
  maxPriceTimeKey,
  midPrice,
  extractPayloadServerUno,
  parseQuoteApiPayload,
  staleLagMinutesToMs,
  vsSourceSpreadPct,
} from '../engine/priceAlarm/parseQuoteApi'
import {
  DEFAULT_QUOTE_BASE,
  QUOTE_SERVERS,
  buildServerUrl,
  catalogServerBrands,
  catalogServerNames,
  catalogServerRegions,
  formatServerLabel,
  normalizeQuoteApiUrl,
  parseRowKey,
  parseServerUnoFromUrl,
  resolveServersByCandidates,
  serverBrandOf,
  serverNameOf,
  serverRegionOf,
  serversForQuotePull,
  withServerUnoInUrl,
} from '../engine/priceAlarm/quoteServers'
import {
  applyConfigureSourceDrag,
  availableSourcesOrdered,
  catalogSourcesOrdered,
  findSource,
  isQuoteHubSource,
  kindLabel,
  moveSourceIdInOrder,
  sourceApiStatus,
  sourceFailoverScore,
  sourceUnavailableCode,
  sourcesForClass,
  suggestSourceId,
  type SourceUnavailableCode,
} from '../engine/priceAlarm/quoteSources'
import { compareAlarmsOnlyRows } from '../engine/priceAlarm/alarmSort'
import {
  buildSourceCoverage,
  rematchConfigs,
} from '../engine/priceAlarm/sourceCoverage'
import {
  pushImmediateBreachesToYan,
  resolveAlertReason,
  type ImmediateDeskBreach,
} from '../engine/priceAlarm/larkImmediate'
import {
  alarmEventsFromBreaches,
  feedbackHistoryEvent,
  ingestPriceAlarmHistory,
  previewPriceAlarmDailySummary,
  sendPriceAlarmDailySummary,
} from '../engine/priceAlarm/larkHistoryIngest'
import { SourceLogo } from '../components/SourceLogo'
import { usePaTip } from '../components/PaTip'
import {
  makeOpLog,
  makeScanLog,
  makeSpreadBreachLog,
  makeSpreadRunLog,
  opLogsForStream,
  prependOpLogs,
  prependScanLog,
  prependSpreadLogs,
} from '../engine/priceAlarm/logs'
import {
  DEFAULT_LOGS_EXPORT_FILTERS,
  exportFilteredLogsCsv,
  exportFilteredLogsJson,
  filterFlatLogs,
  flattenLogs,
  brandOf,
  uniqueAssetTypes,
  uniqueBrands,
  uniqueRegions,
  uniqueServerRegions,
  type LogsAlarmTypeFilter,
  type LogsExportFilters,
} from '../engine/priceAlarm/logsExport'
import {
  downloadCsv,
  monitorCsvFilename,
  rowsToCsv,
  type MonitorCsvRow,
} from '../engine/priceAlarm/monitorCsv'
import {
  ALARM_FEEDBACK_VALUES,
  alarmFeedbackNotePatch,
  alarmFeedbackPatch,
  feedbackLogLabel,
} from '../engine/priceAlarm/alarmFeedback'
import type { AlarmFeedback } from '../engine/priceAlarm/types'
import {
  computeOurNotUpdatedCount,
  computePeerScanStats,
  computeScanSummary,
  isServerUnhealthy,
  rowHasPrice,
  serverResultsFromRows,
} from '../engine/priceAlarm/scanSummary'
import {
  formatSgtHourLabel,
  hourKeySgt,
  msUntilNextHourSgt,
} from '../engine/priceAlarm/hourlyAuto'
import {
  DEFAULT_STALE_LAG_MINUTES,
  DEFAULT_THRESHOLD_PCT,
  ensureConfigs,
  loadState,
  marketStaleLagMsFor,
  ourStaleLagMsFor,
  pushArchive,
  saveState,
} from '../engine/priceAlarm/store'
import type {
  AssetClass,
  OpLogEntry,
  OpLogStream,
  PriceAlarmState,
  QuoteRow,
  ScanLogSource,
  ScanSummary,
  ServerCrawlResult,
  SpreadLogEntry,
  SymbolConfig,
} from '../engine/priceAlarm/types'
import { useLocale } from '../i18n/locale'

type LiveMap = Record<
  string,
  {
    /** Market mid */
    mid: number | null
    /** API mid = (bid+ask)/2 — shared across bare-symbol suffix variants */
    apiMid?: number
    /** Canonical Quote API bid/ask for the bare group */
    ourBid?: number
    ourAsk?: number
    ourPriceTime?: number | string
    ourPriceTimeLabel?: string
    /** |apiMid−marketMid|/marketMid % */
    spreadPct: number | null
    internalPct: number
    error?: string
    via?: string
    /** Live peer that actually returned a mid (may differ from configured source) */
    promoteSourceId?: string
    /** Source id used for the live market mid */
    usedSourceId?: string | null
    /** True when used mid is under the row threshold after failover walk */
    underThreshold?: boolean
    /** All walked peers are in closed session */
    marketClosed?: boolean
    /** Failover trail for this bare-symbol fetch */
    comparedSources?: ComparedSourceAttempt[]
    /** Peer/market quote clock (epoch ms) */
    marketPriceTimeMs?: number | null
    marketPriceTimeLabel?: string
  }
>

function marketSourceLabel(
  sourceId: string | null | undefined,
  via: string | undefined,
  preferZh: boolean,
): string | null {
  const meta = findSource(sourceId)
  if (meta) return preferZh ? meta.nameZh : meta.name
  if (via?.trim()) return via.trim()
  return sourceId || null
}

function comparedSourcesForAlert(
  compared: ComparedSourceAttempt[] | undefined,
  preferZh: boolean,
): ImmediateDeskBreach['comparedSources'] {
  if (!compared?.length) return undefined
  return compared.map((a) => ({
    sourceId: a.sourceId,
    name: marketSourceLabel(a.sourceId, a.via, preferZh) || a.sourceId,
    mid: a.mid,
    spreadPct: a.spreadPct,
    error: a.error,
  }))
}

type RowView = {
  r: QuoteRow
  key: string
  ac: AssetClass
  /** Official book type (US Stock / 247 Product / …) when catalog hits */
  typeName: string | null
  srcId: string | null
  srcName: string | null
  srcKind: string | null
  L: LiveMap[string] | undefined
  thr: number
  /** True mid-vs-market (or no-market internal) breach still active */
  over: boolean
  /** Our Quote API priceTime lags scan → 我方价格未更新 */
  staleQuote: boolean
  /** |our − market| priceTime over threshold → 市场价格未更新 */
  marketStale: boolean
  /** Peer quote source session closed → no peer alarms */
  marketClosed: boolean
  /** Spread over threshold → row red (excludes stale / no-source) */
  rowRed: boolean
  /** No data source or price lag → row yellow */
  rowYellow: boolean
  sourceMissing: boolean
  /** Our bid/ask present */
  priced: boolean
  /** Live peer mid missing while our quote exists */
  peerMidMissing: boolean
  /** Red / yellow / sticky needsReview — drives feedback control */
  alarmHit: boolean
}

type LiveCell = LiveMap[string] | undefined

/** Prefer shared bare-group 我方 quote from live map when present. */
function effectiveOurQuote(r: QuoteRow, L: LiveCell): QuoteRow {
  if (L?.ourBid == null || L?.ourAsk == null) return r
  return {
    ...r,
    bid: L.ourBid,
    ask: L.ourAsk,
    priceTime: L.ourPriceTime ?? r.priceTime,
    priceTimeLabel: L.ourPriceTimeLabel ?? r.priceTimeLabel,
  }
}

type MonitorSortKey =
  | 'server'
  | 'region'
  | 'brand'
  | 'symbol'
  | 'base'
  | 'class'
  | 'bidask'
  | 'ptime'
  | 'mktptime'
  | 'source'
  | 'internal'
  | 'apimid'
  | 'mktmid'
  | 'spread'
  | 'thr'

type MonitorSort = { key: MonitorSortKey; dir: 'asc' | 'desc' }

function cmpNullLast(a: number | null | undefined, b: number | null | undefined): number {
  const aOk = a != null && Number.isFinite(a)
  const bOk = b != null && Number.isFinite(b)
  if (!aOk && !bOk) return 0
  if (!aOk) return 1
  if (!bOk) return -1
  return a! - b!
}

function cmpStr(a: string, b: string): number {
  return a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true })
}

function monitorSortValue(v: RowView, key: MonitorSortKey, classLabel: string): string | number | null {
  switch (key) {
    case 'server':
      return v.r.serverUno ?? null
    case 'region':
      return serverRegionOf(v.r.serverUno, v.r.serverName) || ''
    case 'brand':
      return (
        serverBrandOf(v.r.serverUno, v.r.serverName) ||
        brandOf(v.r.serverName, v.r.serverUno) ||
        ''
      )
    case 'symbol':
      return displaySymbol(v.r)
    case 'base':
      return displayBaseSymbol(v.r)
    case 'class':
      return classLabel
    case 'bidask': {
      const our = effectiveOurQuote(v.r, v.L)
      return midPrice(our.bid, our.ask)
    }
    case 'ptime': {
      const our = effectiveOurQuote(v.r, v.L)
      return our.priceTime || our.priceTimeLabel || ''
    }
    case 'mktptime':
      return v.L?.marketPriceTimeMs ?? null
    case 'source':
      return v.srcName || ''
    case 'internal':
      return v.L?.internalPct ?? null
    case 'apimid':
      return v.L?.apiMid ?? midPrice(v.r.bid, v.r.ask)
    case 'mktmid':
      return v.L?.mid ?? null
    case 'spread':
      return v.L?.spreadPct ?? null
    case 'thr':
      return v.thr
  }
}

function compareMonitorRows(
  a: RowView,
  b: RowView,
  sort: MonitorSort,
  classLabelOf: (v: RowView) => string,
): number {
  const av = monitorSortValue(a, sort.key, classLabelOf(a))
  const bv = monitorSortValue(b, sort.key, classLabelOf(b))
  let c =
    typeof av === 'string' && typeof bv === 'string'
      ? cmpStr(av, bv)
      : cmpNullLast(
          typeof av === 'number' ? av : null,
          typeof bv === 'number' ? bv : null,
        )
  if (c === 0) c = cmpStr(a.key, b.key)
  return sort.dir === 'asc' ? c : -c
}

/** Throttle high-frequency crawl/compare progress so the bar only moves forward smoothly. */
function createThrottledProgress(opts: {
  intervalMs: number
  onTick: (snap: { done: number; total: number; label: string }) => void
}) {
  let done = 0
  let total = 0
  let label = ''
  let timer: ReturnType<typeof setTimeout> | null = null
  let dirty = false
  const emit = () => {
    dirty = false
    opts.onTick({ done, total, label })
  }
  const schedule = () => {
    if (timer != null) return
    timer = setTimeout(() => {
      timer = null
      if (dirty) emit()
    }, opts.intervalMs)
  }
  return {
    reset(nextTotal: number, nextLabel = '…') {
      if (timer != null) {
        clearTimeout(timer)
        timer = null
      }
      done = 0
      total = nextTotal
      label = nextLabel
      dirty = false
      opts.onTick({ done, total, label })
    },
    bump(nextLabel: string) {
      done += 1
      label = nextLabel
      dirty = true
      schedule()
    },
    /** Pre-start label (crawl) without advancing done. */
    peek(nextLabel: string) {
      label = nextLabel
      dirty = true
      schedule()
    },
    flush() {
      if (timer != null) {
        clearTimeout(timer)
        timer = null
      }
      if (dirty || true) emit()
    },
    get done() {
      return done
    },
    get total() {
      return total
    },
  }
}

/** Shared alarm flags — filter「仅告警」and row colors must stay in sync. */
function computeRowAlarmFlags(opts: {
  r: QuoteRow
  cfg: SymbolConfig | undefined
  ac: AssetClass
  L: LiveCell
  thr: number
  scanAt: number
  ourStaleLagMs?: number
  marketStaleLagMs?: number
}): {
  priced: boolean
  staleQuote: boolean
  marketStale: boolean
  sourceMissing: boolean
  peerMidMissing: boolean
  midOver: boolean
  noMarketInternalOver: boolean
  marketClosed: boolean
  rowRed: boolean
  rowYellow: boolean
  over: boolean
  alarmHit: boolean
} {
  const { cfg, ac, L, thr, scanAt } = opts
  const r = effectiveOurQuote(opts.r, L)
  const ourLag = opts.ourStaleLagMs
  const mktLag = opts.marketStaleLagMs
  const dismissed = Boolean(cfg?.alarmDismissed)
  const priced = rowHasPrice(r)
  const peerId = L?.usedSourceId || cfg?.sourceId || null
  const marketClosed =
    ac !== 'unmatched' &&
    (Boolean(L?.marketClosed) || isPeerMarketClosed(ac, peerId, scanAt))
  const staleQuote =
    priced &&
    !marketClosed &&
    isOurPriceNotUpdated(r.priceTime || r.priceTimeLabel, scanAt, ourLag)
  const marketStale =
    priced &&
    !marketClosed &&
    !staleQuote &&
    L !== undefined &&
    isMarketPriceNotUpdated(r.priceTime || r.priceTimeLabel, L.marketPriceTimeMs, mktLag)
  const sourceMissing = !cfg?.sourceId || ac === 'unmatched'
  // Closed session: missing peer mid is expected — do not yellow/Lark.
  const peerMidMissing =
    priced &&
    !marketClosed &&
    L !== undefined &&
    !(L.mid != null && Number.isFinite(L.mid) && L.mid > 0)
  const midOver = !marketClosed && L?.spreadPct != null && L.spreadPct >= thr
  const noMarketInternalOver =
    !marketClosed &&
    L?.spreadPct == null &&
    !cfg?.sourceId &&
    L?.internalPct != null &&
    L.internalPct >= thr
  const rowRed = Boolean(!dismissed && midOver && !staleQuote && !marketStale)
  // Yellow = current data issues only. Do NOT paint yellow for sticky needsReview —
  // that left healthy Yahoo rows (0.02% << threshold) looking alarmed after old scans.
  // Also skip peer noise while the quote source session is closed.
  // 市场价格未更新 always yellows (even when mid spread is under threshold).
  const rowYellow = Boolean(
    !rowRed &&
      !dismissed &&
      !marketClosed &&
      (sourceMissing || peerMidMissing || staleQuote || marketStale || noMarketInternalOver),
  )
  const over = Boolean(
    !dismissed &&
      !marketClosed &&
      ((midOver && !staleQuote && !marketStale) ||
        noMarketInternalOver ||
        staleQuote ||
        marketStale),
  )
  // 「仅告警 / 待复核」= colored alarm rows or explicit needsReview.
  const alarmHit = rowRed || rowYellow || Boolean(cfg?.needsReview && !dismissed)
  return {
    priced,
    staleQuote,
    marketStale,
    sourceMissing,
    peerMidMissing,
    midOver,
    noMarketInternalOver,
    marketClosed,
    rowRed,
    rowYellow,
    over,
    alarmHit,
  }
}

function thresholdFor(cfg: SymbolConfig | undefined, globalPct: number): number {
  if (cfg?.thresholdPct != null && Number.isFinite(cfg.thresholdPct)) return cfg.thresholdPct
  return globalPct
}

function displaySymbol(r: QuoteRow): string {
  return r.symbol
}

function displayBaseSymbol(r: QuoteRow): string {
  // Always re-derive so older archives / stored baseSymbol get the alphanumeric strip
  return bareSymbol(r.symbol) || r.baseSymbol || r.symbol
}

function toImmediateBreach(
  e: SpreadLogEntry,
  priceTimeLabel?: string,
  preferZh = true,
): ImmediateDeskBreach | null {
  if (e.kind !== 'breach' || !e.symbol || !e.key || !e.trigger) return null
  const bid = e.bid ?? 0
  const ask = e.ask ?? 0
  const thr = e.thresholdPct ?? 0
  const marketMid =
    e.sourceMid != null && Number.isFinite(e.sourceMid) && e.sourceMid > 0 ? e.sourceMid : null
  const spread =
    e.vsSourceSpreadPct != null && Number.isFinite(e.vsSourceSpreadPct)
      ? e.vsSourceSpreadPct
      : e.internalSpreadPct ?? 0
  const marketSourceId = e.sourceId ?? null
  const priceTime = e.priceTime || ''
  const detectedAt = e.at
  const note = e.note
  const apiMid = midPrice(bid, ask)
  const explicitReason =
    note === 'no_price'
      ? ('no_price' as const)
      : note === 'stale_priceTime_vs_scan'
        ? ('stale_price' as const)
        : note === 'market_priceTime_lag'
          ? ('stale_market' as const)
          : note === 'no_market' || note === 'no_source'
            ? ('no_market' as const)
            : note === 'mid_vs_market'
              ? ('spread' as const)
              : undefined
  const alertReason = resolveAlertReason({
    priceTime,
    priceTimeLabel,
    detectedAt,
    marketMid,
    spreadPct: spread,
    thresholdPct: thr,
    bid,
    ask,
    apiMid,
    alertReason: explicitReason,
  })
  if (!alertReason) return null
  const comparedSources = e.comparedSources?.length
    ? e.comparedSources.map((c) => ({
        sourceId: c.sourceId,
        name:
          c.name ||
          marketSourceLabel(c.sourceId, undefined, preferZh) ||
          c.sourceId,
        mid: c.mid,
        spreadPct: c.spreadPct,
        error: c.error,
      }))
    : undefined
  return {
    key: e.key,
    symbol: e.symbol,
    serverUno: e.serverUno,
    serverName: e.serverName,
    spreadPct: spread,
    thresholdPct: thr,
    bid,
    ask,
    apiMid: Number.isFinite(apiMid) && apiMid > 0 ? apiMid : undefined,
    marketMid,
    marketSourceId,
    marketSourceName: marketSourceLabel(marketSourceId, undefined, preferZh),
    ...(comparedSources?.length ? { comparedSources } : {}),
    priceTime,
    priceTimeLabel,
    detectedAt,
    trigger:
      alertReason === 'no_market' || alertReason === 'no_price' ? 'internal' : 'vs_source',
    alertReason,
    note,
  }
}

type PaTab = 'monitor' | 'ingest' | 'sources' | 'logs' | 'guide'

function paTabFromPath(pathname: string): PaTab {
  if (pathname.includes('/price-alarm/ingest')) return 'ingest'
  if (pathname.includes('/price-alarm/sources')) return 'sources'
  if (pathname.includes('/price-alarm/logs')) return 'logs'
  if (pathname.includes('/price-alarm/guide')) return 'guide'
  return 'monitor'
}

export function PriceAlarmPage() {
  const { lang, t, tf, setLang, langLabel, zh } = useLocale()
  const tip = usePaTip()
  const location = useLocation()
  const tab = paTabFromPath(location.pathname)

  const [state, setState] = useState<PriceAlarmState>(() => loadState())
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')
  /** Explicit ServerUno for paste when JSON rows omit it (do not silently keep URL 137). */
  const [pasteServerUno, setPasteServerUno] = useState('')
  const [filter, setFilter] = useState('')
  const [classFilter, setClassFilter] = useState<AssetClass | 'all'>('all')
  const [reviewSym, setReviewSym] = useState<string | null>(null)
  /** Monitor 报价源 column: which rows show the available-source order list */
  const [expandedSourceKeys, setExpandedSourceKeys] = useState<Record<string, boolean>>({})
  /** Which row's feedback panel (三按钮 + 备注) is open */
  const [feedbackOpenKey, setFeedbackOpenKey] = useState<string | null>(null)
  /** Draft remark text while the panel is open (keyed by config key) */
  const [feedbackNoteDraft, setFeedbackNoteDraft] = useState<Record<string, string>>({})
  const [live, setLive] = useState<LiveMap>({})
  const [liveBusy, setLiveBusy] = useState(false)
  const [liveProgress, setLiveProgress] = useState<{
    done: number
    total: number
    symbol: string
  } | null>(null)
  const [alarmsOnly, setAlarmsOnly] = useState(false)
  /** Default on: hide 休市 rows; user may uncheck to show them. */
  const [hideClosed, setHideClosed] = useState(true)
  /** Invalidate in-flight compare workers when a newer cycle starts. */
  const liveCycleRef = useRef(0)
  const runCrawlRef = useRef<(forceAccept: boolean) => Promise<void>>(async () => {})
  const busyRef = useRef(false)
  const liveBusyRef = useRef(false)
  const lastHourlyKeyRef = useRef('')
  busyRef.current = busy
  liveBusyRef.current = liveBusy
  const [larkBusy, setLarkBusy] = useState(false)
  const [larkOut, setLarkOut] = useState<string | null>(null)
  const [crawlProgress, setCrawlProgress] = useState<{
    phase: 'pulling' | 'done' | 'failed'
    done: number
    total: number
    label?: string
    ok?: number
    rows?: number
  } | null>(null)
  const [serverFilter, setServerFilter] = useState<string>('all')
  const [brandFilter, setBrandFilter] = useState<string>('all')
  const [regionFilter, setRegionFilter] = useState<string>('all')
  const [monitorSort, setMonitorSort] = useState<MonitorSort | null>(null)
  const [candidateQuery, setCandidateQuery] = useState('')
  const [candidateErr, setCandidateErr] = useState<string | null>(null)
  const [logTab, setLogTab] = useState<
    OpLogStream | 'scan' | 'spread' | 'archive'
  >('pull')
  const [logsFilters, setLogsFilters] = useState<LogsExportFilters>(() => ({
    ...DEFAULT_LOGS_EXPORT_FILTERS,
  }))
  const [ingestSettingsOpen, setIngestSettingsOpen] = useState(false)
  const [batchThrAll, setBatchThrAll] = useState(String(DEFAULT_THRESHOLD_PCT))
  const [thrClassRows, setThrClassRows] = useState<
    { id: string; assetClass: AssetClass; pct: string }[]
  >(() => [
    {
      id: `thr-${Date.now().toString(36)}`,
      assetClass: 'forex',
      pct: String(DEFAULT_THRESHOLD_PCT),
    },
  ])
  const [batchStaleOurAll, setBatchStaleOurAll] = useState(String(DEFAULT_STALE_LAG_MINUTES))
  const [batchStaleMktAll, setBatchStaleMktAll] = useState(String(DEFAULT_STALE_LAG_MINUTES))
  const [staleClassRows, setStaleClassRows] = useState<
    { id: string; assetClass: AssetClass; ourMin: string; marketMin: string }[]
  >(() => [
    {
      id: `stale-${Date.now().toString(36)}`,
      assetClass: 'forex',
      ourMin: String(DEFAULT_STALE_LAG_MINUTES),
      marketMin: String(DEFAULT_STALE_LAG_MINUTES),
    },
  ])
  const [settingsToast, setSettingsToast] = useState<{ ok: boolean; msg: string } | null>(
    null,
  )
  const settingsToastTimer = useRef<number | null>(null)
  const catalogNames = useMemo(() => catalogServerNames(), [])
  const globalOurStaleMin = state.ourStaleLagMinutes ?? DEFAULT_STALE_LAG_MINUTES
  const globalMarketStaleMin = state.marketStaleLagMinutes ?? DEFAULT_STALE_LAG_MINUTES
  const settingsAssetClasses: AssetClass[] = [
    'forex',
    'crypto',
    'commodity',
    'equity',
    'index',
    'unmatched',
  ]
  const showSettingsToast = useCallback((ok: boolean, msg: string) => {
    if (settingsToastTimer.current != null) window.clearTimeout(settingsToastTimer.current)
    setSettingsToast({ ok, msg })
    settingsToastTimer.current = window.setTimeout(() => setSettingsToast(null), 3200)
  }, [])
  /** Global market lag for peer-scan chips; row paths use marketStaleLagMsFor(cfg). */
  const marketStaleLagMs = useMemo(
    () => staleLagMinutesToMs(globalMarketStaleMin),
    [globalMarketStaleMin],
  )
  const [apiPopup, setApiPopup] = useState<{
    title: string
    url: string
    live: boolean
  } | null>(null)
  const [apiCopied, setApiCopied] = useState(false)
  /** Review modal: source id currently dragged for failover reorder */
  const [dragSourceId, setDragSourceId] = useState<string | null>(null)
  const dragSourceIdRef = useRef<string | null>(null)

  const addCandidateName = (raw: string) => {
    const q = raw.trim()
    if (!q) return
    const hits = resolveServersByCandidates([q])
    if (!hits.length) {
      setCandidateErr(tf('paCrawlCandidatesUnknown', { q }))
      return
    }
    // Prefer exact name; digits → that ServerUno; else require a unique substring hit.
    const lower = q.toLowerCase()
    let pick = hits
    if (!/^\d+$/.test(q)) {
      const exact = hits.filter((h) => h.serverName.toLowerCase() === lower)
      if (exact.length) pick = exact
      else if (hits.length > 1) {
        setCandidateErr(tf('paCrawlCandidatesAmbiguous', { q, n: String(hits.length) }))
        return
      }
    }
    const names = [...new Set(pick.map((h) => h.serverName))]
    setState((s) => {
      const prev = s.crawlServerNames || []
      const next = [...prev]
      for (const name of names) {
        if (!next.some((n) => n.toLowerCase() === name.toLowerCase())) next.push(name)
      }
      return { ...s, crawlServerNames: next, crawlAllServers: next.length === 0 }
    })
    setCandidateQuery('')
    setCandidateErr(null)
  }

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    void ensureDeskToken()
  }, [])

  const rows = state.lastLive || []

  const filtered = useMemo(() => {
    const q = filter.trim().toUpperCase()
    return rows.filter((r) => {
      const key = configKeyForRow(r)
      const cfg = state.configs[key]
      if (
        classFilter !== 'all' &&
        (cfg?.assetClass || classifyAsset(matchSymbol(r))) !== classFilter
      ) {
        return false
      }
      if (serverFilter !== 'all' && String(r.serverUno ?? '') !== serverFilter) return false
      const name = r.serverName || (r.serverUno != null ? serverNameOf(r.serverUno) : '')
      const rowBrand = serverBrandOf(r.serverUno, name) || brandOf(name, r.serverUno)
      const rowRegion = serverRegionOf(r.serverUno, name)
      if (brandFilter !== 'all') {
        const mapped = serverBrandOf(r.serverUno, name)
        if (!mapped || mapped.toUpperCase() !== brandFilter.toUpperCase()) return false
      }
      if (regionFilter !== 'all') {
        if (!rowRegion || rowRegion.toUpperCase() !== regionFilter.toUpperCase()) return false
      }
      if (
        q &&
        !r.symbol.toUpperCase().includes(q) &&
        !displayBaseSymbol(r).toUpperCase().includes(q) &&
        !name.toUpperCase().includes(q) &&
        !rowBrand.toUpperCase().includes(q) &&
        !rowRegion.toUpperCase().includes(q)
      ) {
        return false
      }
      if (alarmsOnly || hideClosed) {
        const ac = cfg?.assetClass || classifyAsset(matchSymbol(r))
        const flags = computeRowAlarmFlags({
          r,
          cfg,
          ac,
          L: live[key],
          thr: thresholdFor(cfg, state.globalThresholdPct),
          scanAt: state.lastLiveAt ?? state.lastScanSummary?.scannedAt ?? Date.now(),
          ourStaleLagMs: ourStaleLagMsFor(cfg, globalOurStaleMin),
          marketStaleLagMs: marketStaleLagMsFor(cfg, globalMarketStaleMin),
        })
        if (hideClosed && flags.marketClosed) return false
        if (alarmsOnly && !flags.alarmHit) return false
      }
      return true
    })
  }, [
    rows,
    filter,
    classFilter,
    serverFilter,
    brandFilter,
    regionFilter,
    alarmsOnly,
    hideClosed,
    state.configs,
    state.globalThresholdPct,
    state.lastLiveAt,
    state.lastScanSummary?.scannedAt,
    live,
    globalOurStaleMin,
    globalMarketStaleMin,
  ])

  /** Badge / 监控 (n): mid-vs-market spread over threshold only (红行价差超阈). */
  const alarmCount = useMemo(() => {
    let n = 0
    const scanAt = state.lastLiveAt ?? state.lastScanSummary?.scannedAt ?? Date.now()
    for (const r of rows) {
      const key = configKeyForRow(r)
      const cfg = state.configs[key]
      if (cfg?.alarmDismissed) continue
      const thr = thresholdFor(cfg, state.globalThresholdPct)
      const L = live[key]
      const our = effectiveOurQuote(r, L)
      const rowOurLag = ourStaleLagMsFor(cfg, globalOurStaleMin)
      const rowMktLag = marketStaleLagMsFor(cfg, globalMarketStaleMin)
      const staleQuote =
        rowHasPrice(our) &&
        isOurPriceNotUpdated(our.priceTime || our.priceTimeLabel, scanAt, rowOurLag)
      const marketStale =
        rowHasPrice(our) &&
        !staleQuote &&
        isMarketPriceNotUpdated(
          our.priceTime || our.priceTimeLabel,
          L?.marketPriceTimeMs,
          rowMktLag,
        )
      // 价差大过阈值 — exclude stale / no-source / internal-width-only
      if (L?.spreadPct != null && L.spreadPct >= thr && !staleQuote && !marketStale) n++
    }
    return n
  }, [rows, live, state, globalOurStaleMin, globalMarketStaleMin])

  const peerScanStats = useMemo(
    () =>
      computePeerScanStats({
        rows,
        live,
        scannedAt: state.lastScanSummary?.scannedAt,
        marketStaleLagMs: staleLagMinutesToMs(globalMarketStaleMin),
      }),
    [rows, live, state.lastScanSummary?.scannedAt, globalMarketStaleMin],
  )

  /** 我方价格未更新 chip — lag vs scan; 休市 excluded (same as row yellow). */
  const ourNotUpdatedCount = useMemo(
    () =>
      computeOurNotUpdatedCount({
        rows,
        live,
        scannedAt: state.lastScanSummary?.scannedAt,
        ourStaleLagMs: staleLagMinutesToMs(globalOurStaleMin),
      }),
    [rows, live, state.lastScanSummary?.scannedAt, globalOurStaleMin],
  )

  const notifyYanImmediate = useCallback(
    (entries: SpreadLogEntry[], labelByKey?: Record<string, string>) => {
      // Lark price-alarm pushes are always Chinese.
      const mapped = entries
        .map((e) =>
          toImmediateBreach(e, e.key ? labelByKey?.[e.key] : undefined, true),
        )
        .filter((x): x is ImmediateDeskBreach => Boolean(x))
      if (!mapped.length) return
      // Always record for the 18:00 SGT daily digest (even if Lark dedupes the DM).
      void ingestPriceAlarmHistory(alarmEventsFromBreaches(mapped, state.configs))
      void pushImmediateBreachesToYan({
        breaches: mapped,
        lang: 'zh-Hans',
      })
        .then((r) => {
          if (r.skipped) return
          setLarkOut(
            JSON.stringify(
              {
                mode: 'immediate',
                at: new Date().toLocaleString('en-SG', {
                  timeZone: 'Asia/Singapore',
                  hour12: false,
                }) + ' SGT',
                ...r,
              },
              null,
              2,
            ),
          )
        })
        .catch((e) => {
          setLarkOut(e instanceof Error ? e.message : String(e))
        })
    },
    [state.configs],
  )

  const commitRows = useCallback(
    (
      parsed: QuoteRow[],
      apiUrl: string,
      forceAccept: boolean,
      serverResults?: ServerCrawlResult[],
      source: ScanLogSource = 'crawl',
    ) => {
      if (!parsed.length) throw new Error(t('paErrNoRows'))
      const priced = parsed.filter(rowHasPrice)
      const maxPt = maxPriceTimeKey(priced.length ? priced : parsed)
      const now = Date.now()
      const logSource: ScanLogSource = forceAccept ? 'force' : source
      // Mid-vs-market Lark push waits for refreshLiveSpreads; scan only logs internal width.
      setState((prev) => {
        const results = serverResults ?? prev.lastServerResults
        const summary: ScanSummary = computeScanSummary({
          rows: parsed,
          serverResults: results,
          previousRows: prev.lastLive,
          scannedAt: now,
        })

        let next: PriceAlarmState = {
          ...prev,
          apiUrl: apiUrl || prev.apiUrl,
          lastServerResults: results,
          lastScanSummary: summary,
        }
        const isStale =
          !forceAccept &&
          prev.lastAcceptedMaxPriceTime != null &&
          maxPt !== '' &&
          maxPt === prev.lastAcceptedMaxPriceTime

        if (isStale) {
          next = pushArchive(next, {
            fetchedAt: now,
            apiUrl: next.apiUrl,
            accepted: false,
            reason: 'stale_priceTime',
            maxPriceTime: maxPt,
            rows: parsed,
          })
          next = {
            ...next,
            scanLogs: prependScanLog(
              next.scanLogs,
              makeScanLog({
                at: now,
                source: logSource,
                apiUrl: next.apiUrl,
                accepted: false,
                reason: 'stale_priceTime',
                summary,
              }),
            ),
            opLogs: prependOpLogs(next.opLogs, [
              makeOpLog({
                at: now,
                stream: 'pull',
                action: 'desk_pull_rejected',
                detail: `我方拉取拒绝 · priceTime 未变 · ${maxPt || '—'}`,
                meta: { reason: 'stale_priceTime', maxPriceTime: maxPt || null, source: logSource },
              }),
              makeOpLog({
                at: now,
                stream: 'alert',
                action: 'stale_priceTime',
                detail: '告警 · 我方 priceTime 相对上次未更新（整批未采纳）',
                meta: { maxPriceTime: maxPt || null },
              }),
            ]),
            staleAlarm: true,
            staleAlarmDismissed: false,
          }
          return next
        }

        let configs = ensureConfigs(parsed, next.configs)
        const internalBreaches: SpreadLogEntry[] = []
        for (const r of parsed) {
          if (!rowHasPrice(r)) continue
          const key = configKeyForRow(r)
          const cfg = configs[key]
          const thr = thresholdFor(cfg, next.globalThresholdPct)
          const internal = internalSpreadPct(r.bid, r.ask)
          if (internal >= thr) {
            configs = {
              ...configs,
              [key]: { ...cfg, needsReview: true, alarmDismissed: false },
            }
            internalBreaches.push(
              makeSpreadBreachLog({
                at: now,
                key,
                symbol: r.symbol,
                serverUno: r.serverUno,
                serverName: r.serverName,
                bid: r.bid,
                ask: r.ask,
                priceTime: String(r.priceTime),
                internalSpreadPct: internal,
                vsSourceSpreadPct: null,
                sourceId: cfg?.sourceId ?? null,
                sourceMid: null,
                thresholdPct: thr,
                trigger: 'internal',
                note: 'scan_internal_width',
              }),
            )
          }
        }

        next = pushArchive(next, {
          fetchedAt: now,
          apiUrl: next.apiUrl,
          accepted: true,
          maxPriceTime: maxPt,
          rows: parsed,
        })
        const spreadBatch = [
          makeSpreadRunLog({
            at: now,
            checked: priced.length,
            breachCount: internalBreaches.length,
            thresholdPct: next.globalThresholdPct,
          }),
          ...internalBreaches,
        ]
        const deskOp: OpLogEntry[] = [
          makeOpLog({
            at: now,
            stream: 'pull',
            action: `desk_pull_${logSource}`,
            detail: `我方拉取 · ${logSource} · ${parsed.length} 行 · servers ${
              results?.length ?? '—'
            } · max priceTime ${maxPt || '—'}`,
            meta: {
              source: logSource,
              rows: parsed.length,
              servers: results?.length ?? null,
              maxPriceTime: maxPt || null,
            },
          }),
          ...internalBreaches.map((b) =>
            makeOpLog({
              at: now,
              stream: 'alert',
              action: 'internal_width',
              detail: `${b.symbol} 告警 · 我方买卖宽度超阈 · ${formatSpreadPct(
                b.internalSpreadPct,
              )}`,
              symbol: b.symbol,
              key: b.key,
              serverUno: b.serverUno,
              serverName: b.serverName,
              meta: {
                internalSpreadPct: b.internalSpreadPct ?? null,
                thresholdPct: b.thresholdPct ?? null,
              },
            }),
          ),
        ]
        return {
          ...next,
          configs,
          lastLive: parsed,
          lastLiveAt: now,
          lastAcceptedMaxPriceTime: maxPt,
          staleAlarm: false,
          staleAlarmDismissed: false,
          scanLogs: prependScanLog(
            next.scanLogs,
            makeScanLog({
              at: now,
              source: logSource,
              apiUrl: next.apiUrl,
              accepted: true,
              summary,
            }),
          ),
          spreadLogs: prependSpreadLogs(next.spreadLogs, spreadBatch),
          opLogs: prependOpLogs(next.opLogs, deskOp),
        }
      })
    },
    [t],
  )

  const runCrawl = async (forceAccept: boolean) => {
    setBusy(true)
    setErr(null)
    setCrawlProgress({ phase: 'pulling', done: 0, total: 0, label: '…' })
    try {
      // Concrete ServerUno=N → {serverUno} so every catalog desk is substituted in turn.
      const base = normalizeQuoteApiUrl(state.apiUrl.trim() || DEFAULT_QUOTE_BASE)
      const candidates = (state.crawlServerNames || []).map((s) => s.trim()).filter(Boolean)
      // Empty candidates (or crawl-all on) → full uno↔name catalog, ascending ServerUno.
      const pullAll = state.crawlAllServers !== false && candidates.length === 0
      const selected = pullAll ? serversForQuotePull([]) : serversForQuotePull(candidates)
      if (!selected.length) {
        throw new Error(t('paCrawlCandidatesUnknown').replace('{q}', candidates.join(', ') || '—'))
      }
      if (base !== state.apiUrl) {
        setState((s) => ({ ...s, apiUrl: base, crawlAllServers: pullAll || s.crawlAllServers }))
      }
      const crawlUi = createThrottledProgress({
        intervalMs: 120,
        onTick: ({ done, total, label }) => {
          setCrawlProgress({
            phase: 'pulling',
            done,
            total,
            label: label || '…',
          })
        },
      })
      let crawlTotalPinned = 0
      const crawled = await crawlQuoteServers({
        baseUrl: base,
        crawlAll: true,
        servers: selected,
        concurrency: 4,
        onProgress: (p) => {
          const label = p.current
            ? `${p.current.serverUno} · ${p.current.serverName}`
            : '…'
          if (crawlTotalPinned === 0 && p.total > 0) {
            crawlTotalPinned = p.total
            crawlUi.reset(p.total, label)
          }
          if (p.done > crawlUi.done) {
            while (crawlUi.done < p.done) crawlUi.bump(label)
          } else {
            crawlUi.peek(label)
          }
        },
      })
      crawlUi.flush()
      const okServers = crawled.results.filter((r) => r.ok && r.rowCount > 0).length
      const failLog = formatCrawlFailureLog(crawled.results)
      const failCount = crawled.results.filter((r) => !r.ok || r.rowCount <= 0).length

      if (!crawled.rows.length) {
        const now = Date.now()
        const summary = computeScanSummary({
          rows: [],
          serverResults: crawled.results,
          previousRows: state.lastLive,
          scannedAt: now,
        })
        setState((prev) => ({
          ...prev,
          apiUrl: base || prev.apiUrl,
          lastServerResults: crawled.results,
          lastScanSummary: summary,
          scanLogs: prependScanLog(
            prev.scanLogs,
            makeScanLog({
              at: now,
              source: forceAccept ? 'force' : 'crawl',
              apiUrl: base || prev.apiUrl,
              accepted: false,
              reason: 'crawl_all_failed',
              summary,
            }),
          ),
        }))
        const head = tf('paCrawlAllFailed', { n: crawled.results.length || failCount })
        setErr(failLog ? `${head}\n\n${failLog}` : head)
        setCrawlProgress({
          phase: 'failed',
          done: crawled.results.length,
          total: crawled.results.length,
          ok: 0,
          rows: 0,
        })
        window.setTimeout(() => {
          setCrawlProgress((cur) => (cur?.phase === 'failed' ? null : cur))
        }, 4000)
        return
      }

      commitRows(crawled.rows, base, forceAccept, crawled.results, forceAccept ? 'force' : 'crawl')
      setCrawlProgress({
        phase: 'done',
        done: crawled.results.length,
        total: crawled.results.length,
        ok: okServers,
        rows: crawled.rows.length,
      })
      window.setTimeout(() => {
        setCrawlProgress((cur) => (cur?.phase === 'done' ? null : cur))
      }, 3500)
      if (failCount > 0 && failLog) {
        setErr(`${tf('paCrawlPartialWarn', { fail: failCount, total: crawled.results.length })}\n\n${failLog}`)
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
      setCrawlProgress({ phase: 'failed', done: 0, total: 0 })
      window.setTimeout(() => {
        setCrawlProgress((cur) => (cur?.phase === 'failed' ? null : cur))
      }, 4000)
    } finally {
      setBusy(false)
    }
  }

  runCrawlRef.current = runCrawl

  // After Quote API is set: at each Asia/Singapore hour, pull → peer compare → Lark.
  useEffect(() => {
    if (state.hourlyAutoPull === false) return
    const api = (state.apiUrl || '').trim()
    if (!api) return

    let cancelled = false
    let timer = 0

    const fire = async () => {
      if (cancelled) return
      const key = hourKeySgt()
      if (lastHourlyKeyRef.current === key) {
        // Already ran this SGT hour (effect re-arm / remount).
      } else if (busyRef.current || liveBusyRef.current) {
        timer = window.setTimeout(() => {
          void fire()
        }, 20_000)
        return
      } else {
        lastHourlyKeyRef.current = key
        const at = Date.now()
        setState((prev) => ({
          ...prev,
          opLogs: prependOpLogs(prev.opLogs, [
            makeOpLog({
              at,
              stream: 'pull',
              action: 'hourly_auto',
              detail: `整点自动拉取 · ${formatSgtHourLabel(at)} · 友商比对后推 Lark`,
              meta: { hourKey: key },
            }),
          ]),
        }))
        try {
          await runCrawlRef.current(false)
        } catch {
          /* runCrawl surfaces errors via setErr */
        }
      }
      if (cancelled) return
      timer = window.setTimeout(() => {
        void fire()
      }, msUntilNextHourSgt())
    }

    timer = window.setTimeout(() => {
      void fire()
    }, msUntilNextHourSgt())

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [state.apiUrl, state.hourlyAutoPull])

  const onPull = () => void runCrawl(false)
  const onForcePullRetry = () => void runCrawl(true)

  const onLoadSample = () => {
    setErr(null)
    // Sample fixture is catalog ServerUno 45 (IV) — never reuse as a default for other unos.
    const sampleUno = 45
    const sampleName = serverNameOf(sampleUno)
    const tagged = parseQuoteApiPayload(SAMPLE_QUOTE_SUMMARY).map((r) => ({
      ...r,
      serverUno: sampleUno,
      serverName: sampleName,
    }))
    const pulledAt = Date.now()
    const sampleUrl = buildServerUrl(SAMPLE_API_URL, sampleUno)
    // Sample is a single-desk fixture — do not leave crawlAll stuck off for real API pulls.
    setState((s) => ({
      ...s,
      apiUrl: sampleUrl,
      crawlAllServers: true,
      crawlServerNames: [],
    }))
    commitRows(
      tagged,
      sampleUrl,
      false,
      [
        {
          serverUno: sampleUno,
          serverName: sampleName,
          ok: true,
          rowCount: tagged.length,
          maxPriceTime: maxPriceTimeKey(tagged),
          pulledAt,
        },
      ],
      'sample',
    )
  }

  const onPasteApply = () => {
    setErr(null)
    try {
      const raw = JSON.parse(pasteText)
      const payloadUno = extractPayloadServerUno(raw)
      const overrideRaw = pasteServerUno.trim()
      const overrideUno = overrideRaw ? Number(overrideRaw) : null
      if (overrideRaw && (!Number.isFinite(overrideUno) || (overrideUno as number) <= 0)) {
        throw new Error(t('paPasteServerUnoInvalid'))
      }
      const urlUno = parseServerUnoFromUrl(state.apiUrl)
      // Prefer: per-row → JSON top-level → explicit paste field.
      // Do NOT silently fall back to URL ServerUno (that kept showing 137 for a 127 paste).
      const defaultUno =
        payloadUno ??
        (overrideUno != null && Number.isFinite(overrideUno) ? overrideUno : null)
      if (defaultUno == null) {
        throw new Error(
          urlUno != null
            ? tf('paPasteServerUnoNeedConfirm', { uno: String(urlUno) })
            : t('paPasteServerUnoMissing'),
        )
      }
      const parsed = parseQuoteApiPayload(raw).map((r) => {
        const uno = r.serverUno ?? defaultUno
        if (uno == null || !Number.isFinite(uno)) {
          throw new Error(t('paPasteServerUnoMissing'))
        }
        return {
          ...r,
          serverUno: uno,
          serverName: serverNameOf(uno),
        }
      })
      if (!parsed.length) throw new Error(t('paPasteEmpty'))
      const appliedUno = parsed[0].serverUno as number
      // Keep Quote API URL ServerUno in sync with the pasted desk (avoid leftover 137).
      const nextUrl = withServerUnoInUrl(state.apiUrl || DEFAULT_QUOTE_BASE, appliedUno)
      const pulledAt = Date.now()
      commitRows(
        parsed,
        nextUrl,
        false,
        serverResultsFromRows(parsed, pulledAt),
        'paste',
      )
      setPasteServerUno(String(appliedUno))
      setPasteOpen(false)
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    }
  }

  const formatSgt = (ms?: number | null) => {
    if (ms == null || !Number.isFinite(ms)) return '—'
    return `${new Date(ms).toLocaleString(zh ? 'zh-HK' : 'en-SG', {
      timeZone: 'Asia/Singapore',
      hour12: false,
    })} SGT`
  }

  const refreshLiveSpreads = useCallback(
    async (targetRows: QuoteRow[], configs: Record<string, SymbolConfig>) => {
      const cycle = ++liveCycleRef.current
      setLiveBusy(true)
      const map: LiveMap = {}
      const breaches: SpreadLogEntry[] = []
      /** Independent streams for this cycle — all share `at`. */
      const opBatch: OpLogEntry[] = []
      const at = Date.now()
      const total = targetRows.length
      let livePublishTimer: ReturnType<typeof setTimeout> | null = null
      const publishLive = (force = false) => {
        if (cycle !== liveCycleRef.current) return
        if (livePublishTimer != null) {
          if (!force) return
          clearTimeout(livePublishTimer)
          livePublishTimer = null
        }
        if (force) {
          setLive({ ...map })
          return
        }
        livePublishTimer = setTimeout(() => {
          livePublishTimer = null
          if (cycle !== liveCycleRef.current) return
          setLive({ ...map })
        }, 120)
      }
      const progressUi = createThrottledProgress({
        intervalMs: 120,
        onTick: ({ done, total: tot, label }) => {
          if (cycle !== liveCycleRef.current) return
          setLiveProgress({ done, total: tot, symbol: label })
        },
      })
      progressUi.reset(total, '…')
      setLive({})
      opBatch.push(
        makeOpLog({
          at,
          stream: 'pull',
          action: 'live_cycle_start',
          detail: `开始友商拉取与比对 · ${total} 商品`,
          meta: { total },
        }),
      )
      try {
      // Same bare symbol on a server shares 我方 mid; market fetch deduped by bare+source.
      const canonByGroup = canonicalRowsByBareGroup(targetRows)
      const marketFetchCache = new Map<
        string,
        Promise<Awaited<ReturnType<typeof fetchBestSourceMid>>>
      >()
      const queue = [...targetRows]
      const markDone = (symbol: string) => {
        if (cycle !== liveCycleRef.current) return
        progressUi.bump(symbol)
        publishLive(false)
      }
      const workers = Array.from({ length: 4 }, async () => {
        while (queue.length) {
          const r = queue.shift()
          if (!r) break
          const key = configKeyForRow(r)
          const gk = bareGroupKey(r.serverUno, r)
          const canon = canonByGroup.get(gk) || r
          const canonKey = configKeyForRow(canon)
          const cfg = configs[canonKey] || configs[key]
          const thr = thresholdFor(cfg, state.globalThresholdPct)
          const rowOurLag = ourStaleLagMsFor(cfg, globalOurStaleMin)
          const rowMktLag = marketStaleLagMsFor(cfg, globalMarketStaleMin)
          // Shared 我方 mid across AUDCAD / AUDCAD.c / …
          const apiMid = midPrice(canon.bid, canon.ask)
          const internal = internalSpreadPct(canon.bid, canon.ask)
          const srcId = cfg?.sourceId ?? null
          const matchSym = matchSymbol(canon)
          const ac = cfg?.assetClass || classifyAsset(matchSym)
          // Even with no configured sourceId, try live peers for the asset class
          // (one product can map to many peer sources).
          if (!srcId && ac === 'unmatched') {
            map[key] = {
              mid: null,
              apiMid,
              ourBid: canon.bid,
              ourAsk: canon.ask,
              ourPriceTime: canon.priceTime,
              ourPriceTimeLabel: canon.priceTimeLabel,
              spreadPct: null,
              internalPct: internal,
              error: t('paNoSourceMatched'),
            }
            if (!rowHasPrice(canon)) {
              breaches.push(
                makeSpreadBreachLog({
                  at,
                  key,
                  symbol: r.symbol,
                  serverUno: r.serverUno,
                  serverName: r.serverName,
                  bid: canon.bid,
                  ask: canon.ask,
                  priceTime: String(canon.priceTime),
                  internalSpreadPct: internal,
                  vsSourceSpreadPct: null,
                  sourceId: null,
                  sourceMid: null,
                  thresholdPct: thr,
                  trigger: 'internal',
                  note: 'no_price',
                }),
              )
            } else if (
              isOurPriceNotUpdated(canon.priceTime || canon.priceTimeLabel, at, rowOurLag)
            ) {
              breaches.push(
                makeSpreadBreachLog({
                  at,
                  key,
                  symbol: r.symbol,
                  serverUno: r.serverUno,
                  serverName: r.serverName,
                  bid: canon.bid,
                  ask: canon.ask,
                  priceTime: String(canon.priceTime),
                  internalSpreadPct: internal,
                  vsSourceSpreadPct: null,
                  sourceId: null,
                  sourceMid: null,
                  thresholdPct: thr,
                  trigger: 'internal',
                  note: 'stale_priceTime_vs_scan',
                }),
              )
            } else {
              // No market source → Lark-eligible when priced & fresh.
              breaches.push(
                makeSpreadBreachLog({
                  at,
                  key,
                  symbol: r.symbol,
                  serverUno: r.serverUno,
                  serverName: r.serverName,
                  bid: canon.bid,
                  ask: canon.ask,
                  priceTime: String(canon.priceTime),
                  internalSpreadPct: internal,
                  vsSourceSpreadPct: null,
                  sourceId: null,
                  sourceMid: null,
                  thresholdPct: thr,
                  trigger: 'internal',
                  note: 'no_source',
                }),
              )
            }
            markDone(r.symbol)
            continue
          }
          // Cache by symbol+primary+class+thr+apiMid so spread-aware failover is shared
          // across bare-suffix siblings with the same mid.
          const orderKey = (cfg?.sourceOrder || []).join(',')
          const marketCacheKey = `${matchSym}::${srcId || ''}::${ac}::${thr}::${apiMid.toFixed(6)}::${orderKey}`
          let pending = marketFetchCache.get(marketCacheKey)
          if (!pending) {
            pending = fetchBestSourceMid(matchSym, srcId, ac, {
              apiMid,
              thresholdPct: thr,
              sourceOrder: cfg?.sourceOrder,
            })
            marketFetchCache.set(marketCacheKey, pending)
          }
          const res = await pending
          // Walk peers until under-threshold mid, or exhaust all live-capable sources.
          const spreadPct =
            res.mid != null && Number.isFinite(res.mid) && apiMid > 0
              ? vsSourceSpreadPct(apiMid, res.mid)
              : null
          const usedSourceId = res.usedSourceId ?? srcId
          const comparedAlert = comparedSourcesForAlert(res.comparedSources, true)
          const comparedLog: SpreadLogEntry['comparedSources'] = comparedAlert
          const peerClosed =
            Boolean(res.marketClosed) ||
            (ac !== 'unmatched' && isPeerMarketClosed(ac, usedSourceId || srcId, at))
          const marketPriceTimeMs =
            !peerClosed && res.mid != null
              ? res.priceTimeMs != null && Number.isFinite(res.priceTimeMs)
                ? res.priceTimeMs
                : Date.now()
              : null
          const triedN = res.comparedSources?.length ?? 0
          const okN =
            res.comparedSources?.filter((c) => c.mid != null && Number.isFinite(c.mid)).length ?? 0
          opBatch.push(
            makeOpLog({
              at,
              stream: 'pull',
              action: peerClosed ? 'peer_closed' : res.error ? 'peer_pull_error' : 'peer_pull',
              detail: peerClosed
                ? `${r.symbol} 报价源休市 · 跳过拉取`
                : res.error
                  ? `${r.symbol} 拉取失败 · ${res.error}`
                  : `${r.symbol} 拉取友商 · 试 ${triedN} · 有价 ${okN}${
                      usedSourceId ? ` · 用 ${usedSourceId}` : ''
                    }`,
              symbol: r.symbol,
              key,
              serverUno: r.serverUno,
              serverName: r.serverName,
              sourceId: usedSourceId,
              meta: {
                tried: triedN,
                priced: okN,
                error: res.error || null,
                closed: peerClosed,
              },
            }),
          )
          if (!peerClosed) {
            opBatch.push(
              makeOpLog({
                at,
                stream: 'compare',
                action: 'mid_compare',
                detail:
                  res.mid != null && Number.isFinite(res.mid)
                    ? `${r.symbol} 比对 · 我方 ${formatMid(apiMid)} · 市场 ${formatMid(res.mid)} · 价差 ${
                        spreadPct != null ? formatSpreadPct(spreadPct) : '—'
                      } · 阈 ${thr.toFixed(2)}%`
                    : `${r.symbol} 比对 · 我方 ${formatMid(apiMid)} · 市场 —`,
                symbol: r.symbol,
                key,
                serverUno: r.serverUno,
                serverName: r.serverName,
                sourceId: usedSourceId,
                meta: {
                  apiMid,
                  marketMid: res.mid ?? null,
                  spreadPct: spreadPct ?? null,
                  thresholdPct: thr,
                },
              }),
            )
          }
          if (
            usedSourceId &&
            srcId &&
            usedSourceId !== srcId &&
            !peerClosed
          ) {
            opBatch.push(
              makeOpLog({
                at,
                stream: 'source_switch',
                action: 'failover_use',
                detail: `${r.symbol} 价格源切换 · ${srcId} → ${usedSourceId}${
                  res.underThreshold ? '（低于阈值）' : ''
                }`,
                symbol: r.symbol,
                key,
                serverUno: r.serverUno,
                serverName: r.serverName,
                fromSourceId: srcId,
                toSourceId: usedSourceId,
                sourceId: usedSourceId,
                meta: { underThreshold: Boolean(res.underThreshold) },
              }),
            )
          }
          map[key] = {
            mid: peerClosed ? null : res.mid,
            apiMid,
            ourBid: canon.bid,
            ourAsk: canon.ask,
            ourPriceTime: canon.priceTime,
            ourPriceTimeLabel: canon.priceTimeLabel,
            spreadPct: peerClosed ? null : spreadPct,
            internalPct: internal,
            error: peerClosed ? 'market_closed' : res.error,
            via: res.via,
            usedSourceId,
            underThreshold: res.underThreshold,
            marketClosed: peerClosed,
            comparedSources: res.comparedSources,
            marketPriceTimeMs: peerClosed ? null : marketPriceTimeMs,
            marketPriceTimeLabel:
              !peerClosed && marketPriceTimeMs != null
                ? formatMarketPriceTime(marketPriceTimeMs)
                : undefined,
          }
          // Only promote when a failover peer is under threshold (healthy match).
          if (
            !peerClosed &&
            res.underThreshold &&
            usedSourceId &&
            usedSourceId !== srcId &&
            res.mid != null
          ) {
            map[key].promoteSourceId = usedSourceId
          }
          if (!rowHasPrice(canon)) {
            breaches.push(
              makeSpreadBreachLog({
                at,
                key,
                symbol: r.symbol,
                serverUno: r.serverUno,
                serverName: r.serverName,
                bid: canon.bid,
                ask: canon.ask,
                priceTime: String(canon.priceTime),
                internalSpreadPct: internal,
                vsSourceSpreadPct: null,
                sourceId: srcId,
                sourceMid: null,
                thresholdPct: thr,
                trigger: 'internal',
                note: 'no_price',
                comparedSources: comparedLog,
              }),
            )
            markDone(r.symbol)
            continue
          }
          // Quote source closed → no peer-relative / stale alarms for this row.
          if (peerClosed) {
            markDone(r.symbol)
            continue
          }
          const stale = isOurPriceNotUpdated(
            canon.priceTime || canon.priceTimeLabel,
            at,
            rowOurLag,
          )
          const marketStale =
            !stale &&
            isMarketPriceNotUpdated(
              canon.priceTime || canon.priceTimeLabel,
              marketPriceTimeMs,
              rowMktLag,
            )
          if (res.mid == null || !Number.isFinite(res.mid) || !(res.mid > 0)) {
            breaches.push(
              makeSpreadBreachLog({
                at,
                key,
                symbol: r.symbol,
                serverUno: r.serverUno,
                serverName: r.serverName,
                bid: canon.bid,
                ask: canon.ask,
                priceTime: String(canon.priceTime),
                internalSpreadPct: internal,
                vsSourceSpreadPct: null,
                sourceId: srcId,
                sourceMid: null,
                thresholdPct: thr,
                trigger: 'internal',
                note: res.error || 'no_market',
                comparedSources: comparedLog,
              }),
            )
          } else if (stale) {
            breaches.push(
              makeSpreadBreachLog({
                at,
                key,
                symbol: r.symbol,
                serverUno: r.serverUno,
                serverName: r.serverName,
                bid: canon.bid,
                ask: canon.ask,
                priceTime: String(canon.priceTime),
                internalSpreadPct: internal,
                vsSourceSpreadPct: spreadPct,
                sourceId: usedSourceId,
                sourceMid: res.mid,
                thresholdPct: thr,
                trigger: 'vs_source',
                note: 'stale_priceTime_vs_scan',
                comparedSources: comparedLog,
              }),
            )
          } else if (marketStale) {
            breaches.push(
              makeSpreadBreachLog({
                at,
                key,
                symbol: r.symbol,
                serverUno: r.serverUno,
                serverName: r.serverName,
                bid: canon.bid,
                ask: canon.ask,
                priceTime: String(canon.priceTime),
                internalSpreadPct: internal,
                vsSourceSpreadPct: spreadPct,
                sourceId: usedSourceId,
                sourceMid: res.mid,
                thresholdPct: thr,
                trigger: 'vs_source',
                note: 'market_priceTime_lag',
                comparedSources: comparedLog,
              }),
            )
          } else if (spreadPct != null && spreadPct >= thr) {
            // Exhausted all peers — every available mid still ≥ thr.
            breaches.push(
              makeSpreadBreachLog({
                at,
                key,
                symbol: r.symbol,
                serverUno: r.serverUno,
                serverName: r.serverName,
                bid: canon.bid,
                ask: canon.ask,
                priceTime: String(canon.priceTime),
                internalSpreadPct: internal,
                vsSourceSpreadPct: spreadPct,
                sourceId: usedSourceId,
                sourceMid: res.mid,
                thresholdPct: thr,
                trigger: 'vs_source',
                note: 'mid_vs_market',
                comparedSources: comparedLog,
              }),
            )
          }
          markDone(r.symbol)
        }
      })
      await Promise.all(workers)
      if (cycle !== liveCycleRef.current) return
      progressUi.flush()
      publishLive(true)
      setLiveProgress({ done: total, total, symbol: '' })
      for (const b of breaches) {
        opBatch.push(
          makeOpLog({
            at,
            stream: 'alert',
            action: b.note || 'anomaly',
            detail: `${b.symbol || b.key} 告警 · ${b.note || b.trigger || 'breach'}${
              b.vsSourceSpreadPct != null
                ? ` · 价差 ${formatSpreadPct(b.vsSourceSpreadPct)}`
                : ''
            }`,
            symbol: b.symbol,
            key: b.key,
            serverUno: b.serverUno,
            serverName: b.serverName,
            sourceId: b.sourceId,
            meta: {
              trigger: b.trigger || null,
              note: b.note || null,
              spreadPct: b.vsSourceSpreadPct ?? null,
              thresholdPct: b.thresholdPct ?? null,
            },
          }),
        )
      }
      const peerStats = computePeerScanStats({
        rows: targetRows,
        live: map,
        scannedAt: at,
        marketStaleLagMs,
      })
      const ourNotUpdated = computeOurNotUpdatedCount({
        rows: targetRows,
        live: map,
        scannedAt: at,
        ourStaleLagMs: staleLagMinutesToMs(globalOurStaleMin),
      })
      // Promote logs before setState (avoid StrictMode double-append into opBatch).
      for (const [key, L] of Object.entries(map)) {
        if (!L.promoteSourceId) continue
        const c = configs[key]
        const fromId = c?.sourceId
        if (fromId !== L.promoteSourceId) {
          opBatch.push(
            makeOpLog({
              at,
              stream: 'source_switch',
              action: 'promote_persist',
              detail: `${key} 持久化价格源 · ${fromId || '—'} → ${L.promoteSourceId}`,
              key,
              symbol: key,
              fromSourceId: fromId,
              toSourceId: L.promoteSourceId,
              sourceId: L.promoteSourceId,
            }),
          )
        }
      }
      setState((prev) => {
        let configsNext = prev.configs
        for (const [key, L] of Object.entries(map)) {
          if (!L.promoteSourceId) continue
          const c = configsNext[key]
          if (!c) continue
          configsNext = {
            ...configsNext,
            [key]: { ...c, sourceId: L.promoteSourceId },
          }
        }
        // Keep AUDCAD / AUDCAD.c / … on the same promoted peer source.
        configsNext = syncBareGroupConfigs(targetRows, configsNext)
        const breachKeys = new Set(breaches.map((b) => b.key).filter(Boolean) as string[])
        for (const b of breaches) {
          if (!b.key) continue
          const c = configsNext[b.key]
          if (!c || c.alarmDismissed) continue
          configsNext = {
            ...configsNext,
            [b.key]: { ...c, needsReview: true },
          }
        }
        // Clear sticky 待复核 when the row is healthy again (spread ok, price fresh, source ok).
        for (const r of targetRows) {
          const key = configKeyForRow(r)
          if (breachKeys.has(key)) continue
          const c = configsNext[key]
          if (!c?.needsReview) continue
          const L = map[key]
          const thr = thresholdFor(c, state.globalThresholdPct)
          const ac = c.assetClass || classifyAsset(matchSymbol(r))
          const flags = computeRowAlarmFlags({
            r,
            cfg: c,
            ac,
            L,
            thr,
            scanAt: at,
            ourStaleLagMs: ourStaleLagMsFor(c, globalOurStaleMin),
            marketStaleLagMs: marketStaleLagMsFor(c, globalMarketStaleMin),
          })
          if (!flags.rowRed && !flags.rowYellow) {
            configsNext = {
              ...configsNext,
              [key]: { ...c, needsReview: false },
            }
          }
        }
        const lastScanSummary = prev.lastScanSummary
          ? {
              ...prev.lastScanSummary,
              notUpdatedCount: ourNotUpdated,
              peerNoPriceCount: peerStats.peerNoPriceCount,
              peerNotUpdatedCount: peerStats.peerNotUpdatedCount,
            }
          : prev.lastScanSummary
        const scanLogs = (prev.scanLogs || []).map((entry, i) =>
          i === 0
            ? {
                ...entry,
                summary: {
                  ...entry.summary,
                  notUpdatedCount: ourNotUpdated,
                  peerNoPriceCount: peerStats.peerNoPriceCount,
                  peerNotUpdatedCount: peerStats.peerNotUpdatedCount,
                },
              }
            : entry,
        )
        opBatch.push(
          makeOpLog({
            at,
            stream: 'pull',
            action: 'live_cycle_end',
            detail: `友商周期结束 · 比对 ${targetRows.length} · 告警 ${breaches.length}`,
            meta: {
              checked: targetRows.length,
              breaches: breaches.length,
              ourNotUpdated,
              peerNoPrice: peerStats.peerNoPriceCount,
              peerNotUpdated: peerStats.peerNotUpdatedCount,
            },
          }),
        )
        return {
          ...prev,
          configs: configsNext,
          lastScanSummary,
          scanLogs,
          spreadLogs: prependSpreadLogs(prev.spreadLogs, [
            makeSpreadRunLog({
              at,
              checked: targetRows.length,
              breachCount: breaches.length,
              thresholdPct: state.globalThresholdPct,
            }),
            ...breaches,
          ]),
          opLogs: prependOpLogs(prev.opLogs, opBatch),
        }
      })
      if (breaches.length) {
        const labels: Record<string, string> = {}
        for (const r of targetRows) labels[configKeyForRow(r)] = r.priceTimeLabel
        const undismissed = breaches.filter((b) => {
          if (!b.key) return false
          return !configs[b.key]?.alarmDismissed
        })
        notifyYanImmediate(undismissed, labels)
        setState((prev) => ({
          ...prev,
          opLogs: prependOpLogs(prev.opLogs, [
            makeOpLog({
              at,
              stream: 'alert',
              action: 'lark_immediate',
              detail: `即时 Lark 推送 · ${undismissed.length} 条异常`,
              meta: { count: undismissed.length },
            }),
          ]),
        }))
      }
      } finally {
        // Only the latest cycle owns the busy/progress chrome.
        if (cycle === liveCycleRef.current) {
          setLiveBusy(false)
          setLiveProgress({ done: total, total, symbol: '' })
          // Keep final progress visible briefly, then clear.
          window.setTimeout(() => {
            if (cycle !== liveCycleRef.current) return
            setLiveProgress((cur) => (cur && cur.done >= cur.total ? null : cur))
          }, 1800)
        }
      }
    },
    [
      t,
      tf,
      state.globalThresholdPct,
      globalOurStaleMin,
      globalMarketStaleMin,
      marketStaleLagMs,
      notifyYanImmediate,
    ],
  )

  // After Pull API / JSON paste / sample (`commitRows` bumps lastLiveAt), auto-compare peers.
  // Reload starts with lastLiveAt=null (not restored) so this does not fetch on mount.
  useEffect(() => {
    if (!state.lastLiveAt || !rows.length) return
    void refreshLiveSpreads(rows, state.configs)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when snapshot identity changes
  }, [state.lastLiveAt])

  const updateConfig = (key: string, patch: Partial<SymbolConfig>) => {
    const at = Date.now()
    const patchKeys = Object.keys(patch).join(',')
    setState((prev) => {
      const before = prev.configs[key]
      let configs: Record<string, SymbolConfig> = {
        ...prev.configs,
        [key]: { ...prev.configs[key], symbol: key, ...patch } as SymbolConfig,
      }
      const manualLogs: OpLogEntry[] = [
        makeOpLog({
          at,
          stream: 'manual',
          action: 'config_patch',
          detail: `${key} 人工操作 · ${patchKeys}${
            'sourceId' in patch
              ? ` · 源 ${before?.sourceId || '—'} → ${patch.sourceId ?? '—'}`
              : ''
          }${
            'alarmFeedback' in patch
              ? ` · 告警反馈 ${feedbackLogLabel(
                  (before?.alarmFeedback as AlarmFeedback | null | undefined) ?? null,
                )} → ${feedbackLogLabel(
                  (patch.alarmFeedback as AlarmFeedback | null | undefined) ?? null,
                )}`
              : ''
          }${
            'alarmDismissed' in patch && patch.alarmDismissed && !('alarmFeedback' in patch)
              ? ' · 忽略告警'
              : ''
          }${
            'needsReview' in patch && !('alarmFeedback' in patch)
              ? patch.needsReview
                ? ' · 标待复核'
                : ' · 清除待复核'
              : ''
          }`,
          key,
          symbol: key,
          fromSourceId: before?.sourceId,
          toSourceId: 'sourceId' in patch ? patch.sourceId ?? null : undefined,
          sourceId: 'sourceId' in patch ? patch.sourceId ?? null : before?.sourceId,
          meta: {
            fields: patchKeys,
            ...('alarmFeedback' in patch
              ? {
                  alarmFeedback: patch.alarmFeedback ?? null,
                  prevAlarmFeedback: before?.alarmFeedback ?? null,
                }
              : {}),
          },
        }),
      ]
      if ('alarmFeedback' in patch) {
        manualLogs.push(
          makeOpLog({
            at,
            stream: 'manual',
            action: 'alarm_feedback',
            detail: `${key} 人工标注告警 · ${feedbackLogLabel(
              (before?.alarmFeedback as AlarmFeedback | null | undefined) ?? null,
            )} → ${feedbackLogLabel(
              (patch.alarmFeedback as AlarmFeedback | null | undefined) ?? null,
            )}`,
            key,
            symbol: key,
            sourceId: before?.sourceId,
            meta: {
              alarmFeedback: patch.alarmFeedback ?? null,
              prevAlarmFeedback: before?.alarmFeedback ?? null,
              alarmFeedbackAt: patch.alarmFeedbackAt ?? at,
              alarmFeedbackNote:
                patch.alarmFeedbackNote ?? before?.alarmFeedbackNote ?? null,
            },
          }),
        )
        const nextFb = patch.alarmFeedback as AlarmFeedback | null | undefined
        if (nextFb === 'correct' || nextFb === 'suspect' || nextFb === 'wrong') {
          void ingestPriceAlarmHistory([
            feedbackHistoryEvent({
              key,
              symbol: before?.symbol || key,
              feedback: nextFb,
              note:
                (patch.alarmFeedbackNote as string | null | undefined) ??
                before?.alarmFeedbackNote ??
                null,
              at,
              cfg: { ...(before || {}), ...patch } as SymbolConfig,
            }),
          ])
        }
      }
      if ('sourceId' in patch && (before?.sourceId ?? null) !== (patch.sourceId ?? null)) {
        manualLogs.push(
          makeOpLog({
            at,
            stream: 'source_switch',
            action: 'manual_assign',
            detail: `${key} 人工切换价格源 · ${before?.sourceId || '—'} → ${
              patch.sourceId || '—'
            }`,
            key,
            symbol: key,
            fromSourceId: before?.sourceId,
            toSourceId: patch.sourceId ?? null,
            sourceId: patch.sourceId ?? null,
          }),
        )
      }
      // Source / class / per-symbol limits apply to every suffix variant of the same bare symbol.
      const syncKeys =
        'sourceId' in patch ||
        'sourceOrder' in patch ||
        'assetClass' in patch ||
        'thresholdPct' in patch ||
        'ourStaleLagMinutes' in patch ||
        'marketStaleLagMinutes' in patch
      if (syncKeys) {
        const edited = rows.find((r) => configKeyForRow(r) === key)
        if (edited) {
          const gk = bareGroupKey(edited.serverUno, edited)
          for (const r of rows) {
            if (bareGroupKey(r.serverUno, r) !== gk) continue
            const k = configKeyForRow(r)
            const cur = configs[k] || {
              symbol: k,
              assetClass: classifyAsset(matchSymbol(r)),
              sourceId: null as string | null,
              sourceOrder: null as string[] | null,
              thresholdPct: null as number | null,
              ourStaleLagMinutes: null as number | null,
              marketStaleLagMinutes: null as number | null,
              notes: '',
              alarmDismissed: false,
              needsReview: false,
              serverUno: r.serverUno,
              serverName: r.serverName,
            }
            configs = {
              ...configs,
              [k]: {
                ...cur,
                symbol: k,
                ...('sourceId' in patch ? { sourceId: patch.sourceId ?? null } : {}),
                ...('sourceOrder' in patch
                  ? { sourceOrder: patch.sourceOrder ?? null }
                  : {}),
                ...('assetClass' in patch && patch.assetClass
                  ? { assetClass: patch.assetClass }
                  : {}),
                ...('thresholdPct' in patch
                  ? { thresholdPct: patch.thresholdPct ?? null }
                  : {}),
                ...('ourStaleLagMinutes' in patch
                  ? { ourStaleLagMinutes: patch.ourStaleLagMinutes ?? null }
                  : {}),
                ...('marketStaleLagMinutes' in patch
                  ? { marketStaleLagMinutes: patch.marketStaleLagMinutes ?? null }
                  : {}),
                serverUno: r.serverUno ?? cur.serverUno,
                serverName: r.serverName ?? cur.serverName,
              } as SymbolConfig,
            }
          }
        }
      }
      return { ...prev, configs, opLogs: prependOpLogs(prev.opLogs, manualLogs) }
    })
  }

  /** Dry-run / force Yan DM — only mid-vs-live-peer breaches (skip empty 友商 mid). */
  const pushLark = async (mode: 'dry' | 'send') => {
    setLarkBusy(true)
    setLarkOut(null)
    try {
      const now = Date.now()
      const breaches: ImmediateDeskBreach[] = []
      for (const r of rows) {
        const key = configKeyForRow(r)
        const cfg = state.configs[key]
        if (cfg?.alarmDismissed) continue
        const L = live[key]
        const our = effectiveOurQuote(r, L)
        const thr = thresholdFor(cfg, state.globalThresholdPct)
        const marketMid =
          L?.mid != null && Number.isFinite(L.mid) && L.mid > 0 ? L.mid : null
        const priced = rowHasPrice(our)
        const apiMidRaw = L?.apiMid ?? midPrice(our.bid, our.ask)
        const apiMid = priced && Number.isFinite(apiMidRaw) && apiMidRaw > 0 ? apiMidRaw : undefined
        const spreadPct =
          L?.spreadPct != null && Number.isFinite(L.spreadPct)
            ? L.spreadPct
            : L?.internalPct ?? internalSpreadPct(our.bid, our.ask)
        const priceTime = String(our.priceTime ?? '')
        const marketSourceId = L?.usedSourceId ?? L?.promoteSourceId ?? cfg?.sourceId ?? null
        const comparedSources = comparedSourcesForAlert(L?.comparedSources, true)
        const ac = cfg?.assetClass || classifyAsset(matchSymbol(r))
        const peerClosed =
          Boolean(L?.marketClosed) ||
          (ac !== 'unmatched' && isPeerMarketClosed(ac, marketSourceId, now))
        // Closed peer session: only keep 我方无价格; skip spread / stale / no_market noise.
        if (peerClosed && priced) continue
        const alertReason = resolveAlertReason({
          priceTime,
          priceTimeLabel: our.priceTimeLabel,
          detectedAt: now,
          marketMid,
          spreadPct,
          thresholdPct: thr,
          bid: our.bid,
          ask: our.ask,
          apiMid,
          alertReason: !priced
            ? 'no_price'
            : isOurPriceNotUpdated(
                  our.priceTime || our.priceTimeLabel,
                  now,
                  ourStaleLagMsFor(cfg, globalOurStaleMin),
                )
              ? 'stale_price'
              : isMarketPriceNotUpdated(
                    our.priceTime || our.priceTimeLabel,
                    L?.marketPriceTimeMs,
                    marketStaleLagMsFor(cfg, globalMarketStaleMin),
                  )
                ? 'stale_market'
                : marketMid == null
                  ? 'no_market'
                  : undefined,
        })
        if (!alertReason) continue
        breaches.push({
          key,
          symbol: r.symbol,
          serverUno: r.serverUno,
          serverName: r.serverName,
          spreadPct,
          thresholdPct: thr,
          bid: our.bid,
          ask: our.ask,
          apiMid,
          marketMid,
          marketSourceId,
          marketSourceName: marketSourceLabel(marketSourceId, L?.via, true),
          ...(comparedSources?.length ? { comparedSources } : {}),
          priceTime,
          priceTimeLabel: our.priceTimeLabel,
          detectedAt: now,
          trigger:
            alertReason === 'no_market' || alertReason === 'no_price' ? 'internal' : 'vs_source',
          alertReason,
          note:
            alertReason === 'no_price'
              ? 'no_price'
              : alertReason === 'no_market'
                ? L?.error || 'no_market'
                : alertReason === 'stale_price'
                  ? 'stale_priceTime_vs_scan'
                  : alertReason === 'stale_market'
                    ? 'market_priceTime_lag'
                    : undefined,
        })
      }
      if (!breaches.length) {
        setState((prev) => ({
          ...prev,
          opLogs: prependOpLogs(prev.opLogs, [
            makeOpLog({
              at: now,
              stream: 'manual',
              action: mode === 'dry' ? 'lark_dry_skip' : 'lark_send_skip',
              detail: `人工 · Lark ${mode === 'dry' ? '预览' : '推送'} · 无异常可发`,
            }),
          ]),
        }))
        setLarkOut(
          JSON.stringify(
            {
              ok: true,
              skipped: true,
              reason: 'no_anomalies',
              hint: '当前没有我方无报价 / 市场无报价 / 我方价格未更新 / 市场价格未更新 / 价差超阈的异常项。',
            },
            null,
            2,
          ),
        )
        return
      }
      const r = await pushImmediateBreachesToYan({
        breaches,
        lang: 'zh-Hans',
        dry: mode === 'dry',
      })
      setState((prev) => ({
        ...prev,
        opLogs: prependOpLogs(prev.opLogs, [
          makeOpLog({
            at: now,
            stream: 'manual',
            action: mode === 'dry' ? 'lark_dry' : 'lark_send',
            detail: `人工 · Lark ${mode === 'dry' ? '预览' : '推送'} · ${breaches.length} 条`,
            meta: { count: breaches.length, dry: mode === 'dry' },
          }),
          makeOpLog({
            at: now,
            stream: 'alert',
            action: mode === 'dry' ? 'lark_dry_card' : 'lark_push',
            detail: `告警卡 · ${mode === 'dry' ? '预览' : '已推送'} · ${breaches.length} 异常`,
            meta: { count: breaches.length, dry: mode === 'dry' },
          }),
        ]),
      }))
      setLarkOut(JSON.stringify(r.raw ?? r, null, 2))
    } catch (e) {
      setLarkOut(e instanceof Error ? e.message : String(e))
    } finally {
      setLarkBusy(false)
    }
  }

  const reviewCfg = reviewSym ? state.configs[reviewSym] : null
  const reviewSources = reviewCfg
    ? catalogSourcesOrdered(
        reviewCfg.assetClass,
        reviewCfg.sourceId,
        reviewCfg.sourceOrder,
      )
    : []
  const reviewSymParts = reviewSym ? parseRowKey(reviewSym) : null
  const reviewRawSymbol = reviewSymParts?.symbol || reviewSym || ''
  const reviewMatchSymbol = matchSymbol({
    symbol: reviewRawSymbol,
    baseSymbol: bareSymbol(reviewRawSymbol) || reviewRawSymbol,
  })

  const rowViews: RowView[] = useMemo(() => {
    const views = filtered.map((r) => {
      const key = configKeyForRow(r)
      const cfg = state.configs[key]
      const catalog =
        lookupSymbolAssetType(r.symbol) ||
        (cfg?.assetTypeName
          ? null
          : lookupSymbolAssetType(matchSymbol(r)))
      const ac =
        cfg?.assetClass ||
        catalog?.assetClass ||
        classifyAsset(r.symbol)
      const typeName = cfg?.assetTypeName || catalog?.typeName || null
      const src = findSource(cfg?.sourceId)
      const L = live[key]
      const thr = thresholdFor(cfg, state.globalThresholdPct)
      const scanAt = state.lastLiveAt ?? state.lastScanSummary?.scannedAt ?? Date.now()
      const flags = computeRowAlarmFlags({
        r,
        cfg,
        ac,
        L,
        thr,
        scanAt,
        ourStaleLagMs: ourStaleLagMsFor(cfg, globalOurStaleMin),
        marketStaleLagMs: marketStaleLagMsFor(cfg, globalMarketStaleMin),
      })
      return {
        r,
        key,
        ac,
        typeName,
        srcId: cfg?.sourceId ?? null,
        srcName: src ? (zh ? src.nameZh : src.name) : cfg?.sourceId || null,
        srcKind: src ? kindLabel(src.kind, zh) : null,
        L,
        thr,
        over: flags.over,
        staleQuote: flags.staleQuote,
        marketStale: flags.marketStale,
        marketClosed: flags.marketClosed,
        rowRed: flags.rowRed,
        rowYellow: flags.rowYellow,
        sourceMissing: flags.sourceMissing,
        priced: flags.priced,
        peerMidMissing: flags.peerMidMissing,
        alarmHit: flags.alarmHit,
      }
    })
    if (alarmsOnly) {
      return [...views].sort(compareAlarmsOnlyRows)
    }
    if (!monitorSort) return views
    const classLabelOf = (v: RowView) =>
      v.typeName
        ? assetTypeLabel(v.typeName, zh ? 'zh' : 'en')
        : assetClassLabel(v.ac, zh ? 'zh' : 'en')
    return [...views].sort((a, b) => compareMonitorRows(a, b, monitorSort, classLabelOf))
  }, [
    filtered,
    state.configs,
    state.globalThresholdPct,
    state.lastLiveAt,
    state.lastScanSummary?.scannedAt,
    live,
    zh,
    monitorSort,
    alarmsOnly,
    globalOurStaleMin,
    globalMarketStaleMin,
  ])

  const downloadMonitorCsv = useCallback(() => {
    const yn = (v: boolean) => (v ? t('paCsvYes') : t('paCsvNo'))
    const statusOf = (v: RowView) => {
      if (v.marketClosed) return t('paCsvStatusClosed')
      if (v.rowRed) return t('paCsvStatusRed')
      if (v.rowYellow) return t('paCsvStatusYellow')
      return t('paCsvStatusOk')
    }
    const scanAt = state.lastLiveAt ?? state.lastScanSummary?.scannedAt ?? Date.now()
    const feedbackLabel = (f: AlarmFeedback | null | undefined) => {
      if (f === 'correct') return t('paFeedbackCorrect')
      if (f === 'suspect') return t('paFeedbackSuspect')
      if (f === 'wrong') return t('paFeedbackWrong')
      return ''
    }
    const rows: MonitorCsvRow[] = rowViews.map((v) => {
      const our = effectiveOurQuote(v.r, v.L)
      const typeLabel = v.typeName
        ? assetTypeLabel(v.typeName, zh ? 'zh' : 'en')
        : ''
      const classLabel = assetClassLabel(v.ac, zh ? 'zh' : 'en')
      const srcLabel = v.srcName
        ? `${v.srcName}${v.srcKind ? ` · ${v.srcKind}` : ''}`
        : v.srcId || ''
      const mktMid =
        v.marketClosed || v.L?.mid == null
          ? ''
          : formatMid(v.L.mid)
      const spread =
        v.marketClosed || v.L?.spreadPct == null
          ? ''
          : formatSpreadPct(v.L.spreadPct)
      return {
        server:
          v.r.serverUno != null ? formatServerLabel(v.r.serverUno, v.r.serverName) : '',
        region: serverRegionOf(v.r.serverUno, v.r.serverName) || '',
        brand: brandOf(v.r.serverName, v.r.serverUno) || '',
        symbol: displaySymbol(v.r),
        bareSymbol: displayBaseSymbol(v.r),
        assetType: typeLabel || classLabel,
        assetClass: classLabel,
        bid: Number.isFinite(our.bid) ? String(our.bid) : '',
        ask: Number.isFinite(our.ask) ? String(our.ask) : '',
        ourPriceTime: formatPriceTime(our.priceTime, scanAt),
        marketPriceTime:
          v.L?.marketPriceTimeMs != null
            ? formatMarketPriceTime(v.L.marketPriceTimeMs)
            : v.L?.marketPriceTimeLabel || '',
        source: srcLabel,
        ourSpreadPct: formatSpreadPct(v.L?.internalPct),
        ourMid: formatMid(v.L?.apiMid ?? midPrice(v.r.bid, v.r.ask)),
        marketMid: mktMid,
        midSpreadPct: spread,
        thresholdPct: v.thr.toFixed(2),
        rowStatus: statusOf(v),
        ourStale: yn(v.staleQuote),
        marketStale: yn(v.marketStale),
        marketClosed: yn(v.marketClosed),
        peerMidMissing: yn(v.peerMidMissing),
        sourceMissing: yn(v.sourceMissing),
        feedback: feedbackLabel(state.configs[v.key]?.alarmFeedback),
        feedbackNote: state.configs[v.key]?.alarmFeedbackNote || '',
      }
    })
    const headers = {
      server: t('paCsvColServer'),
      region: t('paCsvColRegion'),
      brand: t('paCsvColBrand'),
      symbol: t('paCsvColSymbol'),
      bareSymbol: t('paCsvColBare'),
      assetType: t('paCsvColAssetType'),
      assetClass: t('paCsvColAssetClass'),
      bid: t('paCsvColBid'),
      ask: t('paCsvColAsk'),
      ourPriceTime: t('paCsvColOurPriceTime'),
      marketPriceTime: t('paCsvColMarketPriceTime'),
      source: t('paCsvColSource'),
      ourSpreadPct: t('paCsvColOurSpread'),
      ourMid: t('paCsvColOurMid'),
      marketMid: t('paCsvColMarketMid'),
      midSpreadPct: t('paCsvColMidSpread'),
      thresholdPct: t('paCsvColThr'),
      rowStatus: t('paCsvColStatus'),
      ourStale: t('paCsvColOurStale'),
      marketStale: t('paCsvColMarketStale'),
      marketClosed: t('paCsvColMarketClosed'),
      peerMidMissing: t('paCsvColPeerMissing'),
      sourceMissing: t('paCsvColSourceMissing'),
      feedback: t('paCsvColFeedback'),
      feedbackNote: t('paFeedbackNote'),
    } as const
    downloadCsv(rowsToCsv(rows, headers), monitorCsvFilename())
  }, [rowViews, state.configs, state.lastLiveAt, state.lastScanSummary?.scannedAt, t, zh])

  const onMonitorHeaderDblClick = (key: MonitorSortKey) => {
    setMonitorSort((prev) => {
      if (prev?.key === key) {
        return { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
      }
      // Spreads / thresholds: start high→low; everything else A→Z / low→high
      const descFirst = key === 'spread' || key === 'internal' || key === 'thr'
      return { key, dir: descFirst ? 'desc' : 'asc' }
    })
  }

  const sortMark = (key: MonitorSortKey) => {
    if (monitorSort?.key !== key) return null
    return (
      <span className="pa-sort-mark" aria-hidden>
        {monitorSort.dir === 'asc' ? ' ↑' : ' ↓'}
      </span>
    )
  }

  const sortableTh = (key: MonitorSortKey, className: string, label: string, tipKey: string) => (
    <th
      {...tip.bind(`th-${key}`, `${t(tipKey)} · ${t('paSortDblClick')}`, {
        className: `${className}${monitorSort?.key === key ? ' is-sorted' : ''} pa-th-sortable`,
        onDoubleClick: () => onMonitorHeaderDblClick(key),
      })}
    >
      {label}
      {sortMark(key)}
    </th>
  )

  const plainTh = (id: string, tipKey: string, label: string, className = '') => (
    <th {...tip.bind(id, t(tipKey), { className })}>{label}</th>
  )

  const feedbackLabelOf = (f: AlarmFeedback | null | undefined) => {
    if (f === 'correct') return t('paFeedbackCorrect')
    if (f === 'suspect') return t('paFeedbackSuspect')
    if (f === 'wrong') return t('paFeedbackWrong')
    return t('paFeedback')
  }

  const setAlarmFeedback = (
    key: string,
    feedback: AlarmFeedback | null,
    note?: string | null,
  ) => {
    updateConfig(key, alarmFeedbackPatch(feedback, Date.now(), note))
  }

  const saveFeedbackNote = (key: string, note: string, feedback: AlarmFeedback | null) => {
    if (feedback) {
      updateConfig(key, alarmFeedbackPatch(feedback, Date.now(), note))
    } else {
      updateConfig(key, alarmFeedbackNotePatch(note))
    }
  }

  const renderActions = (v: RowView) => {
    const cfg = state.configs[v.key]
    const feedback = cfg?.alarmFeedback ?? null
    const showFeedback = v.alarmHit || Boolean(feedback)
    const open = feedbackOpenKey === v.key
    const noteValue =
      feedbackNoteDraft[v.key] ?? cfg?.alarmFeedbackNote ?? ''
    return (
      <div className="pa-actions-cell">
        <button
          type="button"
          {...tip.bind(`review-${v.key}`, t('paTipBtnReview'), {
            className: 'btn pa-action-btn',
            onClick: () => setReviewSym(v.key),
          })}
        >
          {t('paReview')}
        </button>
        {showFeedback && (
          <div className={`pa-feedback-wrap${open ? ' is-open' : ''}`}>
            <button
              type="button"
              className={`btn pa-action-btn pa-feedback-toggle${feedback ? ' is-set' : ''}`}
              title={t('paTipBtnFeedback')}
              aria-expanded={open}
              aria-label={t('paFeedback')}
              onClick={() => {
                setFeedbackOpenKey((cur) => (cur === v.key ? null : v.key))
                setFeedbackNoteDraft((d) => ({
                  ...d,
                  [v.key]: d[v.key] ?? cfg?.alarmFeedbackNote ?? '',
                }))
              }}
            >
              {feedbackLabelOf(feedback)}
            </button>
            {open && (
              <div className="pa-feedback-panel" role="group" aria-label={t('paFeedback')}>
                <div className="pa-feedback-btns">
                  {ALARM_FEEDBACK_VALUES.map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={`btn pa-feedback-choice${feedback === f ? ' is-active' : ''}`}
                      onClick={() => {
                        const note = feedbackNoteDraft[v.key] ?? cfg?.alarmFeedbackNote ?? ''
                        setAlarmFeedback(v.key, f, note)
                      }}
                    >
                      {feedbackLabelOf(f)}
                    </button>
                  ))}
                </div>
                <label className="pa-feedback-note">
                  <span className="pa-feedback-note-label">{t('paFeedbackNote')}</span>
                  <textarea
                    className="pa-feedback-note-input"
                    rows={2}
                    maxLength={500}
                    placeholder={t('paFeedbackNotePlaceholder')}
                    value={noteValue}
                    onChange={(e) => {
                      const val = e.target.value
                      setFeedbackNoteDraft((d) => ({ ...d, [v.key]: val }))
                    }}
                    onBlur={() => {
                      const draft = feedbackNoteDraft[v.key]
                      if (draft === undefined) return
                      const prev = cfg?.alarmFeedbackNote ?? ''
                      if (draft.trim() === prev.trim()) return
                      saveFeedbackNote(v.key, draft, feedback)
                    }}
                  />
                </label>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  const serverOptions = useMemo(() => {
    const map = new Map<number, string>()
    for (const r of rows) {
      if (r.serverUno != null) map.set(r.serverUno, r.serverName || String(r.serverUno))
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0])
  }, [rows])

  /** Always expose ops-map brands/regions for检索 — not only values present in current rows. */
  const brandOptions = useMemo(() => {
    const set = new Set<string>(catalogServerBrands())
    for (const r of rows) {
      const mapped = serverBrandOf(
        r.serverUno,
        r.serverName || (r.serverUno != null ? serverNameOf(r.serverUno) : ''),
      )
      if (mapped) set.add(mapped)
    }
    return [...set].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
  }, [rows])

  const regionOptions = useMemo(() => {
    const set = new Set<string>(catalogServerRegions())
    for (const r of rows) {
      const reg = serverRegionOf(
        r.serverUno,
        r.serverName || (r.serverUno != null ? serverNameOf(r.serverUno) : ''),
      )
      if (reg) set.add(reg)
    }
    return [...set].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
  }, [rows])

  const sourceCoverage = useMemo(
    () => buildSourceCoverage(rows, state.configs),
    [rows, state.configs],
  )

  const onRematchSources = () => {
    if (!rows.length) return
    const configs = rematchConfigs(rows, state.configs, { forceAll: true })
    setState((s) => ({ ...s, configs }))
    void refreshLiveSpreads(rows, configs)
  }

  const tipTabIngest = tip.bind('tab-ingest', t('paTipTabIngest'))
  const tipTabMonitor = tip.bind('tab-monitor', t('paTipTabMonitor'))
  const tipTabSources = tip.bind('tab-sources', t('paTipTabSources'))
  const tipTabLogs = tip.bind('tab-logs', t('paTipTabLogs'))
  const tipTabGuide = tip.bind('tab-guide', t('paTipTabGuide'))

  const flatLogsAll = useMemo(
    () =>
      flattenLogs({
        opLogs: state.opLogs || [],
        spreadLogs: state.spreadLogs || [],
        scanLogs: state.scanLogs || [],
        configs: state.configs,
      }),
    [state.opLogs, state.spreadLogs, state.scanLogs, state.configs],
  )
  const flatLogsFiltered = useMemo(
    () => filterFlatLogs(flatLogsAll, logsFilters),
    [flatLogsAll, logsFilters],
  )
  const filteredLogIds = useMemo(
    () => new Set(flatLogsFiltered.map((r) => r.id)),
    [flatLogsFiltered],
  )
  const logRegionOptions = useMemo(() => uniqueRegions(flatLogsAll), [flatLogsAll])
  const logAssetTypeOptions = useMemo(
    () => uniqueAssetTypes(flatLogsAll),
    [flatLogsAll],
  )
  const logBrandOptions = useMemo(() => {
    const set = new Set<string>([...catalogServerBrands(), ...uniqueBrands(flatLogsAll)])
    return [...set].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
  }, [flatLogsAll])
  const logServerRegionOptions = useMemo(() => {
    const set = new Set<string>([
      ...catalogServerRegions(),
      ...uniqueServerRegions(flatLogsAll),
    ])
    return [...set].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
  }, [flatLogsAll])

  const patchLogsFilter = <K extends keyof LogsExportFilters>(
    key: K,
    value: LogsExportFilters[K],
  ) => {
    setLogsFilters((prev) => ({ ...prev, [key]: value }))
  }

  const exportLogsNow = (format: 'csv' | 'json') => {
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
    if (format === 'csv') {
      exportFilteredLogsCsv(flatLogsFiltered, `price-alarm-logs-${stamp}.csv`)
      return
    }
    const ids = filteredLogIds
    exportFilteredLogsJson(
      {
        exportedAt: new Date().toISOString(),
        filters: logsFilters,
        rows: flatLogsFiltered,
        opLogs: (state.opLogs || []).filter((e) => ids.has(e.id)),
        spreadLogs: (state.spreadLogs || []).filter((e) => ids.has(e.id)),
        scanLogs: (state.scanLogs || []).filter((e) => ids.has(e.id)),
      },
      `price-alarm-logs-${stamp}.json`,
    )
  }

  return (
    <div className="panel price-alarm-page">
      {tip.layer}
      <header className="panel-head pa-panel-head">
        <div>
          <p className="kicker">{t('paKicker')}</p>
          <h2>
            {t('paTitle')}
            {alarmCount > 0 && (
              <span className="pa-alarm-badge pa-alarm-badge-inline" title={t('paActiveAlarms')}>
                {alarmCount}
              </span>
            )}
          </h2>
        </div>
        <div className="lang-switch pa-lang-switch" role="group" aria-label={t('paLangSwitch')}>
          {(Object.keys(langLabel) as Array<keyof typeof langLabel>).map((code) => (
            <button
              key={code}
              type="button"
              {...tip.bind(`lang-${code}`, t('paTipBtnLang'), {
                className: lang === code ? 'active' : '',
                onClick: () => setLang(code),
              })}
            >
              {langLabel[code]}
            </button>
          ))}
        </div>
      </header>

      {state.staleAlarm && !state.staleAlarmDismissed && (
        <div className="pa-banner pa-banner-stale" role="alert">
          <div>
            <strong>{t('paStaleTitle')}</strong>
            <p className="muted">{t('paStaleBody')}</p>
          </div>
          <div className="pa-banner-actions">
            <button
              type="button"
              disabled={busy}
              {...tip.bind('btn-pull-retry', t('paTipBtnPullRetry'), {
                className: 'archive-btn primary-archive',
                onClick: () => void onForcePullRetry(),
              })}
            >
              {t('paPullRetry')}
            </button>
            <button
              type="button"
              {...tip.bind('btn-stale-dismiss', t('paTipBtnDismiss'), {
                className: 'archive-btn',
                onClick: () => setState((s) => ({ ...s, staleAlarmDismissed: true })),
              })}
            >
              {t('paDismiss')}
            </button>
          </div>
        </div>
      )}

      <div className="subnav-scroll" data-scroll-hint="1">
        <div className="subnav" role="tablist" aria-label={t('paTabAria')}>
          <NavLink
            to="/price-alarm/ingest"
            {...tipTabIngest}
            className={({ isActive }) =>
              `${tipTabIngest.className}${isActive ? ' active' : ''}`
            }
          >
            {t('paTabIngest')}
          </NavLink>
          <NavLink
            to="/price-alarm"
            end
            {...tipTabMonitor}
            aria-busy={
              busy ||
              crawlProgress?.phase === 'pulling' ||
              liveBusy ||
              undefined
            }
            className={({ isActive }) =>
              `${tipTabMonitor.className} pa-tab-monitor${isActive ? ' active' : ''}${
                busy || crawlProgress?.phase === 'pulling' || liveBusy
                  ? ' is-loading'
                  : ''
              }`
            }
          >
            {(busy || crawlProgress?.phase === 'pulling' || liveBusy) && (
              <span className="pa-tab-spinner" aria-hidden="true" />
            )}
            {t('paTabMonitor')}
            {alarmCount > 0 ? ` (${alarmCount})` : ''}
          </NavLink>
          <NavLink
            to="/price-alarm/sources"
            {...tipTabSources}
            className={({ isActive }) =>
              `${tipTabSources.className}${isActive ? ' active' : ''}`
            }
          >
            {t('paTabSources')}
            {sourceCoverage.connectableSources > 0
              ? ` (${sourceCoverage.connectableSources})`
              : ''}
          </NavLink>
          <NavLink
            to="/price-alarm/logs"
            {...tipTabLogs}
            className={({ isActive }) =>
              `${tipTabLogs.className}${isActive ? ' active' : ''}`
            }
          >
            {t('paTabLogs')}
          </NavLink>
          <NavLink
            to="/price-alarm/guide"
            {...tipTabGuide}
            className={({ isActive }) =>
              `${tipTabGuide.className}${isActive ? ' active' : ''}`
            }
          >
            {t('paTabGuide')}
          </NavLink>
        </div>
      </div>

      {err && (
        <div className="pa-error-panel" role="alert">
          <div className="pa-error-panel-head">
            <strong>{t('paCrawlErrorLog')}</strong>
            <button
              type="button"
              {...tip.bind('btn-err-dismiss', t('paTipBtnErrDismiss'), {
                className: 'text-link',
                onClick: () => setErr(null),
              })}
            >
              {t('paDismiss')}
            </button>
          </div>
          <pre className="pa-error-log">{err}</pre>
        </div>
      )}

      {(busy || crawlProgress) && (
        <div
          className={`pa-live-status pa-pull-status${
            crawlProgress?.phase === 'failed' ? ' is-fail' : ''
          }${crawlProgress?.phase === 'done' ? ' is-done' : ''}`}
          role="status"
          aria-live="polite"
        >
          <div className="pa-live-status-text">
            {crawlProgress?.phase === 'pulling' || busy
              ? tf('paPullProgress', {
                  done: String(crawlProgress?.done ?? 0),
                  total: String(crawlProgress?.total || '…'),
                  server: crawlProgress?.label || '…',
                })
              : crawlProgress?.phase === 'done'
                ? tf('paCrawlDone', {
                    ok: String(crawlProgress.ok ?? crawlProgress.done),
                    total: String(crawlProgress.total),
                    rows: String(crawlProgress.rows ?? 0),
                  })
                : crawlProgress?.phase === 'failed'
                  ? t('paPullFailed')
                  : t('paPulling')}
          </div>
          {crawlProgress && crawlProgress.total > 0 && (
            <div
              className="pa-live-status-bar"
              style={{
                ['--pa-live-p' as string]: String(
                  Math.min(1, Math.max(0, crawlProgress.done / crawlProgress.total)),
                ),
              }}
            />
          )}
        </div>
      )}

      {tab === 'monitor' && (
      <>
      <div className="pa-monitor-strip cardish">
        <div className="pa-monitor-strip-main">
          <span className="muted">{t('paMonitorStrip')}</span>
          {busy || crawlProgress?.phase === 'pulling' ? (
            <span className="pa-meta pa-pull-strip-live">
              {tf('paPullProgress', {
                done: String(crawlProgress?.done ?? 0),
                total: String(crawlProgress?.total || '…'),
                server: crawlProgress?.label || '…',
              })}
            </span>
          ) : state.lastScanSummary ? (
            <span className="pa-meta">
              {new Date(state.lastScanSummary.scannedAt).toLocaleString(zh ? 'zh-HK' : 'en-SG', {
                timeZone: 'Asia/Singapore',
                hour12: false,
              })}{' '}
              SGT · {state.lastScanSummary.symbolCount} {t('paSymbols')}
              <span className="pa-chip-inline pa-chip-noprice">
                {' '}
                · {t('paScanOurNoQuote')} {state.lastScanSummary.noPriceCount} ·{' '}
                {t('paScanMarketNoQuote')} {peerScanStats.peerNoPriceCount}
              </span>
              <span className="pa-chip-inline pa-chip-stale">
                {' '}
                · {t('paScanOurNotUpdated')}{' '}
                {Object.keys(live).length
                  ? ourNotUpdatedCount
                  : state.lastScanSummary.notUpdatedCount}{' '}
                · {t('paScanMarketNotUpdated')} {peerScanStats.peerNotUpdatedCount}
              </span>
              <span
                className={`pa-chip-inline ${
                  state.lastScanSummary.unhealthyServerCount > 0
                    ? 'pa-chip-health is-bad'
                    : 'pa-chip-health is-ok'
                }`}
              >
                {' '}
                · {state.lastScanSummary.healthyServerCount}/
                {state.lastScanSummary.serverCount} {t('paServerShort')}
              </span>
            </span>
          ) : (
            <span className="muted">{t('paEmpty')}</span>
          )}
        </div>
        <div className="pa-row-actions">
          <button
            type="button"
            disabled={busy}
            {...tip.bind('btn-monitor-pull', t('paTipBtnPull'), {
              className: 'archive-btn primary-archive',
              onClick: () => void onPull(),
            })}
          >
            {busy ? t('paPulling') : t('paPull')}
          </button>
        </div>
      </div>
      <section className="pa-filters">
        <div className="pa-filter-fields">
          <input
            className="pa-search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={t('paSearchPh')}
          />
          <select
            className="ao-select pa-class-select"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value as AssetClass | 'all')}
          >
            <option value="all">{t('paFilterAll')}</option>
            <option value="forex">{assetClassLabel('forex', zh ? 'zh' : 'en')}</option>
            <option value="crypto">{assetClassLabel('crypto', zh ? 'zh' : 'en')}</option>
            <option value="commodity">{assetClassLabel('commodity', zh ? 'zh' : 'en')}</option>
            <option value="equity">{assetClassLabel('equity', zh ? 'zh' : 'en')}</option>
            <option value="index">{assetClassLabel('index', zh ? 'zh' : 'en')}</option>
            <option value="unmatched">{assetClassLabel('unmatched', zh ? 'zh' : 'en')}</option>
          </select>
          <select
            className="ao-select pa-class-select"
            value={serverFilter}
            onChange={(e) => setServerFilter(e.target.value)}
          >
            <option value="all">{t('paFilterAllServers')}</option>
            {serverOptions.map(([uno, name]) => (
              <option key={uno} value={String(uno)}>
                {uno} · {name}
              </option>
            ))}
          </select>
          <label className="pa-filter-labeled">
            <span className="pa-filter-label">{t('paFilterRegion')}</span>
            <select
              className="ao-select pa-class-select"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              aria-label={t('paFilterRegion')}
            >
              <option value="all">{t('paFilterAllRegions')}</option>
              {regionOptions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label className="pa-filter-labeled">
            <span className="pa-filter-label">{t('paFilterBrand')}</span>
            <select
              className="ao-select pa-class-select"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              aria-label={t('paFilterBrand')}
            >
              <option value="all">{t('paFilterAllBrands')}</option>
              {brandOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="pa-check" title={t('paTipHideClosed')}>
          <input
            type="checkbox"
            checked={hideClosed}
            onChange={(e) => setHideClosed(e.target.checked)}
          />
          {t('paHideClosed')}
        </label>
        <label className="pa-check" title={t('paTipAlarmsOnly')}>
          <input type="checkbox" checked={alarmsOnly} onChange={(e) => setAlarmsOnly(e.target.checked)} />
          {t('paAlarmsOnly')}
        </label>
        <button
          type="button"
          disabled={!rows.length || liveBusy}
          {...tip.bind('btn-refresh-spreads', t('paTipBtnRefresh'), {
            className: 'archive-btn',
            onClick: () => void refreshLiveSpreads(rows, state.configs),
          })}
        >
          {liveBusy ? t('paComparing') : t('paRefreshSpreads')}
        </button>
        <button
          type="button"
          disabled={!rowViews.length}
          {...tip.bind('btn-download-csv', t('paTipBtnDownloadCsv'), {
            className: 'archive-btn',
            onClick: () => downloadMonitorCsv(),
          })}
        >
          {t('paDownloadCsv')}
        </button>
      </section>

      {(liveBusy || liveProgress) && (
        <div className="pa-live-status" role="status" aria-live="polite">
          <div className="pa-live-status-text">
            {liveBusy && liveProgress
              ? tf('paLiveProgress', {
                  done: String(liveProgress.done),
                  total: String(liveProgress.total),
                  symbol: liveProgress.symbol || '…',
                })
              : liveProgress
                ? tf('paLiveProgressDone', { total: String(liveProgress.total) })
                : t('paComparing')}
          </div>
          {liveProgress && liveProgress.total > 0 && (
            <div
              className="pa-live-status-bar"
              style={{
                ['--pa-live-p' as string]: String(
                  Math.min(1, Math.max(0, liveProgress.done / liveProgress.total)),
                ),
              }}
            />
          )}
        </div>
      )}

      <div className="pa-table-wrap" aria-live="polite">
        <table className="pa-table">
          <thead>
            <tr>
              {sortableTh('server', 'pa-col-server', t('paColServer'), 'paTipColServer')}
              {sortableTh('region', 'pa-col-region', t('paColRegion'), 'paTipColRegion')}
              {sortableTh('brand', 'pa-col-brand', t('paColBrand'), 'paTipColBrand')}
              {sortableTh('symbol', 'pa-col-symbol', t('paColSymbol'), 'paTipColSymbol')}
              {sortableTh('base', 'pa-col-base', t('paColBaseSymbol'), 'paTipColBase')}
              {sortableTh('class', 'pa-col-class', t('paColClass'), 'paTipColClass')}
              {sortableTh('bidask', 'pa-col-bidask', t('paColBidAsk'), 'paTipColBidAsk')}
              {sortableTh('ptime', 'pa-col-ptime', t('paColOurPriceTime'), 'paTipColOurPriceTime')}
              {sortableTh(
                'mktptime',
                'pa-col-mktptime',
                t('paColMarketPriceTime'),
                'paTipColMarketPriceTime',
              )}
              {sortableTh('source', 'pa-col-source', t('paColSource'), 'paTipColSource')}
              {sortableTh('internal', 'pa-col-internal', t('paColInternal'), 'paTipColInternal')}
              {sortableTh('apimid', 'pa-col-apimid', t('paColApiMid'), 'paTipColApiMid')}
              {sortableTh('mktmid', 'pa-col-mktmid', t('paColMarketMid'), 'paTipColMarketMid')}
              {sortableTh('spread', 'pa-col-spread', t('paColVsSource'), 'paTipColVsSource')}
              {sortableTh('thr', 'pa-col-thr', t('paColThr'), 'paTipColThr')}
              {plainTh('th-actions', 'paTipColActions', t('paColActions'), 'pa-col-actions')}
            </tr>
          </thead>
          <tbody>
            {!rowViews.length && (
              <tr>
                <td colSpan={16} className="muted">
                  {t('paEmpty')}
                </td>
              </tr>
            )}
            {rowViews.map((v) => {
              const closedAt =
                state.lastLiveAt ?? state.lastScanSummary?.scannedAt ?? Date.now()
              const closedSt = v.marketClosed
                ? peerMarketClosedStatus(
                    v.ac,
                    v.L?.usedSourceId || v.srcId,
                    closedAt,
                  )
                : null
              const closedTip = formatClosedWindowTip(closedSt, closedAt, zh)
              const rowBrand = brandOf(v.r.serverName, v.r.serverUno)
              const rowRegion = serverRegionOf(v.r.serverUno, v.r.serverName)
              return (
              <tr
                key={v.key}
                className={[
                  v.rowRed ? 'pa-row-alarm' : '',
                  v.rowYellow ? 'pa-row-yellow' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <td className="mono pa-col-server">
                  {v.r.serverUno != null ? formatServerLabel(v.r.serverUno, v.r.serverName) : '—'}
                </td>
                <td className="pa-col-region">{rowRegion || '—'}</td>
                <td className="pa-col-brand">{rowBrand || '—'}</td>
                <td className="mono pa-col-symbol">
                  <span className="pa-sym-main">
                    {!v.sourceMissing && (
                      <SourceLogo
                        sourceId={v.srcId}
                        name={v.srcName || v.srcId || ''}
                        size={14}
                        className="pa-mobile-only"
                      />
                    )}
                    {displaySymbol(v.r)}
                  </span>
                  <div className="pa-kind pa-mobile-only pa-sym-meta">
                    {(() => {
                      const our = effectiveOurQuote(v.r, v.L)
                      return `${our.bid} / ${our.ask}`
                    })()}
                    {v.r.serverUno != null ? ` · ${v.r.serverUno}` : ''}
                  </div>
                </td>
                <td className="mono pa-col-base">{displayBaseSymbol(v.r)}</td>
                <td className="pa-col-class">
                  {v.typeName ? (
                    <span title={assetClassLabel(v.ac, zh ? 'zh' : 'en')}>
                      {assetTypeLabel(v.typeName, zh ? 'zh' : 'en')}
                    </span>
                  ) : v.ac === 'unmatched' ? (
                    <span className="pa-unmatched">{assetClassLabel(v.ac, zh ? 'zh' : 'en')}</span>
                  ) : (
                    assetClassLabel(v.ac, zh ? 'zh' : 'en')
                  )}
                </td>
                <td className="mono pa-col-bidask">
                  {(() => {
                    const our = effectiveOurQuote(v.r, v.L)
                    return `${our.bid} / ${our.ask}`
                  })()}
                </td>
                <td className="mono pa-col-ptime">
                  {formatPriceTime(
                    effectiveOurQuote(v.r, v.L).priceTime,
                    state.lastLiveAt ?? state.lastScanSummary?.scannedAt ?? Date.now(),
                  )}
                </td>
                <td className="mono pa-col-mktptime">
                  {v.L?.marketPriceTimeMs != null
                    ? formatMarketPriceTime(v.L.marketPriceTimeMs)
                    : v.L?.marketPriceTimeLabel || '—'}
                </td>
                <td className="pa-col-source">
                  {(() => {
                    const primaryId = v.L?.usedSourceId || v.srcId
                    const available = availableSourcesOrdered(
                      v.ac,
                      primaryId,
                      state.configs[v.key]?.sourceOrder,
                    )
                    const open = Boolean(expandedSourceKeys[v.key])
                    const activeId = v.L?.usedSourceId || v.srcId
                    if (!available.length) {
                      return <span className="pa-unmatched">{t('paNoSource')}</span>
                    }
                    const activeMeta = activeId ? findSource(activeId) : null
                    const showHead = activeMeta && sourceApiStatus(activeMeta).available
                      ? activeMeta
                      : available[0]
                    const showName = zh ? showHead.nameZh : showHead.name
                    const showKind = kindLabel(showHead.kind, zh)
                    const closedTipText = closedTip || t('paSourceClosedHint')
                    const headIsQh = isQuoteHubSource(showHead)
                    return (
                      <div
                        className={`pa-src-cell${open ? ' is-open' : ''}${
                          v.marketClosed ? ' has-closed' : ''
                        }${headIsQh ? ' has-qh' : ''}`}
                      >
                        {headIsQh && (
                          <span
                            className="pa-src-qh-badge"
                            title={t('paQuoteHubBadgeTip')}
                            aria-label={t('paQuoteHubBadge')}
                          >
                            {t('paQuoteHubBadge')}
                          </span>
                        )}
                        {v.marketClosed && (
                          <button
                            type="button"
                            {...tip.bind(`closed-${v.key}`, closedTipText, {
                              className: 'pa-src-closed-badge',
                              onClick: (e) => {
                                e.stopPropagation()
                              },
                            })}
                            aria-label={t('paSourceClosed')}
                          >
                            {t('paSourceClosed')}
                          </button>
                        )}
                        <button
                          type="button"
                          {...(v.marketClosed
                            ? tip.bind(`src-closed-${v.key}`, closedTipText, {
                                className: 'pa-src-toggle',
                                onClick: () =>
                                  setExpandedSourceKeys((prev) => ({
                                    ...prev,
                                    [v.key]: !prev[v.key],
                                  })),
                              })
                            : {
                                className: 'pa-src-toggle',
                                title: open ? t('paSourceCollapse') : t('paSourceExpand'),
                                onClick: () =>
                                  setExpandedSourceKeys((prev) => ({
                                    ...prev,
                                    [v.key]: !prev[v.key],
                                  })),
                              })}
                          aria-expanded={open}
                        >
                          <span className="pa-coverage-src-name">
                            <SourceLogo
                              sourceId={showHead.id}
                              name={showName}
                              size={16}
                            />
                            <span>
                              {showName}
                              <span className="pa-kind"> · {showKind}</span>
                            </span>
                          </span>
                          <span className="pa-src-chevron" aria-hidden>
                            {open ? '▾' : '▸'}
                            <span className="pa-src-count">{available.length}</span>
                          </span>
                        </button>
                        {open && (
                          <ol className="pa-src-order" aria-label={t('paSourceOrder')}>
                            {available.map((s, i) => {
                              const name = zh ? s.nameZh : s.name
                              const kind = kindLabel(s.kind, zh)
                              const isActive = s.id === activeId
                              // 「使用中」only when this peer actually delivered a mid.
                              // Selected-but-failed peers used to look priced while mid said 市场无报价.
                              const inUse =
                                isActive &&
                                v.L?.mid != null &&
                                Number.isFinite(v.L.mid) &&
                                v.L.mid > 0
                              const qh = isQuoteHubSource(s)
                              return (
                                <li
                                  key={s.id}
                                  className={isActive ? 'is-active' : undefined}
                                >
                                  <span className="pa-src-rank">{i + 1}</span>
                                  <SourceLogo sourceId={s.id} name={name} size={14} />
                                  <span className="pa-src-order-name">
                                    {name}
                                    {qh && (
                                      <span
                                        className="pa-src-qh-inline"
                                        title={t('paQuoteHubBadgeTip')}
                                      >
                                        {t('paQuoteHubBadge')}
                                      </span>
                                    )}
                                    <span className="pa-kind"> · {kind}</span>
                                  </span>
                                  {inUse && (
                                    <span className="pa-src-inuse">{t('paSourceInUse')}</span>
                                  )}
                                </li>
                              )
                            })}
                          </ol>
                        )}
                      </div>
                    )
                  })()}
                </td>
                <td className="mono pa-col-internal">{formatSpreadPct(v.L?.internalPct)}</td>
                <td className="mono pa-col-apimid">
                  {formatMid(v.L?.apiMid ?? midPrice(v.r.bid, v.r.ask))}
                </td>
                <td
                  className="mono pa-col-mktmid"
                  title={v.marketClosed ? undefined : v.L?.via || undefined}
                >
                  {v.marketClosed ? (
                    <span
                      {...tip.bind(`mktmid-closed-${v.key}`, closedTip || t('paSourceClosedHint'), {
                        className: 'muted pa-closed-tip',
                      })}
                    >
                      —
                    </span>
                  ) : v.L?.mid != null ? (
                    <>
                      {formatMid(v.L.mid)}
                      {(() => {
                        const used = v.L?.usedSourceId || v.srcId
                        const via = v.L?.via?.trim() || ''
                        // Prefer wire via only when it matches the active catalog source
                        // (avoids 「使用中」Binance + mid label OKX from a stale/cross via).
                        const label =
                          via && viaMatchesSource(used, via)
                            ? via
                            : marketSourceLabel(used, via, zh) || via
                        return label ? <div className="pa-kind">{label}</div> : null
                      })()}
                    </>
                  ) : v.peerMidMissing ? (
                    <span className="pa-live-err">
                      {t('paScanMarketNoQuote')}
                      {v.L?.error && v.L.error !== 'market_closed' ? (
                        <div className="pa-kind">{v.L.error}</div>
                      ) : null}
                    </span>
                  ) : v.L?.error ? (
                    <span className="pa-live-err">
                      {v.L.error === 'market_closed' ? t('paSourceClosed') : v.L.error}
                    </span>
                  ) : liveBusy && !v.L ? (
                    '…'
                  ) : (
                    '—'
                  )}
                </td>
                <td
                  className="mono pa-col-spread"
                  title={v.marketClosed ? undefined : v.L?.error || undefined}
                >
                  {v.marketClosed ? (
                    <span
                      {...tip.bind(`spread-closed-${v.key}`, closedTip || t('paSourceClosedHint'), {
                        className: 'muted pa-closed-tip',
                      })}
                    >
                      —
                    </span>
                  ) : !v.priced ? (
                    <span className="pa-chip-inline pa-chip-noprice">{t('paScanOurNoQuote')}</span>
                  ) : v.L?.spreadPct != null ? (
                    v.staleQuote || v.marketStale ? (
                      <>
                        <span className="pa-chip-inline pa-chip-stale">
                          {v.staleQuote
                            ? t('paScanOurNotUpdated')
                            : t('paScanMarketNotUpdated')}
                        </span>
                        <div className="pa-kind">
                          {t('paApparentSpread')} {formatSpreadPct(v.L.spreadPct)}
                        </div>
                      </>
                    ) : (
                      formatSpreadPct(v.L.spreadPct)
                    )
                  ) : v.peerMidMissing ? (
                    <span className="pa-chip-inline pa-chip-noprice">{t('paScanMarketNoQuote')}</span>
                  ) : v.L?.error ? (
                    <span className="pa-live-err">
                      {v.L.error === 'market_closed' ? t('paSourceClosed') : v.L.error}
                    </span>
                  ) : liveBusy && !v.L ? (
                    '…'
                  ) : (
                    '—'
                  )}
                </td>
                <td className="mono pa-col-thr">{v.thr.toFixed(2)}%</td>
                <td className="pa-col-actions">{renderActions(v)}</td>
              </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      </>
      )}

      {tab === 'ingest' && (
      <section className="pa-ingest cardish open">
        <div className="pa-ingest-head">
          <h3>{t('paIngestTitle')}</h3>
        </div>
        <div className="pa-ingest-body">
          <p className="muted pa-hint desktop-copy">{t('paIngestHint')}</p>
          <p className="muted pa-hint mobile-copy">{t('paIngestHintShort')}</p>
        <label className="ao-field">
          <span>{t('paApiUrl')}</span>
          <input
            value={state.apiUrl}
            onChange={(e) =>
              setState((s) => ({
                ...s,
                apiUrl: e.target.value,
                // Editing the Quote API re-arms full-catalog crawl (unless candidates stay set).
                crawlAllServers: (s.crawlServerNames || []).length === 0 ? true : s.crawlAllServers,
              }))
            }
            onBlur={() =>
              setState((s) => {
                const next = normalizeQuoteApiUrl(s.apiUrl || DEFAULT_QUOTE_BASE)
                if (next === s.apiUrl) return s
                return { ...s, apiUrl: next }
              })
            }
            placeholder={DEFAULT_QUOTE_BASE}
            spellCheck={false}
            inputMode="url"
            autoCapitalize="off"
            autoCorrect="off"
          />
        </label>
        <label className="pa-check pa-hourly-auto">
          <input
            type="checkbox"
            checked={state.hourlyAutoPull !== false}
            onChange={(e) => {
              const on = e.target.checked
              setState((s) => ({ ...s, hourlyAutoPull: on }))
            }}
          />
          <span>
            {t('paHourlyAuto')}
            <em className="pa-kind"> · {t('paHourlyAutoHint')}</em>
          </span>
        </label>
        <label className="pa-check pa-crawl-all">
          <input
            type="checkbox"
            checked={
              state.crawlAllServers !== false && (state.crawlServerNames || []).length === 0
            }
            onChange={(e) => {
              const on = e.target.checked
              setState((s) => ({
                ...s,
                crawlAllServers: on,
                crawlServerNames: on ? [] : s.crawlServerNames,
                apiUrl: normalizeQuoteApiUrl(s.apiUrl || DEFAULT_QUOTE_BASE),
              }))
            }}
          />
          <span>
            {t('paCrawlAll')}
            <em className="pa-kind">
              {' '}
              · {tf('paCrawlAllCount', { n: String(QUOTE_SERVERS.length) })}
            </em>
          </span>
        </label>
        <div className="pa-crawl-candidates">
          <label className="ao-field">
            <span>
              {t('paCrawlCandidates')}
              <em className="pa-kind">
                {' '}
                ·{' '}
                {(state.crawlServerNames || []).length
                  ? tf('paCrawlCandidatesSelected', {
                      n: String((state.crawlServerNames || []).length),
                    })
                  : tf('paCrawlCandidatesEmpty', { n: String(QUOTE_SERVERS.length) })}
              </em>
            </span>
            <p className="muted pa-hint" style={{ margin: '0.15rem 0 0.35rem' }}>
              {t('paCrawlCandidatesHint')}
            </p>
            <div className="pa-candidate-add">
              <input
                list="pa-server-name-catalog"
                value={candidateQuery}
                onChange={(e) => {
                  setCandidateQuery(e.target.value)
                  setCandidateErr(null)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addCandidateName(candidateQuery)
                  }
                }}
                placeholder={t('paCrawlCandidatesPlaceholder')}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
              />
              <datalist id="pa-server-name-catalog">
                {catalogNames.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              <button
                type="button"
                {...tip.bind('btn-add-candidate', t('paTipBtnAddCandidate'), {
                  className: 'archive-btn',
                  onClick: () => addCandidateName(candidateQuery),
                })}
              >
                {t('paCrawlCandidatesAdd')}
              </button>
              {(state.crawlServerNames || []).length > 0 && (
                <button
                  type="button"
                  {...tip.bind('btn-clear-candidates', t('paTipBtnClearCandidates'), {
                    className: 'archive-btn',
                    onClick: () => {
                      setState((s) => ({ ...s, crawlServerNames: [], crawlAllServers: true }))
                      setCandidateErr(null)
                    },
                  })}
                >
                  {t('paCrawlCandidatesClear')}
                </button>
              )}
            </div>
            {candidateErr && <p className="pa-live-err">{candidateErr}</p>}
            {(state.crawlServerNames || []).length > 0 && (
              <ul className="pa-candidate-chips">
                {(state.crawlServerNames || []).map((name) => {
                  const hit = resolveServersByCandidates([name])[0]
                  const label = hit ? formatServerLabel(hit.serverUno, hit.serverName) : name
                  return (
                    <li key={name}>
                      <button
                        type="button"
                        {...tip.bind(`cand-${name}`, `${t('paTipBtnRemoveCandidate')} · ${label}`, {
                          className: 'pa-chip-inline pa-chip-api is-ok',
                          onClick: () =>
                            setState((s) => {
                              const next = (s.crawlServerNames || []).filter((n) => n !== name)
                              return {
                                ...s,
                                crawlServerNames: next,
                                crawlAllServers: next.length === 0,
                              }
                            }),
                        })}
                      >
                        {hit ? `${hit.serverName} (#${hit.serverUno})` : name} ×
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </label>
        </div>
        <div className="pa-row-actions">
          <button
            type="button"
            disabled={busy}
            {...tip.bind('btn-ingest-pull', t('paTipBtnPull'), {
              className: 'archive-btn primary-archive',
              onClick: onPull,
            })}
          >
            {busy ? t('paPulling') : t('paPull')}
          </button>
          <button
            type="button"
            {...tip.bind('btn-paste', t('paTipBtnPaste'), {
              className: 'archive-btn',
              onClick: () =>
                setPasteOpen((v) => {
                  const next = !v
                  // Do not auto-fill from URL — that kept tagging paste as 137.
                  if (next && !pasteServerUno.trim()) setPasteServerUno('')
                  return next
                }),
            })}
          >
            {t('paPasteJson')}
          </button>
          <button
            type="button"
            {...tip.bind('btn-sample', t('paTipBtnSample'), {
              className: 'archive-btn',
              onClick: onLoadSample,
            })}
          >
            {t('paLoadSample')}
          </button>
        </div>
        {(busy || crawlProgress) && (
          <p className="muted pa-meta pa-pull-ingest-status" role="status" aria-live="polite">
            {crawlProgress?.phase === 'pulling' || busy
              ? tf('paPullProgress', {
                  done: String(crawlProgress?.done ?? 0),
                  total: String(crawlProgress?.total || '…'),
                  server: crawlProgress?.label || '…',
                })
              : crawlProgress?.phase === 'done'
                ? tf('paCrawlDone', {
                    ok: String(crawlProgress.ok ?? crawlProgress.done),
                    total: String(crawlProgress.total),
                    rows: String(crawlProgress.rows ?? 0),
                  })
                : crawlProgress?.phase === 'failed'
                  ? t('paPullFailed')
                  : t('paPulling')}
          </p>
        )}
          {pasteOpen && (
            <div className="pa-paste">
              <p className="muted pa-hint">{t('paPasteServerUnoHint')}</p>
              <label className="ao-field pa-paste-uno">
                <span>{t('paPasteServerUno')}</span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={pasteServerUno}
                  placeholder="127"
                  onChange={(e) => setPasteServerUno(e.target.value)}
                />
              </label>
              <textarea
                rows={6}
                value={pasteText}
                onChange={(e) => {
                  const text = e.target.value
                  setPasteText(text)
                  try {
                    const raw = JSON.parse(text)
                    const fromJson = extractPayloadServerUno(raw)
                    if (fromJson != null) setPasteServerUno(String(fromJson))
                  } catch {
                    /* incomplete JSON while typing */
                  }
                }}
                placeholder='{"ServerUno":127,"header":["sym","bid","ask","priceTime"],"data":[...]}'
                spellCheck={false}
              />
              <button
                type="button"
                {...tip.bind('btn-apply-paste', t('paTipBtnApplyPaste'), {
                  className: 'archive-btn primary-archive',
                  onClick: onPasteApply,
                })}
              >
                {t('paApplyPaste')}
              </button>
            </div>
          )}
          {state.lastScanSummary && (
            <div className="pa-scan-summary" role="status" aria-live="polite">
              <div className="pa-scan-chips">
                <span className="pa-chip pa-chip-time">
                  <em>{t('paScanAt')}</em>
                  <strong>
                    {new Date(state.lastScanSummary.scannedAt).toLocaleString(
                      zh ? 'zh-HK' : 'en-SG',
                      { timeZone: 'Asia/Singapore', hour12: false },
                    )}{' '}
                    SGT
                  </strong>
                </span>
                <span className="pa-chip pa-chip-symbols">
                  <em>{t('paScanSymbols')}</em>
                  <strong>{state.lastScanSummary.symbolCount}</strong>
                </span>
                <span
                  className={`pa-chip pa-chip-noprice${
                    state.lastScanSummary.noPriceCount > 0 ||
                    (state.lastScanSummary.peerNoPriceCount ??
                      peerScanStats.peerNoPriceCount) > 0
                      ? ' is-hot'
                      : ''
                  }`}
                >
                  <em>
                    {t('paScanOurNoQuote')}/{t('paScanMarketNoQuote')}
                  </em>
                  <strong>
                    {state.lastScanSummary.noPriceCount}/
                    {state.lastScanSummary.peerNoPriceCount ??
                      peerScanStats.peerNoPriceCount}
                  </strong>
                </span>
                <span
                  className={`pa-chip pa-chip-stale${
                    (Object.keys(live).length
                      ? ourNotUpdatedCount
                      : state.lastScanSummary.notUpdatedCount) > 0 ||
                    (state.lastScanSummary.peerNotUpdatedCount ??
                      peerScanStats.peerNotUpdatedCount) > 0
                      ? ' is-hot'
                      : ''
                  }`}
                >
                  <em>
                    {t('paScanOurNotUpdated')}/{t('paScanMarketNotUpdated')}
                  </em>
                  <strong>
                    {Object.keys(live).length
                      ? ourNotUpdatedCount
                      : state.lastScanSummary.notUpdatedCount}
                    /
                    {state.lastScanSummary.peerNotUpdatedCount ??
                      peerScanStats.peerNotUpdatedCount}
                  </strong>
                </span>
                <span className="pa-chip pa-chip-servers">
                  <em>{t('paScanServers')}</em>
                  <strong>
                    {state.lastScanSummary.healthyServerCount}/{state.lastScanSummary.serverCount}
                  </strong>
                </span>
                <span
                  className={`pa-chip pa-chip-health${
                    state.lastScanSummary.unhealthyServerCount > 0 ? ' is-bad' : ' is-ok'
                  }`}
                >
                  <em>{t('paScanHealth')}</em>
                  <strong>
                    {state.lastScanSummary.unhealthyServerCount > 0
                      ? t('paScanUnhealthy').replace(
                          '{n}',
                          String(state.lastScanSummary.unhealthyServerCount),
                        )
                      : t('paScanHealthy')}
                  </strong>
                </span>
              </div>
              {state.lastScanSummary.maxPriceTime && (
                <p className="pa-scan-maxpt muted">
                  {t('paPriceTimeMax')} <code>{state.lastScanSummary.maxPriceTime}</code>
                  {liveBusy ? ` · ${t('paComparing')}` : ''}
                </p>
              )}
            </div>
          )}
          {(state.lastServerResults?.length ?? 0) > 0 && (
            <div className="pa-source-health" role="region" aria-label={t('paSourceHealthTitle')}>
              <div className="pa-source-health-head">
                <h4>{t('paSourceHealthTitle')}</h4>
                <p className="muted">{t('paSourceHealthSub')}</p>
              </div>
              <div className="pa-source-health-wrap">
                <table className="pa-source-health-table">
                  <thead>
                    <tr>
                      {plainTh('th-health-server', 'paTipColServer', t('paColServer'))}
                      {plainTh('th-health-status', 'paTipColHealth', t('paSourceHealthStatus'))}
                      {plainTh('th-health-pull', 'paTipColPullAt', t('paSourcePullAt'))}
                      {plainTh('th-health-upload', 'paTipColUploadAt', t('paSourceUploadAt'))}
                      {plainTh('th-health-syms', 'paTipColScanSymbols', t('paScanSymbols'))}
                    </tr>
                  </thead>
                  <tbody>
                    {[...(state.lastServerResults || [])]
                      .sort((a, b) => a.serverUno - b.serverUno)
                      .map((s) => {
                        const bad = isServerUnhealthy(s)
                        return (
                          <tr key={s.serverUno} className={bad ? 'is-bad' : 'is-ok'}>
                            <td>
                              <code>{formatServerLabel(s.serverUno, s.serverName)}</code>
                            </td>
                            <td>
                              <span
                                className={`pa-chip-inline pa-chip-health ${
                                  bad ? 'is-bad' : 'is-ok'
                                }`}
                              >
                                {bad
                                  ? s.error || t('paScanEmptyServer')
                                  : t('paSourceHealthy')}
                              </span>
                            </td>
                            <td>
                              <time dateTime={s.pulledAt ? new Date(s.pulledAt).toISOString() : undefined}>
                                {formatSgt(s.pulledAt)}
                              </time>
                            </td>
                            <td>
                              <code title={t('paSourceUploadHint')}>
                                {s.maxPriceTime || '—'}
                              </code>
                            </td>
                            <td>{s.rowCount}</td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="pa-ingest-settings">
            <button
              type="button"
              aria-expanded={ingestSettingsOpen}
              {...tip.bind('btn-settings', t('paTipBtnSettings'), {
                className: 'archive-btn pa-settings-toggle',
                onClick: () => setIngestSettingsOpen((v) => !v),
              })}
            >
              {ingestSettingsOpen ? t('paSettingsHide') : t('paSettingsShow')}
            </button>
            {ingestSettingsOpen && (
              <div className="pa-ingest-settings-body">
                {settingsToast && (
                  <div
                    className={`pa-settings-toast ${settingsToast.ok ? 'is-ok' : 'is-err'}`}
                    role="status"
                    aria-live="polite"
                  >
                    {settingsToast.msg}
                    <button
                      type="button"
                      className="pa-settings-toast-close"
                      aria-label="close"
                      onClick={() => setSettingsToast(null)}
                    >
                      ✕
                    </button>
                  </div>
                )}
                <section className="pa-settings-block">
                  <h4>{t('paSettingsThrTitle')}</h4>
                  <p className="muted pa-hint">{t('paSettingsThrHint')}</p>
                  <div className="pa-settings-row pa-settings-batch">
                    <label className="ao-field">
                      <span>{t('paBatchThrAll')}</span>
                      <input
                        type="number"
                        min={0.01}
                        step={0.01}
                        inputMode="decimal"
                        value={batchThrAll}
                        onChange={(e) => setBatchThrAll(e.target.value)}
                      />
                    </label>
                    <button
                      type="button"
                      {...tip.bind('btn-batch-all', t('paTipBtnBatchAll'), {
                        className: 'archive-btn primary-archive',
                        onClick: () => {
                          const raw = Number(batchThrAll)
                          if (!Number.isFinite(raw) || raw <= 0) {
                            showSettingsToast(false, t('paSettingsApplyFail'))
                            return
                          }
                          const pct = Math.max(0.01, raw)
                          try {
                            setState((s) => {
                              const configs = { ...s.configs }
                              for (const [k, c] of Object.entries(configs)) {
                                configs[k] = { ...c, thresholdPct: pct }
                              }
                              for (const r of s.lastLive || []) {
                                const key = configKeyForRow(r)
                                if (!configs[key]) continue
                                configs[key] = { ...configs[key], thresholdPct: pct }
                              }
                              return { ...s, globalThresholdPct: pct, configs }
                            })
                            setBatchThrAll(String(pct))
                            showSettingsToast(true, t('paSettingsApplyOk'))
                          } catch {
                            showSettingsToast(false, t('paSettingsApplyFail'))
                          }
                        },
                      })}
                    >
                      {t('paBatchThrAllApply')}
                    </button>
                  </div>
                  <hr className="pa-settings-rule" />
                  <div className="pa-settings-class-head">
                    <strong>{t('paBatchThrByClass')}</strong>
                    <button
                      type="button"
                      className="archive-btn pa-settings-add-row"
                      onClick={() =>
                        setThrClassRows((rows) => [
                          ...rows,
                          {
                            id: `thr-${Date.now().toString(36)}-${rows.length}`,
                            assetClass: 'equity',
                            pct: String(DEFAULT_THRESHOLD_PCT),
                          },
                        ])
                      }
                    >
                      {t('paSettingsAddRow')}
                    </button>
                  </div>
                  {thrClassRows.map((row) => (
                    <div key={row.id} className="pa-settings-row pa-settings-batch">
                      <label className="ao-field">
                        <span>{t('paBatchThrClass')}</span>
                        <select
                          className="ao-select"
                          value={row.assetClass}
                          onChange={(e) => {
                            const assetClass = e.target.value as AssetClass
                            setThrClassRows((rows) =>
                              rows.map((r) =>
                                r.id === row.id ? { ...r, assetClass } : r,
                              ),
                            )
                          }}
                        >
                          {settingsAssetClasses.map((ac) => (
                            <option key={ac} value={ac}>
                              {assetClassLabel(ac, zh ? 'zh' : 'en')}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="ao-field">
                        <span>{t('paBatchThrClassPct')}</span>
                        <input
                          type="number"
                          min={0.01}
                          step={0.01}
                          inputMode="decimal"
                          value={row.pct}
                          onChange={(e) => {
                            const pct = e.target.value
                            setThrClassRows((rows) =>
                              rows.map((r) => (r.id === row.id ? { ...r, pct } : r)),
                            )
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        className="archive-btn primary-archive"
                        onClick={() => {
                          const raw = Number(row.pct)
                          if (!Number.isFinite(raw) || raw <= 0) {
                            showSettingsToast(false, t('paSettingsApplyFail'))
                            return
                          }
                          const pct = Math.max(0.01, raw)
                          try {
                            let n = 0
                            setState((s) => {
                              const configs = { ...s.configs }
                              for (const [k, c] of Object.entries(configs)) {
                                const ac = c.assetClass || 'unmatched'
                                if (ac !== row.assetClass) continue
                                configs[k] = { ...c, thresholdPct: pct }
                                n++
                              }
                              return { ...s, configs }
                            })
                            setThrClassRows((rows) =>
                              rows.map((r) =>
                                r.id === row.id ? { ...r, pct: String(pct) } : r,
                              ),
                            )
                            showSettingsToast(
                              true,
                              tf('paSettingsApplyOkClass', { n: String(Math.max(n, 0)) }),
                            )
                          } catch {
                            showSettingsToast(false, t('paSettingsApplyFail'))
                          }
                        }}
                      >
                        {t('paBatchThrClassApply')}
                      </button>
                      <button
                        type="button"
                        className="archive-btn pa-settings-del-row"
                        disabled={thrClassRows.length <= 1}
                        aria-label={t('paSettingsRemoveRow')}
                        title={t('paSettingsRemoveRow')}
                        onClick={() =>
                          setThrClassRows((rows) =>
                            rows.length <= 1 ? rows : rows.filter((r) => r.id !== row.id),
                          )
                        }
                      >
                        −
                      </button>
                    </div>
                  ))}
                </section>

                <hr className="pa-settings-rule" />

                <section className="pa-settings-block">
                  <h4>{t('paSettingsStaleTitle')}</h4>
                  <p className="muted pa-hint">{t('paSettingsStaleHint')}</p>
                  <div className="pa-settings-row pa-settings-batch">
                    <label className="ao-field">
                      <span>{t('paBatchStaleOurAll')}</span>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        value={batchStaleOurAll}
                        onChange={(e) => setBatchStaleOurAll(e.target.value)}
                      />
                    </label>
                    <label className="ao-field">
                      <span>{t('paBatchStaleMktAll')}</span>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        value={batchStaleMktAll}
                        onChange={(e) => setBatchStaleMktAll(e.target.value)}
                      />
                    </label>
                    <button
                      type="button"
                      className="archive-btn primary-archive"
                      onClick={() => {
                        const ourRaw = Number(batchStaleOurAll)
                        const mktRaw = Number(batchStaleMktAll)
                        if (
                          !Number.isFinite(ourRaw) ||
                          ourRaw <= 0 ||
                          !Number.isFinite(mktRaw) ||
                          mktRaw <= 0
                        ) {
                          showSettingsToast(false, t('paSettingsApplyFail'))
                          return
                        }
                        const ourMin = Math.max(1, Math.round(ourRaw))
                        const mktMin = Math.max(1, Math.round(mktRaw))
                        try {
                          setState((s) => {
                            const configs = { ...s.configs }
                            for (const [k, c] of Object.entries(configs)) {
                              configs[k] = {
                                ...c,
                                ourStaleLagMinutes: ourMin,
                                marketStaleLagMinutes: mktMin,
                              }
                            }
                            for (const r of s.lastLive || []) {
                              const key = configKeyForRow(r)
                              if (!configs[key]) continue
                              configs[key] = {
                                ...configs[key],
                                ourStaleLagMinutes: ourMin,
                                marketStaleLagMinutes: mktMin,
                              }
                            }
                            return {
                              ...s,
                              ourStaleLagMinutes: ourMin,
                              marketStaleLagMinutes: mktMin,
                              configs,
                            }
                          })
                          setBatchStaleOurAll(String(ourMin))
                          setBatchStaleMktAll(String(mktMin))
                          showSettingsToast(true, t('paSettingsApplyOk'))
                        } catch {
                          showSettingsToast(false, t('paSettingsApplyFail'))
                        }
                      }}
                    >
                      {t('paBatchStaleAllApply')}
                    </button>
                  </div>
                  <hr className="pa-settings-rule" />
                  <div className="pa-settings-class-head">
                    <strong>{t('paBatchStaleByClass')}</strong>
                    <button
                      type="button"
                      className="archive-btn pa-settings-add-row"
                      onClick={() =>
                        setStaleClassRows((rows) => [
                          ...rows,
                          {
                            id: `stale-${Date.now().toString(36)}-${rows.length}`,
                            assetClass: 'equity',
                            ourMin: String(DEFAULT_STALE_LAG_MINUTES),
                            marketMin: String(DEFAULT_STALE_LAG_MINUTES),
                          },
                        ])
                      }
                    >
                      {t('paSettingsAddRow')}
                    </button>
                  </div>
                  {staleClassRows.map((row) => (
                    <div key={row.id} className="pa-settings-row pa-settings-batch">
                      <label className="ao-field">
                        <span>{t('paBatchThrClass')}</span>
                        <select
                          className="ao-select"
                          value={row.assetClass}
                          onChange={(e) => {
                            const assetClass = e.target.value as AssetClass
                            setStaleClassRows((rows) =>
                              rows.map((r) =>
                                r.id === row.id ? { ...r, assetClass } : r,
                              ),
                            )
                          }}
                        >
                          {settingsAssetClasses.map((ac) => (
                            <option key={ac} value={ac}>
                              {assetClassLabel(ac, zh ? 'zh' : 'en')}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="ao-field">
                        <span>{t('paOurStaleLag')}</span>
                        <input
                          type="number"
                          min={1}
                          step={1}
                          inputMode="numeric"
                          value={row.ourMin}
                          onChange={(e) => {
                            const ourMin = e.target.value
                            setStaleClassRows((rows) =>
                              rows.map((r) =>
                                r.id === row.id ? { ...r, ourMin } : r,
                              ),
                            )
                          }}
                        />
                      </label>
                      <label className="ao-field">
                        <span>{t('paMarketStaleLag')}</span>
                        <input
                          type="number"
                          min={1}
                          step={1}
                          inputMode="numeric"
                          value={row.marketMin}
                          onChange={(e) => {
                            const marketMin = e.target.value
                            setStaleClassRows((rows) =>
                              rows.map((r) =>
                                r.id === row.id ? { ...r, marketMin } : r,
                              ),
                            )
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        className="archive-btn primary-archive"
                        onClick={() => {
                          const ourRaw = Number(row.ourMin)
                          const mktRaw = Number(row.marketMin)
                          if (
                            !Number.isFinite(ourRaw) ||
                            ourRaw <= 0 ||
                            !Number.isFinite(mktRaw) ||
                            mktRaw <= 0
                          ) {
                            showSettingsToast(false, t('paSettingsApplyFail'))
                            return
                          }
                          const ourMin = Math.max(1, Math.round(ourRaw))
                          const mktMin = Math.max(1, Math.round(mktRaw))
                          try {
                            let n = 0
                            setState((s) => {
                              const configs = { ...s.configs }
                              for (const [k, c] of Object.entries(configs)) {
                                const ac = c.assetClass || 'unmatched'
                                if (ac !== row.assetClass) continue
                                configs[k] = {
                                  ...c,
                                  ourStaleLagMinutes: ourMin,
                                  marketStaleLagMinutes: mktMin,
                                }
                                n++
                              }
                              return { ...s, configs }
                            })
                            setStaleClassRows((rows) =>
                              rows.map((r) =>
                                r.id === row.id
                                  ? {
                                      ...r,
                                      ourMin: String(ourMin),
                                      marketMin: String(mktMin),
                                    }
                                  : r,
                              ),
                            )
                            showSettingsToast(
                              true,
                              tf('paSettingsApplyOkClass', { n: String(Math.max(n, 0)) }),
                            )
                          } catch {
                            showSettingsToast(false, t('paSettingsApplyFail'))
                          }
                        }}
                      >
                        {t('paBatchStaleClassApply')}
                      </button>
                      <button
                        type="button"
                        className="archive-btn pa-settings-del-row"
                        disabled={staleClassRows.length <= 1}
                        aria-label={t('paSettingsRemoveRow')}
                        title={t('paSettingsRemoveRow')}
                        onClick={() =>
                          setStaleClassRows((rows) =>
                            rows.length <= 1 ? rows : rows.filter((r) => r.id !== row.id),
                          )
                        }
                      >
                        −
                      </button>
                    </div>
                  ))}
                </section>
              </div>
            )}
          </div>
        </div>
      </section>
      )}

      {tab === 'sources' && (
      <section className="pa-sources-tab">
          {rows.length > 0 ? (
            <div className="pa-source-coverage" role="region" aria-label={t('paCoverageTitle')}>
              <div className="pa-source-coverage-head">
                <div>
                  <h4>{t('paCoverageTitle')}</h4>
                  <p className="muted">{t('paCoverageSub')}</p>
                </div>
                <button
                  type="button"
                  disabled={!rows.length}
                  {...tip.bind('btn-rematch', t('paTipBtnRematch'), {
                    className: 'archive-btn',
                    onClick: onRematchSources,
                  })}
                >
                  {t('paCoverageRematch')}
                </button>
              </div>
              <p className="pa-coverage-summary muted">
                {t('paCoverageSummary')
                  .replace('{connectable}', String(sourceCoverage.connectableSources))
                  .replace('{total}', String(sourceCoverage.totalSources))}
              </p>
              <div className="pa-coverage-grid">
                {sourceCoverage.classes.map((c) => {
                  const def = c.defaultSource
                  const defApi = sourceApiStatus(def)
                  const openApi = (title: string, url: string, live: boolean) => {
                    setApiCopied(false)
                    setApiPopup({ title, url, live })
                  }
                  const unavailReasonText = (
                    code: SourceUnavailableCode | null | undefined,
                    meta: Parameters<typeof sourceUnavailableCode>[0],
                  ) => {
                    const key =
                      code === 'paid_subscription'
                        ? 'paUnavailPaid'
                        : code === 'membership'
                          ? 'paUnavailMember'
                          : code === 'private_venue'
                            ? 'paUnavailPrivate'
                            : 'paUnavailNoApi'
                    const fee = meta?.feeTier?.trim()
                    const intro = (zh ? meta?.introZh : meta?.introEn)?.trim()
                    return [
                      t(key),
                      fee ? t('paUnavailFee').replace('{fee}', fee) : '',
                      intro || '',
                    ]
                      .filter(Boolean)
                      .join('\n')
                  }
                  const renderApiChip = (
                    title: string,
                    status: ReturnType<typeof sourceApiStatus>,
                    meta?: Parameters<typeof sourceUnavailableCode>[0],
                    liveLabel = t('paCoverageLive'),
                  ) => {
                    if (status.available && status.url) {
                      return (
                        <button
                          type="button"
                          {...tip.bind(
                            `api-${title}-${status.url}`,
                            `${t('paTipBtnApiChip')} · ${status.url}`,
                            {
                              className: `pa-chip-inline pa-chip-health pa-chip-api ${
                                status.live ? 'is-ok' : 'is-api'
                              }`,
                              onClick: () => openApi(title, status.url!, status.live),
                            },
                          )}
                        >
                          {status.live ? liveLabel : t('paCoverageLive')}
                        </button>
                      )
                    }
                    // 无法获取 — tip explains paid / membership / no public API
                    const code = status.unavailableCode || sourceUnavailableCode(meta)
                    const why = unavailReasonText(code, meta)
                    return (
                      <button
                        type="button"
                        {...tip.bind(`unavail-${meta?.id || title}`, why, {
                          className: 'pa-chip-inline pa-chip-health is-bad pa-chip-unavail',
                        })}
                      >
                        {t('paCoverageUnavailable')}
                      </button>
                    )
                  }
                  return (
                    <article key={c.assetClass} className="pa-coverage-card">
                      <header>
                        <strong>{assetClassLabel(c.assetClass, zh ? 'zh' : 'en')}</strong>
                        <span className="pa-coverage-count">
                          {c.catalogConnectableCount}/{c.catalog.length} · {c.catalogConnectableCount}{' '}
                          {t('paCoverageLive')}
                        </span>
                      </header>
                      <p className="pa-coverage-default">
                        <em>{t('paCoverageDefault')}</em>{' '}
                        {def ? (
                          <>
                            <SourceLogo
                              sourceId={def.id}
                              name={zh ? def.nameZh : def.name}
                              size={18}
                            />{' '}
                            <strong>{zh ? def.nameZh : def.name}</strong>{' '}
                            {renderApiChip(
                              zh ? def.nameZh : def.name,
                              defApi,
                              def,
                              t('paCoverageLiveOk'),
                            )}
                          </>
                        ) : (
                          '—'
                        )}
                      </p>
                      {c.usedSources.length > 0 ? (
                        <ul className="pa-coverage-used">
                          {c.usedSources.slice(0, 4).map((u) => {
                            const meta = findSource(u.id)
                            const st = sourceApiStatus(meta)
                            const label = zh ? u.nameZh : u.name
                            return (
                              <li key={u.id}>
                                <SourceLogo sourceId={u.id} name={label} size={16} />
                                <code>{label}</code>
                                <span>×{u.count}</span>
                                {renderApiChip(label, st, meta)}
                              </li>
                            )
                          })}
                        </ul>
                      ) : (
                        <p className="muted pa-coverage-empty">{t('paCoverageNoSymbols')}</p>
                      )}
                      <details className="pa-coverage-catalog">
                        <summary>
                          {t('paCoverageCatalog').replace(
                            '{n}',
                            String(c.catalogConnectableCount),
                          )}
                        </summary>
                        <ol>
                          {c.catalog.map((s) => {
                            const st = sourceApiStatus(s)
                            const label = zh ? s.nameZh : s.name
                            return (
                              <li key={s.id}>
                                <span className="pa-coverage-src-name">
                                  <SourceLogo sourceId={s.id} name={label} size={16} />
                                  <span>
                                    {label}{' '}
                                    {isQuoteHubSource(s) ? (
                                      <span
                                        className="pa-src-qh-inline"
                                        title={t('paQuoteHubBadgeTip')}
                                      >
                                        {t('paQuoteHubBadge')}
                                      </span>
                                    ) : null}{' '}
                                    <em className="muted">({kindLabel(s.kind, zh)})</em>
                                  </span>
                                </span>
                                {renderApiChip(label, st, s)}
                              </li>
                            )
                          })}
                        </ol>
                      </details>
                    </article>
                  )
                })}
              </div>
            </div>
          ) : (
            <p className="muted">{t('paEmpty')}</p>
          )}
      </section>
      )}

      {tab === 'guide' && (
        <section className="pa-guide cardish open">
          <h3>{t('paGuideTitle')}</h3>
          <p className="pa-guide-intro">{t('paGuideIntro')}</p>

          <h4>{t('paGuideFlowTitle')}</h4>
          <ol className="pa-guide-list">
            <li>{t('paGuideFlow1')}</li>
            <li>{t('paGuideFlow2')}</li>
            <li>{t('paGuideFlow3')}</li>
            <li>{t('paGuideFlow4')}</li>
          </ol>

          <h4>{t('paGuideClosedTitle')}</h4>
          <ol className="pa-guide-list">
            <li>{t('paGuideClosed1')}</li>
            <li>{t('paGuideClosed2')}</li>
            <li>{t('paGuideClosed3')}</li>
            <li>{t('paGuideClosed4')}</li>
          </ol>
          <div className="pa-guide-calendars">
            {(
              [
                ['fx_week', 'FX'],
                ['cme_globex', 'CME'],
                ['us_equity_rth', 'NYSE'],
                ['always_open', 'Crypto'],
              ] as const
            ).map(([kind, label]) => {
              const spec = SESSION_SPECS[kind]
              return (
                <div key={kind} className="pa-guide-cal">
                  <strong>{label}</strong>
                  <p>{zh ? spec.scheduleZh : spec.scheduleEn}</p>
                  <a href={spec.url} target="_blank" rel="noreferrer">
                    {zh ? spec.citeZh : spec.citeEn}
                  </a>
                  <span className="muted">
                    {' '}
                    · {t('paSourceClosedVerified')} {spec.verifiedOn}
                  </span>
                </div>
              )
            })}
          </div>

          <h4>{t('paGuideHandleTitle')}</h4>
          <ol className="pa-guide-list">
            <li>{t('paGuideHandle1')}</li>
            <li>{t('paGuideHandle2')}</li>
            <li>{t('paGuideHandle3')}</li>
            <li>{t('paGuideHandle4')}</li>
          </ol>

          <h4>{t('paGuideLabelsTitle')}</h4>
          <p>{t('paGuideLabelsBody')}</p>

          <h4>{t('paGuideSettingsTitle')}</h4>
          <p>{t('paGuideSettingsBody')}</p>

          <h4>{t('paGuideOrderTitle')}</h4>
          <p>{t('paGuideOrderIntro')}</p>
          <ol className="pa-guide-list">
            <li>{t('paGuideOrderDim1')}</li>
            <li>{t('paGuideOrderDim2')}</li>
            <li>{t('paGuideOrderDim3')}</li>
            <li>{t('paGuideOrderDim4')}</li>
            <li>{t('paGuideOrderDim5')}</li>
            <li>{t('paGuideOrderDim6')}</li>
          </ol>
          <h4>{t('paGuideOrderStackTitle')}</h4>
          <p>{t('paGuideOrderStackBody')}</p>
          <h4>{t('paGuideOrderReviewTitle')}</h4>
          <p>{t('paGuideOrderReviewBody')}</p>
          <h4>{t('paGuideOrderProbeTitle')}</h4>
          <p>{t('paGuideOrderProbeBody')}</p>
          <h4>{t('paGuideOrderDefaultTitle')}</h4>
          <div className="pa-guide-order">
            {(
              ['forex', 'crypto', 'commodity', 'equity', 'index'] as const
            ).map((ac) => {
              const list = sourcesForClass(ac)
              return (
                <div key={ac} className="pa-guide-order-class">
                  <strong>{assetClassLabel(ac, zh ? 'zh' : 'en')}</strong>
                  <ol className="pa-guide-order-list">
                    {list.map((s, i) => {
                      const st = sourceApiStatus(s)
                      const name = zh ? s.nameZh || s.name : s.name
                      return (
                        <li key={s.id}>
                          <span className="pa-guide-order-rank">#{i + 1}</span>{' '}
                          <span className="pa-guide-order-name">{name}</span>
                          <span className="pa-guide-order-badges">
                            {st.live ? (
                              <span className="pa-guide-badge live">{t('paGuideOrderLive')}</span>
                            ) : null}
                            {st.available ? (
                              <span className="pa-guide-badge api">{t('paGuideOrderApi')}</span>
                            ) : (
                              <span className="pa-guide-badge blocked">
                                {t('paGuideOrderBlocked')}
                              </span>
                            )}
                          </span>
                        </li>
                      )
                    })}
                  </ol>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {tab === 'logs' && (
      <>
      <section className="pa-lark cardish">
        <h3>{t('paLarkTitle')}</h3>
        <p className="muted pa-hint">{t('paLarkHint')}</p>
        <div className="pa-row-actions">
          <button
            type="button"
            disabled={larkBusy}
            {...tip.bind('btn-lark-dry', t('paTipBtnLarkDry'), {
              className: 'archive-btn',
              onClick: () => void pushLark('dry'),
            })}
          >
            {larkBusy ? t('paLarkBusy') : t('paLarkDry')}
          </button>
          <button
            type="button"
            disabled={larkBusy}
            {...tip.bind('btn-lark-send', t('paTipBtnLarkSend'), {
              className: 'archive-btn primary-archive',
              onClick: () => void pushLark('send'),
            })}
          >
            {t('paLarkSend')}
          </button>
          <button
            type="button"
            disabled={larkBusy}
            {...tip.bind('btn-lark-daily-dry', t('paTipBtnLarkDailyDry'), {
              className: 'archive-btn',
              onClick: () => {
                setLarkBusy(true)
                void previewPriceAlarmDailySummary()
                  .then((r) => {
                    setLarkOut(
                      JSON.stringify(
                        {
                          mode: 'daily_summary_dry',
                          at:
                            new Date().toLocaleString('en-SG', {
                              timeZone: 'Asia/Singapore',
                              hour12: false,
                            }) + ' SGT',
                          markdown: r.markdown,
                          summary: r.summary,
                          error: r.error,
                        },
                        null,
                        2,
                      ),
                    )
                  })
                  .finally(() => setLarkBusy(false))
              },
            })}
          >
            {t('paLarkDailyDry')}
          </button>
          <button
            type="button"
            disabled={larkBusy}
            {...tip.bind('btn-lark-daily-sample', t('paTipBtnLarkDailySample'), {
              className: 'archive-btn',
              onClick: () => {
                setLarkBusy(true)
                void previewPriceAlarmDailySummary({ sample: true })
                  .then((r) => {
                    setLarkOut(
                      JSON.stringify(
                        {
                          mode: 'daily_summary_sample',
                          at:
                            new Date().toLocaleString('en-SG', {
                              timeZone: 'Asia/Singapore',
                              hour12: false,
                            }) + ' SGT',
                          markdown: r.markdown,
                          summary: r.summary,
                          error: r.error,
                        },
                        null,
                        2,
                      ),
                    )
                  })
                  .finally(() => setLarkBusy(false))
              },
            })}
          >
            {t('paLarkDailySample')}
          </button>
          <button
            type="button"
            disabled={larkBusy}
            {...tip.bind('btn-lark-daily-send', t('paTipBtnLarkDailySend'), {
              className: 'archive-btn primary-archive',
              onClick: () => {
                setLarkBusy(true)
                void sendPriceAlarmDailySummary({ force: true })
                  .then((r) => {
                    setLarkOut(
                      JSON.stringify(
                        {
                          mode: 'daily_summary_send',
                          at:
                            new Date().toLocaleString('en-SG', {
                              timeZone: 'Asia/Singapore',
                              hour12: false,
                            }) + ' SGT',
                          ok: r.ok,
                          sent: r.sent,
                          error: r.error,
                          raw: r.raw,
                        },
                        null,
                        2,
                      ),
                    )
                  })
                  .finally(() => setLarkBusy(false))
              },
            })}
          >
            {t('paLarkDailySend')}
          </button>
        </div>
        {larkOut && <pre className="pa-lark-out">{larkOut}</pre>}
      </section>

      <section className="pa-logs cardish">
        <div className="pa-logs-head">
          <h3>{t('paLogsTitle')}</h3>
          <div className="pa-row-actions pa-logs-actions">
            <button
              type="button"
              disabled={!flatLogsFiltered.length}
              {...tip.bind('btn-logs-export-csv', t('paTipBtnLogsExportCsv'), {
                className: 'archive-btn',
                onClick: () => exportLogsNow('csv'),
              })}
            >
              {t('paLogsExportCsv')}
            </button>
            <button
              type="button"
              disabled={!flatLogsFiltered.length}
              {...tip.bind('btn-logs-export', t('paTipBtnLogsExport'), {
                className: 'archive-btn',
                onClick: () => exportLogsNow('json'),
              })}
            >
              {t('paLogsExportFiltered')}
            </button>
            <button
              type="button"
              disabled={logTab === 'archive'}
              {...tip.bind('btn-logs-clear', t('paTipBtnLogsClear'), {
                className: 'archive-btn',
                onClick: () =>
                  setState((s) => {
                    if (
                      logTab === 'pull' ||
                      logTab === 'compare' ||
                      logTab === 'alert' ||
                      logTab === 'source_switch' ||
                      logTab === 'manual'
                    ) {
                      return {
                        ...s,
                        opLogs: (s.opLogs || []).filter((e) => e.stream !== logTab),
                      }
                    }
                    if (logTab === 'scan') return { ...s, scanLogs: [] }
                    if (logTab === 'spread') return { ...s, spreadLogs: [] }
                    return s
                  }),
              })}
            >
              {t('paLogsClear')}
            </button>
          </div>
        </div>
        <p className="muted pa-hint">{t('paLogsSharedAt')}</p>

        <div className="pa-logs-filters">
          <div className="pa-logs-filters-head">
            <strong>{t('paLogsFilterTitle')}</strong>
            <span className="muted">
              {t('paLogsFilterMatch').replace('{n}', String(flatLogsFiltered.length))}
            </span>
            <button
              type="button"
              className="archive-btn"
              onClick={() => setLogsFilters({ ...DEFAULT_LOGS_EXPORT_FILTERS })}
            >
              {t('paLogsFilterReset')}
            </button>
          </div>
          <p className="muted pa-hint">{t('paLogsFilterHint')}</p>
          <div className="pa-logs-filter-grid">
            <label className="pa-logs-filter-field">
              <span>{t('paLogsDateFrom')}</span>
              <input
                type="date"
                className="pa-search"
                value={logsFilters.dateFrom}
                onChange={(e) => patchLogsFilter('dateFrom', e.target.value)}
              />
            </label>
            <label className="pa-logs-filter-field">
              <span>{t('paLogsDateTo')}</span>
              <input
                type="date"
                className="pa-search"
                value={logsFilters.dateTo}
                onChange={(e) => patchLogsFilter('dateTo', e.target.value)}
              />
            </label>
            <label className="pa-logs-filter-field">
              <span>{t('paLogsTimeFrom')}</span>
              <input
                type="time"
                className="pa-search"
                value={logsFilters.timeFrom}
                onChange={(e) => patchLogsFilter('timeFrom', e.target.value)}
              />
            </label>
            <label className="pa-logs-filter-field">
              <span>{t('paLogsTimeTo')}</span>
              <input
                type="time"
                className="pa-search"
                value={logsFilters.timeTo}
                onChange={(e) => patchLogsFilter('timeTo', e.target.value)}
              />
            </label>
            <label className="pa-logs-filter-field">
              <span>{t('paLogsSymbol')}</span>
              <input
                className="pa-search"
                value={logsFilters.symbol}
                onChange={(e) => patchLogsFilter('symbol', e.target.value)}
                placeholder="XAUUSD / AAPL"
              />
            </label>
            <label className="pa-logs-filter-field">
              <span>{t('paLogsSpreadMin')}</span>
              <input
                className="pa-search"
                inputMode="decimal"
                value={logsFilters.spreadMin}
                onChange={(e) => patchLogsFilter('spreadMin', e.target.value)}
                placeholder="0"
              />
            </label>
            <label className="pa-logs-filter-field">
              <span>{t('paLogsSpreadMax')}</span>
              <input
                className="pa-search"
                inputMode="decimal"
                value={logsFilters.spreadMax}
                onChange={(e) => patchLogsFilter('spreadMax', e.target.value)}
                placeholder="10"
              />
            </label>
            <label className="pa-logs-filter-field">
              <span>{t('paLogsAlarmType')}</span>
              <select
                className="ao-select pa-class-select"
                value={logsFilters.alarmType}
                onChange={(e) =>
                  patchLogsFilter('alarmType', e.target.value as LogsAlarmTypeFilter)
                }
              >
                <option value="all">{t('paLogsFilterAll')}</option>
                <option value="alert">{t('paLogsAlert')}</option>
                <option value="compare">{t('paLogsCompare')}</option>
                <option value="pull">{t('paLogsPull')}</option>
                <option value="source_switch">{t('paLogsSourceSwitch')}</option>
                <option value="manual">{t('paLogsManual')}</option>
                <option value="feedback">{t('paLogsFilterFeedback')}</option>
                <option value="spread_breach">{t('paLogsFilterSpreadBreach')}</option>
                <option value="spread_run">{t('paLogsFilterSpreadRun')}</option>
                <option value="scan">{t('paLogsFilterScan')}</option>
              </select>
            </label>
            <label className="pa-logs-filter-field">
              <span>{t('paLogsRegion')}</span>
              <select
                className="ao-select pa-class-select"
                value={logsFilters.region}
                onChange={(e) => patchLogsFilter('region', e.target.value)}
              >
                <option value="">{t('paLogsFilterAll')}</option>
                {logRegionOptions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="pa-logs-filter-field">
              <span>{t('paLogsAssetType')}</span>
              <select
                className="ao-select pa-class-select"
                value={logsFilters.assetType}
                onChange={(e) => patchLogsFilter('assetType', e.target.value)}
              >
                <option value="">{t('paLogsFilterAll')}</option>
                {logAssetTypeOptions.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
            <label className="pa-logs-filter-field">
              <span>{t('paLogsBrand')}</span>
              <select
                className="ao-select pa-class-select"
                value={logsFilters.brand}
                onChange={(e) => patchLogsFilter('brand', e.target.value)}
              >
                <option value="">{t('paLogsFilterAll')}</option>
                {logBrandOptions.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>
            <label className="pa-logs-filter-field">
              <span>{t('paLogsServerRegion')}</span>
              <select
                className="ao-select pa-class-select"
                value={logsFilters.serverRegion}
                onChange={(e) => patchLogsFilter('serverRegion', e.target.value)}
              >
                <option value="">{t('paLogsFilterAll')}</option>
                {logServerRegionOptions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="pa-logs-tabs" role="tablist">
          {(
            [
              ['pull', 'paLogsPull'],
              ['compare', 'paLogsCompare'],
              ['alert', 'paLogsAlert'],
              ['source_switch', 'paLogsSourceSwitch'],
              ['manual', 'paLogsManual'],
            ] as const
          ).map(([id, labelKey]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={logTab === id}
              className={`archive-btn${logTab === id ? ' primary-archive' : ''}`}
              onClick={() => setLogTab(id)}
            >
              {t(labelKey)} ({opLogsForStream(state.opLogs, id).length})
            </button>
          ))}
          <button
            type="button"
            role="tab"
            aria-selected={logTab === 'archive'}
            {...tip.bind('btn-logs-archive', t('paTipBtnLogsArchive'), {
              className: `archive-btn${logTab === 'archive' ? ' primary-archive' : ''}`,
              onClick: () => setLogTab('archive'),
            })}
          >
            {t('paArchiveTitle')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={logTab === 'scan'}
            className={`archive-btn${logTab === 'scan' ? ' primary-archive' : ''}`}
            onClick={() => setLogTab('scan')}
          >
            {t('paLogsScan')} ({(state.scanLogs || []).length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={logTab === 'spread'}
            className={`archive-btn${logTab === 'spread' ? ' primary-archive' : ''}`}
            onClick={() => setLogTab('spread')}
          >
            {t('paLogsSpread')} ({(state.spreadLogs || []).length})
          </button>
        </div>

        {(logTab === 'pull' ||
          logTab === 'compare' ||
          logTab === 'alert' ||
          logTab === 'source_switch' ||
          logTab === 'manual') && (
          <ul className="pa-log-list">
            {opLogsForStream(state.opLogs, logTab)
              .filter((e) => filteredLogIds.has(e.id))
              .slice(0, 80)
              .map((e) => (
                <li key={e.id} className={`pa-log-op pa-log-op-${e.stream}`}>
                  <div className="pa-log-line">
                    <code title={t('paLogsSharedAt')}>
                      {new Date(e.at).toLocaleString(zh ? 'zh-HK' : 'en-SG', {
                        timeZone: 'Asia/Singapore',
                        hour12: false,
                      })}{' '}
                      SGT
                    </code>
                    <span className="pa-log-tag">{e.action}</span>
                    {e.symbol ? <code>{e.symbol}</code> : null}
                  </div>
                  <div className="pa-log-meta muted">{e.detail}</div>
                  {(e.fromSourceId || e.toSourceId || e.sourceId) && (
                    <div className="pa-log-meta muted">
                      {e.fromSourceId || e.toSourceId
                        ? `${e.fromSourceId || '—'} → ${e.toSourceId || '—'}`
                        : e.sourceId}
                    </div>
                  )}
                </li>
              ))}
            {!opLogsForStream(state.opLogs, logTab).filter((e) =>
              filteredLogIds.has(e.id),
            ).length && <li className="muted">{t('paLogsOpEmpty')}</li>}
          </ul>
        )}

        {logTab === 'scan' && (
          <ul className="pa-log-list">
            {(state.scanLogs || [])
              .filter((e) => filteredLogIds.has(e.id))
              .slice(0, 40)
              .map((e) => (
              <li key={e.id} className={e.accepted ? 'pa-log-ok' : 'pa-log-bad'}>
                <div className="pa-log-line">
                  <code>
                    {new Date(e.at).toLocaleString(zh ? 'zh-HK' : 'en-SG', {
                      timeZone: 'Asia/Singapore',
                      hour12: false,
                    })}{' '}
                    SGT
                  </code>
                  <span className="pa-log-tag">{e.source}</span>
                  <span className={e.accepted ? 'pa-chip-inline pa-chip-health is-ok' : 'pa-chip-inline pa-chip-health is-bad'}>
                    {e.accepted ? t('paAccepted') : t('paRejected')}
                  </span>
                  {e.reason && <span className="muted">({e.reason})</span>}
                </div>
                <div className="pa-log-meta muted">
                  <span className="pa-chip-inline pa-chip-symbols">
                    {t('paScanSymbols')} {e.summary.symbolCount}
                  </span>
                  · priceTime <code>{e.summary.maxPriceTime || '—'}</code>
                </div>
              </li>
            ))}
            {!(state.scanLogs || []).filter((e) => filteredLogIds.has(e.id)).length && (
              <li className="muted">{t('paLogsScanEmpty')}</li>
            )}
          </ul>
        )}

        {logTab === 'spread' && (
          <ul className="pa-log-list">
            {(state.spreadLogs || [])
              .filter((e) => filteredLogIds.has(e.id))
              .slice(0, 60)
              .map((e) =>
              e.kind === 'run' ? (
                <li key={e.id} className="pa-log-run">
                  <code>
                    {new Date(e.at).toLocaleString(zh ? 'zh-HK' : 'en-SG', {
                      timeZone: 'Asia/Singapore',
                      hour12: false,
                    })}{' '}
                    SGT
                  </code>
                  {' · '}
                  {t('paLogsSpreadRun')}
                  {': '}
                  {e.checked ?? 0} {t('paSymbols')} · {t('paLogsBreaches')}{' '}
                  <strong className={e.breachCount ? 'pa-chip-inline pa-chip-noprice' : ''}>
                    {e.breachCount ?? 0}
                  </strong>
                </li>
              ) : (
                <li key={e.id} className="pa-log-breach">
                  <div className="pa-log-line">
                    <code>
                      {new Date(e.at).toLocaleString(zh ? 'zh-HK' : 'en-SG', {
                        timeZone: 'Asia/Singapore',
                        hour12: false,
                      })}{' '}
                      SGT
                    </code>
                    <span className="pa-log-tag">{e.trigger}</span>
                    <code>{e.symbol}</code>
                  </div>
                  <div className="pa-log-meta muted">
                    {e.note || ''} · vs {formatSpreadPct(e.vsSourceSpreadPct)}
                  </div>
                </li>
              ),
            )}
            {!(state.spreadLogs || []).filter((e) => filteredLogIds.has(e.id)).length && (
              <li className="muted">{t('paLogsSpreadEmpty')}</li>
            )}
          </ul>
        )}

        {logTab === 'archive' && (
          <ul className="pa-archive-list">
            {state.archive.slice(0, 12).map((a) => (
              <li key={a.id}>
                <code>{new Date(a.fetchedAt).toLocaleString()}</code>
                {' · '}
                {a.accepted ? t('paAccepted') : t('paRejected')}
                {a.reason ? ` (${a.reason})` : ''}
                {' · '}
                {a.rows.length} sym · priceTime <code>{a.maxPriceTime}</code>
              </li>
            ))}
            {!state.archive.length && <li className="muted">{t('paArchiveEmpty')}</li>}
          </ul>
        )}
      </section>
      </>
      )}

      {apiPopup && (
        <div
          className="pa-modal-backdrop"
          role="presentation"
          onClick={() => setApiPopup(null)}
        >
          <div
            className="pa-modal pa-api-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pa-api-popup-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header>
              <h3 id="pa-api-popup-title">
                {t('paCoverageApiPopupTitle')}: <code>{apiPopup.title}</code>
              </h3>
              <button
                type="button"
                {...tip.bind('btn-api-close', t('paTipBtnModalClose'), {
                  className: 'archive-btn pa-modal-close',
                  onClick: () => setApiPopup(null),
                })}
              >
                ✕
              </button>
            </header>
            <p className="muted">
              {apiPopup.live ? t('paCoverageLiveOk') : t('paCoverageLive')}
            </p>
            <pre className="pa-api-popup-url">
              <a href={apiPopup.url} target="_blank" rel="noreferrer">
                {apiPopup.url}
              </a>
            </pre>
            <div className="pa-row-actions pa-modal-actions">
              <a
                href={apiPopup.url}
                target="_blank"
                rel="noreferrer"
                {...tip.bind('btn-api-open', t('paTipBtnApiOpen'), {
                  className: 'archive-btn primary-archive',
                })}
              >
                {t('paCoverageApiOpen')}
              </a>
              <button
                type="button"
                {...tip.bind('btn-api-copy', t('paTipBtnApiCopy'), {
                  className: 'archive-btn',
                  onClick: async () => {
                    try {
                      await navigator.clipboard.writeText(apiPopup.url)
                      setApiCopied(true)
                    } catch {
                      setApiCopied(false)
                    }
                  },
                })}
              >
                {apiCopied ? t('paCoverageApiCopied') : t('paCoverageApiCopy')}
              </button>
            </div>
          </div>
        </div>
      )}

      {reviewSym && reviewCfg && (
        <div className="pa-modal-backdrop" role="presentation" onClick={() => setReviewSym(null)}>
          <div
            className="pa-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pa-review-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header>
              <h3 id="pa-review-title">
                {t('paReviewTitle')}:{' '}
                <code>
                  {reviewSymParts
                    ? `${reviewSymParts.serverUno} · ${reviewCfg.serverName || ''} · ${reviewSymParts.symbol}`
                    : reviewSym}
                </code>
              </h3>
              <button
                type="button"
                {...tip.bind('btn-review-close', t('paTipBtnModalClose'), {
                  className: 'archive-btn pa-modal-close',
                  onClick: () => setReviewSym(null),
                })}
              >
                ✕
              </button>
            </header>
            <p>
              <strong>{t('paColClass')}:</strong>{' '}
              {assetClassLabel(reviewCfg.assetClass, zh ? 'zh' : 'en')}
              {reviewCfg.assetClass === 'unmatched' && (
                <span className="pa-unmatched"> — {t('paNoGuess')}</span>
              )}
            </p>

            <p className="muted pa-hint">{t('paPerSymbolLimitsHint')}</p>
            <label className="ao-field">
              <span>{t('paPerSymbolThreshold')}</span>
              <input
                type="number"
                step={0.01}
                min={0.01}
                inputMode="decimal"
                placeholder={`${state.globalThresholdPct}`}
                value={reviewCfg.thresholdPct ?? ''}
                onChange={(e) => {
                  const v = e.target.value
                  updateConfig(reviewSym, {
                    thresholdPct: v === '' ? null : Math.max(0.01, Number(v) || 0.01),
                  })
                }}
              />
            </label>
            <label className="ao-field">
              <span>{t('paPerSymbolOurStale')}</span>
              <input
                type="number"
                step={1}
                min={1}
                inputMode="numeric"
                placeholder={`${globalOurStaleMin}`}
                value={reviewCfg.ourStaleLagMinutes ?? ''}
                onChange={(e) => {
                  const v = e.target.value
                  updateConfig(reviewSym, {
                    ourStaleLagMinutes:
                      v === '' ? null : Math.max(1, Math.round(Number(v) || 1)),
                  })
                }}
              />
            </label>
            <label className="ao-field">
              <span>{t('paPerSymbolMarketStale')}</span>
              <input
                type="number"
                step={1}
                min={1}
                inputMode="numeric"
                placeholder={`${globalMarketStaleMin}`}
                value={reviewCfg.marketStaleLagMinutes ?? ''}
                onChange={(e) => {
                  const v = e.target.value
                  updateConfig(reviewSym, {
                    marketStaleLagMinutes:
                      v === '' ? null : Math.max(1, Math.round(Number(v) || 1)),
                  })
                }}
              />
            </label>

            <label className="ao-field">
              <span>{t('paNotes')}</span>
              <textarea
                rows={2}
                value={reviewCfg.notes}
                onChange={(e) => updateConfig(reviewSym, { notes: e.target.value })}
              />
            </label>

            <h4>{t('paSourceCatalog')}</h4>
            <p className="muted pa-hint">{t('paSourceOrderHint')}</p>
            {reviewCfg.assetClass === 'unmatched' ? (
              <p className="muted">{t('paNoSourceCatalog')}</p>
            ) : (
              <ul className="pa-source-list">
                <li className="pa-source-fixed">
                  <label>
                    <input
                      type="radio"
                      name={`src-${reviewSym}`}
                      checked={!reviewCfg.sourceId}
                      onChange={() =>
                        updateConfig(reviewSym, {
                          sourceId: null,
                          needsReview: false,
                        })
                      }
                    />
                    <span>
                      <strong>{t('paNoSource')}</strong>
                    </span>
                  </label>
                </li>
                {reviewSources.map((s, idx) => {
                  const orderLabel = tf('paSourceOrderRank', { n: String(idx + 1) })
                  const score = sourceFailoverScore(s)
                  const scoreLabel = tf('paSourceScore', { n: String(score) })
                  const st = sourceApiStatus(s)
                  const isPrimary = reviewCfg.sourceId === s.id
                  return (
                    <li
                      key={s.id}
                      className={`${isPrimary ? 'on' : ''}${
                        dragSourceId === s.id ? ' is-dragging' : ''
                      }`.trim()}
                      onDragOver={(e) => {
                        e.preventDefault()
                        e.dataTransfer.dropEffect = 'move'
                      }}
                      onDrop={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        const fromId =
                          dragSourceIdRef.current ||
                          e.dataTransfer.getData('text/plain') ||
                          ''
                        dragSourceIdRef.current = null
                        setDragSourceId(null)
                        if (!fromId || fromId === s.id) return
                        const ids = reviewSources.map((x) => x.id)
                        const { sourceOrder, sourceId } = applyConfigureSourceDrag(
                          ids,
                          fromId,
                          s.id,
                        )
                        updateConfig(reviewSym, {
                          sourceOrder,
                          sourceId,
                          needsReview: false,
                          alarmDismissed: false,
                        })
                      }}
                    >
                      <div className="pa-src-reorder">
                        <span
                          className="pa-src-drag"
                          title={t('paSourceDragHandle')}
                          aria-label={t('paSourceDragHandle')}
                          role="button"
                          tabIndex={0}
                          draggable
                          onDragStart={(e) => {
                            e.stopPropagation()
                            dragSourceIdRef.current = s.id
                            setDragSourceId(s.id)
                            e.dataTransfer.effectAllowed = 'move'
                            e.dataTransfer.setData('text/plain', s.id)
                            const row = (e.currentTarget as HTMLElement).closest('li')
                            if (row && e.dataTransfer.setDragImage) {
                              e.dataTransfer.setDragImage(row, 24, 16)
                            }
                          }}
                          onDragEnd={() => {
                            dragSourceIdRef.current = null
                            setDragSourceId(null)
                          }}
                        >
                          ⋮⋮
                        </span>
                        <button
                          type="button"
                          className="pa-src-move"
                          disabled={idx === 0}
                          title={t('paSourceMoveUp')}
                          aria-label={t('paSourceMoveUp')}
                          onClick={() => {
                            const ids = reviewSources.map((x) => x.id)
                            const { sourceOrder, sourceId } = moveSourceIdInOrder(
                              ids,
                              s.id,
                              -1,
                            )
                            updateConfig(reviewSym, {
                              sourceOrder,
                              sourceId,
                              needsReview: false,
                              alarmDismissed: false,
                            })
                          }}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="pa-src-move"
                          disabled={idx >= reviewSources.length - 1}
                          title={t('paSourceMoveDown')}
                          aria-label={t('paSourceMoveDown')}
                          onClick={() => {
                            const ids = reviewSources.map((x) => x.id)
                            const { sourceOrder, sourceId } = moveSourceIdInOrder(
                              ids,
                              s.id,
                              1,
                            )
                            updateConfig(reviewSym, {
                              sourceOrder,
                              sourceId,
                              needsReview: false,
                              alarmDismissed: false,
                            })
                          }}
                        >
                          ↓
                        </button>
                      </div>
                      <label>
                        <input
                          type="radio"
                          name={`src-${reviewSym}`}
                          checked={isPrimary}
                          onChange={() => {
                            const ids = reviewSources.map((x) => x.id)
                            const nextOrder = [
                              s.id,
                              ...ids.filter((id) => id !== s.id),
                            ]
                            updateConfig(reviewSym, {
                              sourceId: s.id,
                              sourceOrder: nextOrder,
                              needsReview: false,
                              alarmDismissed: false,
                            })
                          }}
                        />
                        <span>
                          <strong className="pa-review-src-title">
                            <span className="pa-src-order-badge" title={t('paSourceOrder')}>
                              {orderLabel}
                            </span>{' '}
                            <span
                              className={`pa-src-score-badge${st.live ? ' is-live' : st.available ? ' is-api' : ' is-blocked'}`}
                              title={t('paSourceScoreTip')}
                            >
                              {scoreLabel}
                            </span>{' '}
                            <SourceLogo
                              sourceId={s.id}
                              name={zh ? s.nameZh : s.name}
                              size={18}
                            />{' '}
                            {zh ? s.nameZh : s.name}
                            {isQuoteHubSource(s) ? (
                              <span
                                className="pa-src-qh-inline"
                                title={
                                  s.quoteHub
                                    ? `${t('paQuoteHubBadgeTip')} · ${s.quoteHub.region}`
                                    : t('paQuoteHubBadgeTip')
                                }
                              >
                                {t('paQuoteHubBadge')}
                              </span>
                            ) : null}
                            {isPrimary ? (
                              <span className="pa-src-inuse"> {t('paSourceInUse')}</span>
                            ) : null}
                          </strong>
                          <span className="pa-kind"> · {kindLabel(s.kind, zh)}</span>
                          <br />
                          <span className="muted">{zh ? s.introZh : s.introEn}</span>
                          <br />
                          <span className="pa-src-meta">
                            API:{' '}
                            {(() => {
                              const resolved = resolveSourceApiForSymbol(
                                reviewMatchSymbol,
                                s,
                              )
                              return resolved.url ? (
                                <>
                                  <code className="pa-api-url">{resolved.url}</code>
                                  {resolved.note ? (
                                    <span className="muted"> · {resolved.note}</span>
                                  ) : null}
                                </>
                              ) : (
                                t('paSrcNoSymbolApi')
                              )
                            })()}
                            <br />
                            {t('paSrcHours')}: {s.sessionHours}
                            <br />
                            {t('paSrcClosed')}: {s.closedWhen}
                            <br />
                            {(() => {
                              const kind = sessionKindForSource(s.id, reviewCfg.assetClass)
                              const spec = SESSION_SPECS[kind]
                              return (
                                <>
                                  {t('paSrcHoursSource')}:{' '}
                                  <a
                                    href={spec.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="pa-hours-src-link"
                                  >
                                    {zh ? spec.citeZh : spec.citeEn}
                                  </a>
                                  <span className="muted">
                                    {' '}
                                    · {t('paSourceClosedVerified')} {spec.verifiedOn}
                                  </span>
                                  <br />
                                  <span className="muted">
                                    {zh ? spec.scheduleZh : spec.scheduleEn}
                                  </span>
                                  <br />
                                </>
                              )
                            })()}
                            {t('paSrcWeekend')}: {s.weekendHoliday}
                            <br />
                            {t('paSrcFees')}: {s.feeTier}
                            <br />
                            {t('paSrcFreq')}: {s.quoteFrequency}
                          </span>
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            )}

            <div className="pa-row-actions pa-modal-actions">
              <button
                type="button"
                {...tip.bind('btn-reset-suggest', t('paTipBtnResetSuggest'), {
                  className: 'archive-btn',
                  onClick: () => {
                    const rawSym = reviewSymParts?.symbol || reviewSym
                    const matchSym = bareSymbol(rawSym) || rawSym
                    const ac = classifyAsset(matchSym)
                    updateConfig(reviewSym, {
                      assetClass: ac,
                      sourceId: suggestSourceId(matchSym, ac),
                      sourceOrder: null,
                      needsReview: false,
                    })
                  },
                })}
              >
                {t('paResetSuggest')}
              </button>
              <button
                type="button"
                {...tip.bind('btn-save-review', t('paTipBtnSaveReview'), {
                  className: 'archive-btn primary-archive',
                  onClick: () => {
                    updateConfig(reviewSym, { needsReview: false })
                    setReviewSym(null)
                    void refreshLiveSpreads(rows, {
                      ...state.configs,
                      [reviewSym]: { ...reviewCfg, needsReview: false },
                    })
                  },
                })}
              >
                {t('paSaveReview')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
