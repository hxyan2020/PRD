import type { AssetClass } from './types'
import { lookupSymbolAssetType } from './symbolAssetTypes'

/** Alias map applied after normalize (left → right). */
const ALIASES: Record<string, string> = {
  USOIL: 'WTIUSD',
  UKOIL: 'BRENTUSD',
  CRUDEOIL: 'WTIUSD',
  BRENTOIL: 'BRENTUSD',
  NGAS: 'NATGAS',
  GAS: 'NATGAS',
  CLOIL: 'WTIUSD',
  DE40: 'GER40',
  DE30: 'GER40',
  EU50: 'STOXX50',
  ESP35: 'IBEX35',
  FRA40: 'CAC40',
  AUS200: 'AU200',
  NASDAQ: 'NAS100',
  NASDAQ100: 'NAS100',
  SP500: 'US500',
  SPX: 'US500',
  DJI: 'US30',
  DJ30: 'US30',
  NK225: 'JP225',
  NI225: 'JP225',
  HSI: 'HK50',
  GOLD: 'XAUUSD',
  SILVER: 'XAGUSD',
  /** Broker CFD / long-name aliases → Yahoo/listing ticker */
  ABBVIE: 'ABBV',
  GOOGLE: 'GOOGL',
  ALPHABET: 'GOOGL',
  FACEBOOK: 'META',
  /**
   * Truncated equity CFD roots used on some Quote books (AMZUSD, NVDUSD, …).
   * Applied after bare normalize so catalog / peer Yahoo tickers resolve.
   */
  AMZUSD: 'AMZNUSD',
  AAPUSD: 'AAPLUSD',
  NVDUSD: 'NVDAUSD',
  TSLUSD: 'TSLAUSD',
  COIUSD: 'COINUSD',
  MSTUSD: 'MSTRUSD',
  SOFUSD: 'SOFIUSD',
  XPEUSD: 'XPEVUSD',
  HODUSD: 'HOODUSD',
  INTUSD: 'INTCUSD',
  MICUSD: 'MSFTUSD',
}

const FIAT = new Set([
  'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'NZD', 'CAD', 'CHF', 'CNH', 'CNY',
  'HKD', 'SGD', 'SEK', 'NOK', 'DKK', 'ZAR', 'MXN', 'TRY', 'PLN', 'HUF',
  'CZK', 'THB', 'INR', 'KRW', 'TWD', 'AED', 'SAR', 'ILS', 'RUB', 'BRL',
  'CLP', 'COP', 'PHP', 'IDR', 'MYR', 'RON', 'BGN', 'HRK', 'ISK',
])

const CRYPTO_BASE = new Set([
  'BTC', 'ETH', 'XRP', 'SOL', 'ADA', 'DOGE', 'DOT', 'AVAX', 'LINK', 'MATIC',
  'POL', 'LTC', 'BCH', 'ATOM', 'UNI', 'XLM', 'NEAR', 'APT', 'ARB', 'OP',
  'SUI', 'TON', 'TRX', 'SHIB', 'PEPE', 'WIF', 'BONK', 'FIL', 'ICP', 'ETC',
  'ALGO', 'ALG', 'ATM', 'AAVE', 'MKR', 'CRV', 'SNX', 'COMP', 'YFI', 'SUSHI',
  'BNB', 'OKB', 'HT', 'FTT', 'LEO', 'CRO', 'HBAR', 'VET', 'XTZ', 'EOS',
  'XMR', 'ZEC', 'DASH', 'WAVES', 'NEO', 'QTUM', 'IOTA', 'MIOTA', 'KSM',
  'RUNE', 'INJ', 'TIA', 'SEI', 'WLD', 'FET', 'RNDR', 'RENDER', 'GRT',
  'SAND', 'MANA', 'AXS', 'IMX', 'BLUR', 'LDO', 'STX', 'ORDI', 'ENA',
  'W', 'JUP', 'PYTH', 'STRK', 'ZK', 'TAO', 'BOME', 'NOT', 'TONCOIN',
  'XRP', 'BCH', 'BSV', 'EGLD', 'FLOW', 'CHZ', 'ENJ', 'BAT', 'ZIL', 'ONE',
  'GMT', 'APE', 'LUNC', 'USTC', 'CFX', 'MASK', 'DYDX', 'GALA', 'ROSE',
  'TRUMP', 'WIF', 'PNUT', 'GOAT', 'MOODENG', 'NEIRO',
])

const COMMODITY = new Set([
  'XAU', 'XAG', 'XPT', 'XPD', 'GOLD', 'SILVER',
  'WTI', 'BRENT', 'BRENTOIL', 'CRUDE', 'CL', 'NG', 'NATGAS', 'GAS',
  'COPPER', 'HG', 'CORN', 'WHEAT', 'SOY', 'SOYBEAN', 'COCOA', 'COFFEE',
  'SUGAR', 'COTTON', 'XCU', 'XNI', 'XZN', 'XAL', 'XPB', 'XSN',
  'PLAT', 'PALL', 'PALLADIUM', 'PLATINUM',
])

const INDEX = new Set([
  'US30', 'US100', 'US500', 'NAS100', 'SPX500', 'SPX', 'NDX', 'DJI', 'DJ30',
  'UK100', 'GER40', 'GER30', 'DE40', 'DE30', 'FRA40', 'CAC40', 'EU50', 'STOXX50',
  'JP225', 'NI225', 'NK225', 'HK50', 'HSI', 'AUS200', 'AU200',
  'CHINA50', 'VIX', 'DAX', 'FTSE', 'IBEX35', 'IT40', 'NL25', 'CH20',
  'SG20', 'TWIT', 'KOSPI', 'RUS2000', 'US2000',
])

/** Widely traded cash equities / ADRs seen on CFD books */
const EQUITY_KNOWN = new Set([
  'AAPL', 'MSFT', 'GOOGL', 'GOOG', 'AMZN', 'META', 'FB', 'NVDA', 'TSLA', 'NFLX',
  'BABA', 'TSM', 'ORCL', 'AMD', 'INTC', 'JPM', 'BAC', 'V', 'MA', 'UNH',
  'XOM', 'CVX', 'JNJ', 'WMT', 'PG', 'HD', 'COST', 'ABBV', 'MRK', 'KO',
  'PEP', 'AVGO', 'LLY', 'CRM', 'ADBE', 'CSCO', 'ACN', 'TXN', 'QCOM', 'IBM',
  'DIS', 'NKE', 'MCD', 'SBUX', 'BA', 'CAT', 'GE', 'GM', 'F', 'UBER',
  'LYFT', 'SQ', 'SHOP', 'PYPL', 'COIN', 'HOOD', 'PLTR', 'SNOW', 'NET', 'DDOG',
  'ZM', 'U', 'RBLX', 'SPOT', 'ABNB', 'BKNG', 'SNAP', 'PINS', 'TWTR', 'X',
  'NIO', 'XPEV', 'LI', 'JD', 'PDD', 'BIDU', 'NTES', 'TME', 'BILI',
  '0700', '9988', '3690', '1810', '9618', '1024', '2015', '9888',
  'ASML', 'SAP', 'SIE', 'AIR', 'MC', 'OR', 'TTE', 'BP', 'SHEL', 'RIO',
  'BHP', 'VALE', 'SONY', 'TM', 'HMC', 'SMFG', 'MUFG',
  /** CFD books often quote bare / USD-suffixed forms of these */
  'AAOI', 'ALAB', 'A2M', 'ARM', 'SMCI', 'MSTR', 'MARA', 'RIOT', 'CLSK',
  'SOFI', 'RIVN', 'LCID', 'DKNG', 'ROKU', 'PATH', 'AI', 'SOUN', 'OKTA',
  'CRWD', 'PANW', 'FTNT', 'ZS', 'DDOG', 'SNOW', 'MDB', 'ESTC', 'TEAM',
  'WDAY', 'NOW', 'INTU', 'ADSK', 'ANET', 'DELL', 'HPQ', 'MU', 'AMAT', 'LRCX',
  'KLAC', 'SNPS', 'CDNS', 'MRVL', 'NXPI', 'ON', 'SWKS', 'QRVO', 'MPWR',
])

/**
 * 无后缀商品: drop `.suffix` then strip every non letter/digit.
 * Examples: AUDCAD.c → AUDCAD, ADA-USDT → ADAUSDT, XAU_USD → XAUUSD, #AAPL → AAPL
 */
export function bareSymbol(symbol: string): string {
  const s = symbol.trim()
  if (!s) return ''
  const i = s.indexOf('.')
  const head = (i >= 0 ? s.slice(0, i) : s).trim()
  return head.replace(/[^A-Za-z0-9]/g, '')
}

/**
 * Normalize broker / CFD symbol noise before classification.
 * Examples: XAU_USD → XAUUSD, AUDCAD.c → AUDCAD, #AAPL → AAPL, AAPL.US → AAPL
 */
export function normalizeSymbol(symbol: string): string {
  let s = bareSymbol(symbol).toUpperCase()
  s = s.replace(/^#/, '')
  s = s.replace(/[_/\s\-]+/g, '')
  s = s.replace(/\+$/g, '')
  if (ALIASES[s]) s = ALIASES[s]
  return s
}

/** Prefer row.baseSymbol when present; otherwise derive from symbol. Always normalized. */
export function matchSymbol(row: { symbol: string; baseSymbol?: string }): string {
  return normalizeSymbol(row.baseSymbol || bareSymbol(row.symbol) || row.symbol)
}

/** Same ServerUno + bare symbol → one quote identity (AUDCAD / AUDCAD.c / AUDCAD+). */
export function bareGroupKey(
  serverUno: number | null | undefined,
  rowOrSymbol: { symbol: string; baseSymbol?: string } | string,
): string {
  const bare =
    typeof rowOrSymbol === 'string' ? normalizeSymbol(rowOrSymbol) : matchSymbol(rowOrSymbol)
  const uno =
    serverUno != null && Number.isFinite(serverUno) ? String(serverUno) : 'x'
  return `${uno}::${bare}`
}

/** Prefer clean unsuffixed / priced rows as the canonical Quote API quote for a bare group. */
export function pickCanonicalRow<T extends { symbol: string; bid: number; ask: number }>(
  rows: T[],
): T {
  if (rows.length === 1) return rows[0]
  const score = (r: T) => {
    let s = 0
    if (Number.isFinite(r.bid) && Number.isFinite(r.ask) && r.bid > 0 && r.ask > 0) s += 100
    const raw = r.symbol.trim()
    // No broker suffix / punctuation → preferred
    if (!/[.+_\-#/]/.test(raw)) s += 50
    // Exact bare form (case-insensitive)
    if (normalizeSymbol(raw) === raw.toUpperCase().replace(/[^A-Z0-9]/g, '')) s += 20
    s -= raw.length
    return s
  }
  return [...rows].sort(
    (a, b) => score(b) - score(a) || a.symbol.localeCompare(b.symbol, undefined, { sensitivity: 'base' }),
  )[0]
}

/** @deprecated prefer normalizeSymbol — kept for existing imports */
export function stripSymbolSuffix(symbol: string): string {
  return normalizeSymbol(symbol)
}

function isFxPair(base: string): boolean {
  if (base.length !== 6) return false
  const a = base.slice(0, 3)
  const b = base.slice(3, 6)
  return FIAT.has(a) && FIAT.has(b) && a !== b
}

function isCryptoPair(base: string): boolean {
  for (const quote of ['USDT', 'USDC', 'BUSD', 'USD', 'EUR', 'JPY', 'GBP', 'BTC', 'ETH']) {
    if (base.endsWith(quote) && base.length > quote.length) {
      const left = base.slice(0, base.length - quote.length)
      if (CRYPTO_BASE.has(left)) return true
    }
  }
  if (CRYPTO_BASE.has(base)) return true
  return false
}

function isCommodity(base: string): boolean {
  if (COMMODITY.has(base)) return true
  for (const q of ['USD', 'EUR', 'GBP', 'JPY', 'AUD']) {
    if (base.endsWith(q) && base.length > q.length) {
      const left = base.slice(0, base.length - q.length)
      if (COMMODITY.has(left)) return true
    }
  }
  return false
}

function isLikelyEquity(base: string): boolean {
  if (EQUITY_KNOWN.has(base)) return true
  // Numeric HK / CN share codes (4 digits)
  if (/^\d{4}$/.test(base)) return true
  // Plain ticker: 1–6 letters (ABBVIE-style long names alias separately)
  if (
    /^[A-Z]{1,6}$/.test(base) &&
    !FIAT.has(base) &&
    !CRYPTO_BASE.has(base) &&
    !COMMODITY.has(base) &&
    !INDEX.has(base)
  ) {
    return true
  }
  // Alphanumeric exchange codes e.g. A2M (ASX), BRK.B → BRKB after normalize
  if (/^[A-Z]{1,4}[0-9]{1,2}$/.test(base) && !CRYPTO_BASE.has(base)) {
    return true
  }
  return false
}

/** Fiat quote legs brokers append on equity CFDs (AAPLUSD, TSLAEUR, …). */
const EQUITY_CFD_QUOTES = [
  'USD',
  'EUR',
  'GBP',
  'HKD',
  'AUD',
  'CAD',
  'CHF',
  'JPY',
  'SGD',
  'NZD',
] as const

/**
 * Listing / Yahoo ticker for an equity or equity-CFD symbol.
 * AAPLUSD → AAPL, ABBVIE → ABBV, A2M → A2M. Null when not equity-like.
 * Call after FX / commodity / crypto classifiers have ruled those out.
 */
export function equityPeerSymbol(symbol: string): string | null {
  const base = normalizeSymbol(symbol)
  if (!base) return null
  if (isLikelyEquity(base)) return base
  for (const q of EQUITY_CFD_QUOTES) {
    if (!base.endsWith(q) || base.length <= q.length) continue
    const left = base.slice(0, base.length - q.length)
    if (isLikelyEquity(left)) return left
  }
  return null
}

/**
 * Classify a quote symbol into an asset class.
 * Prefer the official 无后缀商品 type catalog, then pattern heuristics.
 */
export function classifyAsset(symbol: string): AssetClass {
  const catalog = lookupSymbolAssetType(symbol)
  if (catalog) return catalog.assetClass

  const base = normalizeSymbol(symbol)
  if (!base) return 'unmatched'

  if (isFxPair(base)) return 'forex'
  if (isCommodity(base)) return 'commodity'
  if (INDEX.has(base)) return 'index'
  if (isCryptoPair(base)) return 'crypto'
  if (equityPeerSymbol(base)) return 'equity'

  return 'unmatched'
}

export function assetClassLabel(c: AssetClass, lang: 'en' | 'zh'): string {
  const map: Record<AssetClass, { en: string; zh: string }> = {
    forex: { en: 'Forex', zh: '外匯 / Forex' },
    crypto: { en: 'Crypto', zh: '加密貨幣 / Crypto' },
    commodity: { en: 'Commodity', zh: '大宗商品 / Commodity' },
    equity: { en: 'Equity', zh: '股票 / Equity' },
    index: { en: 'Index', zh: '指數 / Index' },
    unmatched: { en: 'No match', zh: '沒有匹配' },
  }
  return map[c][lang]
}

/** Classes we always surface in the peer-source coverage panel */
export const COVERAGE_CLASSES: Array<Exclude<AssetClass, 'unmatched'>> = [
  'forex',
  'crypto',
  'equity',
  'commodity',
  'index',
]
