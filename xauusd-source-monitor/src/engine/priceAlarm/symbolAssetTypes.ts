/**
 * Official 无后缀商品 → asset type catalog (broker product book).
 * Used after quote load to drive monitor「資產類別」and peer AssetClass.
 */
import type { AssetClass } from './types'
import rawMap from './data/symbolAssetTypeMap.json'

/**
 * Catalog keys are uppercased so lookups stay case-insensitive.
 * Broker books mix `CHINA50ft` / `Nikkei225` / `ADSGn` — without this, those
 * rows stay unmatched and show 市场无报价 even though the type is known.
 */
const TYPE_BY_SYMBOL: Record<string, string> = (() => {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(rawMap as Record<string, string>)) {
    const key = k.trim().toUpperCase().replace(/\.+$/g, '')
    if (!key) continue
    // Prefer the first write; uppercase collisions keep the earlier book row.
    if (out[key] == null) out[key] = v
  }
  return out
})()

export type SymbolAssetTypeHit = {
  /** Catalog key that matched */
  key: string
  /** Raw type name from the book (e.g. US Stock, 247 Product) */
  typeName: string
  /** Engine class used for peer sources / filters */
  assetClass: AssetClass
}

/** Uppercase catalog key; keep `.24H` / `.JP` / `.US`; drop trailing dots only. */
export function catalogSymbolKey(symbol: string): string {
  return symbol.trim().toUpperCase().replace(/\.+$/g, '')
}

/** Map broker type name → engine AssetClass for peer sources. */
export function assetTypeToClass(typeName: string): AssetClass {
  const t = typeName.trim().toLowerCase().replace(/\s+/g, ' ')
  if (!t) return 'unmatched'
  if (t.includes('crypto')) return 'crypto'
  if (t === 'forex') return 'forex'
  // Exact Index, plus names like "Synthetic Indices" stay unmatched (no peer).
  if (t === 'index') return 'index'
  if (
    t.includes('stock') ||
    t === 'etf' ||
    t === '247 product' ||
    t.startsWith('245 ')
  ) {
    return 'equity'
  }
  if (
    t.includes('gold') ||
    t.includes('silver') ||
    t.includes('metal') ||
    t.includes('oil') ||
    t === 'commodity' ||
    t === 'material' ||
    t.includes('palladium') ||
    t.includes('platinum')
  ) {
    return 'commodity'
  }
  // Synthetic / Bond / Future / Exchange / …
  return 'unmatched'
}

/**
 * Lookup catalog type for a quote symbol.
 * Tries exact clean key (keeps `.24H`), then head before `.`, then alphanumeric bare.
 */
export function lookupSymbolAssetType(symbol: string): SymbolAssetTypeHit | null {
  const raw = symbol.trim()
  if (!raw) return null

  const candidates: string[] = []
  const push = (k: string) => {
    const key = catalogSymbolKey(k)
    if (key && !candidates.includes(key)) candidates.push(key)
  }

  push(raw)
  // Head before first `.` when suffix is broker noise (.c) OR when full key missed
  const dot = raw.indexOf('.')
  if (dot > 0) push(raw.slice(0, dot))
  // Alphanumeric-only (AT&T → ATT won't match; AT&T tried first)
  push(raw.replace(/[^A-Za-z0-9.]/g, ''))
  const bare = raw.replace(/[^A-Za-z0-9]/g, '')
  if (bare) push(bare)

  for (const key of candidates) {
    const typeName = TYPE_BY_SYMBOL[key]
    if (!typeName) continue
    return {
      key,
      typeName,
      assetClass: assetTypeToClass(typeName),
    }
  }
  return null
}

/** Display label for catalog type name (zh/en). Falls back to English book name. */
export function assetTypeLabel(typeName: string, lang: 'en' | 'zh'): string {
  const t = typeName.trim()
  if (!t) return t
  if (lang === 'en') return t
  const zh: Record<string, string> = {
    'US Stock': '美股',
    'EU Stock': '歐股',
    'UK Stock': '英股',
    'HK Stock': '港股',
    'HK stock': '港股',
    'AU Stock': '澳股',
    'JP Stock': '日股',
    'KR Stock': '韓股',
    'UAE Stock': '阿聯酋股',
    Stock: '股票',
    '245 US Stock': '美股·245',
    '247 Product': '247 產品',
    Forex: '外匯',
    Cryptocurrency: '加密貨幣',
    Index: '指數',
    ETF: 'ETF',
    Gold: '黃金',
    Silver: '白銀',
    Metal: '金屬',
    Oil: '原油',
    Commodity: '大宗商品',
    Material: '原材料',
    'Palladium & Platinum': '鈀金/鉑金',
    Bond: '債券',
    'Synthetic Pairs': '合成對',
    Synthetic: '合成',
    'Synthetic Indices': '合成指數',
    'Future Exchange': '期貨交易所',
    Future: '期貨',
    Exchange: '兌換',
  }
  return zh[t] || t
}

export function catalogSize(): number {
  return Object.keys(TYPE_BY_SYMBOL).length
}
