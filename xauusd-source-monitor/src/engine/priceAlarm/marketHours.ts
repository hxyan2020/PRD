/**
 * Executable peer-session calendars for Price Alarm.
 * Catalog `sessionHours` strings stay human-readable; this module decides open/closed.
 */
import { findSource } from './quoteSources'
import type { AssetClass } from './types'

export type PeerSessionKind =
  | 'always_open'
  | 'fx_week'
  | 'cme_globex'
  | 'us_equity_rth'

export type PeerSessionStatus = {
  closed: boolean
  kind: PeerSessionKind
  /** Short reason for UI / comparedSources error */
  reason: string
  labelZh: string
  labelEn: string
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

/** FX: Sun 22:00 UTC → Fri 22:00 UTC */
function isFxWeekClosed(at: Date): boolean {
  const p = zonedParts(at, 'UTC')
  if (p.weekday === 6) return true // Sat
  if (p.weekday === 7) return p.dayPeriodMin < 22 * 60 // Sun before 22:00
  if (p.weekday === 5) return p.dayPeriodMin >= 22 * 60 // Fri after 22:00
  return false
}

/**
 * CME Globex-style nearly 23h: open Sun 18:00 ET → Fri 17:00 ET,
 * daily break Mon–Thu 17:00–18:00 ET.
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

/** US cash equity RTH Mon–Fri 09:30–16:00 America/New_York */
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
      if (h.includes('globex') || h.includes('23h')) return 'cme_globex'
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
  if (kind === 'always_open') {
    return {
      closed: false,
      kind,
      reason: 'always_open',
      labelZh: '24×7',
      labelEn: '24×7',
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
    }
  }
  const closed = isUsEquityRthClosed(at)
  return {
    closed,
    kind,
    reason: closed ? 'equity_rth_closed' : 'equity_rth_open',
    labelZh: closed ? '美股休市' : '美股开市',
    labelEn: closed ? 'US equity closed' : 'US equity open',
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
