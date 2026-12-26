export type DiscoveryApproach = 'data' | 'knowledge'

export type DiscoveryMethod =
  | 'isolation_forest'
  | 'cusum'
  | 'mahalanobis'
  | 'lof'
  | 'subgroup'
  | 'sequence'
  | 'corr_network'
  | 'scenario_reverse'
  | 'coverage_gap'
  | 'synthetic_sim'

export type DiscoverySeverity = 'WARN' | 'BREACH'

/**
 * Shared Candidate Risk Registry statuses (design doc §5.1).
 * Legacy aliases kept for stored localStorage rows.
 */
export type DiscoveryStatus =
  | 'DISCOVERED'
  | 'UNDER_REVIEW'
  | 'APPROVED_FOR_VALIDATION'
  | 'VALIDATED'
  | 'READY_FOR_PRODUCTION'
  | 'DEPLOYED'
  | 'REJECTED'
  | 'INDETERMINATE'
  /** @deprecated use DISCOVERED */
  | 'PENDING_RO'
  /** @deprecated use INDETERMINATE */
  | 'ASK_MORE_INFO'
  /** @deprecated use DEPLOYED */
  | 'IN_MONITORING'
  /** @deprecated use REJECTED */
  | 'DISMISSED'

export type DiscoveryReviewAction =
  | 'START_REVIEW'
  | 'APPROVE_FOR_VALIDATION'
  | 'RUN_BACKTEST'
  | 'MARK_VALIDATED'
  | 'MARK_READY'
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
  approach: DiscoveryApproach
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
  /** Approach B extras */
  failure_mode?: string | null
  monitoring_gap?: string | null
  simulation_outcome?: string | null
  kb_scenario_id?: string | null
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
  approach: DiscoveryApproach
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

export type CoverageGapRow = {
  scenario_id: string
  failure_mode: string
  existing_monitors: string[]
  gap: boolean
  gap_summary: string
}

export type DiscoveryState = {
  version: 2
  monitors: SimMonitor[]
  candidates: DiscoveryCandidate[]
  scans: DiscoveryScan[]
  audits: DiscoveryAudit[]
  coverage: CoverageGapRow[]
}

/** Normalize legacy statuses into design-doc registry states. */
export function normalizeStatus(s: DiscoveryStatus | string): DiscoveryStatus {
  switch (s) {
    case 'PENDING_RO':
      return 'DISCOVERED'
    case 'ASK_MORE_INFO':
      return 'INDETERMINATE'
    case 'IN_MONITORING':
      return 'DEPLOYED'
    case 'DISMISSED':
      return 'REJECTED'
    default:
      return s as DiscoveryStatus
  }
}

export function statusLabel(s: DiscoveryStatus, zh: boolean): string {
  const n = normalizeStatus(s)
  const map: Record<string, { en: string; zh: string }> = {
    DISCOVERED: { en: 'Discovered', zh: '已发现' },
    UNDER_REVIEW: { en: 'Under review', zh: '审核中' },
    APPROVED_FOR_VALIDATION: { en: 'Validation', zh: '验证中' },
    VALIDATED: { en: 'Validated', zh: '已验证' },
    READY_FOR_PRODUCTION: { en: 'Ready for prod', zh: '待发布' },
    DEPLOYED: { en: 'Deployed', zh: '已入库' },
    REJECTED: { en: 'Rejected', zh: '已驳回' },
    INDETERMINATE: { en: 'Indeterminate', zh: '证据不足' },
  }
  const hit = map[n]
  return hit ? (zh ? hit.zh : hit.en) : n
}
