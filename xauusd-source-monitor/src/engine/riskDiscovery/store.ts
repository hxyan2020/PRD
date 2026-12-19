import { SIM_MONITORS } from './simMonitors'
import { runDiscoveryScan } from './engine'
import { runKnowledgeDiscovery } from './knowledgeEngine'
import type { DiscoveryCandidate, DiscoveryState } from './types'
import { normalizeStatus } from './types'

const KEY = 'cfd-desk-risk-discovery-v2'

function emptyState(): DiscoveryState {
  return {
    version: 2,
    monitors: SIM_MONITORS,
    candidates: [],
    scans: [],
    audits: [],
    coverage: [],
  }
}

function migrateCandidate(c: DiscoveryCandidate & { approach?: string }): DiscoveryCandidate {
  return {
    ...c,
    approach: c.approach === 'knowledge' ? 'knowledge' : 'data',
    status: normalizeStatus(c.status),
  }
}

export function loadDiscoveryState(): DiscoveryState {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem('cfd-desk-risk-discovery-v1')
    if (!raw) return seedDiscoveryState()
    const parsed = JSON.parse(raw) as DiscoveryState & { version?: number }
    if (!parsed) return seedDiscoveryState()
    const candidates = (parsed.candidates ?? []).map((c) => migrateCandidate(c as DiscoveryCandidate))
    const state: DiscoveryState = {
      version: 2,
      monitors: parsed.monitors?.length ? parsed.monitors : SIM_MONITORS,
      candidates,
      scans: (parsed.scans ?? []).map((s) => ({
        ...s,
        approach: s.approach ?? 'data',
      })),
      audits: parsed.audits ?? [],
      coverage: parsed.coverage ?? [],
    }
    saveDiscoveryState(state)
    return state
  } catch {
    return seedDiscoveryState()
  }
}

export function saveDiscoveryState(state: DiscoveryState) {
  localStorage.setItem(KEY, JSON.stringify({ ...state, version: 2 }))
}

/** First visit: seed Approach A + B so both engines have work. */
export function seedDiscoveryState(): DiscoveryState {
  const base = emptyState()
  const data = runDiscoveryScan({
    monitors: base.monitors,
    actor: 'seed',
    trigger: 'SEED',
    seed: 20261208,
    existing: [],
  })
  const knowledge = runKnowledgeDiscovery({
    monitors: base.monitors,
    actor: 'seed',
    existing: data.candidates,
  })
  const state: DiscoveryState = {
    ...base,
    scans: [data.scan, knowledge.scan],
    candidates: [...data.candidates, ...knowledge.candidates],
    coverage: knowledge.coverage,
    audits: [
      {
        at: data.scan.started_at,
        actor: 'seed',
        action: 'RUN_DATA_DISCOVERY',
        detail: `seed A ${data.scan.scan_id} → ${data.candidates.length}`,
      },
      {
        at: knowledge.scan.started_at,
        actor: 'seed',
        action: 'RUN_KNOWLEDGE_DISCOVERY',
        detail: `seed B ${knowledge.scan.scan_id} → ${knowledge.candidates.length}`,
      },
    ],
  }
  saveDiscoveryState(state)
  return state
}

export function resetDiscoveryState(): DiscoveryState {
  localStorage.removeItem(KEY)
  localStorage.removeItem('cfd-desk-risk-discovery-v1')
  return seedDiscoveryState()
}
