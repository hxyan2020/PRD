import type { AssetClass } from './types'

/** Strip common CFD / broker suffixes before matching */
export function stripSymbolSuffix(symbol: string): string {
  let s = symbol.trim().toUpperCase()
  // Trailing micro / cash / spot markers
  s = s.replace(/(\.C|\.CASH|\.SPOT|\.PRO|\.RAW|\+|\#)$/i, '')
  // Some feeds use trailing lowercase letter after strip above
  return s
}

const FIAT = new Set([
  'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'NZD', 'CAD', 'CHF', 'CNH', 'CNY',
  'HKD', 'SGD', 'SEK', 'NOK', 'DKK', 'ZAR', 'MXN', 'TRY', 'PLN', 'HUF',
  'CZK', 'THB', 'INR', 'KRW', 'TWD', 'AED', 'SAR', 'ILS', 'RUB',
])

const CRYPTO_BASE = new Set([
  'BTC', 'ETH', 'XRP', 'SOL', 'ADA', 'DOGE', 'DOT', 'AVAX', 'LINK', 'MATIC',
  'POL', 'LTC', 'BCH', 'ATOM', 'UNI', 'XLM', 'NEAR', 'APT', 'ARB', 'OP',
  'SUI', 'TON', 'TRX', 'SHIB', 'PEPE', 'WIF', 'BONK', 'FIL', 'ICP', 'ETC',
  'ALGO', 'ALG', 'ATM', 'AAVE', 'MKR', 'CRV', 'SNX', 'COMP', 'YFI', 'SUSHI',
  'BNB', 'OKB', 'HT', 'FTT', 'LEO', 'CRO', 'HBAR', 'VET', 'XTZ', 'EOS',
  'XMR', 'ZEC', 'DASH', 'WAVES', 'NEO', 'QTUM', 'IOTA', 'MIOTA', 'KSM',
  'RUNE', 'INJ', 'TIA', 'SEI', 'WLD', 'FET', 'RNDR', 'RENDER', 'GRT',
  'SAND', 'MANA', 'AXS', 'IMX', 'BLUR', 'LDO', 'STX', 'ORDI',
])

const COMMODITY = new Set([
  'XAU', 'XAG', 'XPT', 'XPD', 'GOLD', 'SILVER',
  'WTI', 'BRENT', 'BRENTOIL', 'CRUDE', 'CL', 'NG', 'NATGAS', 'GAS',
  'COPPER', 'HG', 'CORN', 'WHEAT', 'SOY', 'SOYBEAN', 'COCOA', 'COFFEE',
  'SUGAR', 'COTTON', 'XCU', 'XNI', 'XZN', 'XAL', 'XPB', 'XSN',
])

const INDEX = new Set([
  'US30', 'US100', 'US500', 'NAS100', 'SPX500', 'SPX', 'NDX', 'DJI', 'DJ30',
  'UK100', 'GER40', 'GER30', 'FRA40', 'EU50', 'JP225', 'NI225', 'HK50', 'AUS200',
  'CHINA50', 'VIX', 'DAX', 'FTSE', 'CAC40', 'STOXX50',
])

const EQUITY_KNOWN = new Set([
  'AAPL', 'MSFT', 'GOOGL', 'GOOG', 'AMZN', 'META', 'NVDA', 'TSLA', 'NFLX',
  'BABA', 'TSM', 'ORCL', 'AMD', 'INTC', 'JPM', 'BAC', 'V', 'MA',
])

function isFxPair(base: string): boolean {
  if (base.length !== 6) return false
  const a = base.slice(0, 3)
  const b = base.slice(3, 6)
  return FIAT.has(a) && FIAT.has(b) && a !== b
}

function isCryptoPair(base: string): boolean {
  // XXXUSD / XXXUSDT / XXXBTC / ADAJPY etc.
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
  // XAUUSD / XAGUSD / WTIUSD
  for (const q of ['USD', 'EUR', 'GBP', 'JPY', 'AUD']) {
    if (base.endsWith(q) && base.length > q.length) {
      const left = base.slice(0, base.length - q.length)
      if (COMMODITY.has(left)) return true
    }
  }
  return false
}

/**
 * Conservative classifier: only return a class when the symbol clearly matches
 * a known pattern. Never invent a class for ambiguous names.
 */
export function classifyAsset(symbol: string): AssetClass {
  const base = stripSymbolSuffix(symbol)
  if (!base) return 'unmatched'

  if (isFxPair(base)) return 'forex'
  if (isCommodity(base)) return 'commodity'
  if (INDEX.has(base)) return 'index'
  if (EQUITY_KNOWN.has(base)) return 'equity'
  if (isCryptoPair(base)) return 'crypto'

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
