/**
 * availableSourcesOrdered: hide unavailable, primary-first + custom order.
 * Run: npx tsx scripts/available-sources-order-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  availableSourcesOrdered,
  catalogSourcesOrdered,
  reorderSourceIds,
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

const customIds = [eq[2].id, eq[0].id, eq[1].id]
const custom = availableSourcesOrdered('equity', null, customIds)
assert.equal(custom[0].id, eq[2].id)
assert.equal(custom[1].id, eq[0].id)
const customPrimary = availableSourcesOrdered('equity', eq[1].id, customIds)
assert.equal(customPrimary[0].id, eq[1].id)
assert.equal(customPrimary[1].id, eq[2].id)

const cat = catalogSourcesOrdered('equity', null, [eq[2].id])
assert.equal(cat[0].id, eq[2].id)
assert.equal(cat.length, sourcesForClass('equity').length)

assert.deepEqual(
  reorderSourceIds(['a', 'b', 'c'], 'c', 'a'),
  ['c', 'a', 'b'],
)

assert.deepEqual(availableSourcesOrdered('unmatched', null), [])
console.log('available-sources-order-selftest: ok')
console.log(
  'equity order',
  availableSourcesOrdered('equity', null).map((s) => s.id).join(' → '),
)
