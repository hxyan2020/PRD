/**
 * Market price time must use the same YYYY-MM-DD HH:mm:ss SGT stamp as 我方 price time.
 */
import assert from 'node:assert/strict'
import {
  formatMarketPriceTime,
  formatPriceTime,
  formatSgtStamp,
  priceTimeToMs,
} from '../src/engine/priceAlarm/parseQuoteApi.ts'

const ms = Date.UTC(2026, 11, 8, 21, 0, 0) // 2026-12-09 05:00 SGT
const stamp = formatSgtStamp(ms)
assert.match(stamp, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} SGT$/)
assert.equal(formatMarketPriceTime(ms), stamp)
assert.equal(formatMarketPriceTime(null), '—')
assert.equal(formatMarketPriceTime(Number.NaN), '—')

// Our feed digits (UTC+2 wall) → same SGT shape
const our = formatPriceTime(20261209050000)
assert.match(our, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} SGT$/)
const ourMs = priceTimeToMs(20261209050000)
assert.ok(ourMs != null)
assert.equal(formatMarketPriceTime(ourMs), our)

// Reject locale DD/MM shapes
assert.doesNotMatch(formatMarketPriceTime(ms), /^\d{2}\/\d{2}\/\d{4}/)

console.log('market-ptime-sgt-selftest: ok')
console.log({ stamp, our })
