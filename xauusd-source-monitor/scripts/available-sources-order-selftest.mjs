/**
 * availableSourcesOrdered: hide unavailable, primary-first + custom order.
 * Run: npx tsx scripts/available-sources-order-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  applyConfigureSourceDrag,
  availableSourcesOrdered,
  catalogSourcesOrdered,
  moveSourceIdInOrder,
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

// Drag primary (a) onto c → insert a before c → [b,a,c]; primary becomes b (#1).
assert.deepEqual(applyConfigureSourceDrag(['a', 'b', 'c'], 'a', 'c'), {
  sourceOrder: ['b', 'a', 'c'],
  sourceId: 'b',
})
// Drag c to top (onto a) → c becomes primary.
assert.deepEqual(applyConfigureSourceDrag(['a', 'b', 'c'], 'c', 'a'), {
  sourceOrder: ['c', 'a', 'b'],
  sourceId: 'c',
})
// After drag, catalog with primary=#1 must not snap the visible order.
{
  const { sourceOrder, sourceId } = applyConfigureSourceDrag(
    [eq[0].id, eq[1].id, eq[2].id],
    eq[0].id,
    eq[2].id,
  )
  const shown = catalogSourcesOrdered('equity', sourceId, sourceOrder).map((s) => s.id)
  assert.deepEqual(shown.slice(0, 3), sourceOrder.slice(0, 3))
  assert.equal(shown[0], sourceId)
}

assert.deepEqual(moveSourceIdInOrder(['a', 'b', 'c'], 'a', 1), {
  sourceOrder: ['b', 'a', 'c'],
  sourceId: 'b',
})
assert.deepEqual(moveSourceIdInOrder(['a', 'b', 'c'], 'c', -1), {
  sourceOrder: ['a', 'c', 'b'],
  sourceId: 'a',
})


assert.deepEqual(availableSourcesOrdered('unmatched', null), [])
console.log('available-sources-order-selftest: ok')
console.log(
  'equity order',
  availableSourcesOrdered('equity', null).map((s) => s.id).join(' → '),
)
