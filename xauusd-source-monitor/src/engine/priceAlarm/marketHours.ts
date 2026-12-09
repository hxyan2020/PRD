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
  year: number
  month: number
  day: number
  weekday: number // 1=Mon … 7=Sun (ISO)
  hour: number
  minute: number
  dayPeriodMin: number
}

const WEEKDAY_MAP: Record<string, number> = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
  Sun: 7,
}

function zonedParts(at: Date, timeZone: string): ZonedParts {
  const dtf = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  const parts = dtf.formatToParts(at)
  const get = (type: string) => parts.find((p) => p.type === type)?.value || ''
  const hour = Number(get('hour'))
  const minute = Number(get('minute'))
  return {
    year: Number(get('year')),
    month: Number(get('month')),
    day: Number(get('day')),
    weekday: WEEKDAY_MAP[get('weekday')] || 1,
    hour,
    minute,
    dayPeriodMin: hour * 60 + minute,
  }
}

/** Convert a civil time in `timeZone` to a UTC Date (DST-aware). */
export function zonedLocalToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  let utc = Date.UTC(year, month - 1, day, hour, minute, 0)
  for (let i = 0; i < 4; i++) {
    const p = zonedParts(new Date(utc), timeZone)
    const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute)
    const want = Date.UTC(year, month - 1, day, hour, minute)
    const delta = want - asUtc
    if (delta === 0) break
    utc += delta
  }
  return new Date(utc)
}

function addCalendarDays(
  year: number,
  month: number,
  day: number,
  delta: number,
): { year: number; month: number; day: number } {
  const d = new Date(Date.UTC(year, month - 1, day + delta))
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
}

export type ClosedWindow = {
  start: Date
  end: Date
  venueTz: string
  venueLabelZh: string
  venueLabelEn: string
}

function windowAt(
  y: number,
  m: number,
  d: number,
  hh: number,
  mm: number,
  tz: string,
): Date {
  return zonedLocalToUtc(y, m, d, hh, mm, tz)
}

/**
 * Current closed interval containing `at` (venue local + UTC for tip display).
 * Returns null when the session is open / always_open.
 */
export function resolveClosedWindow(
  kind: PeerSessionKind,
  at: Date = new Date(),
): ClosedWindow | null {
  if (kind === 'always_open') return null
  const tz = 'America/New_York'
  const venueLabelZh = '美东'
  const venueLabelEn = 'ET'
  const p = zonedParts(at, tz)

  if (kind === 'fx_week') {
    if (!isFxWeekClosed(at)) return null
    // Fri 17:00 ET → Sun 17:00 ET
    let fri = { year: p.year, month: p.month, day: p.day }
    if (p.weekday === 5) {
      /* Friday after 17:00 — today */
    } else if (p.weekday === 6) {
      fri = addCalendarDays(p.year, p.month, p.day, -1)
    } else if (p.weekday === 7) {
      fri = addCalendarDays(p.year, p.month, p.day, -2)
    }
    const sun = addCalendarDays(fri.year, fri.month, fri.day, 2)
    return {
      start: windowAt(fri.year, fri.month, fri.day, 17, 0, tz),
      end: windowAt(sun.year, sun.month, sun.day, 17, 0, tz),
      venueTz: tz,
      venueLabelZh,
      venueLabelEn,
    }
  }

  if (kind === 'cme_globex') {
    if (!isCmeGlobexClosed(at)) return null
    // Daily break Mon–Thu 17:00–18:00
    if (p.weekday >= 1 && p.weekday <= 4 && p.dayPeriodMin >= 17 * 60 && p.dayPeriodMin < 18 * 60) {
      return {
        start: windowAt(p.year, p.month, p.day, 17, 0, tz),
        end: windowAt(p.year, p.month, p.day, 18, 0, tz),
        venueTz: tz,
        venueLabelZh,
        venueLabelEn,
      }
    }
    // Weekend: Fri 17:00 → Sun 18:00
    let fri = { year: p.year, month: p.month, day: p.day }
    if (p.weekday === 5) {
      /* Fri after 17 */
    } else if (p.weekday === 6) {
      fri = addCalendarDays(p.year, p.month, p.day, -1)
    } else if (p.weekday === 7) {
      fri = addCalendarDays(p.year, p.month, p.day, -2)
    }
    const sun = addCalendarDays(fri.year, fri.month, fri.day, 2)
    return {
      start: windowAt(fri.year, fri.month, fri.day, 17, 0, tz),
      end: windowAt(sun.year, sun.month, sun.day, 18, 0, tz),
      venueTz: tz,
      venueLabelZh,
      venueLabelEn,
    }
  }

  // us_equity_rth
  if (!isUsEquityRthClosed(at)) return null
  const openH = 9
  const openM = 30
  const closeH = 16
  if (p.weekday >= 1 && p.weekday <= 5 && p.dayPeriodMin < openH * 60 + openM) {
    // Before open → prior close (Fri if Monday)
    const back = p.weekday === 1 ? -3 : -1
    const prev = addCalendarDays(p.year, p.month, p.day, back)
    return {
      start: windowAt(prev.year, prev.month, prev.day, closeH, 0, tz),
      end: windowAt(p.year, p.month, p.day, openH, openM, tz),
      venueTz: tz,
      venueLabelZh,
      venueLabelEn,
    }
  }
  // After close or weekend → until next RTH open
  let closeDay = { year: p.year, month: p.month, day: p.day }
  if (p.weekday === 6) closeDay = addCalendarDays(p.year, p.month, p.day, -1)
  else if (p.weekday === 7) closeDay = addCalendarDays(p.year, p.month, p.day, -2)
  else if (p.weekday >= 1 && p.weekday <= 5 && p.dayPeriodMin >= closeH * 60) {
    /* today after close */
  }
  let openDay = addCalendarDays(closeDay.year, closeDay.month, closeDay.day, 1)
  // Fri close → Mon open
  const closeParts = zonedParts(
    windowAt(closeDay.year, closeDay.month, closeDay.day, closeH, 0, tz),
    tz,
  )
  if (closeParts.weekday === 5) {
    openDay = addCalendarDays(closeDay.year, closeDay.month, closeDay.day, 3)
  }
  return {
    start: windowAt(closeDay.year, closeDay.month, closeDay.day, closeH, 0, tz),
    end: windowAt(openDay.year, openDay.month, openDay.day, openH, openM, tz),
    venueTz: tz,
    venueLabelZh,
    venueLabelEn,
  }
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function formatStamp(d: Date, timeZone: string): string {
  const p = zonedParts(d, timeZone)
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)} ${pad2(p.hour)}:${pad2(p.minute)}`
}

function formatStampUtc(d: Date): string {
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`
}

/** Multi-line tip: closed window in venue TZ + UTC + source cite. */
export function formatClosedWindowTip(
  status: PeerSessionStatus | null | undefined,
  at: Date | number = new Date(),
  zh = true,
): string {
  if (!status?.closed) return ''
  const when = typeof at === 'number' ? new Date(at) : at
  const win = resolveClosedWindow(status.kind, when)
  const cite = zh ? status.source.citeZh : status.source.citeEn
  if (!win) {
    return zh
      ? `休市 · ${cite}`
      : `Closed · ${cite}`
  }
  const venue = zh ? win.venueLabelZh : win.venueLabelEn
  const startV = formatStamp(win.start, win.venueTz)
  const endV = formatStamp(win.end, win.venueTz)
  const startU = formatStampUtc(win.start)
  const endU = formatStampUtc(win.end)
  if (zh) {
    return [
      `休市时段（${venue}）`,
      `${startV} – ${endV} ${venue}`,
      `UTC ${startU} – ${endU}`,
      cite,
    ].join('\n')
  }
  return [
    `Closed window (${venue})`,
    `${startV} – ${endV} ${venue}`,
    `UTC ${startU} – ${endU}`,
    cite,
  ].join('\n')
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
