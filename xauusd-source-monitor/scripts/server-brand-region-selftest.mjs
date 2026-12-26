/**
 * Server↔Region↔Brand map applied onto Quote Server catalog.
 * Run: npx tsx scripts/server-brand-region-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  serverBrandOf,
  serverByUno,
  serverNameOf,
  serverRegionOf,
  QUOTE_SERVERS,
} from '../src/engine/priceAlarm/quoteServers.ts'
import { brandOf } from '../src/engine/priceAlarm/logsExport.ts'

const bybit = QUOTE_SERVERS.find((s) => s.serverName === 'MT5-BYBIT')
assert.ok(bybit)
assert.equal(bybit.brand, 'Bybit')
assert.equal(bybit.region, 'Tokyo')
assert.equal(serverBrandOf(bybit.serverUno), 'Bybit')
assert.equal(serverRegionOf(bybit.serverUno), 'Tokyo')

const au2 = QUOTE_SERVERS.find((s) => s.serverName === 'AU2')
assert.ok(au2)
assert.equal(au2.brand, 'Vantage')
assert.equal(au2.region, 'New York')

const mt5au = QUOTE_SERVERS.find((s) => s.serverName === 'MT5-AU')
assert.ok(mt5au)
assert.equal(mt5au.brand, 'Vantage')
assert.equal(mt5au.region, 'New York')

const idn = QUOTE_SERVERS.find((s) => s.serverName === 'MT5-IDN')
assert.ok(idn)
assert.equal(idn.brand, 'Vantage')
assert.equal(idn.region, 'Jakarta')

// Alias: catalog MT5-Finprime ← map MT5-FinPrime
const fin = QUOTE_SERVERS.find((s) => s.serverName === 'MT5-Finprime')
assert.ok(fin)
assert.equal(fin.brand, 'FinPrime')
assert.equal(fin.region, 'London')

// Alias: BHS ← BHS1 mapping
const bhs = QUOTE_SERVERS.find((s) => s.serverName === 'BHS')
assert.ok(bhs)
assert.equal(bhs.brand, 'Infinox')
assert.equal(bhs.region, 'London')

// brandOf prefers mapped brand over raw serverName
assert.equal(brandOf('MT5-BYBIT', bybit.serverUno), 'Bybit')
assert.equal(brandOf('AU2', au2.serverUno), 'Vantage')

// Unmapped server keeps name fallback
const unknownUno = 2
assert.equal(serverNameOf(unknownUno), 'AU')
assert.equal(serverBrandOf(unknownUno), '')
assert.equal(brandOf('AU', unknownUno), 'AU')

assert.ok(QUOTE_SERVERS.filter((s) => s.brand).length >= 20)

console.log('server-brand-region-selftest: ok')
console.log(
  'mapped',
  QUOTE_SERVERS.filter((s) => s.brand).length,
  '/',
  QUOTE_SERVERS.length,
)
