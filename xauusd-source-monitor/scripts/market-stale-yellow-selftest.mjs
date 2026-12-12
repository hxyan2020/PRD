/**
 * 市场价格未更新 must yellow even when mid spread is under threshold.
 * Run: npx tsx scripts/market-stale-yellow-selftest.mjs
 *
 * Mirrors computeRowAlarmFlags yellow rule (kept in sync with PriceAlarmPage).
 */
import assert from 'node:assert/strict'

function rowYellowOf({
  dismissed = false,
  marketClosed = false,
  midOver = false,
  staleQuote = false,
  marketStale = false,
  sourceMissing = false,
  peerMidMissing = false,
  noMarketInternalOver = false,
}) {
  const rowRed = Boolean(!dismissed && midOver && !staleQuote && !marketStale)
  return Boolean(
    !rowRed &&
      !dismissed &&
      !marketClosed &&
      (sourceMissing || peerMidMissing || staleQuote || marketStale || noMarketInternalOver),
  )
}

assert.equal(
  rowYellowOf({ marketStale: true, midOver: false }),
  true,
  'market stale under threshold → yellow',
)
assert.equal(
  rowYellowOf({ marketStale: true, midOver: true }),
  true,
  'market stale with mid over → yellow (not red because marketStale blocks red)',
)
assert.equal(
  rowYellowOf({ marketStale: false, midOver: false }),
  false,
  'healthy → not yellow',
)
assert.equal(
  rowYellowOf({ marketStale: true, marketClosed: true }),
  false,
  'closed session skips yellow',
)

console.log(JSON.stringify({ ok: true, marketStaleYellow: true }, null, 2))
