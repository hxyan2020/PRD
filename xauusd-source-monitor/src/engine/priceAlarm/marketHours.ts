/**
 * Executable peer-session calendars for Price Alarm.
 * Schedules follow the cited official / industry sources (see SESSION_SPECS).
 * Catalog `sessionHours` strings stay human-readable; this module decides open/closed.
 */
import { findSource } from './quoteSources'
import type { AssetClass } from './types'

export type PeerSessionKind =
  | 'always_open'
  | 'fx_week'
  | 'cme_globex'
  | 'us_equity_rth'

export type SessionSourceRef = {
  /** Short cite shown after 休市 */
  citeZh: string
  citeEn: string
  /** Official / primary URL */
  url: string
  /** One-line schedule summary for tooltips */
  scheduleZh: string
  scheduleEn: string
  /** When we last verified against the source page */
  verifiedOn: string
}

export type PeerSessionStatus = {
  closed: boolean
  kind: PeerSessionKind
  /** Short reason for UI / comparedSources error */
  reason: string
  labelZh: string
  labelEn: string
  source: SessionSourceRef
}

/** Canonical refs — keep in sync when re-checking venue pages. */
export const SESSION_SPECS: Record<PeerSessionKind, SessionSourceRef> = {
  always_open: {
    citeZh: '交易所 24×7（维护除外）',
    citeEn: 'Venue 24×7 (ex. maintenance)',
    url: 'https://www.binance.com/en/support/faq',
    scheduleZh: '连续交易；仅维护／下架暂停',
    scheduleEn: 'Continuous; pause only for maintenance / delist',
    verifiedOn: '2026-12-09',
  },
  fx_week: {
    citeZh: '业界惯例 · FOREX.com / FXPA（美东周日 17:00–周五 17:00）',
    citeEn: 'Industry convention · FOREX.com / FXPA (Sun 17:00–Fri 17:00 ET)',
    url: 'https://www.forex.com/en-us/help-and-support/market-trading-hours/',
    scheduleZh: '美东周日 17:00 开至周五 17:00；周六全天休',
    scheduleEn: 'Sun 17:00–Fri 17:00 America/New_York; Sat closed',
    verifiedOn: '2026-12-09',
  },
  cme_globex: {
    citeZh: 'CME Globex / COMEX 黄金合约规格',
    citeEn: 'CME Globex / COMEX gold contract specs',
    url: 'https://www.cmegroup.com/markets/metals/precious/gold.contractSpecs.html',
    scheduleZh: '美东周日 18:00–周五 17:00；周一至周四 17:00–18:00 日维护',
    scheduleEn: 'Sun 18:00–Fri 17:00 ET; Mon–Thu 17:00–18:00 ET daily break',
    verifiedOn: '2026-12-09',
  },
  us_equity_rth: {
    citeZh: 'NYSE Core Trading Session',
    citeEn: 'NYSE Core Trading Session',
    url: 'https://www.nyse.com/markets/hours-calendars',
    scheduleZh: '美东周一至周五 09:30–16:00（常规交易时段）',
    scheduleEn: 'Mon–Fri 09:30–16:00 America/New_York (core session)',
    verifiedOn: '2026-12-09',
  },
}

type ZonedParts = {
  weekday: number // 1=Mon … 7=Sun (ISO)
  hour: number
  minute: number
  dayPeriodMin: number
}

function zonedParts(at: Date, timeZone: string): ZonedParts {
  const dtf = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  const parts = dtf.formatToParts(at)
  const get = (type: string) => parts.find((p) => p.type === type)?.value || ''
  const wd = get('weekday')
  const weekdayMap: Record<string, number> = {
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
    Sun: 7,
  }
  const hour = Number(get('hour'))
  const minute = Number(get('minute'))
  return {
    weekday: weekdayMap[wd] || 1,
    hour,
    minute,
    dayPeriodMin: hour * 60 + minute,
  }
}

/**
 * FX week: Sun 17:00 ET → Fri 17:00 ET (industry convention; DST-aware via America/New_York).
 * Sources: FOREX.com market hours; FXPA “5pm NY open/close” convention.
 */
function isFxWeekClosed(at: Date): boolean {
  const p = zonedParts(at, 'America/New_York')
  const roll = 17 * 60
  if (p.weekday === 6) return true // Sat
  if (p.weekday === 7) return p.dayPeriodMin < roll // Sun before 17:00 ET
  if (p.weekday === 5) return p.dayPeriodMin >= roll // Fri after 17:00 ET
  return false
}

/**
 * CME Globex metals (e.g. COMEX GC): Sun 18:00 ET → Fri 17:00 ET,
 * daily break Mon–Thu 17:00–18:00 ET.
 * Source: CME Group gold contract specs / trading hours (CT = ET−1).
 */
function isCmeGlobexClosed(at: Date): boolean {
  const p = zonedParts(at, 'America/New_York')
  const openMin = 18 * 60
  const closeMin = 17 * 60
  if (p.weekday === 6) return true // Sat
  if (p.weekday === 7) return p.dayPeriodMin < openMin // Sun before 18:00
  if (p.weekday === 5) return p.dayPeriodMin >= closeMin // Fri after 17:00
  // Mon–Thu daily maintenance 17:00–18:00 ET
  if (p.weekday >= 1 && p.weekday <= 4) {
    if (p.dayPeriodMin >= closeMin && p.dayPeriodMin < openMin) return true
  }
  return false
}

/** NYSE Core Trading Hours Mon–Fri 09:30–16:00 America/New_York */
function isUsEquityRthClosed(at: Date): boolean {
  const p = zonedParts(at, 'America/New_York')
  if (p.weekday === 6 || p.weekday === 7) return true
  const open = 9 * 60 + 30
  const close = 16 * 60
  return p.dayPeriodMin < open || p.dayPeriodMin >= close
}

/** Map asset class → default session kind. */
export function sessionKindForAssetClass(ac: AssetClass): PeerSessionKind {
  if (ac === 'crypto') return 'always_open'
  if (ac === 'forex') return 'fx_week'
  if (ac === 'commodity') return 'cme_globex'
  if (ac === 'equity' || ac === 'index') return 'us_equity_rth'
  return 'fx_week'
}

/** Optional per-source overrides (live peers we actually compare). */
export function sessionKindForSource(
  sourceId: string | null | undefined,
  assetClass: AssetClass,
): PeerSessionKind {
  const id = (sourceId || '').trim()
  if (id.startsWith('cr-') || id.includes('binance') || id.includes('okx')) {
    return 'always_open'
  }
  if (id.startsWith('fx-') || id === 'frankfurter' || id.includes('frankfurter')) {
    return 'fx_week'
  }
  if (id.startsWith('cm-') || id.includes('kitco') || id.includes('comex')) {
    return 'cme_globex'
  }
  if (id.startsWith('eq-') || id.startsWith('ix-')) {
    return 'us_equity_rth'
  }
  const meta = findSource(id || null)
  if (meta?.sessionHours) {
    const h = meta.sessionHours.toLowerCase()
    if (h.includes('24×7') || h.includes('24x7')) return 'always_open'
    if (h.includes('24×5') || h.includes('24x5') || (h.includes('sun') && h.includes('fri'))) {
      if (h.includes('globex') || h.includes('23h') || h.includes('comex')) return 'cme_globex'
      return 'fx_week'
    }
    if (h.includes('rth') || h.includes('09:30') || h.includes('nyse') || h.includes('nasdaq')) {
      return 'us_equity_rth'
    }
  }
  return sessionKindForAssetClass(assetClass)
}

export function evaluatePeerSession(
  kind: PeerSessionKind,
  at: Date = new Date(),
): PeerSessionStatus {
  const source = SESSION_SPECS[kind]
  if (kind === 'always_open') {
    return {
      closed: false,
      kind,
      reason: 'always_open',
      labelZh: '24×7',
      labelEn: '24×7',
      source,
    }
  }
  if (kind === 'fx_week') {
    const closed = isFxWeekClosed(at)
    return {
      closed,
      kind,
      reason: closed ? 'fx_weekend' : 'fx_open',
      labelZh: closed ? '外汇周末休市' : '外汇开市',
      labelEn: closed ? 'FX weekend closed' : 'FX open',
      source,
    }
  }
  if (kind === 'cme_globex') {
    const closed = isCmeGlobexClosed(at)
    return {
      closed,
      kind,
      reason: closed ? 'globex_closed' : 'globex_open',
      labelZh: closed ? '期货休市／日盘维护' : '期货开市',
      labelEn: closed ? 'Futures closed / daily break' : 'Futures open',
      source,
    }
  }
  const closed = isUsEquityRthClosed(at)
  return {
    closed,
    kind,
    reason: closed ? 'equity_rth_closed' : 'equity_rth_open',
    labelZh: closed ? '美股休市' : '美股开市',
    labelEn: closed ? 'US equity closed' : 'US equity open',
    source,
  }
}

/** True when the peer source / class session is closed at `at`. */
export function isPeerMarketClosed(
  assetClass: AssetClass,
  sourceId?: string | null,
  at: Date | number = new Date(),
): boolean {
  if (assetClass === 'unmatched') return false
  const when = typeof at === 'number' ? new Date(at) : at
  const kind = sessionKindForSource(sourceId, assetClass)
  return evaluatePeerSession(kind, when).closed
}

export function peerMarketClosedStatus(
  assetClass: AssetClass,
  sourceId?: string | null,
  at: Date | number = new Date(),
): PeerSessionStatus | null {
  if (assetClass === 'unmatched') return null
  const when = typeof at === 'number' ? new Date(at) : at
  return evaluatePeerSession(sessionKindForSource(sourceId, assetClass), when)
}

/** Compact “休市 · 来源” line for monitor / review. */
export function formatClosedWithSource(
  status: PeerSessionStatus | null | undefined,
  zh: boolean,
): string {
  if (!status) return ''
  const label = zh ? status.labelZh : status.labelEn
  const cite = zh ? status.source.citeZh : status.source.citeEn
  if (!status.closed) return `${label} · ${cite}`
  return `${zh ? '休市' : 'Closed'} · ${cite}`
}
