import { bareSymbol } from './assetClass'
import type { QuoteRow } from './types'

type RawPayload = {
  header?: unknown
  data?: unknown
  Header?: unknown
  Data?: unknown
}

function asHeaderList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.map((h) => String(h ?? '').trim())
}

function findIndex(headers: string[], aliases: string[]): number {
  const lower = headers.map((h) => h.toLowerCase())
  for (const a of aliases) {
    const i = lower.indexOf(a.toLowerCase())
    if (i >= 0) return i
  }
  return -1
}

const SGT_OFFSET_MS = 8 * 60 * 60 * 1000
/** Allow clock skew / feed delay before treating a reading as "in the future". */
const FUTURE_SLACK_MS = 2 * 60 * 60 * 1000

/** Format epoch ms → `YYYY-MM-DD HH:mm:ss SGT` (same zone as 最近扫描). */
export function formatSgtStamp(ms: number): string {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Singapore',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(new Date(ms))
    const get = (t: string) => parts.find((p) => p.type === t)?.value || ''
    return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')} SGT`
  } catch {
    return new Date(ms).toISOString()
  }
}

/**
 * Format Quote API YYYYMMDDHHMMSS → convert to SGT wall clock, then append ` SGT`.
 * Digits are UTC from the feed ({@link priceTimeToMs}); never slap SGT on raw digits.
 */
export function formatPriceTime(raw: number | string, scanAt = Date.now()): string {
  const ms = priceTimeToMs(raw, scanAt)
  if (ms != null) return formatSgtStamp(ms)
  const s = String(raw).replace(/\D/g, '')
  if (s.length < 14) return String(raw)
  // Last-resort: still treat digits as UTC and convert before labeling
  const fallback = Date.UTC(
    Number(s.slice(0, 4)),
    Number(s.slice(4, 6)) - 1,
    Number(s.slice(6, 8)),
    Number(s.slice(8, 10)),
    Number(s.slice(10, 12)),
    Number(s.slice(12, 14)),
  )
  if (Number.isFinite(fallback)) return formatSgtStamp(fallback)
  return String(raw)
}

export function parsePriceTimeKey(raw: number | string): string {
  return String(raw).replace(/\D/g, '') || String(raw)
}

/** When quote priceTime lags scan by this much → label 价格未更新 (not spread breach). */
export const QUOTE_STALE_VS_SCAN_MS = 15 * 60 * 1000

/**
 * Parse YYYYMMDDHHMMSS priceTime to epoch ms.
 * Quote API digits are UTC → convert for SGT display via {@link formatSgtStamp}.
 * If UTC reading is >2h ahead of `scanAt`, treat digits as SGT wall clock instead
 * (feeds that already emit Singapore local).
 */
export function priceTimeToMs(
  raw: number | string | null | undefined,
  scanAt = Date.now(),
): number | null {
  if (raw == null) return null
  const s = String(raw).replace(/\D/g, '')
  if (s.length < 14) return null
  const y = Number(s.slice(0, 4))
  const mo = Number(s.slice(4, 6))
  const d = Number(s.slice(6, 8))
  const h = Number(s.slice(8, 10))
  const mi = Number(s.slice(10, 12))
  const sec = Number(s.slice(12, 14))
  if (![y, mo, d, h, mi, sec].every((n) => Number.isFinite(n))) return null
  const asUtc = Date.UTC(y, mo - 1, d, h, mi, sec)
  const asSgtWall = asUtc - SGT_OFFSET_MS
  // Default: UTC digits. Only if that lands far in the future, assume SGT wall clock.
  if (asUtc - scanAt > FUTURE_SLACK_MS) return asSgtWall
  return asUtc
}

/** Milliseconds scanAt is ahead of priceTime; null if priceTime unparseable. */
export function quoteLagMs(
  priceTime: number | string | null | undefined,
  scanAt = Date.now(),
): number | null {
  const pt = priceTimeToMs(priceTime, scanAt)
  if (pt == null) return null
  return scanAt - pt
}

export function isQuoteStaleVsScan(
  priceTime: number | string | null | undefined,
  scanAt = Date.now(),
  maxLagMs = QUOTE_STALE_VS_SCAN_MS,
): boolean {
  const lag = quoteLagMs(priceTime, scanAt)
  if (lag == null) return false
  return lag >= maxLagMs
}

/** Our-side (Quote API) priceTime missing / unparseable / lagging scan → 价格未更新. */
export function isOurPriceNotUpdated(
  priceTime: number | string | null | undefined,
  scanAt = Date.now(),
  maxLagMs = QUOTE_STALE_VS_SCAN_MS,
): boolean {
  if (priceTime == null || String(priceTime).trim() === '') return true
  const digits = String(priceTime).replace(/\D/g, '')
  if (digits.length < 14) return true
  return isQuoteStaleVsScan(priceTime, scanAt, maxLagMs)
}

/**
 * Parse Quote/getSummary style payload:
 * { header: ["sym","bid","ask","priceTime"], data: [["AUDCAD", 0.93, 0.94, 20261208061800], ...] }
 */
export function parseQuoteApiPayload(raw: unknown): QuoteRow[] {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Payload must be a JSON object')
  }
  const obj = raw as RawPayload
  const headers = asHeaderList(obj.header ?? obj.Header)
  const data = obj.data ?? obj.Data
  if (!Array.isArray(data)) {
    throw new Error('Missing data array')
  }

  let iSym = findIndex(headers, ['sym', 'symbol', 'Symbol', 'SYM'])
  let iBid = findIndex(headers, ['bid', 'Bid', 'bidPrice', 'bid_price'])
  let iAsk = findIndex(headers, ['ask', 'Ask', 'askPrice', 'ask_price'])
  let iPt = findIndex(headers, ['priceTime', 'pricetime', 'PriceTime', 'price_time', 'time'])
  const iUno = findIndex(headers, ['serverUno', 'server_uno', 'ServerUno', 'uno'])
  const iName = findIndex(headers, ['serverName', 'server_name', 'ServerName', 'server'])

  // Fallback positional if header missing but rows look like [sym,bid,ask,priceTime]
  if (iSym < 0 || iBid < 0 || iAsk < 0 || iPt < 0) {
    iSym = iSym < 0 ? 0 : iSym
    iBid = iBid < 0 ? 1 : iBid
    iAsk = iAsk < 0 ? 2 : iAsk
    iPt = iPt < 0 ? 3 : iPt
  }

  const rows: QuoteRow[] = []
  for (const item of data) {
    if (!Array.isArray(item) || item.length < 4) continue
    const symbol = String(item[iSym] ?? '').trim()
    if (!symbol) continue
    const rawBid = item[iBid]
    const rawAsk = item[iAsk]
    const bidNum = Number(rawBid)
    const askNum = Number(rawAsk)
    // Keep zero / blank quotes so scan summary can count「没有价格」
    const bid = Number.isFinite(bidNum) ? bidNum : 0
    const ask = Number.isFinite(askNum) ? askNum : 0
    const blank =
      rawBid == null ||
      rawAsk == null ||
      String(rawBid).trim() === '' ||
      String(rawAsk).trim() === ''
    const priceTime = item[iPt] as number | string
    const serverUno = iUno >= 0 ? Number(item[iUno]) : undefined
    const serverName = iName >= 0 ? String(item[iName] ?? '').trim() : undefined
    rows.push({
      symbol,
      baseSymbol: bareSymbol(symbol) || symbol,
      bid: blank ? 0 : bid,
      ask: blank ? 0 : ask,
      priceTime,
      priceTimeLabel: formatPriceTime(priceTime),
      serverUno: Number.isFinite(serverUno as number) ? (serverUno as number) : undefined,
      serverName: serverName || undefined,
    })
  }
  return rows
}

export function maxPriceTimeKey(rows: QuoteRow[]): string {
  let max = ''
  for (const r of rows) {
    const k = parsePriceTimeKey(r.priceTime)
    if (k > max) max = k
  }
  return max
}

/** Quote mid = (bid + ask) / 2 — used before comparing to market. */
export function midPrice(bid: number, ask: number): number {
  return (bid + ask) / 2
}

/** API bid/ask width as % of mid (informational; not the market compare). */
export function internalSpreadPct(bid: number, ask: number): number {
  const mid = midPrice(bid, ask)
  if (!(mid > 0)) return 0
  return ((ask - bid) / mid) * 100
}

/**
 * Mid-vs-market deviation: |apiMid − marketMid| / marketMid × 100.
 * Call with apiMid = midPrice(bid, ask) and a similar market mid.
 */
export function vsSourceSpreadPct(apiMid: number, sourceMid: number): number {
  if (!(apiMid > 0) || !(sourceMid > 0)) return 0
  return (Math.abs(apiMid - sourceMid) / sourceMid) * 100
}

export function formatMid(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return '—'
  if (Math.abs(n) >= 100) return n.toFixed(2)
  if (Math.abs(n) >= 1) return n.toFixed(4)
  return n.toFixed(6)
}

export function formatSpreadPct(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return '—'
  return `${n.toFixed(2)}%`
}
