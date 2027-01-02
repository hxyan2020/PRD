/**
 * Dual-engine unknown risk discovery selftest.
 * Run: npx tsx scripts/risk-discovery-dual-selftest.mjs
 */
import assert from 'node:assert/strict'
import { runDiscoveryScan, applyReview, METHOD_LABEL } from '../src/engine/riskDiscovery/engine.ts'
import { runKnowledgeDiscovery, buildCoverageMatrix } from '../src/engine/riskDiscovery/knowledgeEngine.ts'
import { SIM_MONITORS } from '../src/engine/riskDiscovery/simMonitors.ts'
import { normalizeStatus } from '../src/engine/riskDiscovery/types.ts'

const data = runDiscoveryScan({
  monitors: SIM_MONITORS,
  actor: 'selftest',
  seed: 20261208,
  existing: [],
})
assert.ok(data.created >= 1, 'Approach A should create candidates')
assert.equal(data.scan.approach, 'data')
assert.ok(data.candidates.every((c) => c.approach === 'data'))
assert.ok(data.candidates.every((c) => c.status === 'DISCOVERED'))

const knowledge = runKnowledgeDiscovery({
  monitors: SIM_MONITORS,
  actor: 'selftest',
  existing: data.candidates,
})
assert.ok(knowledge.created >= 1, 'Approach B should create gap candidates')
assert.equal(knowledge.scan.approach, 'knowledge')
assert.ok(knowledge.candidates.every((c) => c.approach === 'knowledge'))
assert.ok(knowledge.candidates.every((c) => c.kb_scenario_id))
assert.ok(knowledge.coverage.some((g) => g.gap))
assert.ok(knowledge.coverage.some((g) => !g.gap), 'control scenario without gap')

const matrix = buildCoverageMatrix(SIM_MONITORS)
assert.equal(matrix.length, knowledge.coverage.length)

let c = knowledge.candidates[0]
c = applyReview(c, 'START_REVIEW', { reviewer: 'RO' })
assert.equal(c.status, 'UNDER_REVIEW')
c = applyReview(c, 'APPROVE_FOR_VALIDATION', { reviewer: 'RO' })
assert.equal(c.status, 'APPROVED_FOR_VALIDATION')
c = applyReview(c, 'RUN_BACKTEST', { reviewer: 'RO', note: 'shadow pass' })
assert.ok(c.evidence.backtest)
c = applyReview(c, 'MARK_VALIDATED', { reviewer: 'RO' })
assert.equal(c.status, 'VALIDATED')
c = applyReview(c, 'MARK_READY', { reviewer: 'RO' })
assert.equal(c.status, 'READY_FOR_PRODUCTION')
c = applyReview(c, 'APPROVE_FOR_MONITORING', { reviewer: 'RO' })
assert.equal(c.status, 'DEPLOYED')
assert.ok(c.monitor_id)

assert.equal(normalizeStatus('PENDING_RO'), 'DISCOVERED')
assert.equal(normalizeStatus('IN_MONITORING'), 'DEPLOYED')
assert.ok(METHOD_LABEL.coverage_gap)

console.log(
  JSON.stringify(
    {
      ok: true,
      dataCreated: data.created,
      knowledgeCreated: knowledge.created,
      gaps: knowledge.coverage.filter((g) => g.gap).length,
      deployedMonitor: c.monitor_id,
    },
    null,
    2,
  ),
)
