/**
 * Monitor CSV escape + serialization.
 * Run: npx tsx scripts/monitor-csv-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  csvEscape,
  monitorCsvFilename,
  rowsToCsv,
} from '../src/engine/priceAlarm/monitorCsv.ts'

assert.equal(csvEscape('plain'), 'plain')
assert.equal(csvEscape('a,b'), '"a,b"')
assert.equal(csvEscape('say "hi"'), '"say ""hi"""')
assert.equal(csvEscape('line\nbreak'), '"line\nbreak"')

const csv = rowsToCsv(
  [
    {
      server: '1 · S1',
      symbol: 'AAPLUSD',
      bareSymbol: 'AAPLUSD',
      assetType: '247 Product',
      assetClass: '股票 / Equity',
      bid: '100',
      ask: '101',
      ourPriceTime: '2026-12-11 12:00:00',
      marketPriceTime: '',
      source: 'Nasdaq · Exchange',
      ourSpreadPct: '0.99%',
      ourMid: '100.5',
      marketMid: '',
      midSpreadPct: '',
      thresholdPct: '5.00',
      rowStatus: 'yellow',
      ourStale: 'N',
      marketStale: 'N',
      marketClosed: 'N',
      peerMidMissing: 'Y',
      sourceMissing: 'N',
      feedback: '疑似',
    },
  ],
  {
    server: 'Server',
    symbol: '商品',
    bareSymbol: '无后缀商品',
    assetType: '资产类型',
    assetClass: '资产类别',
    bid: 'BID',
    ask: 'ASK',
    ourPriceTime: '我方 PRICE TIME',
    marketPriceTime: '市场 PRICE TIME',
    source: '报价源',
    ourSpreadPct: '我方买卖价差 %',
    ourMid: '我方中间价',
    marketMid: '市场中间价',
    midSpreadPct: '中间价偏差 %',
    thresholdPct: '阈值 %',
    rowStatus: '行状态',
    ourStale: '我方价格未更新',
    marketStale: '市场价格未更新',
    marketClosed: '休市',
    peerMidMissing: '市场无报价',
    sourceMissing: '无报价源',
    feedback: '反馈',
  },
)

assert.ok(csv.startsWith('\uFEFF'), 'UTF-8 BOM for Excel')
assert.ok(csv.includes('AAPLUSD'))
assert.ok(csv.includes('247 Product'))
assert.ok(csv.includes('商品'))
assert.match(monitorCsvFilename(new Date('2026-12-11T04:05:06+08:00')), /price-alarm-monitor-.*\.csv/)

console.log(
  JSON.stringify(
    {
      ok: true,
      lines: csv.trim().split(/\r?\n/).length,
      sample: csv.split(/\r?\n/)[1],
      filename: monitorCsvFilename(new Date('2026-12-11T04:05:06Z')),
    },
    null,
    2,
  ),
)
