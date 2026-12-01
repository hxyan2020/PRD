import {
  dailySourceHyperlinks,
  formatDaily24hMarketAnswer,
  dailyExpandedSources,
  partitionDailySources,
  DAILY_REPORT_SECTIONS,
  type MarketSnapshot,
} from '../api/lark/_lib/market.ts'
import type { ReportSource } from '../src/engine/hourlyScan.ts'

const links = dailySourceHyperlinks()
const labels = [
  'Binance K线','OKX K线','Bitget','Kitco','Yahoo GC','Yahoo DXY','Yahoo 10Y','Fed','FRED',
  'Reuters','Bloomberg','CNBC Gold','MarketWatch','Investing','FT','WSJ','COMEX','LBMA','WGC','CoinDesk','Kitco X','Kitco News',
]
const hit = labels.filter((l) => links.includes(l))
console.log('fixed_link_count_labels', hit.length, '/', labels.length)
console.log('sections', DAILY_REPORT_SECTIONS.length, DAILY_REPORT_SECTIONS.join(','))

const binance: ReportSource = {
  id: 'binance-kline',
  captionEn: 'Binance K线',
  captionZh: 'Binance K线',
  url: 'https://www.binance.com/en/trade/XAU_USDT',
  domain: 'binance.com',
  logoUrl: '',
  kind: 'exchange',
  health: 'ok',
  checkedAt: Date.now(),
  detail: '',
}
const reuters: ReportSource = {
  id: 'reuters-markets',
  captionEn: 'Reuters',
  captionZh: 'Reuters',
  url: 'https://www.reuters.com/markets/commodities/gold-rises-on-fed-bets-2026-03-01/',
  domain: 'reuters.com',
  logoUrl: '',
  kind: 'news',
  health: 'ok',
  checkedAt: Date.now(),
  detail: 'Gold rises on Fed bets',
}
const unusedComex: ReportSource = {
  id: 'comex-gold',
  captionEn: 'COMEX',
  captionZh: 'COMEX',
  url: 'https://www.cmegroup.com/markets/metals/precious/gold.html',
  domain: 'cmegroup.com',
  logoUrl: '',
  kind: 'exchange',
  health: 'ok',
  checkedAt: Date.now(),
  detail: '',
}

const snap = {
  asOf: Date.now(),
  hourly: {
    asOf: Date.now(),
    windowMinutes: 1440,
    tldr: [
      {
        rank: 1,
        en: 'Gold firmer as dollar softens.',
        zh: '金价走强，美元走弱。',
        sourceIds: ['binance-kline'],
      },
    ],
    opportunity: [
      {
        rank: 1,
        en: 'Binance XAU spot holds above session lows.',
        zh: 'Binance XAU 现货守住日内低点。',
        sourceIds: ['binance-kline'],
      },
    ],
    risk: [
      {
        rank: 1,
        en: 'Reuters: gold rises on Fed bets but upside capped.',
        zh: '路透：金价因美联储预期上涨但上行受限。',
        sourceIds: ['reuters-markets'],
      },
    ],
    sources: [binance, reuters, unusedComex] as ReportSource[],
  },
} as unknown as MarketSnapshot

const md = formatDaily24hMarketAnswer(snap, 'zh-Hans')
console.log('has_sources_section', md.includes('**📚 数据来源**'))
const oppBlock = md.split('**✨ Opportunity**')[1]?.split('**⚠️ Risk**')[0] || ''
const riskBlock = md.split('**⚠️ Risk**')[1]?.split('---')[0] || ''
console.log('has_reuters_in_risk', /路透|Reuters/.test(riskBlock))
console.log('has_binance_in_opp', oppBlock.includes('Binance'))
console.log('has_comex_unused', md.includes('COMEX') || md.includes('cmegroup'))
console.log('tldr_one_para', !md.split('**📋 TL;DR**')[1]?.split('**✨ Opportunity**')[0]?.includes('•'))

const expanded = dailyExpandedSources([binance], snap.hourly!.sources, 24)
const parts = partitionDailySources(expanded)
console.log('expanded_ids', expanded.map((s) => s.id).join(','))
console.log(
  'partition',
  parts.opportunity.map((s) => s.id).join(','),
  '|',
  parts.risk.map((s) => s.id).join(','),
)

const ok =
  hit.length >= 18 &&
  !md.includes('**📚 数据来源**') &&
  md.includes('**✨ Opportunity**') &&
  // Grounded: cite only sources attached to bullets — never unused catalog (COMEX).
  oppBlock.includes('Binance') &&
  !/路透|Reuters/.test(oppBlock) &&
  !/COMEX|cmegroup/i.test(oppBlock) &&
  /路透|Reuters/.test(riskBlock) &&
  !/COMEX|cmegroup/i.test(riskBlock) &&
  !/COMEX|cmegroup/i.test(md) &&
  expanded.some((s) => s.id === 'binance-kline') &&
  expanded.some((s) => s.id === 'reuters-markets') &&
  parts.opportunity.some((s) => s.id === 'binance-kline') &&
  parts.risk.some((s) => s.id === 'reuters-markets') &&
  DAILY_REPORT_SECTIONS.length === 6 &&
  !DAILY_REPORT_SECTIONS.includes('sources')
if (!ok) {
  console.error('FAIL')
  console.error(md)
  process.exit(1)
}
console.log('PASS')
