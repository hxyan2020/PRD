/**
 * Per-symbol threshold + stale lag overrides (Review modal).
 * Run: node scripts/per-symbol-limits-selftest.mjs
 */
import assert from 'node:assert/strict'

const DEFAULT_STALE = 15

function staleLagMinutesToMs(minutes) {
  return Math.max(1, Number(minutes) || DEFAULT_STALE) * 60_000
}

function ourStaleLagMsFor(cfg, globalMinutes) {
  const m = cfg?.ourStaleLagMinutes
  if (m != null && Number.isFinite(m) && m > 0) return staleLagMinutesToMs(m)
  return staleLagMinutesToMs(globalMinutes)
}

function marketStaleLagMsFor(cfg, globalMinutes) {
  const m = cfg?.marketStaleLagMinutes
  if (m != null && Number.isFinite(m) && m > 0) return staleLagMinutesToMs(m)
  return staleLagMinutesToMs(globalMinutes)
}

function effectiveThreshold(cfg, globalPct) {
  if (cfg?.thresholdPct != null && Number.isFinite(cfg.thresholdPct)) return cfg.thresholdPct
  return globalPct
}

assert.equal(ourStaleLagMsFor({}, 15), 15 * 60_000)
assert.equal(ourStaleLagMsFor({ ourStaleLagMinutes: null }, 15), 15 * 60_000)
assert.equal(ourStaleLagMsFor({ ourStaleLagMinutes: 5 }, 15), 5 * 60_000)
assert.equal(marketStaleLagMsFor({ marketStaleLagMinutes: 30 }, 15), 30 * 60_000)
assert.equal(effectiveThreshold({ thresholdPct: null }, 5), 5)
assert.equal(effectiveThreshold({ thresholdPct: 1.25 }, 5), 1.25)
assert.equal(effectiveThreshold({}, 5), 5)

console.log('per-symbol-limits-selftest: ok')
