import type { AssetClass, QuoteSourceMeta } from './types'
import {
  QUOTE_HUB_LOGO_DOMAIN,
  QUOTE_HUB_SOURCES_BY_CLASS,
  isQuoteHubSource,
} from './quoteHubCatalog'

export {
  ALL_QUOTE_HUB_SOURCES,
  QUOTE_HUB_REGION_LABEL,
  QUOTE_HUB_SOURCES_BY_CLASS,
  isQuoteHubSource,
  isQuoteHubSourceId,
  quoteHubSourceId,
} from './quoteHubCatalog'

function src(
  partial: Omit<QuoteSourceMeta, 'liveFetch'> & { liveFetch?: QuoteSourceMeta['liveFetch'] },
): QuoteSourceMeta {
  return { liveFetch: 'none', ...partial }
}

/**
 * ≥10 quote sources per asset class.
 * `popularity` = editorial brand heat (lower = hotter) — fine tie-break only.
 * Default desk order uses `sourceFailoverScore` / `sourcesForClass` (live + API first).
 * Quote Hub region-bound LPs are appended from `QUOTE_HUB_SOURCES_BY_CLASS`.
 */
const BASE_SOURCES_BY_CLASS: Record<Exclude<AssetClass, 'unmatched'>, QuoteSourceMeta[]> = {
  forex: [
    src({
      id: 'fx-yahoo',
      name: 'Yahoo Finance FX',
      nameZh: 'Yahoo 外匯',
      kind: 'aggregator',
      popularity: 1,
      introEn: 'Public FX mid via Yahoo (EURUSD=X). Live peer check for majors.',
      introZh: 'Yahoo 公開外匯中間價（EURUSD=X）。主流貨幣對可即時對照。',
      publicApi: 'https://query1.finance.yahoo.com/v8/finance/chart/',
      sessionHours: 'Sun 17:00–Fri 17:00 ET (industry FX week)',
      closedWhen: 'Weekend / thin liquidity',
      weekendHoliday: 'Last mid held / wider',
      feeTier: 'Free',
      quoteFrequency: 'Minutes',
      liveFetch: 'yahoo',
    }),
    src({
      id: 'fx-lmax',
      name: 'LMAX Exchange',
      nameZh: 'LMAX 交易所',
      kind: 'exchange',
      popularity: 2,
      introEn: 'Institutional FX MTF; primary reference for many CFD desks.',
      introZh: '機構級外匯 MTF，許多 CFD 台的主參考價。',
      publicApi: '',
      sessionHours: 'Sun 17:00–Fri 17:00 ET (industry FX week)',
      closedWhen: 'Weekend roll; major holiday shortened sessions',
      weekendHoliday: 'No continuous weekend; holiday calendars per pair',
      feeTier: 'Institutional / membership',
      quoteFrequency: 'Tick / ms',
    }),
    src({
      id: 'fx-refinitiv',
      name: 'Refinitiv / LSEG FX',
      nameZh: 'Refinitiv / LSEG FX',
      kind: 'data_vendor',
      popularity: 3,
      introEn: 'Composite & contributed FX from LSEG terminals.',
      introZh: 'LSEG 終端綜合與貢獻報價。',
      publicApi: '',
      sessionHours: 'Sun 17:00–Fri 17:00 ET (industry FX week)',
      closedWhen: 'Weekend; regional holidays',
      weekendHoliday: 'Vendor holiday calendar',
      feeTier: 'Terminal / API contract',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'fx-bloomberg',
      name: 'Bloomberg BGN / BFIX',
      nameZh: 'Bloomberg BGN / BFIX',
      kind: 'data_vendor',
      popularity: 4,
      introEn: 'Bloomberg generic & fixings used for valuation.',
      introZh: '彭博綜合與定盤，常用於估值。',
      publicApi: '',
      sessionHours: 'Sun 17:00–Fri 17:00 ET (industry FX week)',
      closedWhen: 'Weekend; exchange holidays',
      weekendHoliday: 'BFIX holiday schedule',
      feeTier: 'Terminal subscription',
      quoteFrequency: 'Tick / fix snapshots',
    }),
    src({
      id: 'fx-ebs',
      name: 'EBS / CME FX Spot+',
      nameZh: 'EBS / CME FX Spot+',
      kind: 'exchange',
      popularity: 4,
      introEn: 'Primary spot venue for majors (esp. USDJPY, EURUSD).',
      introZh: '主要現貨撮合（尤以歐美、美日為重）。',
      publicApi: '',
      sessionHours: 'Sun 17:00–Fri 17:00 ET (industry FX week)',
      closedWhen: 'Weekend',
      weekendHoliday: 'CME holiday calendar',
      feeTier: 'Member / data license',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'fx-reuters-matching',
      name: 'Reuters Matching',
      nameZh: '路透撮合',
      kind: 'exchange',
      popularity: 5,
      introEn: 'Classic electronic matching for interbank FX.',
      introZh: '傳統銀行間電子撮合。',
      publicApi: '',
      sessionHours: 'Sun 17:00–Fri 17:00 ET (industry FX week)',
      closedWhen: 'Weekend',
      weekendHoliday: 'Platform holiday notice',
      feeTier: 'Member',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'fx-currenex',
      name: 'Currenex',
      nameZh: 'Currenex',
      kind: 'lp',
      popularity: 6,
      introEn: 'ECN / LP aggregation popular with banks & brokers.',
      introZh: '銀行與券商常用的 ECN / LP 聚合。',
      publicApi: '',
      sessionHours: 'Sun 17:00–Fri 17:00 ET (industry FX week)',
      closedWhen: 'Weekend',
      weekendHoliday: 'LP holiday rules',
      feeTier: 'Volume / tiered',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'fx-hotspot',
      name: 'Cboe FX / Hotspot',
      nameZh: 'Cboe FX / Hotspot',
      kind: 'exchange',
      popularity: 7,
      introEn: 'Institutional ECN for spot FX.',
      introZh: '機構現貨外匯 ECN。',
      publicApi: '',
      sessionHours: 'Sun 17:00–Fri 17:00 ET (industry FX week)',
      closedWhen: 'Weekend',
      weekendHoliday: 'Cboe holiday calendar',
      feeTier: 'Member / data',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'fx-360t',
      name: '360T',
      nameZh: '360T',
      kind: 'lp',
      popularity: 8,
      introEn: 'Multi-bank FX trading platform (Deutsche Börse).',
      introZh: '多銀行外匯交易平台（德交所）。',
      publicApi: '',
      sessionHours: 'Sun 17:00–Fri 17:00 ET (industry FX week)',
      closedWhen: 'Weekend',
      weekendHoliday: 'Bank holiday calendars',
      feeTier: 'Platform contract',
      quoteFrequency: 'Tick / RFQ',
    }),
    src({
      id: 'fx-saxo',
      name: 'Saxo Bank FX',
      nameZh: '盛寶銀行外匯',
      kind: 'broker',
      popularity: 9,
      introEn: 'Retail/pro broker stream; OpenAPI for clients.',
      introZh: '零售/專業券商流；客戶可用 OpenAPI。',
      publicApi: 'https://www.developer.saxo/openapi/referencedocs',
      sessionHours: 'Sun 17:00–Fri 17:00 ET (industry FX week)',
      closedWhen: 'Weekend; instrument holidays',
      weekendHoliday: 'Broker holiday list; may widen or pause',
      feeTier: 'Account tier',
      quoteFrequency: '100–500ms typical',
    }),
    src({
      id: 'fx-oanda',
      name: 'OANDA',
      nameZh: 'OANDA',
      kind: 'broker',
      popularity: 10,
      introEn: 'Popular retail FX; public pricing endpoints for account holders.',
      introZh: '主流零售外匯；帳戶持有人可用定價 API。',
      publicApi: 'https://developer.oanda.com/rest-live-v20/pricing-ep/',
      sessionHours: 'Sun 17:00–Fri 17:00 ET (industry FX week)',
      closedWhen: 'Weekend; holiday early close',
      weekendHoliday: 'Freeze / widen; no new fills on closed markets',
      feeTier: 'Spread markup by account',
      quoteFrequency: 'Tick / streaming',
    }),
    src({
      id: 'fx-ecb',
      name: 'ECB / Frankfurter reference',
      nameZh: 'ECB / Frankfurter 參考價',
      kind: 'data_vendor',
      popularity: 11,
      introEn: 'Daily ECB reference rates (not tradable tick). Free public API.',
      introZh: '歐央行日參考價（非可成交 tick）。公開免費 API。',
      publicApi: 'https://api.frankfurter.app/latest',
      sessionHours: 'Daily publish ~16:00 CET',
      closedWhen: 'Weekends / ECB holidays — last fix held',
      weekendHoliday: 'Use previous business day; degrade to last fix',
      feeTier: 'Free',
      quoteFrequency: '1× / business day',
      liveFetch: 'frankfurter',
    }),
  ],
  crypto: [
    src({
      id: 'cr-binance',
      name: 'Binance',
      nameZh: '幣安 Binance',
      kind: 'exchange',
      popularity: 1,
      introEn: 'Largest spot crypto venue; public bookTicker API.',
      introZh: '最大現貨加密交易所；公開 bookTicker。',
      publicApi: 'https://api.binance.com/api/v3/ticker/bookTicker',
      sessionHours: '24×7',
      closedWhen: 'Maintenance / delist only',
      weekendHoliday: 'Continuous; failover to backup clusters',
      feeTier: 'VIP volume tiers',
      quoteFrequency: 'Tick / 100ms REST',
      liveFetch: 'binance',
    }),
    src({
      id: 'cr-okx',
      name: 'OKX',
      nameZh: '歐易 OKX',
      kind: 'exchange',
      popularity: 2,
      introEn: 'Major CEX; public ticker API.',
      introZh: '主流 CEX；公開 ticker。',
      publicApi: 'https://www.okx.com/api/v5/market/ticker',
      sessionHours: '24×7',
      closedWhen: 'Maintenance',
      weekendHoliday: 'Continuous',
      feeTier: 'VIP',
      quoteFrequency: 'Tick',
      liveFetch: 'okx',
    }),
    src({
      id: 'cr-bybit',
      name: 'Bybit',
      nameZh: 'Bybit',
      kind: 'exchange',
      popularity: 3,
      introEn: 'High-volume derivatives & spot.',
      introZh: '高成交量合約與現貨。',
      publicApi: 'https://api.bybit.com/v5/market/tickers',
      sessionHours: '24×7',
      closedWhen: 'Maintenance',
      weekendHoliday: 'Continuous',
      feeTier: 'VIP',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cr-coinbase',
      name: 'Coinbase Exchange',
      nameZh: 'Coinbase Exchange',
      kind: 'exchange',
      popularity: 4,
      introEn: 'US-regulated spot; public ticker.',
      introZh: '美國合規現貨；公開 ticker。',
      publicApi: 'https://api.exchange.coinbase.com/products/{id}/ticker',
      sessionHours: '24×7',
      closedWhen: 'Maintenance / halts',
      weekendHoliday: 'Continuous',
      feeTier: 'Maker-taker tiers',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cr-kraken',
      name: 'Kraken',
      nameZh: 'Kraken',
      kind: 'exchange',
      popularity: 5,
      introEn: 'Long-standing CEX with public OHLC/ticker.',
      introZh: '老牌 CEX，公開 OHLC/ticker。',
      publicApi: 'https://api.kraken.com/0/public/Ticker',
      sessionHours: '24×7',
      closedWhen: 'Maintenance',
      weekendHoliday: 'Continuous',
      feeTier: 'Volume tiers',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cr-bitstamp',
      name: 'Bitstamp',
      nameZh: 'Bitstamp',
      kind: 'exchange',
      popularity: 6,
      introEn: 'EU-focused spot venue.',
      introZh: '歐系現貨交易所。',
      publicApi: 'https://www.bitstamp.net/api/v2/ticker/{pair}/',
      sessionHours: '24×7',
      closedWhen: 'Maintenance',
      weekendHoliday: 'Continuous',
      feeTier: 'Volume',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cr-gate',
      name: 'Gate.io',
      nameZh: 'Gate.io',
      kind: 'exchange',
      popularity: 7,
      introEn: 'Broad altcoin coverage.',
      introZh: '山寨幣覆蓋廣。',
      publicApi: 'https://api.gateio.ws/api/v4/spot/tickers',
      sessionHours: '24×7',
      closedWhen: 'Maintenance',
      weekendHoliday: 'Continuous',
      feeTier: 'VIP',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cr-kucoin',
      name: 'KuCoin',
      nameZh: 'KuCoin',
      kind: 'exchange',
      popularity: 8,
      introEn: 'Alt-heavy CEX.',
      introZh: '山寨向 CEX。',
      publicApi: 'https://api.kucoin.com/api/v1/market/orderbook/level1',
      sessionHours: '24×7',
      closedWhen: 'Maintenance',
      weekendHoliday: 'Continuous',
      feeTier: 'VIP',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cr-bitfinex',
      name: 'Bitfinex',
      nameZh: 'Bitfinex',
      kind: 'exchange',
      popularity: 9,
      introEn: 'Pro spot & derivatives.',
      introZh: '專業現貨與衍生品。',
      publicApi: 'https://api-pub.bitfinex.com/v2/ticker/{symbol}',
      sessionHours: '24×7',
      closedWhen: 'Maintenance',
      weekendHoliday: 'Continuous',
      feeTier: 'Volume',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cr-mexc',
      name: 'MEXC',
      nameZh: 'MEXC',
      kind: 'exchange',
      popularity: 10,
      introEn: 'Fast listing venue; public ticker.',
      introZh: '上幣快；公開 ticker。',
      publicApi: 'https://api.mexc.com/api/v3/ticker/bookTicker',
      sessionHours: '24×7',
      closedWhen: 'Maintenance',
      weekendHoliday: 'Continuous',
      feeTier: 'VIP',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cr-coingecko',
      name: 'CoinGecko aggregate',
      nameZh: 'CoinGecko 聚合',
      kind: 'aggregator',
      popularity: 11,
      introEn: 'Cross-exchange index; free tier rate-limited.',
      introZh: '跨所指數；免費檔有限流。',
      publicApi: 'https://api.coingecko.com/api/v3/simple/price',
      sessionHours: '24×7',
      closedWhen: 'N/A (index)',
      weekendHoliday: 'Degrades to last cached if upstream lag',
      feeTier: 'Free / Pro',
      quoteFrequency: '~60s free',
    }),
  ],
  commodity: [
    src({
      id: 'cm-comex',
      name: 'CME COMEX (GC/SI)',
      nameZh: 'CME COMEX 金銀',
      kind: 'exchange',
      popularity: 1,
      introEn: 'Primary gold/silver futures reference.',
      introZh: '金銀期貨主參考。',
      publicApi: '',
      sessionHours: 'Sun 18:00–Fri 17:00 ET (CME Globex); daily break 17:00–18:00 ET',
      closedWhen: 'Daily break 17:00–18:00 ET Mon–Thu; weekends',
      weekendHoliday: 'CME holiday calendar; settle last print',
      feeTier: 'Exchange + vendor data',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cm-nymex',
      name: 'CME NYMEX (CL/NG)',
      nameZh: 'CME NYMEX 原油天然氣',
      kind: 'exchange',
      popularity: 2,
      introEn: 'WTI & natgas futures.',
      introZh: 'WTI 與天然氣期貨。',
      publicApi: '',
      sessionHours: 'Sun 18:00–Fri 17:00 ET (CME Globex); daily break 17:00–18:00 ET',
      closedWhen: 'Daily break 17:00–18:00 ET Mon–Thu; weekends',
      weekendHoliday: 'CME holidays',
      feeTier: 'Exchange + vendor',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cm-ice-brent',
      name: 'ICE Brent',
      nameZh: 'ICE Brent',
      kind: 'exchange',
      popularity: 3,
      introEn: 'Brent crude futures.',
      introZh: '布倫特原油期貨。',
      publicApi: '',
      sessionHours: 'ICE hours',
      closedWhen: 'Weekend / ICE holidays',
      weekendHoliday: 'ICE calendar',
      feeTier: 'Member / data',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cm-lbma',
      name: 'LBMA Gold/Silver Price',
      nameZh: 'LBMA 金銀定盤',
      kind: 'data_vendor',
      popularity: 4,
      introEn: 'London bullion auction benchmarks.',
      introZh: '倫敦金銀拍賣基準價。',
      publicApi: '',
      sessionHours: 'AM/PM auction windows',
      closedWhen: 'London bank holidays',
      weekendHoliday: 'Prior fix held',
      feeTier: 'License',
      quoteFrequency: '2× / day gold',
    }),
    src({
      id: 'cm-kitco',
      name: 'Kitco',
      nameZh: 'Kitco',
      kind: 'aggregator',
      popularity: 5,
      introEn: 'Retail bullion quotes & charts.',
      introZh: '零售貴金屬報價與圖表。',
      publicApi: '',
      sessionHours: 'Near spot hours',
      closedWhen: 'Weekend thin',
      weekendHoliday: 'Indicative / delayed',
      feeTier: 'Free web / paid feed',
      quoteFrequency: 'Seconds–minutes',
    }),
    src({
      id: 'cm-kitco-yahoo',
      name: 'Yahoo Finance commodities',
      nameZh: 'Yahoo Finance 商品',
      kind: 'aggregator',
      popularity: 6,
      introEn:
        'Public delayed futures (GC=F / SI=F…). Non-USD metals (XAUEUR…) = futures / FX, not raw GC=F.',
      introZh:
        '公開延遲期貨價（GC=F / SI=F…）。非美元貴金屬（XAUEUR…）= 期貨價÷匯率，不用裸 GC=F。',
      publicApi: 'https://query1.finance.yahoo.com/v8/finance/chart/GC=F',
      sessionHours: 'Sun 18:00–Fri 17:00 ET (follows CME Globex metals)',
      closedWhen: 'Daily break 17:00–18:00 ET Mon–Thu; weekends → last close',
      weekendHoliday: 'Hold last close',
      feeTier: 'Free (delayed)',
      quoteFrequency: '~1 min delayed',
      liveFetch: 'yahoo',
    }),
    src({
      id: 'cm-reuters-cmdty',
      name: 'Refinitiv Commodities',
      nameZh: 'Refinitiv 商品',
      kind: 'data_vendor',
      popularity: 7,
      introEn: 'Institutional commodity composites.',
      introZh: '機構商品綜合價。',
      publicApi: '',
      sessionHours: 'Per contract',
      closedWhen: 'Exchange holidays',
      weekendHoliday: 'Vendor rules',
      feeTier: 'Terminal',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cm-bloomberg-cmdty',
      name: 'Bloomberg Commodities',
      nameZh: 'Bloomberg 商品',
      kind: 'data_vendor',
      popularity: 8,
      introEn: 'BGN / exchange feeds on Bloomberg.',
      introZh: '彭博終端商品饋送。',
      publicApi: '',
      sessionHours: 'Per contract',
      closedWhen: 'Exchange holidays',
      weekendHoliday: 'Terminal holiday calendar',
      feeTier: 'Terminal',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'cm-saxo-cmdty',
      name: 'Saxo Commodities CFD',
      nameZh: '盛寶商品 CFD',
      kind: 'broker',
      popularity: 9,
      introEn: 'Broker CFD stream on metals/energy.',
      introZh: '券商金屬/能源 CFD 流。',
      publicApi: 'https://www.developer.saxo/openapi/referencedocs',
      sessionHours: 'Underlying session',
      closedWhen: 'Underlying closed',
      weekendHoliday: 'Widen or halt',
      feeTier: 'Account',
      quoteFrequency: '100–500ms',
    }),
    src({
      id: 'cm-ig',
      name: 'IG Commodities',
      nameZh: 'IG 商品',
      kind: 'broker',
      popularity: 10,
      introEn: 'Retail CFD broker metals/oil.',
      introZh: '零售 CFD 金油。',
      publicApi: 'https://labs.ig.com/',
      sessionHours: 'Underlying',
      closedWhen: 'Market closed',
      weekendHoliday: 'Platform rules',
      feeTier: 'Account',
      quoteFrequency: 'Streaming',
    }),
  ],
  equity: [
    src({
      id: 'eq-nasdaq',
      name: 'Nasdaq TotalView',
      nameZh: 'Nasdaq TotalView',
      kind: 'exchange',
      popularity: 1,
      introEn: 'US equity depth of book (live compare via Yahoo proxy).',
      introZh: '美股深度行情（即時對比走 Yahoo 代理）。',
      publicApi: 'https://query1.finance.yahoo.com/v8/finance/chart/{symbol}',
      sessionHours: '09:30–16:00 ET NYSE core (+ extended)',
      closedWhen: 'Nights / weekends / US holidays',
      weekendHoliday: 'Last close; overnight halt',
      feeTier: 'Exchange SIP / depth license',
      quoteFrequency: 'Tick',
      liveFetch: 'yahoo',
    }),
    src({
      id: 'eq-nyse',
      name: 'NYSE',
      nameZh: '紐交所 NYSE',
      kind: 'exchange',
      popularity: 2,
      introEn: 'Primary listing venue for many large caps (live compare via Yahoo proxy).',
      introZh: '許多大型股主上市地（即時對比走 Yahoo 代理）。',
      publicApi: 'https://query1.finance.yahoo.com/v8/finance/chart/{symbol}',
      sessionHours: '09:30–16:00 ET NYSE core',
      closedWhen: 'US holidays',
      weekendHoliday: 'Closed',
      feeTier: 'Data license',
      quoteFrequency: 'Tick',
      liveFetch: 'yahoo',
    }),
    src({
      id: 'eq-cta-utp',
      name: 'CTA / UTP SIP',
      nameZh: 'CTA / UTP SIP 綜合',
      kind: 'data_vendor',
      popularity: 3,
      introEn: 'US consolidated last sale / NBBO.',
      introZh: '美股綜合成交與 NBBO。',
      publicApi: '',
      sessionHours: '09:30–16:00 ET NYSE core (+ extended)',
      closedWhen: 'US holidays',
      weekendHoliday: 'Closed',
      feeTier: 'SIP fees',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'eq-bloomberg',
      name: 'Bloomberg Equity',
      nameZh: 'Bloomberg 股票',
      kind: 'data_vendor',
      popularity: 4,
      introEn: 'Institutional equity composites.',
      introZh: '機構股票綜合。',
      publicApi: '',
      sessionHours: 'Per venue',
      closedWhen: 'Venue holidays',
      weekendHoliday: 'Last print',
      feeTier: 'Terminal',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'eq-refinitiv',
      name: 'Refinitiv Equity',
      nameZh: 'Refinitiv 股票',
      kind: 'data_vendor',
      popularity: 5,
      introEn: 'Global equity feeds.',
      introZh: '全球股票饋送。',
      publicApi: '',
      sessionHours: 'Per venue',
      closedWhen: 'Venue holidays',
      weekendHoliday: 'Last print',
      feeTier: 'Terminal / API',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'eq-yahoo',
      name: 'Yahoo Finance',
      nameZh: 'Yahoo Finance',
      kind: 'aggregator',
      popularity: 6,
      introEn: 'Free delayed US quotes (demo compare).',
      introZh: '免費延遲美股（演示對比）。',
      publicApi: 'https://query1.finance.yahoo.com/v8/finance/chart/{symbol}',
      sessionHours: '09:30–16:00 ET NYSE core',
      closedWhen: 'After hours / holidays → prior close',
      weekendHoliday: 'Hold close',
      feeTier: 'Free delayed',
      quoteFrequency: '~1 min',
      liveFetch: 'yahoo',
    }),
    src({
      id: 'eq-polygon',
      name: 'Polygon.io',
      nameZh: 'Polygon.io',
      kind: 'data_vendor',
      popularity: 7,
      introEn: 'Developer equity/options API.',
      introZh: '開發者股票/期權 API。',
      publicApi: 'https://api.polygon.io/v2/aggs/ticker/{ticker}/prev',
      sessionHours: '09:30–16:00 ET NYSE core',
      closedWhen: 'US holidays',
      weekendHoliday: 'Prior bar',
      feeTier: 'Free / paid',
      quoteFrequency: 'Agg / tick paid',
    }),
    src({
      id: 'eq-iex',
      name: 'IEX Cloud',
      nameZh: 'IEX Cloud',
      kind: 'data_vendor',
      popularity: 8,
      introEn: 'IEX-sourced equity API.',
      introZh: 'IEX 源股票 API。',
      publicApi: 'https://api.iex.cloud/v1/data/core/quote/{symbol}',
      sessionHours: '09:30–16:00 ET NYSE core',
      closedWhen: 'US holidays',
      weekendHoliday: 'Prior',
      feeTier: 'Credits',
      quoteFrequency: 'Near real-time tiers',
    }),
    src({
      id: 'eq-ibkr',
      name: 'Interactive Brokers',
      nameZh: '盈透證券 IBKR',
      kind: 'broker',
      popularity: 9,
      introEn: 'Pro broker market data subscriptions.',
      introZh: '專業券商行情訂閱。',
      publicApi: 'https://localhost:5000/v1/api/iserver/marketdata/snapshot?symbols={symbol}',
      sessionHours: 'Per venue',
      closedWhen: 'Venue closed',
      weekendHoliday: 'No live',
      feeTier: 'Exchange + IBKR',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'eq-schwab',
      name: 'Charles Schwab / StreetSmart',
      nameZh: 'Charles Schwab',
      kind: 'broker',
      popularity: 10,
      introEn: 'US retail broker streaming.',
      introZh: '美股零售券商流。',
      publicApi: '',
      sessionHours: '09:30–16:00 ET NYSE core (+ extended)',
      closedWhen: 'US holidays',
      weekendHoliday: 'Closed',
      feeTier: 'Account',
      quoteFrequency: 'Streaming',
    }),
  ],
  index: [
    src({
      id: 'ix-cme-es',
      name: 'CME E-mini S&P (ES)',
      nameZh: 'CME 標普 E-mini',
      kind: 'exchange',
      popularity: 1,
      introEn: 'Primary US500 futures reference.',
      introZh: '美股 500 期貨主參考。',
      publicApi: '',
      sessionHours: 'Sun 18:00–Fri 17:00 ET (CME Globex); daily break 17:00–18:00 ET',
      closedWhen: 'Daily break 17:00–18:00 ET Mon–Thu; weekends',
      weekendHoliday: 'CME holidays',
      feeTier: 'Exchange data',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'ix-cme-nq',
      name: 'CME E-mini Nasdaq (NQ)',
      nameZh: 'CME 納指 E-mini',
      kind: 'exchange',
      popularity: 2,
      introEn: 'US100 futures reference.',
      introZh: '納指期貨參考。',
      publicApi: '',
      sessionHours: 'Nearly 24×5',
      closedWhen: 'Daily break; weekends',
      weekendHoliday: 'CME holidays',
      feeTier: 'Exchange data',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'ix-cboe-vix',
      name: 'Cboe VIX',
      nameZh: 'Cboe VIX',
      kind: 'exchange',
      popularity: 3,
      introEn: 'Volatility index & futures.',
      introZh: '波動率指數與期貨。',
      publicApi: '',
      sessionHours: 'Cboe hours',
      closedWhen: 'US holidays',
      weekendHoliday: 'Hold',
      feeTier: 'Data license',
      quoteFrequency: 'Tick / calc',
    }),
    src({
      id: 'ix-eurex-dax',
      name: 'Eurex FDAX',
      nameZh: 'Eurex 德指',
      kind: 'exchange',
      popularity: 4,
      introEn: 'DAX futures.',
      introZh: '德指期貨。',
      publicApi: '',
      sessionHours: 'Eurex hours',
      closedWhen: 'EU holidays',
      weekendHoliday: 'Closed',
      feeTier: 'Member / data',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'ix-ice-ftse',
      name: 'ICE FTSE 100 futures',
      nameZh: 'ICE 富時 100 期貨',
      kind: 'exchange',
      popularity: 5,
      introEn: 'UK100 futures.',
      introZh: '英股指數期貨。',
      publicApi: '',
      sessionHours: 'ICE hours',
      closedWhen: 'UK holidays',
      weekendHoliday: 'Closed',
      feeTier: 'Data',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'ix-ose-nk',
      name: 'OSE Nikkei 225',
      nameZh: '大證日經 225',
      kind: 'exchange',
      popularity: 6,
      introEn: 'JP225 futures.',
      introZh: '日經期貨。',
      publicApi: '',
      sessionHours: 'OSE day/night',
      closedWhen: 'JP holidays',
      weekendHoliday: 'Closed',
      feeTier: 'Data',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'ix-hkex-hsi',
      name: 'HKEX Hang Seng',
      nameZh: '港交所恆指',
      kind: 'exchange',
      popularity: 7,
      introEn: 'HK50 futures / index.',
      introZh: '恆指期貨/指數。',
      publicApi: '',
      sessionHours: 'HK session',
      closedWhen: 'HK holidays',
      weekendHoliday: 'Closed',
      feeTier: 'Data',
      quoteFrequency: 'Tick',
    }),
    src({
      id: 'ix-yahoo',
      name: 'Yahoo Finance indices',
      nameZh: 'Yahoo Finance 指數',
      kind: 'aggregator',
      popularity: 8,
      introEn: 'Free ^GSPC / ^IXIC delayed.',
      introZh: '免費指數延遲價。',
      publicApi: 'https://query1.finance.yahoo.com/v8/finance/chart/^GSPC',
      sessionHours: 'Underlying',
      closedWhen: 'Closed → last',
      weekendHoliday: 'Hold',
      feeTier: 'Free',
      quoteFrequency: '~1 min',
      liveFetch: 'yahoo',
    }),
    src({
      id: 'ix-investing',
      name: 'Investing.com indices',
      nameZh: 'Investing.com 指數',
      kind: 'aggregator',
      popularity: 9,
      introEn: 'Retail index composites.',
      introZh: '零售指數綜合。',
      publicApi: '',
      sessionHours: 'Underlying',
      closedWhen: 'Indicative weekend',
      weekendHoliday: 'Indicative',
      feeTier: 'Free web',
      quoteFrequency: 'Seconds',
    }),
    src({
      id: 'ix-ig',
      name: 'IG Indices CFD',
      nameZh: 'IG 指數 CFD',
      kind: 'broker',
      popularity: 10,
      introEn: 'Retail index CFD stream.',
      introZh: '零售指數 CFD。',
      publicApi: 'https://labs.ig.com/',
      sessionHours: 'Nearly 24×5 for majors',
      closedWhen: 'Weekend gap rules',
      weekendHoliday: 'Widen / halt',
      feeTier: 'Account',
      quoteFrequency: 'Streaming',
    }),
  ],
}

function mergeQuoteHub(
  base: Record<Exclude<AssetClass, 'unmatched'>, QuoteSourceMeta[]>,
): Record<Exclude<AssetClass, 'unmatched'>, QuoteSourceMeta[]> {
  const acs = Object.keys(base) as Exclude<AssetClass, 'unmatched'>[]
  const out = { ...base }
  for (const ac of acs) {
    const hub = QUOTE_HUB_SOURCES_BY_CLASS[ac] || []
    const seen = new Set(base[ac].map((s) => s.id))
    out[ac] = [...base[ac], ...hub.filter((s) => !seen.has(s.id))]
  }
  return out
}

export const SOURCES_BY_CLASS = mergeQuoteHub(BASE_SOURCES_BY_CLASS)

/** Official brand domains used for favicon / logo lookup on 友商源. */
export const SOURCE_LOGO_DOMAIN: Record<string, string> = {
  ...QUOTE_HUB_LOGO_DOMAIN,
  'fx-yahoo': 'yahoo.com',
  'fx-lmax': 'lmax.com',
  'fx-refinitiv': 'lseg.com',
  'fx-bloomberg': 'bloomberg.com',
  'fx-ebs': 'cmegroup.com',
  'fx-reuters-matching': 'lseg.com',
  'fx-currenex': 'currenex.com',
  'fx-hotspot': 'cboe.com',
  'fx-360t': '360t.com',
  'fx-saxo': 'home.saxo',
  'fx-oanda': 'oanda.com',
  'fx-ecb': 'ecb.europa.eu',
  'cr-binance': 'binance.com',
  'cr-okx': 'okx.com',
  'cr-bybit': 'bybit.com',
  'cr-coinbase': 'coinbase.com',
  'cr-kraken': 'kraken.com',
  'cr-bitstamp': 'bitstamp.net',
  'cr-gate': 'gate.io',
  'cr-kucoin': 'kucoin.com',
  'cr-bitfinex': 'bitfinex.com',
  'cr-mexc': 'mexc.com',
  'cr-coingecko': 'coingecko.com',
  'cm-comex': 'cmegroup.com',
  'cm-nymex': 'cmegroup.com',
  'cm-ice-brent': 'ice.com',
  'cm-lbma': 'lbma.org.uk',
  'cm-kitco': 'kitco.com',
  'cm-kitco-yahoo': 'yahoo.com',
  'cm-reuters-cmdty': 'lseg.com',
  'cm-bloomberg-cmdty': 'bloomberg.com',
  'cm-saxo-cmdty': 'home.saxo',
  'cm-ig': 'ig.com',
  'eq-nasdaq': 'nasdaq.com',
  'eq-nyse': 'nyse.com',
  'eq-cta-utp': 'utpplan.com',
  'eq-bloomberg': 'bloomberg.com',
  'eq-refinitiv': 'lseg.com',
  'eq-yahoo': 'yahoo.com',
  'eq-polygon': 'polygon.io',
  'eq-iex': 'iexcloud.io',
  'eq-ibkr': 'interactivebrokers.com',
  'eq-schwab': 'schwab.com',
  'ix-cme-es': 'cmegroup.com',
  'ix-cme-nq': 'cmegroup.com',
  'ix-cboe-vix': 'cboe.com',
  'ix-eurex-dax': 'eurex.com',
  'ix-ice-ftse': 'ice.com',
  'ix-ose-nk': 'jpx.co.jp',
  'ix-hkex-hsi': 'hkex.com.hk',
  'ix-yahoo': 'yahoo.com',
  'ix-investing': 'investing.com',
  'ix-ig': 'ig.com',
}

/** Google favicon service — browser-side official mark at small sizes. */
export function sourceLogoUrl(
  sourceId: string | null | undefined,
  size = 64,
): string | null {
  if (!sourceId) return null
  const domain = SOURCE_LOGO_DOMAIN[sourceId]
  if (!domain) return null
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=${size}`
}

/**
 * Desk default rank score on a **100-point scale** — higher sorts first in
 * Configure / failover defaults (shown as 得分 n/100 on 备选 LP 源).
 *
 * Rubric (max 100):
 * - Live mid wire ……… 50 (+4 exchange / +2 LP label when live)
 * - Public API ……… 25
 * - Fee barrier ……… 8 (free when not live) / 2 (account)
 * - Venue kind ……… 8 (exchange 8 → broker 3)
 * - Session text ……… 2
 * - Popularity tie ……… 3 (lower editorial rank → slightly higher)
 *
 * Aligns catalog order with `suggestSourceId` + `liveSourceFailoverOrder`.
 */
export function sourceFailoverScore(meta: QuoteSourceMeta): number {
  const st = sourceApiStatus(meta)
  let score = 0

  if (st.live) {
    score += 50
    if (meta.kind === 'exchange') score += 4
    else if (meta.kind === 'lp') score += 2
  }

  if (st.available) score += 25

  const fee = `${meta.feeTier || ''}`.toLowerCase()
  if (!st.live && /\bfree\b/.test(fee)) score += 8
  else if (/\baccount\b/.test(fee)) score += 2

  const kindBonus: Record<QuoteSourceMeta['kind'], number> = {
    exchange: 8,
    lp: 7,
    aggregator: 6,
    data_vendor: 4,
    broker: 3,
  }
  score += kindBonus[meta.kind] ?? 0

  if ((meta.sessionHours || '').trim()) score += 1
  if ((meta.closedWhen || '').trim()) score += 1

  const pop = meta.popularity || 99
  score += Math.max(0, Math.min(3, ((12 - pop) / 11) * 3))

  return Math.round(Math.max(0, Math.min(100, score)))
}

/** Compare for default catalog / available / live lists (higher score first). */
export function compareSourceCatalogOrder(a: QuoteSourceMeta, b: QuoteSourceMeta): number {
  const d = sourceFailoverScore(b) - sourceFailoverScore(a)
  if (d !== 0) return d
  if (a.popularity !== b.popularity) return a.popularity - b.popularity
  return a.id.localeCompare(b.id)
}

export function sourcesForClass(assetClass: AssetClass): QuoteSourceMeta[] {
  if (assetClass === 'unmatched') return []
  return [...SOURCES_BY_CLASS[assetClass]].sort(compareSourceCatalogOrder)
}

export function findSource(id: string | null | undefined): QuoteSourceMeta | null {
  if (!id) return null
  for (const list of Object.values(SOURCES_BY_CLASS)) {
    const hit = list.find((s) => s.id === id)
    if (hit) return hit
  }
  return null
}

export type SourceApiStatus = {
  /** Has a usable quote API URL (live or documented template) */
  available: boolean
  /** Generic catalog URL for 友商源 tab popups */
  url: string | null
  /** Live mid fetch is wired in the desk */
  live: boolean
  /** When !available — why this desk cannot pull */
  unavailableCode?: SourceUnavailableCode | null
}

/** Why a catalog peer shows 无法获取 / cannot be pulled from this desk. */
export type SourceUnavailableCode =
  | 'paid_subscription'
  | 'membership'
  | 'private_venue'
  | 'no_public_api'

/** Read unavailable reason from sourceApiStatus (null when pullable). */
export function sourceUnavailableCode(
  meta: QuoteSourceMeta | null | undefined,
): SourceUnavailableCode | null {
  const st = sourceApiStatus(meta)
  if (st.available) return null
  return st.unavailableCode || 'no_public_api'
}

/** Best-effort generic API for a peer source; empty → 无法获取 on 友商源. */
export function sourceApiStatus(meta: QuoteSourceMeta | null | undefined): SourceApiStatus {
  if (!meta) {
    return { available: false, url: null, live: false, unavailableCode: 'no_public_api' }
  }
  const live = Boolean(meta.liveFetch && meta.liveFetch !== 'none')
  // Quote Hub peers are connectable via region distributor (ApiKey); not public HTTP mid yet.
  if (isQuoteHubSource(meta) && meta.quoteHub) {
    const listed = (meta.publicApi || '').trim()
    return {
      available: true,
      url: listed || `quotehub://${meta.quoteHub.region}/${meta.quoteHub.source}`,
      live,
      unavailableCode: null,
    }
  }
  const listed = (meta.publicApi || '').trim()
  if (listed) return { available: true, url: listed, live, unavailableCode: null }
  if (live) {
    const synthesized =
      meta.liveFetch === 'binance'
        ? 'https://api.binance.com/api/v3/ticker/bookTicker'
        : meta.liveFetch === 'okx'
          ? 'https://www.okx.com/api/v5/market/ticker'
          : meta.liveFetch === 'frankfurter'
            ? 'https://api.frankfurter.app/latest'
            : meta.liveFetch === 'yahoo'
              ? 'https://query1.finance.yahoo.com/v8/finance/chart/'
              : ''
    if (synthesized) return { available: true, url: synthesized, live: true, unavailableCode: null }
  }
  // Inline classify without recursing through sourceApiStatus.
  const fee = `${meta.feeTier || ''}`.toLowerCase()
  let unavailableCode: SourceUnavailableCode = 'no_public_api'
  if (
    /terminal|subscription|contract|license|bloomberg|refinitiv|lseg|api\s*fee|paid|vendor/.test(
      fee,
    )
  ) {
    unavailableCode = 'paid_subscription'
  } else if (/member|institutional|membership|volume\s*\/|tiered/.test(fee)) {
    unavailableCode = 'membership'
  } else if (meta.kind === 'exchange' || meta.kind === 'lp' || meta.kind === 'data_vendor') {
    unavailableCode = 'private_venue'
  }
  return { available: false, url: null, live: false, unavailableCode }
}

/**
 * Merge a saved sourceOrder with the catalog list.
 * Unknown ids dropped; missing catalog ids appended in catalog order.
 * When primaryId is set and present, it is forced to the front.
 */
export function applySourceOrder(
  list: QuoteSourceMeta[],
  primaryId?: string | null,
  customOrder?: string[] | null,
): QuoteSourceMeta[] {
  if (!list.length) return list
  let ordered = list
  if (customOrder?.length) {
    const byId = new Map(list.map((s) => [s.id, s]))
    const seen = new Set<string>()
    const next: QuoteSourceMeta[] = []
    for (const id of customOrder) {
      const s = byId.get(id)
      if (!s || seen.has(id)) continue
      next.push(s)
      seen.add(id)
    }
    for (const s of list) {
      if (seen.has(s.id)) continue
      next.push(s)
    }
    ordered = next
  }
  if (!primaryId) return ordered
  const primary = ordered.find((s) => s.id === primaryId)
  if (!primary) return ordered
  return [primary, ...ordered.filter((s) => s.id !== primaryId)]
}

/**
 * Available peer sources for a class (hides 无法获取), ordered for failover:
 * custom sourceOrder (when set), then primary forced first, else catalog popularity.
 */
export function availableSourcesOrdered(
  assetClass: AssetClass,
  primaryId?: string | null,
  customOrder?: string[] | null,
): QuoteSourceMeta[] {
  if (assetClass === 'unmatched') return []
  const list = sourcesForClass(assetClass).filter((s) => sourceApiStatus(s).available)
  return applySourceOrder(list, primaryId, customOrder)
}

/** Full class catalog in failover / review order (includes unavailable). */
export function catalogSourcesOrdered(
  assetClass: AssetClass,
  primaryId?: string | null,
  customOrder?: string[] | null,
): QuoteSourceMeta[] {
  if (assetClass === 'unmatched') return []
  return applySourceOrder(sourcesForClass(assetClass), primaryId, customOrder)
}

/** Move `fromId` before `toId` in an id list (append if toId missing). */
export function reorderSourceIds(
  ids: string[],
  fromId: string,
  toId: string,
): string[] {
  if (fromId === toId) return ids
  const next = ids.filter((id) => id !== fromId)
  const toIdx = next.indexOf(toId)
  if (toIdx < 0) {
    next.push(fromId)
    return next
  }
  next.splice(toIdx, 0, fromId)
  return next
}

/**
 * Configure-modal drag result: new failover order with primary locked to #1
 * so `applySourceOrder(..., primaryId, …)` does not snap the list back.
 */
export function applyConfigureSourceDrag(
  ids: string[],
  fromId: string,
  toId: string,
): { sourceOrder: string[]; sourceId: string | null } {
  const sourceOrder = reorderSourceIds(ids, fromId, toId)
  return { sourceOrder, sourceId: sourceOrder[0] || null }
}

/** Move one id up (-1) or down (+1) in the failover list; primary stays #1. */
export function moveSourceIdInOrder(
  ids: string[],
  fromId: string,
  direction: -1 | 1,
): { sourceOrder: string[]; sourceId: string | null } {
  const i = ids.indexOf(fromId)
  const j = i + direction
  if (i < 0 || j < 0 || j >= ids.length) {
    return { sourceOrder: ids, sourceId: ids[0] || null }
  }
  const sourceOrder = ids.slice()
  sourceOrder.splice(i, 1)
  sourceOrder.splice(j, 0, fromId)
  return { sourceOrder, sourceId: sourceOrder[0] || null }
}

function firstLive(list: QuoteSourceMeta[]): QuoteSourceMeta | undefined {
  return list.find((s) => s.liveFetch && s.liveFetch !== 'none')
}

/**
 * Auto-pick default peer source for a symbol.
 * Prefer a live-capable public feed so vs-source spreads can actually run
 * (Yahoo / Binance / OKX / Frankfurter). Fall back to top catalog entry.
 */
export function suggestSourceId(symbol: string, assetClass: AssetClass): string | null {
  if (assetClass === 'unmatched') return null
  const list = sourcesForClass(assetClass)
  if (!list.length) return null

  const base = normalizeBase(symbol)

  if (assetClass === 'crypto') {
    // JPY-quoted crypto rarely on Binance spot — prefer OKX when present
    if (base.endsWith('JPY')) {
      return list.find((s) => s.id === 'cr-okx')?.id ?? firstLive(list)?.id ?? list[0].id
    }
    return list.find((s) => s.id === 'cr-binance')?.id ?? firstLive(list)?.id ?? list[0].id
  }
  if (assetClass === 'forex') {
    // Yahoo FX mid for live peer check; ECB as secondary live
    return (
      list.find((s) => s.id === 'fx-yahoo')?.id ??
      list.find((s) => s.id === 'fx-ecb')?.id ??
      firstLive(list)?.id ??
      list[0].id
    )
  }
  if (assetClass === 'commodity') {
    if (base.startsWith('XAU') || base.includes('GOLD')) {
      return list.find((s) => s.id === 'cm-kitco-yahoo')?.id ?? firstLive(list)?.id ?? list[0].id
    }
    if (base.startsWith('XAG') || base.includes('SILVER')) {
      return list.find((s) => s.id === 'cm-kitco-yahoo')?.id ?? firstLive(list)?.id ?? list[0].id
    }
    // Prefer Yahoo-backed live over catalog-only NYMEX/ICE labels
    return list.find((s) => s.id === 'cm-kitco-yahoo')?.id ?? firstLive(list)?.id ?? list[0].id
  }
  if (assetClass === 'equity') {
    // Prefer exchange-labeled live peers (Yahoo-backed) over aggregator-only labels
    return (
      list.find((s) => s.id === 'eq-nasdaq')?.id ??
      list.find((s) => s.id === 'eq-yahoo')?.id ??
      firstLive(list)?.id ??
      list[0].id
    )
  }
  if (assetClass === 'index') {
    return list.find((s) => s.id === 'ix-yahoo')?.id ?? firstLive(list)?.id ?? list[0].id
  }
  return firstLive(list)?.id ?? list[0].id
}

function normalizeBase(symbol: string): string {
  return symbol
    .trim()
    .toUpperCase()
    .replace(/^#/, '')
    .replace(/[_/\s\-]+/g, '')
    .replace(/(\.CASH|\.SPOT|\.PRO|\.RAW|\.US|\.HK|\.C|\+|\#)$/i, '')
}

export function kindLabel(kind: QuoteSourceMeta['kind'], zh: boolean): string {
  const m = {
    exchange: { en: 'Exchange', zh: '交易所' },
    broker: { en: 'Broker', zh: '券商' },
    lp: { en: 'LP / ECN', zh: 'LP / ECN' },
    data_vendor: { en: 'Data vendor', zh: '數據商' },
    aggregator: { en: 'Aggregator', zh: '聚合商' },
  } as const
  return zh ? m[kind].zh : m[kind].en
}
