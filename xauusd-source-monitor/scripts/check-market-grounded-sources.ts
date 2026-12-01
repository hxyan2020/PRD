/**
 * Market / morning report must quote only sources used for each entry, and
 * those cites must be relevant to the bullet text (no catalog padding).
 * Run: npx tsx scripts/check-market-grounded-sources.ts
 */
import {
  sourceRelevantToBullet,
  pointSources,
  formatDaily24hMarketAnswer,
  type MarketSnapshot,
} from '../api/lark/_lib/market.ts'
import type { ReportSource, RankedPoint } from '../src/engine/hourlyScan.ts'

const fails: string[] = []

const binance: ReportSource = {
  id: 'binance-ticker',
  captionEn: 'Binance spot',
  captionZh: 'Binance 现货',
  url: 'https://www.binance.com/en/trade/XAU_USDT',
  domain: 'binance.com',
  logoUrl: '',
  kind: 'exchange',
  health: 'ok',
  checkedAt: Date.now(),
  detail: '',
}
const reuters: ReportSource = {
  id: 'reuters-1',
  captionEn: 'Reuters gold Fed',
  captionZh: '路透 金价 美联储',
  url: 'https://www.reuters.com/markets/commodities/gold-rises-on-fed-bets-2026-03-01/',
  domain: 'reuters.com',
  logoUrl: '',
  kind: 'news',
  health: 'ok',
  checkedAt: Date.now(),
  detail: 'Gold rises on Fed bets',
}
const comex: ReportSource = {
  id: 'comex-gold',
  captionEn: 'COMEX gold futures',
  captionZh: 'COMEX 黄金期货',
  url: 'https://www.cmegroup.com/markets/metals/precious/gold.html',
  domain: 'cmegroup.com',
  logoUrl: '',
  kind: 'exchange',
  health: 'ok',
  checkedAt: Date.now(),
  detail: '',
}
const kitcoX: ReportSource = {
  id: 'kitco-x',
  captionEn: 'Kitco X feed',
  captionZh: 'Kitco X',
  url: 'https://x.com/KitcoNews',
  domain: 'x.com',
  logoUrl: '',
  kind: 'social',
  health: 'ok',
  checkedAt: Date.now(),
  detail: 'social chatter',
}

// Venue cite is relevant to a price bullet
if (
  !sourceRelevantToBullet(
    binance,
    'Binance XAU spot holds above session lows.',
    'Binance XAU 现货守住日内低点。',
  )
) {
  fails.push('binance should be relevant to price bullet')
}

// News cite relevant when caption tokens appear
if (
  !sourceRelevantToBullet(
    reuters,
    'Reuters: gold rises on Fed bets but upside capped.',
    '路透：金价因美联储预期上涨。',
  )
) {
  fails.push('reuters should be relevant when Fed/gold echoed')
}

// Unrelated social must not attach to a pure venue price bullet
if (
  sourceRelevantToBullet(
    kitcoX,
    'Binance XAU spot holds above session lows.',
    'Binance XAU 现货守住日内低点。',
  )
) {
  fails.push('kitco X must not be relevant to pure Binance price bullet')
}

const byId = new Map<string, ReportSource>([
  [binance.id, binance],
  [reuters.id, reuters],
  [comex.id, comex],
  [kitcoX.id, kitcoX],
])

const opp: RankedPoint = {
  rank: 1,
  en: 'Binance XAU spot holds above session lows.',
  zh: 'Binance XAU 现货守住日内低点。',
  sourceIds: ['binance-ticker'],
}
const risk: RankedPoint = {
  rank: 1,
  en: 'Reuters: gold rises on Fed bets but upside capped.',
  zh: '路透：金价因美联储预期上涨但上行受限。',
  sourceIds: ['reuters-1'],
}

const oppCited = pointSources(opp, byId).map((s) => s.id)
const riskCited = pointSources(risk, byId).map((s) => s.id)
if (oppCited.join(',') !== 'binance-ticker') fails.push(`opp cites=${oppCited}`)
if (riskCited.join(',') !== 'reuters-1') fails.push(`risk cites=${riskCited}`)

const snap = {
  asOf: Date.now(),
  hourly: {
    asOf: Date.now(),
    windowMinutes: 1440,
    tldr: [
      {
        rank: 1,
        en: 'Gold firmer; watch Fed headlines.',
        zh: '金价偏强；关注美联储消息。',
        // Intentionally padded — render path must still only show per-bullet chips
        sourceIds: ['binance-ticker', 'reuters-1', 'comex-gold', 'kitco-x'],
      },
    ],
    opportunity: [opp],
    risk: [risk],
    sources: [binance, reuters, comex, kitcoX],
  },
} as unknown as MarketSnapshot

const md = formatDaily24hMarketAnswer(snap, 'zh-Hans')
const beforeOpp = md.split('**✨ Opportunity**')[0] || ''
const oppBlock = md.split('**✨ Opportunity**')[1]?.split('**⚠️ Risk**')[0] || ''
const riskBlock = md.split('**⚠️ Risk**')[1]?.split('---')[0] || ''

// TL;DR has no source logos / chip dump
if (/COMEX|Kitco X|cmegroup|🔗/.test(beforeOpp.split('**📋 TL;DR**')[1] || '')) {
  fails.push('TL;DR must not dump unused source chips')
}
if (
  !oppBlock.includes('Binance') ||
  /COMEX|cmegroup|路透|Reuters/i.test(oppBlock)
) {
  fails.push('Opportunity must cite only binance, not unused catalog')
}
if (
  !/路透|Reuters/.test(riskBlock) ||
  /COMEX|cmegroup|Binance/i.test(riskBlock)
) {
  fails.push('Risk must cite only reuters, not unused catalog')
}
if (/COMEX|cmegroup|Kitco X/i.test(md)) {
  fails.push('unused catalog sources must not appear in markdown report')
}

if (fails.length) {
  console.error('FAIL', fails)
  console.error(md)
  process.exit(1)
}
console.log('PASS market-grounded-sources')
