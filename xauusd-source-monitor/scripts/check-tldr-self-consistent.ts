/**
 * TL;DR must not claim both dollar soft and dollar strong (or conflicting yields).
 * Run: npx tsx scripts/check-tldr-self-consistent.ts
 */
import {
  buildOneLineTldr,
  reconcileTldrMacroConsistency,
  resolveTldrMacroStance,
  type RankedPoint,
} from '../src/engine/hourlyScan.ts'
import {
  normalizeDailyTldrParagraph,
  type MarketSnapshot,
} from '../api/lark/_lib/market.ts'

const fails: string[] = []

const contradictory =
  '黄金市场目前面临混合局面，债息下行和美元走软提供支撑，而美元强势和高企的实际利率则对 XAUUSD 造成风险。'

const fixed = reconcileTldrMacroConsistency(contradictory, {
  dxy: 104.34,
  tnx: 4.92,
  opportunityTexts: ['美元走软为黄金提供经典支撑'],
  riskTexts: ['美元强势背景下，Yahoo 美元指数报 104.340'],
})
console.log('reconciled', fixed)
if (/美元走软/.test(fixed) && /美元强势/.test(fixed)) {
  fails.push('still has both 走软 and 强势')
}
if (!/美元强势|实际利率/.test(fixed)) fails.push('dropped the live-strong side')
if (/美元走软/.test(fixed)) fails.push('kept soft dollar against DXY≥103')

const stance = resolveTldrMacroStance({
  dxy: 104.34,
  opportunityTexts: ['美元走软'],
  riskTexts: ['美元强势 DXY 104.3'],
})
if (stance.dollar !== 'strong') fails.push(`stance=${stance.dollar}`)

const opportunity: RankedPoint[] = [
  {
    rank: 1,
    en: 'Softer dollar and lower yields remain a classic support mix for non-yielding gold.',
    zh: '美元走软与债息下行仍是无息黄金的经典支撑组合。',
    sourceIds: ['kitco'],
  },
  {
    rank: 2,
    en: 'Kitco spot holds constructive as yields ease.',
    zh: '债息下行支撑黄金价格，Kitco 现货偏建设性。',
    sourceIds: ['kitco'],
  },
]
const risk: RankedPoint[] = [
  {
    rank: 1,
    en: 'Strong dollar backdrop with DXY near 104.34 raises the opportunity cost of holding gold.',
    zh: '美元强势背景下，Yahoo 美元指数报 104.340，提高持有黄金的机会成本。',
    sourceIds: ['yahoo-dxy'],
  },
  {
    rank: 2,
    en: 'Elevated real rates keep pressure on XAUUSD.',
    zh: '高企的实际利率对 XAUUSD 构成风险。',
    sourceIds: ['yahoo-tnx'],
  },
]

const built = buildOneLineTldr({
  dxy: 104.34,
  tnx: 4.92,
  venuePx: 3652,
  venueLabel: 'binance',
  spotLive: 3670,
  opportunity,
  risk,
})
const zh = built[0]?.zh || ''
const en = built[0]?.en || ''
console.log('built_zh', zh)
console.log('built_en', en)
if (/美元走软/.test(zh) && /美元强势/.test(zh)) fails.push('built zh both polarities')
if (/softer\s+dollar|weak(?:er|ening)?\s+dollar/i.test(en) && /strong(?:er)?\s+dollar|dollar\s+strength/i.test(en)) {
  fails.push('built en both polarities')
}
if (!/美元强势|实际利率/.test(zh)) fails.push('built zh lost strong-dollar risk')
if (!/债息/.test(zh)) fails.push('built zh should keep non-conflicting 债息 opportunity')
if (/^风险方面/.test(zh.trim())) fails.push('built zh dropped opportunity side entirely')

const snap = {
  asOf: Date.now(),
  notes: [],
  sources: [],
  fetchedAt: Date.now(),
  hourly: {
    asOf: Date.now(),
    windowMinutes: 1440,
    tldr: [{ rank: 1, en: contradictory, zh: contradictory, sourceIds: [] }],
    opportunity,
    risk,
    sources: [
      {
        id: 'yahoo-dxy',
        captionEn: 'DXY 104.34',
        captionZh: '美元指数 104.34',
        url: 'https://finance.yahoo.com/quote/DX-Y.NYB',
        domain: 'yahoo.com',
        logoUrl: '',
        kind: 'price',
        health: 'ok',
        checkedAt: Date.now(),
        detail: '',
      },
    ],
  },
} as unknown as MarketSnapshot

const para = normalizeDailyTldrParagraph(snap, 'zh-Hans')
console.log('normalized', para)
if (/美元走软/.test(para) && /美元强势/.test(para)) fails.push('normalized both polarities')
if (/美元走软/.test(para)) fails.push('normalized kept soft vs DXY 104')

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('PASS tldr-self-consistent')
