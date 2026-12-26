import { normalizeSymbol } from './assetClass'
import { findSource } from './quoteSources'
import type { QuoteSourceMeta } from './types'

export type LiveQuoteResult = {
  mid: number | null
  bid?: number
  ask?: number
  error?: string
  via?: string
}

const INDEX_YAHOO: Record<string, string> = {
  US500: '^GSPC',
  SPX500: '^GSPC',
  SPX: '^GSPC',
  US100: '^NDX',
  NAS100: '^NDX',
  NDX: '^NDX',
  US30: '^DJI',
  DJI: '^DJI',
  DJ30: '^DJI',
  UK100: '^FTSE',
  FTSE: '^FTSE',
  GER40: '^GDAXI',
  GER30: '^GDAXI',
  DE40: '^GDAXI',
  DAX: '^GDAXI',
  FRA40: '^FCHI',
  CAC40: '^FCHI',
  EU50: '^STOXX50E',
  STOXX50: '^STOXX50E',
  JP225: '^N225',
  NI225: '^N225',
  NK225: '^N225',
  HK50: '^HSI',
  HSI: '^HSI',
  AU200: '^AXJO',
  AUS200: '^AXJO',
  VIX: '^VIX',
  CHINA50: 'XIN9.FGI',
}

const COMMODITY_YAHOO: Record<string, string> = {
  XAU: 'GC=F',
  XAUUSD: 'GC=F',
  GOLD: 'GC=F',
  XAG: 'SI=F',
  XAGUSD: 'SI=F',
  SILVER: 'SI=F',
  XPT: 'PL=F',
  XPTUSD: 'PL=F',
  XPD: 'PA=F',
  XPDUSD: 'PA=F',
  WTI: 'CL=F',
  WTIUSD: 'CL=F',
  CL: 'CL=F',
  BRENT: 'BZ=F',
  BRENTUSD: 'BZ=F',
  NATGAS: 'NG=F',
  NG: 'NG=F',
  COPPER: 'HG=F',
  HG: 'HG=F',
}

function cryptoBinanceSymbol(symbol: string): string | null {
  const base = normalizeSymbol(symbol)
  const mapQuote = (q: string) => (q === 'USD' ? 'USDT' : q)
  for (const q of ['USDT', 'USDC', 'BTC', 'ETH', 'EUR', 'JPY', 'USD']) {
    if (base.endsWith(q) && base.length > q.length) {
      const left = base.slice(0, base.length - q.length)
      if (q === 'JPY') return null
      return `${left}${mapQuote(q)}`
    }
  }
  return null
}

async function fetchBinanceMid(symbol: string): Promise<LiveQuoteResult> {
  const pair = cryptoBinanceSymbol(symbol)
  if (!pair) {
    return { mid: null, error: 'No Binance spot mapping for this symbol' }
  }
  const url = `/api/price-alarm?action=proxy&url=${encodeURIComponent(
    `https://api.binance.com/api/v3/ticker/bookTicker?symbol=${pair}`,
  )}`
  const res = await fetch(url)
  if (!res.ok) return { mid: null, error: `Binance HTTP ${res.status}` }
  const j = (await res.json()) as { bidPrice?: string; askPrice?: string; error?: string }
  if (j.error) return { mid: null, error: j.error }
  const bid = Number(j.bidPrice)
  const ask = Number(j.askPrice)
  if (!Number.isFinite(bid) || !Number.isFinite(ask)) {
    return { mid: null, error: 'Invalid Binance payload' }
  }
  return { mid: (bid + ask) / 2, bid, ask, via: `Binance ${pair}` }
}

async function fetchOkxMid(symbol: string): Promise<LiveQuoteResult> {
  const base = normalizeSymbol(symbol)
  let inst: string | null = null
  for (const q of ['USDT', 'USD', 'BTC', 'ETH', 'EUR', 'JPY']) {
    if (base.endsWith(q) && base.length > q.length) {
      const left = base.slice(0, base.length - q.length)
      const quote = q === 'USD' ? 'USDT' : q
      inst = `${left}-${quote}`
      break
    }
  }
  if (!inst) return { mid: null, error: 'No OKX mapping' }
  const url = `/api/price-alarm?action=proxy&url=${encodeURIComponent(
    `https://www.okx.com/api/v5/market/ticker?instId=${inst}`,
  )}`
  const res = await fetch(url)
  if (!res.ok) return { mid: null, error: `OKX HTTP ${res.status}` }
  const j = (await res.json()) as { data?: Array<{ bidPx?: string; askPx?: string }>; error?: string }
  if (j.error) return { mid: null, error: j.error }
  const row = j.data?.[0]
  const bid = Number(row?.bidPx)
  const ask = Number(row?.askPx)
  if (!Number.isFinite(bid) || !Number.isFinite(ask)) {
    return { mid: null, error: 'Invalid OKX payload' }
  }
  return { mid: (bid + ask) / 2, bid, ask, via: `OKX ${inst}` }
}

function fxPair(symbol: string): { base: string; quote: string } | null {
  const base = normalizeSymbol(symbol)
  if (base.length !== 6) return null
  const a = base.slice(0, 3)
  const b = base.slice(3, 6)
  if (a === b) return null
  return { base: a, quote: b }
}

async function fetchFrankfurterMid(symbol: string): Promise<LiveQuoteResult> {
  const pair = fxPair(symbol)
  if (!pair) return { mid: null, error: 'Not a 6-letter FX pair' }
  const from = pair.base === 'CNH' ? 'CNY' : pair.base
  const to = pair.quote === 'CNH' ? 'CNY' : pair.quote
  const url = `/api/price-alarm?action=proxy&url=${encodeURIComponent(
    `https://api.frankfurter.app/latest?from=${from}&to=${to}`,
  )}`
  const res = await fetch(url)
  if (!res.ok) return { mid: null, error: `Frankfurter HTTP ${res.status}` }
  const j = (await res.json()) as { rates?: Record<string, number>; error?: string }
  if (j.error) return { mid: null, error: j.error }
  const rate = j.rates?.[to]
  if (!Number.isFinite(rate)) return { mid: null, error: `No rate ${from}/${to}` }
  return { mid: rate as number, via: `ECB ${from}/${to}` }
}

export function yahooSymbolHint(symbol: string, meta?: QuoteSourceMeta | null): string {
  if (meta?.symbolHint) return meta.symbolHint
  const base = normalizeSymbol(symbol)

  if (INDEX_YAHOO[base]) return INDEX_YAHOO[base]
  if (COMMODITY_YAHOO[base]) return COMMODITY_YAHOO[base]
  for (const [k, v] of Object.entries(COMMODITY_YAHOO)) {
    if (base.startsWith(k) && k.length >= 2) return v
  }

  const fx = fxPair(base)
  if (fx) {
    const a = fx.base === 'CNH' ? 'CNY' : fx.base
    const b = fx.quote === 'CNH' ? 'CNY' : fx.quote
    return `${a}${b}=X`
  }

  // HK numeric codes
  if (/^\d{4}$/.test(base)) return `${base}.HK`

  return base
}

async function fetchYahooMid(hint: string): Promise<LiveQuoteResult> {
  const url = `/api/price-alarm?action=proxy&url=${encodeURIComponent(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(hint)}?interval=1m&range=1d`,
  )}`
  const res = await fetch(url)
  if (!res.ok) return { mid: null, error: `Yahoo HTTP ${res.status}` }
  const j = (await res.json()) as {
    chart?: { result?: Array<{ meta?: { regularMarketPrice?: number } }> }
    error?: string
  }
  if (j.error) return { mid: null, error: j.error }
  const px = j.chart?.result?.[0]?.meta?.regularMarketPrice
  if (!Number.isFinite(px)) return { mid: null, error: 'No Yahoo price' }
  return { mid: px as number, via: `Yahoo ${hint}` }
}

export async function fetchSourceMid(
  symbol: string,
  sourceId: string | null,
): Promise<LiveQuoteResult> {
  const meta: QuoteSourceMeta | null = findSource(sourceId)
  if (!meta) return { mid: null, error: 'No quote source matched' }
  if (!meta.liveFetch || meta.liveFetch === 'none') {
    return {
      mid: null,
      error: 'No public live API for this source (catalog only)',
      via: meta.name,
    }
  }
  try {
    if (meta.liveFetch === 'binance') {
      const binance = await fetchBinanceMid(symbol)
      if (binance.mid != null) return binance
      // Fallback OKX then Yahoo for awkward quote currencies
      const okx = await fetchOkxMid(symbol)
      if (okx.mid != null) return okx
      return binance
    }
    if (meta.liveFetch === 'okx') return await fetchOkxMid(symbol)
    if (meta.liveFetch === 'frankfurter') return await fetchFrankfurterMid(symbol)
    if (meta.liveFetch === 'yahoo') {
      return await fetchYahooMid(yahooSymbolHint(symbol, meta))
    }
  } catch (e) {
    return { mid: null, error: e instanceof Error ? e.message : String(e) }
  }
  return { mid: null, error: 'Unsupported liveFetch' }
}
