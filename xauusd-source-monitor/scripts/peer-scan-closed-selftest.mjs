/**
 * 休市 peers must not inflate 市场无报价 / 市场价格未更新 chips.
 * Run: npx tsx scripts/peer-scan-closed-selftest.mjs
 */
import assert from 'node:assert/strict'
import { computePeerScanStats } from '../src/engine/priceAlarm/scanSummary.ts'

const now = Date.now()
const freshPt = new Date(now).toISOString().replace('T', ' ').slice(0, 19)
const rows = [
  { symbol: 'AAPL', bid: 100, ask: 101, priceTime: freshPt, serverUno: 1 },
  { symbol: 'MSFT', bid: 200, ask: 201, priceTime: freshPt, serverUno: 1 },
  { symbol: 'EURUSD', bid: 1.1, ask: 1.2, priceTime: freshPt, serverUno: 1 },
]

const live = {
  '1::AAPL': { mid: null, marketClosed: true },
  '1::MSFT': { mid: null, marketClosed: false },
  '1::EURUSD': { mid: 1.15, marketPriceTimeMs: now, marketClosed: false },
}

const stats = computePeerScanStats({
  rows: /** @type {any} */ (rows),
  live,
  scannedAt: Date.now(),
})

assert.equal(stats.peerNoPriceCount, 1, 'only open missing mid counts')

const allClosed = computePeerScanStats({
  rows: /** @type {any} */ (rows),
  live: {
    '1::AAPL': { mid: null, marketClosed: true },
    '1::MSFT': { mid: null, marketClosed: true },
    '1::EURUSD': { mid: null, marketClosed: true },
  },
  scannedAt: Date.now(),
})
assert.equal(allClosed.peerNoPriceCount, 0)
assert.equal(allClosed.peerNotUpdatedCount, 0)

const closedStale = computePeerScanStats({
  rows: /** @type {any} */ (rows.slice(0, 1)),
  live: {
    '1::AAPL': {
      mid: 100,
      marketPriceTimeMs: now - 3 * 60 * 60 * 1000,
      marketClosed: true,
    },
  },
  scannedAt: now,
})
assert.equal(closedStale.peerNoPriceCount, 0)
assert.equal(closedStale.peerNotUpdatedCount, 0, 'closed not counted as market stale')

console.log('peer-scan-closed-selftest: ok')
