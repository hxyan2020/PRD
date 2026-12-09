/**
 * Peer market-hours calendars for Price Alarm.
 * Run: npx tsx scripts/market-hours-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  evaluatePeerSession,
  isPeerMarketClosed,
  sessionKindForAssetClass,
  sessionKindForSource,
} from '../src/engine/priceAlarm/marketHours.ts'

assert.equal(sessionKindForAssetClass('crypto'), 'always_open')
assert.equal(sessionKindForAssetClass('forex'), 'fx_week')
assert.equal(sessionKindForAssetClass('commodity'), 'cme_globex')
assert.equal(sessionKindForAssetClass('equity'), 'us_equity_rth')
assert.equal(sessionKindForSource('cr-binance', 'crypto'), 'always_open')
assert.equal(sessionKindForSource('eq-yahoo', 'equity'), 'us_equity_rth')

// Crypto never closes
assert.equal(isPeerMarketClosed('crypto', 'cr-binance', new Date('2026-12-12T12:00:00Z')), false)

// FX: Saturday UTC closed
assert.equal(
  evaluatePeerSession('fx_week', new Date('2026-12-12T12:00:00Z')).closed, // Sat
  true,
)
// FX: Wednesday UTC open
assert.equal(
  evaluatePeerSession('fx_week', new Date('2026-12-09T12:00:00Z')).closed, // Wed
  false,
)
// FX: Friday 23:00 UTC closed
assert.equal(
  evaluatePeerSession('fx_week', new Date('2026-12-11T23:30:00Z')).closed,
  true,
)
// FX: Sunday 21:00 UTC still closed; 22:30 open
assert.equal(
  evaluatePeerSession('fx_week', new Date('2026-12-13T21:00:00Z')).closed,
  true,
)
assert.equal(
  evaluatePeerSession('fx_week', new Date('2026-12-13T22:30:00Z')).closed,
  false,
)

// US equity: Wed 15:00 ET open, 17:00 ET closed, Sat closed
// 2026-12-09 20:00 UTC = 15:00 EST
assert.equal(
  evaluatePeerSession('us_equity_rth', new Date('2026-12-09T20:00:00Z')).closed,
  false,
)
assert.equal(
  evaluatePeerSession('us_equity_rth', new Date('2026-12-09T22:30:00Z')).closed, // 17:30 EST
  true,
)
assert.equal(
  evaluatePeerSession('us_equity_rth', new Date('2026-12-12T15:00:00Z')).closed, // Sat
  true,
)

// Globex: Sat closed; Mon 16:30 ET open; Mon 17:30 ET daily break
assert.equal(
  evaluatePeerSession('cme_globex', new Date('2026-12-12T12:00:00Z')).closed,
  true,
)
assert.equal(
  evaluatePeerSession('cme_globex', new Date('2026-12-07T21:30:00Z')).closed, // Mon 16:30 EST
  false,
)
assert.equal(
  evaluatePeerSession('cme_globex', new Date('2026-12-07T22:30:00Z')).closed, // Mon 17:30 EST break
  true,
)

assert.equal(isPeerMarketClosed('equity', 'eq-yahoo', new Date('2026-12-12T15:00:00Z')), true)
assert.equal(isPeerMarketClosed('equity', 'eq-yahoo', new Date('2026-12-09T20:00:00Z')), false)

console.log('market-hours-selftest: ok')
