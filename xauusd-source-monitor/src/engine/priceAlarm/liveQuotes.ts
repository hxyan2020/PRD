import { classifyAsset, equityPeerSymbol, normalizeSymbol } from './assetClass'
import { lookupSymbolAssetType } from './symbolAssetTypes'
import { deskProxyJson } from './deskProxy'
import { isPeerMarketClosed, peerMarketClosedStatus } from './marketHours'
import { vsSourceSpreadPct } from './parseQuoteApi'
import { applySourceOrder, findSource, sourcesForClass } from './quoteSources'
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

/** One peer venue tried while walking failover order. */
export type ComparedSourceAttempt = {
  sourceId: string
  mid: number | null
  /** |apiMid−mid|/mid % when both available; null if mid missing */
  spreadPct: number | null
  error?: string
  via?: string
  priceTimeMs?: number | null
}

export type BestSourceMidResult = LiveQuoteResult & {
  usedSourceId: string | null
  /** Every live-capable peer walked (primary first, then popularity). */
  comparedSources: ComparedSourceAttempt[]
  /** True when used mid is under threshold (or no thr/apiMid supplied). */
  underThreshold: boolean
  /** True when every walked peer is in closed session (no live compare). */
  marketClosed?: boolean
}

export type FetchBestSourceOpts = {
  /** Our Quote API mid — required for spread-aware failover */
  apiMid?: number
  /** Alarm threshold %; when set, skip peers with mid but spread ≥ thr */
  thresholdPct?: number
  /** Clock for session calendars (tests) */
  now?: Date | number
  /** Per-symbol failover preference (source ids) */
  sourceOrder?: string[] | null
}

const INDEX_YAHOO: Record<string, string> = {
  US500: '^GSPC',
  SPX500: '^GSPC',
  SPX: '^GSPC',
  SP500: '^GSPC',
  US100: '^NDX',
  NAS100: '^NDX',
  NDX: '^NDX',
  US30: '^DJI',
  DJI: '^DJI',
  DJ30: '^DJI',
  UK100: '^FTSE',
  FTSE: '^FTSE',
  FTSE100: '^FTSE',
  GER40: '^GDAXI',
  GER30: '^GDAXI',
  DE40: '^GDAXI',
  DAX: '^GDAXI',
  DAX40: '^GDAXI',
  FRA40: '^FCHI',
  CAC40: '^FCHI',
  EU50: '^STOXX50E',
  STOXX50: '^STOXX50E',
  JP225: '^N225',
  NI225: '^N225',
  NK225: '^N225',
  NIKKEI225: '^N225',
  JPN225: '^N225',
  HK50: '^HSI',
  HSI: '^HSI',
  HSIHS: '^HSI',
  AU200: '^AXJO',
  AUS200: '^AXJO',
  VIX: '^VIX',
  CHINA50: 'XIN9.FGI',
  IND50: '^NSEI',
  IN50: '^NSEI',
  USFNGS: '^NYFANG',
  SWS20S: '^SSMI',
  QSEUSD: '^QSI',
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
  COCOA: 'CC=F',
  COCOAC: 'CC=F',
  COFFEE: 'KC=F',
  COFFEEC: 'KC=F',
  COTTON: 'CT=F',
  COTTONC: 'CT=F',
  ROBUSTA: 'RM=F',
  SUGAR: 'SB=F',
  CORN: 'ZC=F',
  WHEAT: 'ZW=F',
  SOY: 'ZS=F',
  SOYBEAN: 'ZS=F',
  UKOUSD: 'BZ=F',
  UKO: 'BZ=F',
  NZCUSD: 'ZC=F',
  UKCGBP: 'CC=F',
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

/**
 * Broker crypto roots that venues list under a longer ticker.
 * ALGUSD (book) → ALGO on Binance/OKX; leave ALGOUSD unchanged.
 */
const CRYPTO_VENUE_BASE: Record<string, string> = {
  ALG: 'ALGO',
  RNDR: 'RENDER',
  MIOTA: 'IOTA',
}

/**
 * Fiat quote legs that rarely exist as spot pairs on Binance/OKX.
 * Fetch BASE-USDT then convert via USD-per-quote FX.
 */
const CRYPTO_FX_QUOTES = new Set([
  'JPY',
  'EUR',
  'GBP',
  'AED',
  'THB',
  'TWD',
  'CNH',
  'CNY',
  'IDR',
  'INR',
  'CLP',
  'COP',
  'AUD',
  'CAD',
  'CHF',
  'HKD',
  'SGD',
  'NZD',
  'KRW',
  'BRL',
  'MXN',
  'TRY',
  'ZAR',
  'SEK',
  'NOK',
  'DKK',
])

/** Split broker crypto symbol into venue base + quote (USD→USDT for spot). */
export function cryptoVenueLegs(
  symbol: string,
): { base: string; quote: string; bookQuote: string } | null {
  const raw = normalizeSymbol(symbol)
  // Longer quotes first so USDT wins over USD, etc.
  const quotes = [
    'USDT',
    'USDC',
    'BUSD',
    'BTC',
    'ETH',
    'JPY',
    'EUR',
    'GBP',
    'AED',
    'THB',
    'TWD',
    'CNH',
    'CNY',
    'IDR',
    'INR',
    'CLP',
    'COP',
    'AUD',
    'CAD',
    'CHF',
    'HKD',
    'SGD',
    'NZD',
    'KRW',
    'BRL',
    'MXN',
    'TRY',
    'ZAR',
    'SEK',
    'NOK',
    'DKK',
    'USD',
  ]
  for (const q of quotes) {
    if (!raw.endsWith(q) || raw.length <= q.length) continue
    let left = raw.slice(0, raw.length - q.length)
    left = CRYPTO_VENUE_BASE[left] || left
    if (!left) continue
    // Skip synthetic crypto×index / crypto×metal (BTCDOW, BTCXAU, ETHGLD, …)
    if (/^(XAU|GLD|DOW|NAS)$/.test(q)) return null
    const quote = q === 'USD' ? 'USDT' : q
    return { base: left, quote, bookQuote: q }
  }
  return null
}

function cryptoUsesUsdtFx(bookQuote: string): boolean {
  return CRYPTO_FX_QUOTES.has(bookQuote)
}

export function cryptoBinanceSymbol(symbol: string): string | null {
  const legs = cryptoVenueLegs(symbol)
  if (!legs) return null
  // Spot bookTicker lacks most fiat pairs — use USDT mid + FX instead.
  if (cryptoUsesUsdtFx(legs.bookQuote)) return `${legs.base}USDT`
  return `${legs.base}${legs.quote}`
}

export function cryptoOkxInstId(symbol: string): string | null {
  const legs = cryptoVenueLegs(symbol)
  if (!legs) return null
  if (cryptoUsesUsdtFx(legs.bookQuote)) return `${legs.base}-USDT`
  return `${legs.base}-${legs.quote}`
}

function yahooChartUrl(hint: string): string {
  return `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(hint)}?interval=1m&range=1d`
}

function isGenericDocsUrl(url: string): boolean {
  const u = url.toLowerCase()
  if (!u) return true
  if (/\{symbol\}|\{ticker\}|\{pair\}|\{id\}|\{sym\}/i.test(url)) return false
  return (
    u.includes('/docs') ||
    u.includes('referencedocs') ||
    u.includes('pricing-ep') ||
    u.includes('labs.ig.com') ||
    /(^|\/)(api|openapi|developer)\/?$/i.test(u.replace(/https?:\/\//, '')) ||
    u.endsWith('/api/') ||
    u.endsWith('/api')
  )
}

function fillPublicApiTemplate(tpl: string, parts: Record<string, string>): string {
  return tpl
    .replace(/\{symbol\}/gi, parts.symbol)
    .replace(/\{sym\}/gi, parts.symbol)
    .replace(/\{ticker\}/gi, parts.ticker)
    .replace(/\{pair\}/gi, parts.pair)
    .replace(/\{id\}/gi, parts.id)
}

/**
 * Vendor-shaped URL with this product embedded (review modal).
 * Prefer real public endpoints; otherwise documented path patterns with ?symbol=.
 */
export function catalogSymbolApiUrl(
  sourceId: string,
  symbol: string,
  meta?: QuoteSourceMeta | null,
): { url: string; note?: string } | null {
  const raw = normalizeSymbol(symbol) || symbol.trim().toUpperCase()
  if (!raw) return null
  const hint = yahooSymbolHint(raw, meta)
  const enc = encodeURIComponent(hint)
  const fx = fxPair(raw)
  const binance = cryptoBinanceSymbol(raw)
  const okx = cryptoOkxInstId(raw)
  const metal = parseMetalFiat(raw)
  let coinbaseId = `${raw}-USD`
  if (binance?.endsWith('USDT')) coinbaseId = `${binance.slice(0, -4)}-USD`
  else if (binance?.endsWith('USDC')) coinbaseId = `${binance.slice(0, -4)}-USDC`
  else if (binance?.endsWith('BTC')) coinbaseId = `${binance.slice(0, -3)}-BTC`
  else if (binance?.endsWith('ETH')) coinbaseId = `${binance.slice(0, -3)}-ETH`
  const bitstampPair = binance
    ? binance.replace(/USDT$/i, 'usd').replace(/USDC$/i, 'usdc').toLowerCase()
    : raw.toLowerCase()

  const byId: Record<string, () => { url: string; note?: string } | null> = {
    // —— Forex ——
    'fx-yahoo': () => ({ url: yahooChartUrl(fx ? `${fx.base}${fx.quote}=X` : hint) }),
    'fx-ecb': () => {
      if (!fx) return { url: `https://api.frankfurter.app/latest?from=USD&to=EUR&symbol=${enc}`, note: 'not-fx-pair' }
      const from = fx.base === 'CNH' ? 'CNY' : fx.base
      const to = fx.quote === 'CNH' ? 'CNY' : fx.quote
      return { url: `https://api.frankfurter.app/latest?from=${from}&to=${to}` }
    },
    'fx-oanda': () => {
      const instrument = fx ? `${fx.base}_${fx.quote}` : raw
      return {
        url: `https://api-fxpractice.oanda.com/v3/accounts/{ACCOUNT_ID}/pricing?instruments=${encodeURIComponent(instrument)}`,
        note: 'needs-account',
      }
    },
    'fx-saxo': () => ({
      url: `https://gateway.saxobank.com/openapi/trade/v1/prices/subscriptions?Symbol=${enc}`,
      note: 'openapi-auth',
    }),
    'fx-lmax': () => ({
      url: `https://api.lmax.com/v1/marketdata/symbols/${enc}/book`,
      note: 'member-api',
    }),
    'fx-refinitiv': () => ({
      url: `https://api.refinitiv.com/data/pricing/snapshots/v1/?universe=${enc}`,
      note: 'terminal-api',
    }),
    'fx-bloomberg': () => ({
      url: `https://api.bloomberg.com/eap/catalogs/bbg/fields/PX_LAST?ticker=${enc}%20Curncy`,
      note: 'terminal-api',
    }),
    'fx-ebs': () => ({
      url: `https://www.cmegroup.com/markets/fx.html?search=${enc}`,
      note: 'venue-page',
    }),
    'fx-reuters-matching': () => ({
      url: `https://api.refinitiv.com/data/pricing/snapshots/v1/?universe=${enc}&source=Matching`,
      note: 'terminal-api',
    }),
    'fx-currenex': () => ({
      url: `https://api.currenex.com/v1/quotes?symbol=${enc}`,
      note: 'member-api',
    }),
    'fx-hotspot': () => ({
      url: `https://www.cboe.com/fx/?symbol=${enc}`,
      note: 'venue-page',
    }),
    'fx-360t': () => ({
      url: `https://api.360t.com/v1/rfq?symbol=${enc}`,
      note: 'platform-api',
    }),

    // —— Crypto ——
    'cr-binance': () =>
      binance
        ? { url: `https://api.binance.com/api/v3/ticker/bookTicker?symbol=${binance}` }
        : { url: `https://api.binance.com/api/v3/ticker/bookTicker?symbol=${enc}`, note: 'no-binance-mapping' },
    'cr-okx': () =>
      okx
        ? { url: `https://www.okx.com/api/v5/market/ticker?instId=${encodeURIComponent(okx)}` }
        : { url: `https://www.okx.com/api/v5/market/ticker?instId=${enc}`, note: 'no-okx-mapping' },
    'cr-bybit': () => ({
      url: `https://api.bybit.com/v5/market/tickers?category=spot&symbol=${binance || enc}`,
    }),
    'cr-coinbase': () => ({
      url: `https://api.exchange.coinbase.com/products/${encodeURIComponent(coinbaseId || `${raw}-USD`)}/ticker`,
    }),
    'cr-kraken': () => ({
      url: `https://api.kraken.com/0/public/Ticker?pair=${encodeURIComponent(binance || raw)}`,
    }),
    'cr-bitstamp': () => ({
      url: `https://www.bitstamp.net/api/v2/ticker/${encodeURIComponent(bitstampPair)}/`,
    }),
    'cr-gate': () => ({
      url: `https://api.gateio.ws/api/v4/spot/tickers?currency_pair=${encodeURIComponent(
        (binance || raw).replace(/USDT$/, '_USDT').replace(/([A-Z]+)(USDT|USDC|BTC)$/, '$1_$2'),
      )}`,
    }),
    'cr-kucoin': () => ({
      url: `https://api.kucoin.com/api/v1/market/orderbook/level1?symbol=${encodeURIComponent(
        okx || `${raw}-USDT`,
      )}`,
    }),
    'cr-bitfinex': () => ({
      url: `https://api-pub.bitfinex.com/v2/ticker/t${encodeURIComponent(binance || raw)}`,
    }),
    'cr-mexc': () => ({
      url: `https://api.mexc.com/api/v3/ticker/bookTicker?symbol=${binance || enc}`,
    }),
    'cr-coingecko': () => ({
      url: `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(raw.toLowerCase())}&vs_currencies=usd`,
      note: 'id-approx',
    }),

    // —— Commodity ——
    'cm-kitco-yahoo': () => {
      if (metal && metal.quote !== 'USD') {
        return {
          url: yahooChartUrl(metal.futuresHint),
          note: `${metal.metal}${metal.quote} = ${metal.futuresHint} / ${metal.quote}USD FX`,
        }
      }
      return { url: yahooChartUrl(hint) }
    },
    'cm-kitco': () => ({
      url: `https://www.kitco.com/charts/live${metal?.metal === 'XAG' ? 'silver' : 'gold'}.html?symbol=${enc}`,
    }),
    'cm-comex': () => ({ url: yahooChartUrl(metal?.futuresHint || hint), note: 'yahoo-futures-proxy' }),
    'cm-nymex': () => ({ url: yahooChartUrl(COMMODITY_YAHOO[raw] || hint), note: 'yahoo-futures-proxy' }),
    'cm-ice-brent': () => ({ url: yahooChartUrl('BZ=F'), note: 'yahoo-futures-proxy' }),
    'cm-lbma': () => ({
      url: `https://www.lbma.org.uk/prices-and-data/precious-metal-prices#/${encodeURIComponent(metal?.metal || raw)}`,
    }),
    'cm-reuters-cmdty': () => ({
      url: `https://api.refinitiv.com/data/pricing/snapshots/v1/?universe=${enc}`,
      note: 'terminal-api',
    }),
    'cm-bloomberg-cmdty': () => ({
      url: `https://api.bloomberg.com/eap/catalogs/bbg/fields/PX_LAST?ticker=${enc}%20Comdty`,
      note: 'terminal-api',
    }),
    'cm-saxo-cmdty': () => ({
      url: `https://gateway.saxobank.com/openapi/trade/v1/prices/subscriptions?Symbol=${enc}`,
      note: 'openapi-auth',
    }),
    'cm-ig': () => ({
      url: `https://api.ig.com/gateway/deal/markets?searchTerm=${enc}`,
      note: 'api-key',
    }),

    // —— Equity ——
    'eq-yahoo': () => ({ url: yahooChartUrl(hint) }),
    'eq-polygon': () => ({
      url: `https://api.polygon.io/v2/aggs/ticker/${enc}/prev`,
    }),
    'eq-iex': () => ({
      url: `https://api.iex.cloud/v1/data/core/quote/${enc}`,
    }),
    'eq-ibkr': () => ({
      url: `https://localhost:5000/v1/api/iserver/marketdata/snapshot?symbols=${enc}`,
      note: 'client-portal',
    }),
    'eq-schwab': () => ({
      url: `https://api.schwabapi.com/marketdata/v1/quotes?symbols=${enc}`,
      note: 'oauth',
    }),
    'eq-nasdaq': () => ({
      url: yahooChartUrl(hint),
      note: 'yahoo-equity-proxy',
    }),
    'eq-nyse': () => ({
      url: yahooChartUrl(hint),
      note: 'yahoo-equity-proxy',
    }),
    'eq-cta-utp': () => ({
      url: `https://api.polygon.io/v2/last/nbbo/${enc}`,
      note: 'sip-via-vendor',
    }),
    'eq-bloomberg': () => ({
      url: `https://api.bloomberg.com/eap/catalogs/bbg/fields/PX_LAST?ticker=${enc}%20Equity`,
      note: 'terminal-api',
    }),
    'eq-refinitiv': () => ({
      url: `https://api.refinitiv.com/data/pricing/snapshots/v1/?universe=${enc}`,
      note: 'terminal-api',
    }),

    // —— Index ——
    'ix-yahoo': () => ({ url: yahooChartUrl(hint) }),
    'ix-cme-es': () => ({ url: yahooChartUrl('ES=F'), note: 'yahoo-futures-proxy' }),
    'ix-cme-nq': () => ({ url: yahooChartUrl('NQ=F'), note: 'yahoo-futures-proxy' }),
    'ix-cboe-vix': () => ({ url: yahooChartUrl('^VIX') }),
    'ix-eurex-dax': () => ({ url: yahooChartUrl('^GDAXI'), note: 'yahoo-cash-proxy' }),
    'ix-ice-ftse': () => ({ url: yahooChartUrl('^FTSE'), note: 'yahoo-cash-proxy' }),
    'ix-ose-nk': () => ({ url: yahooChartUrl('^N225'), note: 'yahoo-cash-proxy' }),
    'ix-hkex-hsi': () => ({ url: yahooChartUrl('^HSI'), note: 'yahoo-cash-proxy' }),
    'ix-investing': () => ({
      url: `https://api.investing.com/api/financialdata/${enc}/historical/chart/?symbol=${enc}`,
      note: 'unofficial',
    }),
    'ix-ig': () => ({
      url: `https://api.ig.com/gateway/deal/markets?searchTerm=${enc}`,
      note: 'api-key',
    }),
  }

  const build = byId[sourceId]
  if (build) return build()
  return { url: yahooChartUrl(hint), note: 'yahoo-fallback' }
}

/**
 * Product-specific API URL for the review modal — always embeds this symbol
 * (never bare docs roots like iexcloud.io/docs/api/).
 */
export function resolveSourceApiForSymbol(
  symbol: string,
  meta: QuoteSourceMeta | null | undefined,
): { url: string | null; note?: string } {
  if (!meta) return { url: null }
  if (meta.quoteHub) {
    const { region, source } = meta.quoteHub
    return {
      url: (meta.publicApi || '').trim() || `quotehub://${region}/${source}`,
      note: `Quote Hub · ${region} · subscribe source=${source} (desk symbol ${symbol})`,
    }
  }
  const live = meta.liveFetch || 'none'

  if (live === 'binance') {
    const pair = cryptoBinanceSymbol(symbol)
    if (!pair) {
      const fallback = catalogSymbolApiUrl(meta.id, symbol, meta)
      return fallback || { url: null, note: 'no-binance-mapping' }
    }
    return {
      url: `https://api.binance.com/api/v3/ticker/bookTicker?symbol=${pair}`,
    }
  }
  if (live === 'okx') {
    const inst = cryptoOkxInstId(symbol)
    if (!inst) {
      const fallback = catalogSymbolApiUrl(meta.id, symbol, meta)
      return fallback || { url: null, note: 'no-okx-mapping' }
    }
    return {
      url: `https://www.okx.com/api/v5/market/ticker?instId=${encodeURIComponent(inst)}`,
    }
  }
  if (live === 'frankfurter') {
    const pair = fxPair(symbol)
    if (!pair) {
      const fallback = catalogSymbolApiUrl(meta.id, symbol, meta)
      return fallback || { url: null, note: 'not-fx-pair' }
    }
    const from = pair.base === 'CNH' ? 'CNY' : pair.base
    const to = pair.quote === 'CNH' ? 'CNY' : pair.quote
    return {
      url: `https://api.frankfurter.app/latest?from=${from}&to=${to}`,
    }
  }
  if (live === 'yahoo') {
    const metal = parseMetalFiat(symbol)
    if (metal && metal.quote !== 'USD') {
      return {
        url: yahooChartUrl(metal.futuresHint),
        note: `${metal.metal}${metal.quote} = ${metal.futuresHint} / ${metal.quote}USD FX`,
      }
    }
    return { url: yahooChartUrl(yahooSymbolHint(symbol, meta)) }
  }

  // Catalog / non-live: never return generic docs — always symbolize.
  const hint = yahooSymbolHint(symbol, meta)
  const parts = {
    symbol: encodeURIComponent(hint),
    ticker: encodeURIComponent(hint),
    pair: encodeURIComponent(cryptoBinanceSymbol(symbol) || hint),
    id: encodeURIComponent(hint),
  }
  const listed = (meta.publicApi || '').trim()
  if (listed && !isGenericDocsUrl(listed)) {
    if (/\{symbol\}|\{ticker\}|\{pair\}|\{id\}|\{sym\}/i.test(listed)) {
      return { url: fillPublicApiTemplate(listed, parts) }
    }
    // Already a concrete endpoint — append symbol if missing
    if (listed.includes(hint) || listed.includes(encodeURIComponent(hint))) {
      return { url: listed }
    }
    if (listed.includes('?')) {
      return { url: `${listed}&symbol=${parts.symbol}` }
    }
  }

  const built = catalogSymbolApiUrl(meta.id, symbol, meta)
  if (built) return built
  return { url: yahooChartUrl(hint), note: 'yahoo-fallback' }
}

/**
 * Crypto quoted in JPY (ADAJPY): venues rarely list *-JPY spot.
 * Take USDT mid and multiply by USDJPY (USDT≈USD for this desk).
 */
/** Convert a USDT spot mid into the book’s fiat quote (JPY, AED, THB, …). */
async function applyCryptoFiatFx(
  usdtMid: LiveQuoteResult,
  symbol: string,
): Promise<LiveQuoteResult> {
  const legs = cryptoVenueLegs(symbol)
  if (!legs || !cryptoUsesUsdtFx(legs.bookQuote)) return usdtMid
  if (usdtMid.mid == null || !(usdtMid.mid > 0)) return usdtMid

  const fxQuote = legs.bookQuote === 'CNH' ? 'CNY' : legs.bookQuote
  const fx = await fetchUsdPerQuote(fxQuote)
  // fetchUsdPerQuote → USD per 1 unit of quote. Fiat mid = USDT mid / usdPerQuote.
  if (fx.usdPerQuote == null || !(fx.usdPerQuote > 0)) {
    return {
      mid: null,
      error: fx.error || `Cannot FX-convert crypto USDT → ${legs.bookQuote}`,
      via: usdtMid.via,
    }
  }
  const mid = usdtMid.mid / fx.usdPerQuote
  if (!Number.isFinite(mid) || !(mid > 0)) {
    return { mid: null, error: `Bad ${legs.base}${legs.bookQuote} conversion` }
  }
  const priceTimeMs =
    usdtMid.priceTimeMs != null && fx.priceTimeMs != null
      ? Math.min(usdtMid.priceTimeMs, fx.priceTimeMs)
      : usdtMid.priceTimeMs ?? fx.priceTimeMs ?? Date.now()
  return {
    mid,
    via: `${usdtMid.via} / ${fx.via} → ${legs.base}${legs.bookQuote}`,
    priceTimeMs,
  }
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
  const usdt = {
    mid: (bid + ask) / 2,
    bid,
    ask,
    via: `Binance ${pair}`,
    priceTimeMs: Date.now(),
  }
  return applyCryptoFiatFx(usdt, symbol)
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
    msg?: string
    code?: string
  }
  if (!ok) return { mid: null, error: j.error || `OKX HTTP ${status}` }
  if (j.error) return { mid: null, error: j.error }
  // OKX returns HTTP 200 with code 51001 when the instrument is missing.
  if (j.code && j.code !== '0') {
    return { mid: null, error: j.msg || `OKX ${j.code}` }
  }
  const row = j.data?.[0]
  const bid = Number(row?.bidPx)
  const ask = Number(row?.askPx)
  if (!Number.isFinite(bid) || !Number.isFinite(ask)) {
    return { mid: null, error: 'Invalid OKX payload' }
  }
  const ts = Number(row?.ts)
  const usdt = {
    mid: (bid + ask) / 2,
    bid,
    ask,
    via: `OKX ${inst}`,
    priceTimeMs: Number.isFinite(ts) && ts > 0 ? ts : Date.now(),
  }
  return applyCryptoFiatFx(usdt, symbol)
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
  const ac = classifyAsset(symbol)

  if (INDEX_YAHOO[base]) return INDEX_YAHOO[base]

  // Catalog equities that collide with commodity codes (CL Colgate vs CL=F crude)
  if (ac === 'equity') {
    const equity = equityPeerSymbol(symbol)
    if (equity) {
      const typeName = (lookupSymbolAssetType(symbol)?.typeName || '').toLowerCase()
      // Broker region tags → Yahoo exchange suffix
      if (/\.JP$/i.test(equity)) return `${equity.slice(0, -3)}.T`
      if (/\.UK$/i.test(equity)) return `${equity.slice(0, -3)}.L`
      if (/\.US$/i.test(equity)) return equity.slice(0, -3)
      if (equity.includes('.')) return equity
      // Bare 4-digit: HK vs JP from catalog type
      if (/^\d{4}$/.test(equity)) {
        if (typeName.includes('jp')) return `${equity}.T`
        return `${equity}.HK`
      }
      if (!/[.]/.test(equity)) {
        if (typeName.includes('au stock')) return `${equity}.AX`
        if (typeName.includes('uk stock')) return `${equity}.L`
        if (typeName.includes('de stock')) return `${equity}.DE`
        // EU: numeric tickers are usually Xetra (1COV.DE); letter tickers often dual-list US/global.
        if (typeName.includes('eu stock') && /\d/.test(equity)) return `${equity}.DE`
        if (typeName.includes('jp stock')) return `${equity}.T`
      }
      return equity
    }
  }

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

  // Equity CFDs: AAPLUSD / TSLAEUR → listing ticker for Yahoo / venue APIs
  const equity = equityPeerSymbol(symbol)
  if (equity) return equity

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

/**
 * True when the wire `via` label belongs to this catalog source's liveFetch.
 * Used so Monitor 「使用中」 and 市场中间价 never disagree (e.g. Binance + "OKX …").
 */
export function viaMatchesSource(
  sourceId: string | null | undefined,
  via: string | null | undefined,
): boolean {
  const meta = findSource(sourceId ?? null)
  if (!meta?.liveFetch || meta.liveFetch === 'none') return true
  const v = (via || '').trim().toLowerCase()
  if (!v) return true
  switch (meta.liveFetch) {
    case 'binance':
      return v.startsWith('binance')
    case 'okx':
      return v.startsWith('okx')
    case 'yahoo':
      return v.includes('yahoo')
    case 'frankfurter':
      return v.includes('frankfurter') || v.includes('ecb')
    default:
      return true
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
    // Never silently return another venue's mid under this catalog sourceId.
    // Cross-venue recovery belongs in fetchBestSourceMid so usedSourceId and
    // via stay aligned (Monitor 「使用中」 must match 市场中间价 label).
    if (meta.liveFetch === 'binance') {
      return await fetchBinanceMid(symbol)
    }
    if (meta.liveFetch === 'okx') {
      return await fetchOkxMid(symbol)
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

/** Live-capable peer order: custom sourceOrder, primary first, then class popularity. */
export function liveSourceFailoverOrder(
  primaryId: string | null,
  assetClass?: AssetClass,
  symbol?: string,
  customOrder?: string[] | null,
): string[] {
  const ac =
    assetClass && assetClass !== 'unmatched'
      ? assetClass
      : symbol
        ? classifyAsset(symbol)
        : 'unmatched'
  if (ac === 'unmatched') return primaryId ? [primaryId] : []
  const live = sourcesForClass(ac).filter((s) => s.liveFetch && s.liveFetch !== 'none')
  return applySourceOrder(live, primaryId, customOrder).map((s) => s.id)
}

/**
 * After walking peers: prefer first under-threshold mid (caller stops early);
 * if none, pick lowest spread among available mids for display; else primary fail.
 */
export function resolveFailoverPick(
  compared: ComparedSourceAttempt[],
  primaryId: string | null,
  underThresholdHit: ComparedSourceAttempt | null,
): {
  usedSourceId: string | null
  underThreshold: boolean
  mid: number | null
  attempt: ComparedSourceAttempt | null
} {
  if (underThresholdHit && underThresholdHit.mid != null) {
    return {
      usedSourceId: underThresholdHit.sourceId,
      underThreshold: true,
      mid: underThresholdHit.mid,
      attempt: underThresholdHit,
    }
  }
  let best: ComparedSourceAttempt | null = null
  for (const a of compared) {
    if (a.mid == null || !Number.isFinite(a.mid) || !(a.mid > 0)) continue
    if (
      !best ||
      (a.spreadPct != null &&
        Number.isFinite(a.spreadPct) &&
        (best.spreadPct == null ||
          !Number.isFinite(best.spreadPct) ||
          a.spreadPct < best.spreadPct))
    ) {
      best = a
    }
  }
  if (best) {
    return {
      usedSourceId: best.sourceId,
      underThreshold: false,
      mid: best.mid,
      attempt: best,
    }
  }
  const primaryAttempt =
    (primaryId && compared.find((a) => a.sourceId === primaryId)) || compared[compared.length - 1] || null
  return {
    usedSourceId: primaryId,
    underThreshold: false,
    mid: null,
    attempt: primaryAttempt,
  }
}

/**
 * Try primary peer, then other live-capable sources for the asset class.
 * When `apiMid` + `thresholdPct` are set: skip unavailable peers AND peers whose
 * mid-vs-our spread is ≥ threshold; stop at the first under-threshold mid.
 * Always returns `comparedSources` for the final alert list.
 */
export async function fetchBestSourceMid(
  symbol: string,
  primaryId: string | null,
  assetClass?: AssetClass,
  opts?: FetchBestSourceOpts,
): Promise<BestSourceMidResult> {
  const ac = assetClass && assetClass !== 'unmatched' ? assetClass : classifyAsset(symbol)
  const order = liveSourceFailoverOrder(primaryId, ac, symbol, opts?.sourceOrder)
  const apiMid = opts?.apiMid
  const thr = opts?.thresholdPct
  const now = opts?.now ?? Date.now()
  const spreadAware =
    apiMid != null && Number.isFinite(apiMid) && apiMid > 0 && thr != null && Number.isFinite(thr) && thr > 0

  const compared: ComparedSourceAttempt[] = []
  let underHit: ComparedSourceAttempt | null = null
  let last: LiveQuoteResult = { mid: null, error: 'No quote source matched' }
  let primaryFail: LiveQuoteResult | null = null
  let openTried = 0
  const byId = new Map<string, LiveQuoteResult>()

  for (const id of order) {
    // Skip peers whose session is closed — last print would false-alarm spreads.
    if (ac !== 'unmatched' && isPeerMarketClosed(ac, id, now)) {
      const st = peerMarketClosedStatus(ac, id, now)
      const closedRes: LiveQuoteResult = {
        mid: null,
        error: 'market_closed',
        via: st?.labelEn,
      }
      byId.set(id, closedRes)
      if (primaryId && id === primaryId) primaryFail = closedRes
      last = closedRes
      compared.push({
        sourceId: id,
        mid: null,
        spreadPct: null,
        error: 'market_closed',
        via: st?.labelZh || st?.labelEn,
      })
      continue
    }
    openTried += 1
    let res = await fetchSourceMid(symbol, id)
    // Reject cross-venue attribution if a caller still returns a foreign via.
    if (res.mid != null && !viaMatchesSource(id, res.via)) {
      res = {
        mid: null,
        error: res.error || 'via_mismatch',
        via: res.via,
        priceTimeMs: res.priceTimeMs,
      }
    }
    byId.set(id, res)
    last = res
    if (primaryId && id === primaryId) primaryFail = res
    const spread =
      res.mid != null && Number.isFinite(res.mid) && res.mid > 0 && spreadAware
        ? vsSourceSpreadPct(apiMid!, res.mid)
        : res.mid != null &&
            Number.isFinite(res.mid) &&
            res.mid > 0 &&
            apiMid != null &&
            Number.isFinite(apiMid) &&
            apiMid > 0
          ? vsSourceSpreadPct(apiMid, res.mid)
          : null
    const attempt: ComparedSourceAttempt = {
      sourceId: id,
      mid: res.mid != null && Number.isFinite(res.mid) && res.mid > 0 ? res.mid : null,
      spreadPct: spread,
      error: res.error,
      via: res.via,
      priceTimeMs: res.priceTimeMs,
    }
    compared.push(attempt)

    if (attempt.mid == null) continue

    if (!spreadAware) {
      // Legacy: first available mid wins.
      return {
        ...res,
        usedSourceId: id,
        comparedSources: compared,
        underThreshold: true,
        marketClosed: false,
      }
    }

    if (spread != null && spread < thr!) {
      underHit = attempt
      // Keep walking? User asked 顺位切换 until a usable source — stop at first OK.
      break
    }
    // mid available but spread ≥ thr → try next peer
  }

  const allClosed = order.length > 0 && openTried === 0
  const pick = resolveFailoverPick(
    // Prefer open-session attempts when picking a display mid after exhaustion.
    compared.filter((a) => a.error !== 'market_closed'),
    primaryId,
    underHit,
  )
  // If only closed peers were recorded, keep compared trail but no mid.
  const effectivePick =
    pick.mid != null
      ? pick
      : {
          usedSourceId: primaryId,
          underThreshold: false,
          mid: null as number | null,
          attempt: compared.find((a) => a.sourceId === primaryId) || compared[0] || null,
        }

  if (effectivePick.attempt && effectivePick.mid != null) {
    const res = byId.get(effectivePick.attempt.sourceId) ?? {
      mid: effectivePick.mid,
      error: effectivePick.attempt.error,
      via: effectivePick.attempt.via,
      priceTimeMs: effectivePick.attempt.priceTimeMs,
    }
    return {
      ...res,
      mid: effectivePick.mid,
      usedSourceId: effectivePick.usedSourceId,
      comparedSources: compared,
      underThreshold: effectivePick.underThreshold,
      marketClosed: false,
    }
  }
  return {
    ...(primaryFail ?? last),
    mid: null,
    usedSourceId: effectivePick.usedSourceId,
    comparedSources: compared,
    underThreshold: false,
    marketClosed: allClosed,
    error: allClosed ? 'market_closed' : primaryFail?.error || last.error,
  }
}
