/**
 * Region / brand filter options come from the ops map catalog.
 * Run: npx tsx scripts/region-brand-filter-opts-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  catalogServerBrands,
  catalogServerRegions,
  serverBrandOf,
  serverRegionOf,
} from '../src/engine/priceAlarm/quoteServers.ts'

const brands = catalogServerBrands()
const regions = catalogServerRegions()

assert.deepEqual(brands, ['AIFO', 'ASIC', 'Bybit', 'FCA', 'FinPrime', 'Infinox', 'Vantage'])
assert.deepEqual(regions, ['Hong Kong', 'Jakarta', 'London', 'New York', 'Tokyo'])

assert.equal(serverBrandOf(null, 'MT5-BYBIT'), 'Bybit')
assert.equal(serverRegionOf(null, 'MT5-BYBIT'), 'Tokyo')
assert.equal(serverBrandOf(null, 'AU2'), 'Vantage')
assert.equal(serverRegionOf(null, 'AU2'), 'New York')

console.log('region-brand-filter-opts-selftest: ok')
console.log('brands', brands.join(', '))
console.log('regions', regions.join(', '))
