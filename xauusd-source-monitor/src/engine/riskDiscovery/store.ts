import { SIM_MONITORS } from './simMonitors'
import { runDiscoveryScan } from './engine'
import type { DiscoveryState } from './types'

const KEY = 'cfd-desk-risk-discovery-v1'

function emptyState(): DiscoveryState {
  return {
    version: 1,
    monitors: SIM_MONITORS,
    candidates: [],
    scans: [],
    audits: [],
  }
}

export function loadDiscoveryState(): DiscoveryState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seedDiscoveryState()
    const parsed = JSON.parse(raw) as DiscoveryState
    if (!parsed || parsed.version !== 1) return seedDiscoveryState()
    return {
      ...parsed,
      monitors: parsed.monitors?.length ? parsed.monitors : SIM_MONITORS,
      candidates: parsed.candidates ?? [],
      scans: parsed.scans ?? [],
      audits: parsed.audits ?? [],
    }
  } catch {
    return seedDiscoveryState()
  }
}

export function saveDiscoveryState(state: DiscoveryState) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

/** First visit: run one seeded scan so the RO queue is never empty. */
export function seedDiscoveryState(): DiscoveryState {
  const base = emptyState()
  const { scan, candidates } = runDiscoveryScan({
    monitors: base.monitors,
    actor: 'seed',
    trigger: 'SEED',
    seed: 20261208,
    existing: [],
  })
  const state: DiscoveryState = {
    ...base,
    scans: [scan],
    candidates,
    audits: [
      {
        at: scan.started_at,
        actor: 'seed',
        action: 'RUN_DISCOVERY',
        detail: `seed scan ${scan.scan_id} → ${candidates.length} candidates`,
      },
    ],
  }
  saveDiscoveryState(state)
  return state
}

export function resetDiscoveryState(): DiscoveryState {
  localStorage.removeItem(KEY)
  return seedDiscoveryState()
}
