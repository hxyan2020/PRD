/**
 * Score-first catalog order: live / available ahead of paid-only peers.
 * Run: npx tsx scripts/source-order-score-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  compareSourceCatalogOrder,
  sourceFailoverScore,
  sourcesForClass,
  suggestSourceId,
} from '../src/engine/priceAlarm/quoteSources.ts'

for (const ac of ['forex', 'crypto', 'commodity', 'equity', 'index']) {
  const list = sourcesForClass(/** @type {any} */ (ac))
  assert.ok(list.length >= 8, ac + ' has catalog depth')

  // Live peers must appear before every non-live peer.
  let sawNonLive = false
  for (const s of list) {
    const live = Boolean(s.liveFetch && s.liveFetch !== 'none')
    if (!live) sawNonLive = true
    else assert.equal(sawNonLive, false, ac + ' live after non-live: ' + s.id)
  }

  for (const s of list) {
    const sc = sourceFailoverScore(s)
    assert.ok(sc >= 0 && sc <= 100, s.id + ' score in 0..100, got ' + sc)
  }

  for (let i = 1; i < list.length; i++) {
    assert.ok(
      sourceFailoverScore(list[i - 1]) >= sourceFailoverScore(list[i]),
      ac + ' score non-increasing at ' + list[i].id,
    )
  }

  // Sorted copy must match sourcesForClass.
  const resorted = [...list].sort(compareSourceCatalogOrder)
  assert.deepEqual(
    resorted.map((s) => s.id),
    list.map((s) => s.id),
    ac + ' stable sort',
  )
}

assert.equal(sourcesForClass('commodity')[0].id, 'cm-kitco-yahoo')
assert.equal(sourcesForClass('index')[0].id, 'ix-yahoo')
assert.equal(sourcesForClass('equity')[0].id, 'eq-nasdaq')
assert.equal(sourcesForClass('forex')[0].id, 'fx-yahoo')
assert.equal(sourcesForClass('crypto')[0].id, 'cr-binance')

assert.equal(suggestSourceId('XAUUSD', 'commodity'), 'cm-kitco-yahoo')
assert.equal(suggestSourceId('AAPL', 'equity'), 'eq-nasdaq')
assert.equal(suggestSourceId('EURUSD', 'forex'), 'fx-yahoo')
assert.equal(suggestSourceId('BTCUSDT', 'crypto'), 'cr-binance')
assert.equal(suggestSourceId('US500', 'index'), 'ix-yahoo')

const liveEq = sourcesForClass('equity').filter((s) => s.liveFetch && s.liveFetch !== 'none')
assert.deepEqual(
  liveEq.map((s) => s.id),
  ['eq-nasdaq', 'eq-nyse', 'eq-yahoo'],
)

console.log('source-order-score-selftest: ok')
for (const ac of ['forex', 'crypto', 'commodity', 'equity', 'index']) {
  console.log(
    ac,
    sourcesForClass(/** @type {any} */ (ac))
      .slice(0, 4)
      .map((s) => s.id)
      .join(' → '),
  )
}
