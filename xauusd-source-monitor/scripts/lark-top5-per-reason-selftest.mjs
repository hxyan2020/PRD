/**
 * Lark immediate card: top 5 per alertReason by impact; rest → panel CTA.
 * Run: npx tsx scripts/lark-top5-per-reason-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  IMMEDIATE_ALARM_PER_REASON,
  buildImmediateBreachCard,
  selectTopImmediateBreaches,
} from '../api/lark/_lib/priceAlarmAlert.ts'

const base = {
  serverUno: 45,
  serverName: 'IV',
  thresholdPct: 5,
  bid: 1.08,
  ask: 1.09,
  apiMid: 1.085,
  marketMid: 1.086,
  priceTime: '20261208061800',
  detectedAt: Date.UTC(2026, 11, 9, 4, 41, 4),
  trigger: 'vs_source',
}

const spreads = Array.from({ length: 8 }, (_, i) => ({
  ...base,
  symbol: `SP${i}`,
  alertReason: 'spread',
  spreadPct: 5 + i, // SP7 most severe
}))
const stale = Array.from({ length: 7 }, (_, i) => ({
  ...base,
  symbol: `ST${i}`,
  alertReason: 'stale_price',
  spreadPct: i * 0.1,
}))
const noMkt = Array.from({ length: 3 }, (_, i) => ({
  ...base,
  symbol: `NM${i}`,
  alertReason: 'no_market',
  marketMid: null,
  spreadPct: 0,
}))

const all = [...spreads, ...stale, ...noMkt]
const { listed, omitted, total } = selectTopImmediateBreaches(all)
assert.equal(total, 18)
assert.equal(listed.filter((b) => b.alertReason === 'spread').length, 5)
assert.equal(listed.filter((b) => b.alertReason === 'stale_price').length, 5)
assert.equal(listed.filter((b) => b.alertReason === 'no_market').length, 3)
assert.equal(omitted, 18 - 13)
assert.equal(listed.find((b) => b.alertReason === 'spread')?.symbol, 'SP7')
assert.equal(IMMEDIATE_ALARM_PER_REASON, 5)

const card = buildImmediateBreachCard(all, 'zh-Hans')
const md = JSON.stringify(card)
assert.match(md, /共 18 个异常商品/)
assert.match(md, /每类仅列影响最大的 \*\*5\*\*/)
assert.match(md, /另有 5 个未列出/)
assert.match(md, /打开价差告警面板/)
assert.match(md, /\*\*SP7\*\*/)
assert.doesNotMatch(md, /\*\*SP0\*\*/)
assert.match(card.header?.title?.content || '', /价差超阈 8/)
assert.match(card.header?.title?.content || '', /我方价格未更新 7/)

console.log('lark-top5-per-reason-selftest: ok')
