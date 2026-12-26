/**
 * Peer market-hours calendars + official source cites.
 * Run: npx tsx scripts/market-hours-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  SESSION_SPECS,
  evaluatePeerSession,
  formatClosedWindowTip,
  formatClosedWithSource,
  isPeerMarketClosed,
  resolveClosedWindow,
  sessionKindForAssetClass,
  sessionKindForSource,
} from '../src/engine/priceAlarm/marketHours.ts'

assert.equal(sessionKindForAssetClass('crypto'), 'always_open')
assert.equal(sessionKindForAssetClass('forex'), 'fx_week')
assert.equal(sessionKindForAssetClass('commodity'), 'cme_globex')
assert.equal(sessionKindForAssetClass('equity'), 'us_equity_rth')
assert.equal(sessionKindForSource('cr-binance', 'crypto'), 'always_open')
assert.equal(sessionKindForSource('eq-yahoo', 'equity'), 'us_equity_rth')

for (const kind of Object.keys(SESSION_SPECS)) {
  const s = SESSION_SPECS[kind]
  assert.ok(s.url.startsWith('https://'), kind + ' has https source')
  assert.ok(s.citeZh && s.citeEn, kind + ' has cite')
  assert.ok(s.scheduleZh && s.scheduleEn, kind + ' has schedule')
  assert.match(s.verifiedOn, /^\d{4}-\d{2}-\d{2}$/)
}

assert.equal(isPeerMarketClosed('crypto', 'cr-binance', new Date('2026-12-12T12:00:00Z')), false)

// FX week uses America/New_York (DST-aware), not fixed UTC.
// Sat closed
assert.equal(evaluatePeerSession('fx_week', new Date('2026-12-12T12:00:00Z')).closed, true)
// Wed 12:00 UTC = 07:00 EST → open
assert.equal(evaluatePeerSession('fx_week', new Date('2026-12-09T12:00:00Z')).closed, false)
// Fri 23:30 UTC = 18:30 EST → closed after 17:00 ET
assert.equal(evaluatePeerSession('fx_week', new Date('2026-12-11T23:30:00Z')).closed, true)
// Sun 21:00 UTC = 16:00 EST → still closed; 22:30 UTC = 17:30 EST → open
assert.equal(evaluatePeerSession('fx_week', new Date('2026-12-13T21:00:00Z')).closed, true)
assert.equal(evaluatePeerSession('fx_week', new Date('2026-12-13T22:30:00Z')).closed, false)

// US equity RTH
assert.equal(evaluatePeerSession('us_equity_rth', new Date('2026-12-09T20:00:00Z')).closed, false)
assert.equal(evaluatePeerSession('us_equity_rth', new Date('2026-12-09T22:30:00Z')).closed, true)
assert.equal(evaluatePeerSession('us_equity_rth', new Date('2026-12-12T15:00:00Z')).closed, true)

// Globex
assert.equal(evaluatePeerSession('cme_globex', new Date('2026-12-12T12:00:00Z')).closed, true)
assert.equal(evaluatePeerSession('cme_globex', new Date('2026-12-07T21:30:00Z')).closed, false)
assert.equal(evaluatePeerSession('cme_globex', new Date('2026-12-07T22:30:00Z')).closed, true)

const sat = new Date('2026-12-12T15:00:00Z')
const closedEq = evaluatePeerSession('us_equity_rth', sat)
assert.equal(closedEq.closed, true)
assert.match(formatClosedWithSource(closedEq, true), /休市 · NYSE/)
assert.match(formatClosedWithSource(closedEq, false), /Closed · NYSE/)
assert.equal(closedEq.source.url.includes('nyse.com'), true)

const eqWin = resolveClosedWindow('us_equity_rth', sat)
assert.ok(eqWin)
assert.ok(eqWin.start < sat && eqWin.end > sat)
const eqTip = formatClosedWindowTip(closedEq, sat, true)
assert.match(eqTip, /休市时段（SGT）/)
assert.match(eqTip, / SGT/)
assert.match(eqTip, /–/)
assert.match(eqTip, /NYSE/)
assert.doesNotMatch(eqTip, /UTC /)
assert.doesNotMatch(eqTip, /美东/)

const closedFx = evaluatePeerSession('fx_week', sat)
assert.match(formatClosedWithSource(closedFx, true), /FOREX\.com|FXPA/)
const fxWin = resolveClosedWindow('fx_week', sat)
assert.ok(fxWin)
assert.ok(fxWin.start < sat && fxWin.end > sat)
const fxTip = formatClosedWindowTip(closedFx, sat, false)
assert.match(fxTip, /Closed window \(SGT\)/)
assert.match(fxTip, / SGT/)
assert.doesNotMatch(fxTip, /UTC /)

const closedCm = evaluatePeerSession('cme_globex', sat)
assert.match(formatClosedWithSource(closedCm, true), /CME/)
// Daily break window Mon 17:30 ET
const breakAt = new Date('2026-12-07T22:30:00Z')
const breakWin = resolveClosedWindow('cme_globex', breakAt)
assert.ok(breakWin)
assert.equal(breakWin.end.getTime() - breakWin.start.getTime(), 60 * 60 * 1000)

console.log('market-hours-selftest: ok')
console.log('sample tip:\n' + eqTip)
console.log('cites', {
  fx: SESSION_SPECS.fx_week.citeEn,
  cme: SESSION_SPECS.cme_globex.citeEn,
  nyse: SESSION_SPECS.us_equity_rth.citeEn,
})
