/**
 * 休市 must not inflate 我方价格未更新 chip (align with row yellow).
 * Run: npx tsx scripts/our-stale-closed-selftest.mjs
 */
import assert from 'node:assert/strict'
import { computeOurNotUpdatedCount } from '../src/engine/priceAlarm/scanSummary.ts'

/** Quote API priceTime digits are UTC+2 wall clock. */
function ptAt(epochMs) {
  const d = new Date(epochMs + 2 * 60 * 60 * 1000)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}`
}

const now = Date.now()
const stalePt = ptAt(now - 3 * 60 * 60 * 1000)
const freshPt = ptAt(now - 60_000)

const rows = [
  { symbol: 'AAPL', bid: 100, ask: 101, priceTime: stalePt, serverUno: 1 },
  { symbol: 'MSFT', bid: 200, ask: 201, priceTime: stalePt, serverUno: 1 },
  { symbol: 'EURUSD', bid: 1.1, ask: 1.2, priceTime: freshPt, serverUno: 1 },
]

assert.equal(
  computeOurNotUpdatedCount({
    rows: /** @type {any} */ (rows),
    live: {
      '1::AAPL': { mid: null, marketClosed: true },
      '1::MSFT': { mid: 200, marketClosed: false },
      '1::EURUSD': { mid: 1.15, marketClosed: false },
    },
    scannedAt: now,
  }),
  1,
  'only open-session stale counts',
)

assert.equal(
  computeOurNotUpdatedCount({
    rows: /** @type {any} */ (rows),
    live: {
      '1::AAPL': { mid: null, marketClosed: true },
      '1::MSFT': { mid: null, marketClosed: true },
      '1::EURUSD': { mid: null, marketClosed: true },
    },
    scannedAt: now,
  }),
  0,
  'all closed → 0',
)

assert.equal(
  computeOurNotUpdatedCount({
    rows: /** @type {any} */ (rows.slice(0, 1)),
    live: {},
    scannedAt: now,
  }),
  0,
  'live pending → skip (same as peer chips)',
)

console.log('our-stale-closed-selftest: ok')
