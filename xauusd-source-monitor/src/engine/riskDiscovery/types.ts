export type DiscoveryMethod =
  | 'isolation_forest'
  | 'cusum'
  | 'mahalanobis'
  | 'lof'
  | 'subgroup'
  | 'sequence'
  | 'corr_network'

export type DiscoverySeverity = 'WARN' | 'BREACH'

export type DiscoveryStatus =
  | 'PENDING_RO'
  | 'ASK_MORE_INFO'
  | 'APPROVED_FOR_VALIDATION'
  | 'IN_MONITORING'
  | 'DISMISSED'

export type DiscoveryReviewAction =
  | 'APPROVE_FOR_VALIDATION'
  | 'APPROVE_FOR_MONITORING'
  | 'ASK_MORE_INFO'
  | 'DISMISS'

export type SimMonitor = {
  monitor_id: string
  name: string
  domain_code: string
  product: string
  last_value: number
  threshold_warn: number
  threshold_breach: number
  unit: string
  status: 'OK' | 'WARN' | 'BREACH'
}

export type DiscoveryCandidate = {
  candidate_id: string
  scan_id: string
  method: DiscoveryMethod
  scenario: string
  proposed_indicator: string
  proposed_dimension: string
  proposed_monitor_id: string
  proposed_skill_code: string
  score: number
  relative_score: number
  severity: DiscoverySeverity
  product: string
  evidence: Record<string, unknown>
  status: DiscoveryStatus
  review_note: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  skill_code: string | null
  monitor_id: string | null
  window_start: string
  window_end: string
  created_at: string
}

export type DiscoveryScan = {
  scan_id: string
  started_at: string
  finished_at: string
  status: 'DONE' | 'SKIPPED'
  trigger_mode: string
  actor: string
  candidates_new: number
  methods: DiscoveryMethod[]
}

export type DiscoverySuggestion = {
  assessment: string
  possible_root_causes: string[]
  proposed_risk_scenario: string
  proposed_indicator_formula: string
  proposed_dimensions: string[]
  recommended_validation_steps: string[]
  limitations: string[]
  priority: string
  confidence: string
  analysis_source: string
}

export type DiscoveryAudit = {
  at: string
  actor: string
  action: string
  candidate_id?: string
  detail?: string
}

export type DiscoveryState = {
  version: 1
  monitors: SimMonitor[]
  candidates: DiscoveryCandidate[]
  scans: DiscoveryScan[]
  audits: DiscoveryAudit[]
}
