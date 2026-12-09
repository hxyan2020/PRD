/**
 * Lark red anomaly labels must name 我方 vs 市场 for 无报价 / 价格未更新.
 */
import assert from 'node:assert/strict'
import { buildImmediateBreachCard } from '../api/lark/_lib/priceAlarmAlert.ts'

const base = {
  symbol: 'EURUSD',
  serverUno: 45,
  serverName: 'IV',
  spreadPct: 0.31,
  thresholdPct: 5,
  bid: 1.08,
  ask: 1.09,
  apiMid: 1.085,
  marketMid: 1.086,
  marketSourceId: 'yahoo-fx',
  marketSourceName: 'Yahoo 外汇',
  priceTime: '20261208061800',
  detectedAt: Date.UTC(2026, 11, 9, 4, 41, 4),
  trigger: 'vs_source',
}

const card = buildImmediateBreachCard(
  [
    { ...base, alertReason: 'stale_price', note: 'stale_priceTime_vs_scan' },
    { ...base, symbol: 'AUDCAD', alertReason: 'stale_market', note: 'market_priceTime_lag' },
    {
      ...base,
      symbol: 'ZZZ',
      alertReason: 'no_price',
      marketMid: null,
      bid: 0,
      ask: 0,
      apiMid: undefined,
      note: 'no_price',
    },
    {
      ...base,
      symbol: 'AAA',
      alertReason: 'no_market',
      marketMid: null,
      note: 'no_market',
    },
  ],
  'zh-Hans',
)

const md = JSON.stringify(card)
assert.match(md, /我方价格未更新/)
assert.match(md, /市场价格未更新/)
assert.match(md, /我方无报价/)
assert.match(md, /市场无报价/)
assert.doesNotMatch(md, /"价格未更新"/) // bare label without side
assert.doesNotMatch(md, /没有市场数据源/)
assert.doesNotMatch(md, /我方无价格/)

const title = card.header?.title?.content || ''
assert.match(title, /我方价格未更新/)
assert.match(title, /市场价格未更新/)
assert.match(title, /我方无报价/)
assert.match(title, /市场无报价/)
assert.match(title, / · 4$/) // mixed reasons → append total once

const single = buildImmediateBreachCard(
  Array.from({ length: 24 }, (_, i) => ({
    ...base,
    symbol: `S${i}`,
    alertReason: 'stale_price',
    note: 'stale_priceTime_vs_scan',
    spreadPct: i, // higher index = more impact
  })),
  'zh-Hans',
)
const singleTitle = single.header?.title?.content || ''
assert.equal(singleTitle, '我方价格未更新 24')
assert.doesNotMatch(singleTitle, /24 · 24/)
const singleMd = JSON.stringify(single)
assert.match(singleMd, /每类仅列影响最大的/)
assert.match(singleMd, /打开价差告警面板/)
assert.match(singleMd, /\*\*S23\*\*/) // highest impact listed
assert.match(singleMd, /\*\*S19\*\*/)
assert.doesNotMatch(singleMd, /\*\*S0\*\*/) // low impact omitted from list
assert.match(singleMd, /另有 19 个未列出/)

console.log('lark-side-labels-selftest: ok')
console.log({ title, singleTitle })
