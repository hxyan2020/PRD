/**
 * Unavailable peer sources expose a concrete reason code.
 * Run: npx tsx scripts/unavail-reason-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  findSource,
  sourceApiStatus,
  sourceUnavailableCode,
} from '../src/engine/priceAlarm/quoteSources.ts'

const lmax = findSource('fx-lmax')
const yahoo = findSource('fx-yahoo')
const bloomberg = findSource('fx-bloomberg')
const currenex = findSource('fx-currenex')

assert.ok(lmax)
assert.equal(sourceApiStatus(yahoo).available, true)
assert.equal(sourceUnavailableCode(yahoo), null)

assert.equal(sourceApiStatus(lmax).available, false)
assert.equal(sourceUnavailableCode(lmax), 'membership') // Institutional / membership

assert.equal(sourceApiStatus(bloomberg).available, false)
assert.equal(sourceUnavailableCode(bloomberg), 'paid_subscription')

assert.equal(sourceApiStatus(currenex).available, false)
assert.equal(sourceUnavailableCode(currenex), 'membership') // Volume / tiered

assert.equal(sourceUnavailableCode(null), 'no_public_api')

console.log('unavail-reason-selftest: ok', {
  lmax: sourceUnavailableCode(lmax),
  bloomberg: sourceUnavailableCode(bloomberg),
  currenex: sourceUnavailableCode(currenex),
})
