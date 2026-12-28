/**
 * hideClosed filter: marketClosed rows drop when flag is on.
 * Mirrors PriceAlarmPage filtered() closed branch via computeRowAlarmFlags rules.
 * Run: npx tsx scripts/hide-closed-filter-selftest.mjs
 */
import assert from 'node:assert/strict'
import { isPeerMarketClosed } from '../src/engine/priceAlarm/marketHours.ts'

/** Same closed predicate as computeRowAlarmFlags (simplified). */
function rowHidden(opts) {
  const { hideClosed, ac, peerId, marketClosedLive, scanAt } = opts
  if (!hideClosed) return false
  if (ac === 'unmatched') return false
  const marketClosed =
    Boolean(marketClosedLive) || isPeerMarketClosed(ac, peerId, scanAt)
  return marketClosed
}

// Wed 2026-12-09 14:53 SGT = 06:53 UTC → US equity RTH closed
const scanAt = Date.parse('2026-12-09T06:53:27Z')

assert.equal(
  rowHidden({
    hideClosed: true,
    ac: 'equity',
    peerId: 'yahoo',
    marketClosedLive: true,
    scanAt,
  }),
  true,
  'live closed + hide on → hide',
)

assert.equal(
  rowHidden({
    hideClosed: false,
    ac: 'equity',
    peerId: 'yahoo',
    marketClosedLive: true,
    scanAt,
  }),
  false,
  'uncheck → show closed',
)

assert.equal(
  rowHidden({
    hideClosed: true,
    ac: 'fx',
    peerId: 'fxcm',
    marketClosedLive: false,
    scanAt,
  }),
  false,
  'open FX midweek → keep',
)

assert.equal(
  rowHidden({
    hideClosed: true,
    ac: 'unmatched',
    peerId: null,
    marketClosedLive: false,
    scanAt,
  }),
  false,
  'unmatched never treated as closed hide',
)

console.log('hide-closed-filter-selftest: ok')
