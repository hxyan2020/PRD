/**
 * Headless virtual-data E2E (no browser): seed → A/B dedupe → governance → migrate.
 * Run: npx tsx scripts/risk-discovery-virtual-e2e.mjs
 */
import assert from 'node:assert/strict'
import { SIM_MONITORS } from '../src/engine/riskDiscovery/simMonitors.ts'
import { applyReview, mockAnalyse, runDiscoveryScan } from '../src/engine/riskDiscovery/engine.ts'
import {
  mockAnalyseKnowledge,
  retrieveKbForScenario,
  runKnowledgeDiscovery,
  runSyntheticSimulation,
} from '../src/engine/riskDiscovery/knowledgeEngine.ts'
import { normalizeStatus, statusLabel } from '../src/engine/riskDiscovery/types.ts'
const mem = new Map()
globalThis.localStorage = {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => mem.set(k, v),
  removeItem: (k) => mem.delete(k),
}

const { loadDiscoveryState, resetDiscoveryState, saveDiscoveryState } = await import(
  '../src/engine/riskDiscovery/store.ts'
)

const seeded = resetDiscoveryState()
assert.ok(seeded.candidates.some((c) => c.approach === 'data'))
assert.ok(seeded.candidates.some((c) => c.approach === 'knowledge'))

const a2 = runDiscoveryScan({
  monitors: seeded.monitors,
  actor: 'e2e',
  seed: 20261208,
  existing: seeded.candidates,
})
assert.equal(a2.created, 0)
const b2 = runKnowledgeDiscovery({
  monitors: seeded.monitors,
  actor: 'e2e',
  existing: seeded.candidates,
})
assert.equal(b2.created, 0)

let a = seeded.candidates.find((c) => c.approach === 'data')
assert.ok(mockAnalyse(a).assessment)
for (const step of [
  'START_REVIEW',
  'APPROVE_FOR_VALIDATION',
  'RUN_BACKTEST',
  'MARK_VALIDATED',
  'MARK_READY',
  'APPROVE_FOR_MONITORING',
]) {
  a = applyReview(a, step, { reviewer: 'RO', note: step })
}
assert.equal(a.status, 'DEPLOYED')
assert.ok(a.monitor_id)
assert.ok(a.evidence.backtest)

let b = seeded.candidates.find((c) => c.approach === 'knowledge')
assert.ok(mockAnalyseKnowledge(b).analysis_source.includes('KNOWLEDGE'))
b = applyReview(b, 'DISMISS', { reviewer: 'RO', note: 'dup' })
assert.equal(b.status, 'REJECTED')

assert.equal(runSyntheticSimulation('SCN-FB-STALE').gapConfirmed, true)
assert.ok(retrieveKbForScenario('SCN-FB-STALE').length >= 1)

const next = {
  ...seeded,
  candidates: seeded.candidates.map((x) =>
    x.candidate_id === a.candidate_id ? a : x.candidate_id === b.candidate_id ? b : x,
  ),
}
saveDiscoveryState(next)
assert.equal(loadDiscoveryState().candidates.find((x) => x.candidate_id === a.candidate_id).status, 'DEPLOYED')

mem.clear()
mem.set(
  'cfd-desk-risk-discovery-v1',
  JSON.stringify({
    version: 1,
    monitors: SIM_MONITORS,
    candidates: [
      {
        candidate_id: 'CND-LEGACY',
        scan_id: 'DSC-1',
        method: 'cusum',
        scenario: 'legacy',
        proposed_indicator: 'x',
        proposed_dimension: 'LP',
        proposed_monitor_id: 'M2-X',
        proposed_skill_code: 'SK-X',
        score: 1,
        relative_score: 1,
        severity: 'WARN',
        product: 'CFD',
        evidence: {},
        status: 'PENDING_RO',
        review_note: null,
        reviewed_by: null,
        reviewed_at: null,
        skill_code: null,
        monitor_id: null,
        window_start: new Date().toISOString(),
        window_end: new Date().toISOString(),
        created_at: new Date().toISOString(),
      },
    ],
    scans: [],
    audits: [],
  }),
)
const migrated = loadDiscoveryState()
assert.equal(migrated.version, 2)
assert.equal(migrated.candidates[0].approach, 'data')
assert.equal(normalizeStatus(migrated.candidates[0].status), 'DISCOVERED')
assert.equal(statusLabel('PENDING_RO', true), '已发现')

console.log(
  JSON.stringify(
    {
      ok: true,
      seeded: seeded.candidates.length,
      deployed: a.monitor_id,
      rejected: b.candidate_id,
      migrated: migrated.candidates[0].candidate_id,
    },
    null,
    2,
  ),
)
