/**
 * availableSourcesOrdered: hide unavailable, primary-first order.
 * Run: npx tsx scripts/available-sources-order-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  availableSourcesOrdered,
  sourceApiStatus,
  sourcesForClass,
} from '../src/engine/priceAlarm/quoteSources.ts'

for (const ac of ['forex', 'crypto', 'commodity', 'equity', 'index']) {
  const all = sourcesForClass(/** @type {any} */ (ac))
  const avail = availableSourcesOrdered(/** @type {any} */ (ac), null)
  assert.ok(avail.length > 0, ac + ' has available')
  assert.ok(
    avail.every((s) => sourceApiStatus(s).available),
    ac + ' all available',
  )
  assert.ok(avail.length <= all.length, ac + ' available subset of catalog')
  const unavailable = all.filter((s) => !sourceApiStatus(s).available)
  for (const u of unavailable) {
    assert.ok(!avail.some((s) => s.id === u.id), 'hides ' + u.id)
  }
}

const eq = availableSourcesOrdered('equity', null)
const primary = eq[Math.min(1, eq.length - 1)]
const reordered = availableSourcesOrdered('equity', primary.id)
assert.equal(reordered[0].id, primary.id)
assert.equal(reordered.length, eq.length)

assert.deepEqual(availableSourcesOrdered('unmatched', null), [])
console.log('available-sources-order-selftest: ok')
console.log(
  'equity order',
  availableSourcesOrdered('equity', null).map((s) => s.id).join(' → '),
)
