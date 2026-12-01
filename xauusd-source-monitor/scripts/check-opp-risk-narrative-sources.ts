/**
 * Opp/Risk must prefer news/opinion/policy over quote/kline tape.
 * Run: npx tsx scripts/check-opp-risk-narrative-sources.ts
 */
import {
  isQuoteTapeBullet,
  prioritizeNarrativePoints,
} from '../src/engine/hourlyScan.ts'

const fails: string[] = []

const dxy = {
  en: 'Yahoo DX-Y.NYB prints 104.266, a firm dollar backdrop that raises the FX opportunity cost of holding gold.',
  zh: 'Yahoo 美元指数 DX-Y.NYB 报 104.266，美元偏强推高持有黄金的汇率机会成本。',
  sourceIds: ['yahoo-dxy'],
}
const tnx = {
  en: 'Yahoo ^TNX (US 10Y) at 4.923% keeps real-rate pressure elevated.',
  zh: 'Yahoo ^TNX（美债 10 年）报 4.923%，实质利率压力偏高。',
  sourceIds: ['yahoo-tnx'],
}
const basis = {
  en: 'Binance XAUUSDT vs Kitco spot leaves a -55.0 bps futures–spot basis — wide enough to distort mid marks.',
  zh: 'Binance XAUUSDT 对 Kitco 现货期现基差为 -55.0 bps——偏宽。',
  sourceIds: ['binance-ticker', 'gold-api'],
}
const kitcoRisk = {
  en: 'Kitco / TDS: Fed hawkish pause leaves gold consolidating; near-term rebound unlikely.',
  zh: 'Kitco／道明证券：联准会鹰派暂停，金价受困，短期难有实质反弹。',
  sourceIds: ['kitco-hawkish-pause'],
}
const kitcoOpp = {
  en: 'Kitco: lower yields remain the classic support mix for non-yielding gold.',
  zh: 'Kitco：债息下行仍是无孳息黄金的经典利好组合。',
  sourceIds: ['kitco-paradox'],
}
const fed = {
  en: 'Federal Reserve press item is on the calendar feed — treat as policy context for gold rates pricing.',
  zh: '联准会新闻稿已出现在日程来源——作黄金利率定价的政策背景。',
  sourceIds: ['fed-press-item', 'fed-press-json'],
}

if (!isQuoteTapeBullet(dxy)) fails.push('DXY should be tape')
if (!isQuoteTapeBullet(tnx)) fails.push('TNX should be tape')
if (!isQuoteTapeBullet(basis)) fails.push('basis should be tape')
if (isQuoteTapeBullet(kitcoRisk)) fails.push('Kitco opinion should NOT be tape')
if (isQuoteTapeBullet(kitcoOpp)) fails.push('Kitco opp should NOT be tape')
if (isQuoteTapeBullet(fed)) fails.push('Fed policy should NOT be tape')

const ranked = prioritizeNarrativePoints([dxy, tnx, basis, kitcoRisk, kitcoOpp, fed], 1)
console.log(
  'order',
  ranked.map((p) => p.sourceIds?.[0]).join(','),
)
if (ranked.length !== 4) fails.push(`expected 3 narrative + 1 tape = 4, got ${ranked.length}`)
const tapeCount = ranked.filter(isQuoteTapeBullet).length
if (tapeCount !== 1) fails.push(`expected exactly 1 tape bullet, got ${tapeCount}`)
if (!ranked.some((p) => p.sourceIds?.includes('kitco-hawkish-pause'))) {
  fails.push('Kitco risk opinion must rank before excess tape')
}
if (!ranked.some((p) => p.sourceIds?.includes('kitco-paradox'))) {
  fails.push('Kitco opportunity opinion must be kept')
}
if (!ranked.some((p) => p.sourceIds?.includes('fed-press-item'))) {
  fails.push('Fed policy must be kept')
}
// First slots should be narrative
if (isQuoteTapeBullet(ranked[0]!)) fails.push('first bullet must be narrative, not tape')

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('PASS opp-risk-narrative-sources')
