/**
 * Reload must not restore live monitor rows or trigger peer fetch via lastLiveAt.
 * Run: npx tsx scripts/no-autoload-monitor-selftest.mjs
 */
import assert from 'node:assert/strict'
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

const KEY = 'cfd-desk-price-alarm-v1'

// Simulate an older persisted snapshot that still has lastLive (pre-fix clients).
mem.set(
  KEY,
  JSON.stringify({
    ...defaultState(),
    apiUrl: 'https://example.test/quote',
    globalThresholdPct: 3,
    lastLive: [
      {
        symbol: 'EURUSD',
        bid: 1.1,
        ask: 1.2,
        priceTime: Date.now(),
        serverUno: 1,
      },
    ],
    lastLiveAt: 1_700_000_000_000,
    lastScanSummary: { scannedAt: 1_700_000_000_000, serversOk: 1, serversFail: 0, rowCount: 1 },
    lastServerResults: [{ serverUno: 1, serverName: 'demo', ok: true, rowCount: 1 }],
    staleAlarm: true,
    configs: {
      EURUSD: {
        symbol: 'EURUSD',
        assetClass: 'forex',
        sourceId: 'fx-yahoo',
        thresholdPct: null,
        notes: '',
        alarmDismissed: false,
        needsReview: false,
      },
    },
  }),
)

const loaded = loadState()
assert.equal(loaded.lastLive, null, 'reload clears lastLive')
assert.equal(loaded.lastLiveAt, null, 'reload clears lastLiveAt')
assert.equal(loaded.lastScanSummary, null, 'reload clears scan summary')
assert.deepEqual(loaded.lastServerResults, [])
assert.equal(loaded.staleAlarm, false)
assert.equal(loaded.globalThresholdPct, 3, 'settings still restored')
assert.ok(loaded.configs.EURUSD, 'configs still restored')
assert.equal(loaded.apiUrl, 'https://example.test/quote')

// In-session state with live rows — save must not persist them.
const liveSession = {
  ...loaded,
  lastLive: [
    {
      symbol: 'EURUSD',
      bid: 1.1,
      ask: 1.2,
      priceTime: Date.now(),
      serverUno: 1,
      baseSymbol: 'EURUSD',
    },
  ],
  lastLiveAt: Date.now(),
  lastScanSummary: { scannedAt: Date.now(), serversOk: 1, serversFail: 0, rowCount: 1 },
  lastServerResults: [{ serverUno: 1, serverName: 'demo', ok: true, rowCount: 1, error: null }],
  staleAlarm: true,
}
saveState(liveSession)
const raw = JSON.parse(mem.get(KEY))
assert.equal(raw.lastLive, null, 'save strips lastLive')
assert.equal(raw.lastLiveAt, null, 'save strips lastLiveAt')
assert.equal(raw.lastScanSummary, null)
assert.deepEqual(raw.lastServerResults, [])
assert.equal(raw.staleAlarm, false)
assert.equal(raw.globalThresholdPct, 3)

// Second load still empty monitor.
const reloaded = loadState()
assert.equal(reloaded.lastLive, null)
assert.equal(reloaded.lastLiveAt, null)

console.log('no-autoload-monitor-selftest: ok')
