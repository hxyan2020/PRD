/**
 * SGT hour helpers + price-alarm hourlyAutoPull defaults.
 * Run: npx tsx scripts/hourly-auto-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  formatSgtHourLabel,
  hourKeySgt,
  msUntilNextHourSgt,
} from '../src/engine/priceAlarm/hourlyAuto.ts'
import { defaultState, loadState, saveState } from '../src/engine/priceAlarm/store.ts'

const mem = new Map()
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => {
    mem.set(k, String(v))
  },
  removeItem: (k) => {
    mem.delete(k)
  },
}

const HOUR_MS = 60 * 60 * 1000

// Fixed SGT wall: 2026-12-18 09:30:00 SGT = 2026-12-18 01:30:00 UTC
const midHour = Date.parse('2026-12-18T01:30:00Z')
assert.equal(hourKeySgt(midHour), '2026-12-18T09')
const wait = msUntilNextHourSgt(midHour)
// Next SGT hour 10:00 = 02:00 UTC → ~30 min + 1s
assert.ok(wait >= 30 * 60_000 && wait <= 31 * 60_000 + 2_000, `wait=${wait}`)

// Exactly on the hour: next bucket is +1h
const onHour = Date.parse('2026-12-18T02:00:00Z') // 10:00 SGT
assert.equal(hourKeySgt(onHour), '2026-12-18T10')
const waitOn = msUntilNextHourSgt(onHour)
assert.ok(waitOn >= HOUR_MS - 5_000 && waitOn <= HOUR_MS + 5_000, `waitOn=${waitOn}`)

assert.ok(formatSgtHourLabel(onHour).includes('SGT'))

const d = defaultState()
assert.equal(d.hourlyAutoPull, true, 'default hourly auto on')

// Legacy persisted state without hourlyAutoPull → still on
mem.set(
  'cfd-desk-price-alarm-v1',
  JSON.stringify({
    ...defaultState(),
    apiUrl: 'http://192.168.1.48:57021/Quote/getSummary?ServerUno={serverUno}',
  }),
)
delete JSON.parse(mem.get('cfd-desk-price-alarm-v1')).hourlyAutoPull
mem.set(
  'cfd-desk-price-alarm-v1',
  JSON.stringify({
    apiUrl: 'http://192.168.1.48:57021/Quote/getSummary?ServerUno={serverUno}',
    crawlAllServers: true,
    crawlServerNames: [],
    globalThresholdPct: 5,
    configs: {},
    archive: [],
  }),
)
const loaded = loadState()
assert.equal(loaded.hourlyAutoPull, true, 'missing flag defaults on')
assert.ok(loaded.apiUrl.includes('Quote/getSummary'))

loaded.hourlyAutoPull = false
saveState(loaded)
const again = loadState()
assert.equal(again.hourlyAutoPull, false, 'explicit off persists')

console.log('hourly-auto-selftest: ok')
