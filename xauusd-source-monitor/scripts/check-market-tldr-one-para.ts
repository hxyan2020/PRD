/**
 * TL;DR must be one flowing paragraph: opp+risk summary, no beat labels, no price dump.
 * Run: npx tsx scripts/check-market-tldr-one-para.ts
 */
import { buildOneLineTldr } from '../src/engine/hourlyScan.ts'
import {
  formatDaily24hMarketAnswer,
  normalizeDailyTldrParagraph,
  type MarketSnapshot,
} from '../api/lark/_lib/market.ts'
import type { RankedPoint, ReportSource } from '../src/engine/hourlyScan.ts'

const fails: string[] = []

const opportunity: RankedPoint[] = [
  {
    rank: 1,
    en: 'Kitco: lower yields and a softer dollar still support non-yielding gold; dips toward 3900 remain long-term buys.',
    zh: 'Kitco：债息下行与美元走软仍支撑无息黄金，回撤至 3900 附近仍可视为长线买点。',
    sourceIds: ['kitco'],
  },
]
const risk: RankedPoint[] = [
  {
    rank: 1,
    en: 'Binance XAUUSDT vs Kitco spot basis near -54 bps may signal tape dislocation.',
    zh: 'Binance XAUUSDT 与 Kitco 现货基差约 -54 bps，或暗示盘口错位。',
    sourceIds: ['binance-ticker'],
  },
]

const built = buildOneLineTldr({
  dxy: 104.39,
  tnx: 4.92,
  venuePx: 3645.74,
  venueLabel: 'binance',
  spotLive: 3665.47,
  opportunity,
  risk,
})
const en = built[0]?.en || ''
const zh = built[0]?.zh || ''
console.log('en', en)
console.log('zh', zh)

if (/\n/.test(en) || /\n/.test(zh)) fails.push('newline in tldr')
for (const label of ['Live:', 'Trend:', 'Event:', 'Watch:', '即时：', '走势：', '事件：', '关注：']) {
  if (en.includes(label) || zh.includes(label)) fails.push(`label ${label}`)
}
if (/\b3645\.74\b/.test(en + zh) || /104\.39/.test(en + zh) || /4\.92/.test(en + zh)) {
  fails.push('price dump leaked into tldr')
}
if (!/Kitco|债息|美元|黄金/.test(zh)) fails.push('missing opportunity gist')
if (!/风险|基差|错位/.test(zh)) fails.push('missing risk gist')

const kitco: ReportSource = {
  id: 'kitco',
  captionEn: 'Kitco',
  captionZh: 'Kitco',
  url: 'https://www.kitco.com/news/article/2026-10-30/example',
  domain: 'kitco.com',
  logoUrl: '',
  kind: 'news',
  health: 'ok',
  checkedAt: Date.now(),
  detail: '',
}
const binance: ReportSource = {
  id: 'binance-ticker',
  captionEn: 'Binance',
  captionZh: 'Binance',
  url: 'https://www.binance.com/en/trade/XAU_USDT',
  domain: 'binance.com',
  logoUrl: '',
  kind: 'exchange',
  health: 'ok',
  checkedAt: Date.now(),
  detail: '',
}

const legacyLabeled =
  '即时：Binance 金 3645.74 · 现货 3665.47 · 美元指数 104.39 · 10Y 4.92%。 走势：基差 -53.8。 事件：Kitco 建设性观点。 关注：继续盯 DXY。'

const snap = {
  asOf: Date.now(),
  binance: { last: 3645.74 },
  spot: { last: 3665.47 },
  notes: [],
  sources: [],
  fetchedAt: Date.now(),
  hourly: {
    asOf: Date.now(),
    windowMinutes: 1440,
    tldr: [{ rank: 1, en: legacyLabeled, zh: legacyLabeled, sourceIds: [] }],
    opportunity,
    risk,
    sources: [kitco, binance],
  },
} as unknown as MarketSnapshot

const para = normalizeDailyTldrParagraph(snap, 'zh-Hans')
console.log('normalized', para)
if (/即时：|走势：|事件：|关注：/.test(para)) fails.push('normalized kept beat labels')
if (/3645|3665|104\.39|4\.92/.test(para)) fails.push('normalized kept prices')
if (/^\s*。/.test(para) || /。\s*基差/.test(para)) fails.push('normalized looks like stripped legacy fragments')
if (!/Kitco/.test(para) || !/风险/.test(para)) fails.push('normalized missing woven opp+risk')
if (!/债息|美元|黄金|买点/.test(para)) fails.push('normalized missing opportunity gist')
if (!/基差|错位/.test(para)) fails.push('normalized missing risk gist')

const md = formatDaily24hMarketAnswer(snap, 'zh-Hans')
const tldrBlock = md.split('**📋 TL;DR**')[1]?.split('**✨ Opportunity**')[0] || ''
console.log('card_tldr', tldrBlock.trim().slice(0, 300))
if (/即时：|走势：/.test(tldrBlock)) fails.push('card tldr has labels')
if (/3645\.74/.test(tldrBlock)) fails.push('card tldr repeats binance print')
if (!/风险/.test(tldrBlock) || !/Kitco/.test(tldrBlock)) fails.push('card tldr missing woven summary')

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('PASS market-tldr-one-para')
