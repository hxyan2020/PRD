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

/** Exact CFD/broker symbols → Yahoo futures (USD). Do NOT prefix-match XAUEUR→GC=F. */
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

/** Bullion metal → USD futures ticker on Yahoo. */
const METAL_USD_FUTURES: Record<string, string> = {
  XAU: 'GC=F',
  XAG: 'SI=F',
  XPT: 'PL=F',
  XPD: 'PA=F',
}

const METAL_ALIASES: Record<string, string> = {
  GOLD: 'XAU',
  SILVER: 'XAG',
}

const FIAT_QUOTES = new Set([
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'AUD',
  'NZD',
  'CAD',
  'CHF',
  'CNH',
  'CNY',
  'HKD',
  'SGD',
  'SEK',
  'NOK',
  'DKK',
  'ZAR',
  'MXN',
  'TRY',
  'PLN',
])

/**
 * Parse XAUUSD / XAUEUR / XAU / GOLD → metal + quote currency.
 * Quote defaults to USD for bare metal codes.
 */
export function parseMetalFiat(
  symbol: string,
): { metal: string; quote: string; futuresHint: string } | null {
  const base = normalizeSymbol(symbol)
  if (!base) return null
  const metals = ['XAU', 'XAG', 'XPT', 'XPD', 'GOLD', 'SILVER']
  for (const raw of metals) {
    if (!base.startsWith(raw)) continue
    const rest = base.slice(raw.length)
    const metal = METAL_ALIASES[raw] || raw
    const futuresHint = METAL_USD_FUTURES[metal]
    if (!futuresHint) continue
    if (!rest) return { metal, quote: 'USD', futuresHint }
    if (FIAT_QUOTES.has(rest)) return { metal, quote: rest === 'CNH' ? 'CNY' : rest, futuresHint }
  }
  return null
}

/** Convert a USD metal mid into quote currency (XAUEUR = GC=F / EURUSD). */
export function convertUsdMidToQuote(usdMid: number, quote: string, usdPerQuote: number): number {
  if (!(usdMid > 0) || !(usdPerQuote > 0)) return NaN
  if (quote === 'USD') return usdMid
  return usdMid / usdPerQuote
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
    const metal = parseMetalFiat(symbol)
    if (metal && metal.quote !== 'USD') {
      // Non-USD bullion: USD futures + FX (same path as live fetch).
      const q = metal.quote
      return {
        url: `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(metal.futuresHint)}?interval=1m&range=1d`,
        note: `${metal.metal}${q} = ${metal.futuresHint} / ${q}USD FX`,
      }
    }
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

  // Metal+fiat: always the USD futures root (FX conversion happens in fetch).
  const metal = parseMetalFiat(base)
  if (metal) return metal.futuresHint

  if (COMMODITY_YAHOO[base]) return COMMODITY_YAHOO[base]
  // Exact-key only — never prefix-match XAUEUR → GC=F without FX conversion.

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

/**
 * USD-per-quote rate (e.g. EURUSD≈1.09 means 1 EUR = 1.09 USD).
 * Tries Yahoo {Q}USD=X, then USD{Q}=X inverted, then Frankfurter.
 */
async function fetchUsdPerQuote(quote: string): Promise<LiveQuoteResult & { usdPerQuote?: number }> {
  if (quote === 'USD') return { mid: 1, usdPerQuote: 1, via: 'USD', priceTimeMs: Date.now() }
  const q = quote === 'CNH' ? 'CNY' : quote

  const direct = await fetchYahooMid(`${q}USD=X`)
  if (direct.mid != null && direct.mid > 0) {
    return { ...direct, usdPerQuote: direct.mid, via: direct.via || `Yahoo ${q}USD=X` }
  }

  const inv = await fetchYahooMid(`USD${q}=X`)
  if (inv.mid != null && inv.mid > 0) {
    return {
      ...inv,
      usdPerQuote: 1 / inv.mid,
      via: inv.via ? `${inv.via}⁻¹` : `Yahoo USD${q}=X⁻¹`,
    }
  }

  const { ok, status, json } = await deskProxyJson(
    `https://api.frankfurter.app/latest?from=${encodeURIComponent(q)}&to=USD`,
  )
  const j = json as { rates?: Record<string, number>; date?: string; error?: string }
  if (ok && !j.error && Number.isFinite(j.rates?.USD) && (j.rates!.USD as number) > 0) {
    let priceTimeMs: number | null = Date.now()
    if (j.date && /^\d{4}-\d{2}-\d{2}$/.test(j.date)) {
      const [y, m, d] = j.date.split('-').map(Number)
      priceTimeMs = Date.UTC(y, m - 1, d, 12, 0, 0)
    }
    return {
      mid: j.rates!.USD as number,
      usdPerQuote: j.rates!.USD as number,
      via: `ECB ${q}/USD`,
      priceTimeMs,
    }
  }

  return {
    mid: null,
    error: direct.error || inv.error || j.error || `No USD/${q} FX (HTTP ${status})`,
  }
}

/**
 * Bullion CFD mid in the symbol's quote currency.
 * XAUUSD → GC=F; XAUEUR → GC=F / EURUSD (not raw GC=F).
 */
export async function fetchMetalYahooMid(symbol: string): Promise<LiveQuoteResult> {
  const parsed = parseMetalFiat(symbol)
  if (!parsed) return { mid: null, error: 'Not a metal/fiat symbol' }

  const usdLeg = await fetchYahooMid(parsed.futuresHint)
  if (usdLeg.mid == null) return usdLeg

  if (parsed.quote === 'USD') {
    return {
      ...usdLeg,
      via: `${usdLeg.via} → ${parsed.metal}USD`,
    }
  }

  const fx = await fetchUsdPerQuote(parsed.quote)
  if (fx.usdPerQuote == null || !(fx.usdPerQuote > 0)) {
    return {
      mid: null,
      error: fx.error || `Cannot FX-convert ${parsed.metal}USD → ${parsed.quote}`,
      via: usdLeg.via,
    }
  }

  const mid = convertUsdMidToQuote(usdLeg.mid, parsed.quote, fx.usdPerQuote)
  if (!Number.isFinite(mid) || !(mid > 0)) {
    return { mid: null, error: `Bad ${parsed.metal}${parsed.quote} conversion` }
  }

  const priceTimeMs =
    usdLeg.priceTimeMs != null && fx.priceTimeMs != null
      ? Math.min(usdLeg.priceTimeMs, fx.priceTimeMs)
      : usdLeg.priceTimeMs ?? fx.priceTimeMs ?? Date.now()

  return {
    mid,
    via: `${usdLeg.via} / ${fx.via} → ${parsed.metal}${parsed.quote}`,
    priceTimeMs,
  }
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
      // Metal CFDs in EUR/GBP/JPY/… must FX-convert USD futures — never compare raw GC=F.
      if (parseMetalFiat(symbol)) return await fetchMetalYahooMid(symbol)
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
