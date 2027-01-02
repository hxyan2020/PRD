import type { AssetClass, QuoteHubRegion, QuoteSourceMeta, SourceKind } from './types'

/** Hytech Quote Hub region codes used in source ids and badges. */
export const QUOTE_HUB_REGION_LABEL: Record<
  QuoteHubRegion,
  { en: string; zh: string; id: string }
> = {
  London: { en: 'London', zh: '伦敦', id: 'lon' },
  'Hong Kong': { en: 'Hong Kong', zh: '香港', id: 'hk' },
  tokyo: { en: 'Tokyo', zh: '东京', id: 'tyo' },
  'New York': { en: 'New York', zh: '纽约', id: 'ny' },
}

type HubLpDef = {
  /** Exact Quote Hub `source` name (catalog / subscribe) */
  hubSource: string
  /** Regions where this LP appears in Quote Hub */
  regions: QuoteHubRegion[]
  kind: SourceKind
  /** Asset classes that should list this LP */
  classes: Exclude<AssetClass, 'unmatched'>[]
  /** Favicon domain (optional) */
  logoDomain?: string
  /** Editorial popularity within Quote Hub peers (lower = hotter among QH) */
  popularity: number
  blurbEn: string
  blurbZh: string
}

/**
 * New Quote Hub LPs (not already wired as Yahoo/Binance/OKX live families).
 * Each (region × LP) becomes one production catalog source with Quote Hub badge.
 */
const HUB_LP_DEFS: HubLpDef[] = [
  {
    hubSource: 'OneZero_DMA',
    regions: ['New York'],
    kind: 'lp',
    classes: ['equity'],
    logoDomain: 'onezero.com',
    popularity: 20,
    blurbEn: 'Equity/CFD DMA books via Quote Hub.',
    blurbZh: '股票／CFD DMA 盘口，经 Quote Hub。',
  },
  {
    hubSource: 'Activ',
    regions: ['New York'],
    kind: 'data_vendor',
    classes: ['equity'],
    logoDomain: 'activfinancial.com',
    popularity: 21,
    blurbEn: 'US/HK/EU/AU cash equity books via Quote Hub (NY Activ).',
    blurbZh: '美／港／欧／澳现货股票盘口，经 Quote Hub（纽约 Activ）。',
  },
  {
    hubSource: 'CMC',
    regions: ['London'],
    kind: 'broker',
    classes: ['forex', 'equity', 'commodity', 'index'],
    logoDomain: 'cmcmarkets.com',
    popularity: 22,
    blurbEn: 'CMC Markets multi-asset books via Quote Hub London.',
    blurbZh: 'CMC Markets 多资产盘口，经 Quote Hub 伦敦。',
  },
  {
    hubSource: 'StarPrimeStarTrader',
    regions: ['London'],
    kind: 'broker',
    classes: ['forex', 'equity', 'commodity', 'index', 'crypto'],
    popularity: 24,
    blurbEn: 'StarPrime StarTrader multi-asset via Quote Hub.',
    blurbZh: 'StarPrime StarTrader 多资产，经 Quote Hub。',
  },
  {
    hubSource: 'StarPrimeVantage',
    regions: ['London'],
    kind: 'broker',
    classes: ['forex', 'equity', 'commodity', 'index', 'crypto'],
    popularity: 25,
    blurbEn: 'StarPrime Vantage multi-asset via Quote Hub.',
    blurbZh: 'StarPrime Vantage 多资产，经 Quote Hub。',
  },
  {
    hubSource: 'ISPrime',
    regions: ['London', 'tokyo', 'New York'],
    kind: 'lp',
    classes: ['forex', 'commodity'],
    popularity: 23,
    blurbEn: 'Institutional FX / metals via Quote Hub.',
    blurbZh: '机构外汇／贵金属，经 Quote Hub。',
  },
  {
    hubSource: 'ISPrime_UMFCA',
    regions: ['London'],
    kind: 'lp',
    classes: ['forex', 'commodity'],
    popularity: 26,
    blurbEn: 'ISPrime UMFCA FX / metals subset via Quote Hub.',
    blurbZh: 'ISPrime UMFCA 外汇／贵金属子集，经 Quote Hub。',
  },
  {
    hubSource: 'ISPrime_Insti',
    regions: ['London'],
    kind: 'lp',
    classes: ['commodity'],
    popularity: 27,
    blurbEn: 'ISPrime institutional metals via Quote Hub.',
    blurbZh: 'ISPrime 机构贵金属，经 Quote Hub。',
  },
  {
    hubSource: 'ISPrime_IndexSwap',
    regions: ['London', 'New York'],
    kind: 'lp',
    classes: ['index', 'commodity'],
    popularity: 28,
    blurbEn: 'ISPrime index / commodity swaps via Quote Hub.',
    blurbZh: 'ISPrime 指数／商品互换，经 Quote Hub。',
  },
  {
    hubSource: 'ISPrime_CFD_UMFCA',
    regions: ['New York'],
    kind: 'lp',
    classes: ['index', 'commodity'],
    popularity: 29,
    blurbEn: 'ISPrime CFD UMFCA index books via Quote Hub.',
    blurbZh: 'ISPrime CFD UMFCA 指数盘口，经 Quote Hub。',
  },
  {
    hubSource: 'OneZero',
    regions: ['London', 'tokyo', 'New York'],
    kind: 'lp',
    classes: ['forex', 'commodity', 'index', 'crypto'],
    logoDomain: 'onezero.com',
    popularity: 23,
    blurbEn: 'OneZero multi-asset CFD books via Quote Hub.',
    blurbZh: 'OneZero 多资产 CFD 盘口，经 Quote Hub。',
  },
  {
    hubSource: 'Finalto',
    regions: ['London', 'tokyo', 'New York'],
    kind: 'lp',
    classes: ['forex', 'commodity', 'index'],
    logoDomain: 'finalto.com',
    popularity: 24,
    blurbEn: 'Finalto FX / indices / metals / energy via Quote Hub.',
    blurbZh: 'Finalto 外汇／指数／贵金属／能源，经 Quote Hub。',
  },
  {
    hubSource: 'Velocity',
    regions: ['London', 'tokyo', 'New York'],
    kind: 'lp',
    classes: ['forex', 'index', 'commodity'],
    popularity: 30,
    blurbEn: 'Velocity FX / indices via Quote Hub.',
    blurbZh: 'Velocity 外汇／指数，经 Quote Hub。',
  },
  {
    hubSource: 'Velocity_SF',
    regions: ['London'],
    kind: 'lp',
    classes: ['forex', 'commodity'],
    popularity: 31,
    blurbEn: 'Velocity SF subset via Quote Hub.',
    blurbZh: 'Velocity SF 子集，经 Quote Hub。',
  },
  {
    hubSource: 'MassiveCurrencies',
    regions: ['New York'],
    kind: 'lp',
    classes: ['forex', 'crypto', 'commodity'],
    popularity: 32,
    blurbEn: 'MassiveCurrencies FX + majors via Quote Hub.',
    blurbZh: 'MassiveCurrencies 外汇与主流品种，经 Quote Hub。',
  },
  {
    hubSource: 'Bitget',
    regions: ['London', 'Hong Kong', 'tokyo', 'New York'],
    kind: 'exchange',
    classes: ['crypto'],
    logoDomain: 'bitget.com',
    popularity: 26,
    blurbEn: 'Bitget spot books via Quote Hub.',
    blurbZh: 'Bitget 现货盘口，经 Quote Hub。',
  },
  {
    hubSource: 'BitgetFuture',
    regions: ['London', 'Hong Kong', 'tokyo', 'New York'],
    kind: 'exchange',
    classes: ['crypto', 'commodity'],
    logoDomain: 'bitget.com',
    popularity: 27,
    blurbEn: 'Bitget futures books via Quote Hub.',
    blurbZh: 'Bitget 期货盘口，经 Quote Hub。',
  },
  {
    hubSource: 'JFX',
    regions: ['Hong Kong'],
    kind: 'lp',
    classes: ['forex'],
    popularity: 28,
    blurbEn: 'JFX FX majors via Quote Hub Hong Kong.',
    blurbZh: 'JFX 外汇主流对，经 Quote Hub 香港。',
  },
  {
    hubSource: 'Mahi',
    regions: ['London'],
    kind: 'lp',
    classes: ['forex', 'index', 'commodity'],
    popularity: 29,
    blurbEn: 'Mahi FX / indices / metals via Quote Hub.',
    blurbZh: 'Mahi 外汇／指数／贵金属，经 Quote Hub。',
  },
  {
    hubSource: 'Hyperliquid',
    regions: ['London', 'Hong Kong', 'tokyo', 'New York'],
    kind: 'exchange',
    classes: ['crypto', 'commodity'],
    logoDomain: 'hyperliquid.xyz',
    popularity: 30,
    blurbEn: 'Hyperliquid perps / GOLD / SPCX via Quote Hub.',
    blurbZh: 'Hyperliquid 永续／GOLD／SPCX，经 Quote Hub。',
  },
  {
    hubSource: 'Wintermute',
    regions: ['London'],
    kind: 'lp',
    classes: ['crypto'],
    logoDomain: 'wintermute.com',
    popularity: 31,
    blurbEn: 'Wintermute crypto CFD books via Quote Hub.',
    blurbZh: 'Wintermute 加密 CFD 盘口，经 Quote Hub。',
  },
  {
    hubSource: 'JumpTrading',
    regions: ['London'],
    kind: 'lp',
    classes: ['index', 'commodity', 'crypto'],
    popularity: 32,
    blurbEn: 'JumpTrading index / commodity synthetics via Quote Hub.',
    blurbZh: 'JumpTrading 指数／商品合成，经 Quote Hub。',
  },
  {
    hubSource: 'DxFeed',
    regions: ['New York'],
    kind: 'data_vendor',
    classes: ['commodity'],
    logoDomain: 'dxfeed.com',
    popularity: 33,
    blurbEn: 'DxFeed XAU/USD:BFX via Quote Hub.',
    blurbZh: 'DxFeed XAU/USD:BFX，经 Quote Hub。',
  },
  {
    hubSource: 'LTP',
    regions: ['tokyo'],
    kind: 'lp',
    classes: ['crypto', 'equity'],
    popularity: 33,
    blurbEn: 'LTP Binance-perp proxy names via Quote Hub Tokyo.',
    blurbZh: 'LTP Binance 永续代理名，经 Quote Hub 东京。',
  },
]

function slugHubSource(hubSource: string): string {
  return hubSource
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/_/g, '-')
    .toLowerCase()
}

/** Stable production id: `qh-{regionId}-{lp-slug}` */
export function quoteHubSourceId(region: QuoteHubRegion, hubSource: string): string {
  return `qh-${QUOTE_HUB_REGION_LABEL[region].id}-${slugHubSource(hubSource)}`
}

export function isQuoteHubSourceId(id: string | null | undefined): boolean {
  return Boolean(id && id.startsWith('qh-'))
}

export function isQuoteHubSource(meta: QuoteSourceMeta | null | undefined): boolean {
  return Boolean(meta?.quoteHub) || isQuoteHubSourceId(meta?.id)
}

function buildOne(region: QuoteHubRegion, def: HubLpDef): QuoteSourceMeta {
  const reg = QUOTE_HUB_REGION_LABEL[region]
  const id = quoteHubSourceId(region, def.hubSource)
  return {
    id,
    name: `${def.hubSource} (${reg.en})`,
    nameZh: `${def.hubSource}（${reg.zh}）`,
    kind: def.kind,
    popularity: def.popularity,
    introEn: `${def.blurbEn} Region-bound Quote Hub peer — subscribe with source="${def.hubSource}".`,
    introZh: `${def.blurbZh} 按地区绑定的 Quote Hub 对账源 — 订阅 source="${def.hubSource}"。`,
    // Synthetic catalog URL so desk treats source as connectable (WS mid needs ApiKey).
    publicApi: `quotehub://${encodeURIComponent(region)}/${encodeURIComponent(def.hubSource)}/catalog`,
    sessionHours: 'Per Quote Hub source / instrument trading hours',
    closedWhen: 'Source or instrument closed on Quote Hub; region distributor unreachable',
    weekendHoliday: 'Follows underlying / LP calendar on Quote Hub',
    feeTier: 'Quote Hub ApiKey (Hytech)',
    quoteFrequency: 'WebSocket book (depth)',
    liveFetch: 'none',
    quoteHub: {
      region,
      source: def.hubSource,
      badge: 'Quote Hub',
    },
  }
}

/** All Quote Hub production sources, keyed by asset class. */
export function buildQuoteHubSourcesByClass(): Record<
  Exclude<AssetClass, 'unmatched'>,
  QuoteSourceMeta[]
> {
  const out: Record<Exclude<AssetClass, 'unmatched'>, QuoteSourceMeta[]> = {
    forex: [],
    crypto: [],
    commodity: [],
    equity: [],
    index: [],
  }
  for (const def of HUB_LP_DEFS) {
    for (const region of def.regions) {
      const meta = buildOne(region, def)
      for (const ac of def.classes) {
        if (!out[ac].some((s) => s.id === meta.id)) out[ac].push(meta)
      }
    }
  }
  return out
}

export const QUOTE_HUB_SOURCES_BY_CLASS = buildQuoteHubSourcesByClass()

export const ALL_QUOTE_HUB_SOURCES: QuoteSourceMeta[] = (() => {
  const seen = new Set<string>()
  const list: QuoteSourceMeta[] = []
  for (const listForClass of Object.values(QUOTE_HUB_SOURCES_BY_CLASS)) {
    for (const s of listForClass) {
      if (seen.has(s.id)) continue
      seen.add(s.id)
      list.push(s)
    }
  }
  return list.sort((a, b) => a.id.localeCompare(b.id))
})()

/** Logo domains for Quote Hub ids (merged into SOURCE_LOGO_DOMAIN). */
export const QUOTE_HUB_LOGO_DOMAIN: Record<string, string> = (() => {
  const out: Record<string, string> = {}
  for (const def of HUB_LP_DEFS) {
    if (!def.logoDomain) continue
    for (const region of def.regions) {
      out[quoteHubSourceId(region, def.hubSource)] = def.logoDomain
    }
  }
  return out
})()
