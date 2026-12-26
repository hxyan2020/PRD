/**
 * Spread-aware peer failover pick + compared-sources line.
 * Run: node scripts/source-failover-selftest.mjs
 */
import assert from 'node:assert/strict'

function resolveFailoverPick(compared, primaryId, underThresholdHit) {
  if (underThresholdHit && underThresholdHit.mid != null) {
    return {
      usedSourceId: underThresholdHit.sourceId,
      underThreshold: true,
      mid: underThresholdHit.mid,
      attempt: underThresholdHit,
    }
  }
  let best = null
  for (const a of compared) {
    if (a.mid == null || !Number.isFinite(a.mid) || !(a.mid > 0)) continue
    if (
      !best ||
      (a.spreadPct != null &&
        Number.isFinite(a.spreadPct) &&
        (best.spreadPct == null ||
          !Number.isFinite(best.spreadPct) ||
          a.spreadPct < best.spreadPct))
    ) {
      best = a
    }
  }
  if (best) {
    return {
      usedSourceId: best.sourceId,
      underThreshold: false,
      mid: best.mid,
      attempt: best,
    }
  }
  return { usedSourceId: primaryId, underThreshold: false, mid: null, attempt: null }
}

function fmtPct(n) {
  return `${n.toFixed(2)}%`
}

function formatComparedSourcesLine(compared, fallbackLabel) {
  if (!compared?.length) {
    return fallbackLabel?.trim() ? `报价源 ${fallbackLabel.trim()}` : '报价源 —'
  }
  const parts = compared.map((c) => {
    const label = (c.name || c.sourceId || '—').trim() || '—'
    if (c.mid != null && Number.isFinite(c.mid) && c.mid > 0) {
      if (c.spreadPct != null && Number.isFinite(c.spreadPct)) {
        return `${label} ${fmtPct(c.spreadPct)}`
      }
      return `${label} mid ${c.mid}`
    }
    const err = (c.error || '').trim()
    if (err) {
      const short = err.length > 24 ? `${err.slice(0, 24)}…` : err
      return `${label} 无价（${short}）`
    }
    return `${label} 无价`
  })
  return `比对源 ${parts.join(' → ')}`
}

// Sequential: first under-threshold wins (even if later has lower spread)
const under = { sourceId: 'b', mid: 100, spreadPct: 0.4 }
const pickOk = resolveFailoverPick(
  [
    { sourceId: 'a', mid: 120, spreadPct: 8 },
    under,
    { sourceId: 'c', mid: 100.1, spreadPct: 0.1 },
  ],
  'a',
  under,
)
assert.equal(pickOk.usedSourceId, 'b')
assert.equal(pickOk.underThreshold, true)

// Exhausted: pick lowest spread among available
const pickBest = resolveFailoverPick(
  [
    { sourceId: 'a', mid: 110, spreadPct: 10 },
    { sourceId: 'b', mid: null, spreadPct: null, error: 'down' },
    { sourceId: 'c', mid: 105, spreadPct: 5 },
  ],
  'a',
  null,
)
assert.equal(pickBest.usedSourceId, 'c')
assert.equal(pickBest.underThreshold, false)
assert.equal(pickBest.mid, 105)

// All unavailable
const pickNone = resolveFailoverPick(
  [
    { sourceId: 'a', mid: null, error: 'x' },
    { sourceId: 'b', mid: null, error: 'y' },
  ],
  'a',
  null,
)
assert.equal(pickNone.usedSourceId, 'a')
assert.equal(pickNone.mid, null)

const line = formatComparedSourcesLine(
  [
    { sourceId: 'a', name: 'Yahoo', mid: 110, spreadPct: 10 },
    { sourceId: 'b', name: 'Kitco', mid: null, error: 'catalog-only' },
    { sourceId: 'c', name: 'FX', mid: 105, spreadPct: 5 },
  ],
  'Yahoo',
)
assert.match(line, /比对源/)
assert.match(line, /Yahoo 10\.00%/)
assert.match(line, /Kitco 无价/)
assert.match(line, /FX 5\.00%/)
assert.match(line, /→/)

console.log('source-failover-selftest: ok')
