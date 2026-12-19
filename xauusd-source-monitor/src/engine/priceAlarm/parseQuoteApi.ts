import { bareSymbol } from './assetClass'
import type { QuoteRow } from './types'

type RawPayload = {
  header?: unknown
  data?: unknown
  Header?: unknown
  Data?: unknown
  ServerUno?: unknown
  serverUno?: unknown
  server_uno?: unknown
  Uno?: unknown
  uno?: unknown
  server?: unknown
  Server?: unknown
  meta?: unknown
}

/** Top-level ServerUno on a pasted Quote payload (rows often omit it). */
export function extractPayloadServerUno(raw: unknown): number | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as RawPayload & Record<string, unknown>
  const candidates: unknown[] = [
    obj.ServerUno,
    obj.serverUno,
    obj.server_uno,
    obj.Uno,
    obj.uno,
    obj.Server,
    obj.server,
  ]
  const meta = obj.meta
  if (meta && typeof meta === 'object') {
    const m = meta as Record<string, unknown>
    candidates.push(m.ServerUno, m.serverUno, m.server_uno, m.Uno, m.uno)
  }
  for (const c of candidates) {
    if (c == null || c === '') continue
    const n = Number(c)
    if (Number.isFinite(n) && n > 0) return Math.round(n)
  }
  return null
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

/**
 * Quote API `priceTime` wall clock is UTC+2 (feed/server local), not UTC and not SGT.
 * Empirically: raw 04:15 vs 最近扫描 10:15 SGT → +6h to Singapore (= UTC+2 → UTC+8).
 */
export const QUOTE_FEED_TZ_OFFSET_MS = 2 * 60 * 60 * 1000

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
 * Format Quote API YYYYMMDDHHMMSS → convert feed UTC+2 → SGT, then append ` SGT`.
 */
export function formatPriceTime(raw: number | string, _scanAt = Date.now()): string {
  const ms = priceTimeToMs(raw)
  if (ms != null) return formatSgtStamp(ms)
  return String(raw)
}

export function parsePriceTimeKey(raw: number | string): string {
  return String(raw).replace(/\D/g, '') || String(raw)
}

/** When quote priceTime lags scan by this much → label 我方价格未更新 (not spread breach). */
export const QUOTE_STALE_VS_SCAN_MS = 15 * 60 * 1000

export function staleLagMinutesToMs(minutes: number, fallbackMs = QUOTE_STALE_VS_SCAN_MS): number {
  const m = Number(minutes)
  if (!Number.isFinite(m) || m <= 0) return fallbackMs
  return Math.round(m * 60 * 1000)
}

/**
 * Parse YYYYMMDDHHMMSS priceTime to epoch ms.
 * Digits are Quote API local time (UTC+2); subtract that offset to get true UTC.
 */
export function priceTimeToMs(
  raw: number | string | null | undefined,
  _scanAt = Date.now(),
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
  // Wall clock in feed TZ (UTC+2) → UTC epoch
  return Date.UTC(y, mo - 1, d, h, mi, sec) - QUOTE_FEED_TZ_OFFSET_MS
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

/** Our-side (Quote API) priceTime missing / unparseable / lagging scan → 我方价格未更新. */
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

/** |our priceTime − market priceTime| in ms; null if either side missing. */
export function marketPriceLagMs(
  ourPriceTime: number | string | null | undefined,
  marketPriceTimeMs: number | null | undefined,
): number | null {
  const ourMs = priceTimeToMs(ourPriceTime)
  if (ourMs == null || marketPriceTimeMs == null || !Number.isFinite(marketPriceTimeMs)) return null
  return Math.abs(ourMs - marketPriceTimeMs)
}

/** Market vs our priceTime gap over threshold → 市场价格未更新. */
export function isMarketPriceNotUpdated(
  ourPriceTime: number | string | null | undefined,
  marketPriceTimeMs: number | null | undefined,
  maxLagMs = QUOTE_STALE_VS_SCAN_MS,
): boolean {
  const lag = marketPriceLagMs(ourPriceTime, marketPriceTimeMs)
  if (lag == null) return false
  return lag >= maxLagMs
}

/** Format epoch ms as SGT display — same `YYYY-MM-DD HH:mm:ss SGT` as 我方 price time. */
export function formatMarketPriceTime(ms: number | null | undefined): string {
  if (ms == null || !Number.isFinite(ms)) return '—'
  return formatSgtStamp(ms)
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
