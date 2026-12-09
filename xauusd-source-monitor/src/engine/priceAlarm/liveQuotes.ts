import { classifyAsset, normalizeSymbol } from './assetClass'
import { deskProxyJson } from './deskProxy'
import { findSource, sourcesForClass } from './quoteSources'
import type { AssetClass, QuoteSourceMeta } from './types'

export type LiveQuoteResult = {
  mid: number | null
  bid?: number
  ask?: number
  error?: string
  via?: string
  /** Peer/market quote clock (epoch ms) when the venue exposes one. */
  priceTimeMs?: number | null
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

export function cryptoBinanceSymbol(symbol: string): string | null {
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

export function cryptoOkxInstId(symbol: string): string | null {
  const base = normalizeSymbol(symbol)
  for (const q of ['USDT', 'USD', 'BTC', 'ETH', 'EUR', 'JPY']) {
    if (base.endsWith(q) && base.length > q.length) {
      const left = base.slice(0, base.length - q.length)
      const quote = q === 'USD' ? 'USDT' : q
      return `${left}-${quote}`
    }
  }
  return null
}

/**
 * Product-specific live API URL for the review modal.
 * Catalog/generic templates (`meta.publicApi`) stay on the 友商源 tab only.
 */
export function resolveSourceApiForSymbol(
  symbol: string,
  meta: QuoteSourceMeta | null | undefined,
): { url: string | null; note?: string } {
  if (!meta) return { url: null }
  const live = meta.liveFetch || 'none'
  if (live === 'none') {
    return {
      url: meta.publicApi || null,
      note: meta.publicApi ? undefined : 'catalog-only',
    }
  }
  if (live === 'binance') {
    const pair = cryptoBinanceSymbol(symbol)
    if (!pair) return { url: null, note: 'no-binance-mapping' }
    return {
      url: `https://api.binance.com/api/v3/ticker/bookTicker?symbol=${pair}`,
    }
  }
  if (live === 'okx') {
    const inst = cryptoOkxInstId(symbol)
    if (!inst) return { url: null, note: 'no-okx-mapping' }
    return {
      url: `https://www.okx.com/api/v5/market/ticker?instId=${encodeURIComponent(inst)}`,
    }
  }
  if (live === 'frankfurter') {
    const pair = fxPair(symbol)
    if (!pair) return { url: null, note: 'not-fx-pair' }
    const from = pair.base === 'CNH' ? 'CNY' : pair.base
    const to = pair.quote === 'CNH' ? 'CNY' : pair.quote
    return {
      url: `https://api.frankfurter.app/latest?from=${from}&to=${to}`,
    }
  }
  if (live === 'yahoo') {
    const hint = yahooSymbolHint(symbol, meta)
    return {
      url: `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(hint)}?interval=1m&range=1d`,
    }
  }
  return { url: meta.publicApi || null }
}

async function fetchBinanceMid(symbol: string): Promise<LiveQuoteResult> {
  const pair = cryptoBinanceSymbol(symbol)
  if (!pair) {
    return { mid: null, error: 'No Binance spot mapping for this symbol' }
  }
  const { ok, status, json } = await deskProxyJson(
    `https://api.binance.com/api/v3/ticker/bookTicker?symbol=${pair}`,
  )
  const j = json as { bidPrice?: string; askPrice?: string; error?: string }
  if (!ok) return { mid: null, error: j.error || `Binance HTTP ${status}` }
  if (j.error) return { mid: null, error: j.error }
  const bid = Number(j.bidPrice)
  const ask = Number(j.askPrice)
  if (!Number.isFinite(bid) || !Number.isFinite(ask)) {
    return { mid: null, error: 'Invalid Binance payload' }
  }
  // bookTicker has no trade time — stamp observation time
  return { mid: (bid + ask) / 2, bid, ask, via: `Binance ${pair}`, priceTimeMs: Date.now() }
}

async function fetchOkxMid(symbol: string): Promise<LiveQuoteResult> {
  const inst = cryptoOkxInstId(symbol)
  if (!inst) return { mid: null, error: 'No OKX mapping' }
  const { ok, status, json } = await deskProxyJson(
    `https://www.okx.com/api/v5/market/ticker?instId=${inst}`,
  )
  const j = json as {
    data?: Array<{ bidPx?: string; askPx?: string; ts?: string }>
    error?: string
  }
  if (!ok) return { mid: null, error: j.error || `OKX HTTP ${status}` }
  if (j.error) return { mid: null, error: j.error }
  const row = j.data?.[0]
  const bid = Number(row?.bidPx)
  const ask = Number(row?.askPx)
  if (!Number.isFinite(bid) || !Number.isFinite(ask)) {
    return { mid: null, error: 'Invalid OKX payload' }
  }
  const ts = Number(row?.ts)
  return {
    mid: (bid + ask) / 2,
    bid,
    ask,
    via: `OKX ${inst}`,
    priceTimeMs: Number.isFinite(ts) && ts > 0 ? ts : Date.now(),
  }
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
  const { ok, status, json } = await deskProxyJson(
    `https://api.frankfurter.app/latest?from=${from}&to=${to}`,
  )
  const j = json as { rates?: Record<string, number>; date?: string; error?: string }
  if (!ok) return { mid: null, error: j.error || `Frankfurter HTTP ${status}` }
  if (j.error) return { mid: null, error: j.error }
  const rate = j.rates?.[to]
  if (!Number.isFinite(rate)) return { mid: null, error: `No rate ${from}/${to}` }
  let priceTimeMs: number | null = Date.now()
  if (j.date && /^\d{4}-\d{2}-\d{2}$/.test(j.date)) {
    const [y, m, d] = j.date.split('-').map(Number)
    priceTimeMs = Date.UTC(y, m - 1, d, 12, 0, 0)
  }
  return { mid: rate as number, via: `ECB ${from}/${to}`, priceTimeMs }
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
  const { ok, status, json } = await deskProxyJson(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(hint)}?interval=1m&range=1d`,
  )
  const j = json as {
    chart?: {
      result?: Array<{
        meta?: { regularMarketPrice?: number; regularMarketTime?: number }
      }>
    }
    error?: string
  }
  if (!ok) return { mid: null, error: j.error || `Yahoo HTTP ${status}` }
  if (j.error) return { mid: null, error: j.error }
  const meta = j.chart?.result?.[0]?.meta
  const px = meta?.regularMarketPrice
  if (!Number.isFinite(px)) return { mid: null, error: 'No Yahoo price' }
  const rmt = Number(meta?.regularMarketTime)
  return {
    mid: px as number,
    via: `Yahoo ${hint}`,
    priceTimeMs: Number.isFinite(rmt) && rmt > 0 ? rmt * 1000 : Date.now(),
  }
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
      // Fallback OKX then Yahoo for awkward quote currencies / geo blocks
      const okx = await fetchOkxMid(symbol)
      if (okx.mid != null) return okx
      const y = await fetchYahooMid(yahooSymbolHint(symbol, meta))
      if (y.mid != null) return y
      return binance
    }
    if (meta.liveFetch === 'okx') {
      const okx = await fetchOkxMid(symbol)
      if (okx.mid != null) return okx
      const binance = await fetchBinanceMid(symbol)
      if (binance.mid != null) return binance
      return okx
    }
    if (meta.liveFetch === 'frankfurter') return await fetchFrankfurterMid(symbol)
    if (meta.liveFetch === 'yahoo') {
      return await fetchYahooMid(yahooSymbolHint(symbol, meta))
    }
  } catch (e) {
    return { mid: null, error: e instanceof Error ? e.message : String(e) }
  }
  return { mid: null, error: 'Unsupported liveFetch' }
}

/**
 * Try primary peer source, then other live-capable sources for the asset class.
 * One product may map to many peer sources — we walk them until a mid returns.
 */
export async function fetchBestSourceMid(
  symbol: string,
  primaryId: string | null,
  assetClass?: AssetClass,
): Promise<LiveQuoteResult & { usedSourceId: string | null }> {
  const ac = assetClass && assetClass !== 'unmatched' ? assetClass : classifyAsset(symbol)
  const order: string[] = []
  if (primaryId) order.push(primaryId)
  for (const s of sourcesForClass(ac)) {
    if (s.liveFetch && s.liveFetch !== 'none' && !order.includes(s.id)) order.push(s.id)
  }
  let last: LiveQuoteResult = { mid: null, error: 'No quote source matched' }
  let primaryFail: LiveQuoteResult | null = null
  for (const id of order) {
    const res = await fetchSourceMid(symbol, id)
    if (res.mid != null) return { ...res, usedSourceId: id }
    // Keep the configured / primary venue's error so UI source ≠ Binance/OKX mismatch
    if (primaryId && id === primaryId) primaryFail = res
    last = res
  }
  return { ...(primaryFail ?? last), usedSourceId: primaryId }
}
