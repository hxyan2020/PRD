/**
 * Offline pipeline smoke: scan → analyse → RO review → monitoring.
 * Run: node scripts/smoke-risk-discovery.mjs
 */
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Compile-free: duplicate minimal import via dynamic tsx if available; else assert via vite-node.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

async function loadEngine() {
  try {
    const { register } = await import('node:module')
    // Prefer running through vite-node / tsx when present.
  } catch {
    // ignore
  }
  const require = createRequire(import.meta.url)
  try {
    require('tsx/cjs')
  } catch {
    // fall through
  }
  const enginePath = path.join(root, 'src/engine/riskDiscovery/engine.ts')
  return import(pathToFileURL(enginePath).href)
}

const { discoverCandidates, runDiscoveryScan, mockAnalyse, applyReview } = await loadEngine()

const raw = discoverCandidates(undefined, 20261208)
if (!raw.length) {
  console.error('FAIL: discoverCandidates returned 0 with seed 20261208')
  process.exit(1)
}

const { scan, candidates, created } = runDiscoveryScan({
  seed: 20261208,
  actor: 'smoke',
  trigger: 'SMOKE',
  existing: [],
})
if (created < 1 || candidates.length < 1) {
  console.error('FAIL: scan created no candidates', { scan, created })
  process.exit(1)
}

const first = candidates[0]
const suggestion = mockAnalyse(first)
if (!suggestion.assessment || suggestion.analysis_source !== 'MOCK') {
  console.error('FAIL: mockAnalyse', suggestion)
  process.exit(1)
}

const validated = applyReview(first, 'APPROVE_FOR_VALIDATION', {
  reviewer: 'smoke-ro',
  note: 'looks like real regime shift',
})
if (validated.status !== 'APPROVED_FOR_VALIDATION') {
  console.error('FAIL: validation status', validated.status)
  process.exit(1)
}

const monitored = applyReview(validated, 'APPROVE_FOR_MONITORING', {
  reviewer: 'smoke-ro',
  note: 'promote simulated monitor',
})
if (monitored.status !== 'IN_MONITORING' || !monitored.monitor_id || !monitored.skill_code) {
  console.error('FAIL: monitoring promote', monitored)
  process.exit(1)
}

const dismissed = applyReview(candidates[1] ?? first, 'DISMISS', {
  reviewer: 'smoke-ro',
  note: 'false positive demo',
})
if (dismissed.status !== 'DISMISSED') {
  console.error('FAIL: dismiss', dismissed.status)
  process.exit(1)
}

console.log(
  JSON.stringify(
    {
      pass: true,
      methods: [...new Set(raw.map((c) => c.method))],
      created,
      scan_id: scan.scan_id,
      first: first.candidate_id,
      monitored: monitored.monitor_id,
    },
    null,
    2,
  ),
)
