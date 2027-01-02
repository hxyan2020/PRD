/**
 * Approach B — Pricing Risk Knowledge Base (offline desk seed).
 * Structured scenarios + existing L1/L2 coverage hints for reverse engineering.
 */

export type KbDoc = {
  id: string
  category:
    | 'architecture'
    | 'sop'
    | 'incident'
    | 'fmea'
    | 'monitor'
    | 'product_rule'
  title: string
  titleZh: string
  summary: string
  summaryZh: string
}

export type KbScenarioTemplate = {
  id: string
  failureMode: string
  failureModeZh: string
  rootCause: string
  rootCauseZh: string
  affectedComponent: string
  /** Existing Monitor 2.0 ids that partially cover this */
  existingMonitors: string[]
  monitoringGap: string
  monitoringGapZh: string
  requiredData: string[]
  proposedDetection: string
  proposedDetectionZh: string
  simulationInput: Record<string, unknown>
  expectedOutcome: string
  expectedOutcomeZh: string
  severity: 'WARN' | 'BREACH'
  /** If true, simulated existing monitors do NOT catch the composite gap */
  hasGap: boolean
}

export const KB_DOCS: KbDoc[] = [
  {
    id: 'arch-quote-path',
    category: 'architecture',
    title: 'Quote path LP → OZ/MAHI → PE → MT',
    titleZh: '报价链路 LP → OZ/MAHI → PE → MT',
    summary: 'Primary path nodes and fallback switch points.',
    summaryZh: '主路径节点与 Fallback 切换点。',
  },
  {
    id: 'sop-fallback',
    category: 'sop',
    title: 'LP Fallback SOP',
    titleZh: 'LP Fallback 处理 SOP',
    summary: 'When primary LP disconnects, switch standby; verify quote freshness.',
    summaryZh: '主 LP 断流后切备用；须核对报价新鲜度。',
  },
  {
    id: 'incident-xau-stale-fb',
    category: 'incident',
    title: 'Incident: XAU fallback to stale standby',
    titleZh: '事故：XAU Fallback 到陈旧备用源',
    summary: 'Fallback Success=true but standby quotes were stale; clients saw spike.',
    summaryZh: 'Fallback 成功但备用源陈旧，客户侧出现插针。',
  },
  {
    id: 'fmea-common-upstream',
    category: 'fmea',
    title: 'FMEA: shared upstream for primary+standby',
    titleZh: 'FMEA：主备共用上游',
    summary: 'Both LPs may fail together under venue shock.',
    summaryZh: '市场冲击下主备可能同时失效。',
  },
  {
    id: 'mon-l1-primary-down',
    category: 'monitor',
    title: 'L1: Primary LP disconnect',
    titleZh: 'L1：主 LP 断流',
    summary: 'M2-LP-022 / feed disconnect thresholds only cover primary path.',
    summaryZh: '现有断流阈值主要覆盖主路径。',
  },
  {
    id: 'rule-lp-mode',
    category: 'product_rule',
    title: 'Product rule: LP mode & priority',
    titleZh: '产品规则：LP Mode 与优先级',
    summary: 'Standby depth and markup may differ from primary.',
    summaryZh: '备用源深度与加点可能与主源不同。',
  },
]

export const KB_SCENARIOS: KbScenarioTemplate[] = [
  {
    id: 'SCN-FB-STALE',
    failureMode: 'Fallback succeeded but standby quotes are stale',
    failureModeZh: 'Fallback 成功但备用报价陈旧',
    rootCause: 'Standby LP quote age not checked after switch',
    rootCauseZh: '切换后未校验备用源 Quote Age',
    affectedComponent: 'PE / LP standby',
    existingMonitors: ['M2-LP-022', 'M2-FEED-003'],
    monitoringGap: 'L1 covers primary disconnect + Fallback Success, not standby stale after switch',
    monitoringGapZh: '现有 L1 覆盖主断流与 Fallback 成功，未覆盖切换后备用陈旧',
    requiredData: ['fallback_event', 'standby_quote_age_ms', 'final_client_mid'],
    proposedDetection: 'L2: Fallback Success AND standby Quote Age > threshold within 30s',
    proposedDetectionZh: 'L2：Fallback 成功且 30 秒内备用 Quote Age 超阈',
    simulationInput: { primary_down: true, standby_age_ms: 2500, fallback_ok: true },
    expectedOutcome: 'New L2 should fire; existing L1 alone may miss client spike',
    expectedOutcomeZh: '新 L2 应触发；仅现有 L1 可能漏掉客户侧插针',
    severity: 'BREACH',
    hasGap: true,
  },
  {
    id: 'SCN-FB-JUMP',
    failureMode: 'Fallback success with unreasonable mid jump',
    failureModeZh: 'Fallback 成功但中间价不合理跳变',
    rootCause: 'Standby mid far from last primary mid',
    rootCauseZh: '备用中间价相对主源末价偏离过大',
    affectedComponent: 'PE',
    existingMonitors: ['M2-FEED-003'],
    monitoringGap: 'No composite rule on switch delta vs historical mid',
    monitoringGapZh: '缺少切换瞬间价差相对历史中间价的组合规则',
    requiredData: ['pre_mid', 'post_mid', 'fallback_ts'],
    proposedDetection: 'L1 switch jump bps + L2 with Fallback Success',
    proposedDetectionZh: 'L1 切换跳变 bps + 与 Fallback 成功组合的 L2',
    simulationInput: { jump_bps: 45, fallback_ok: true },
    expectedOutcome: 'Detect spike on client book at switch',
    expectedOutcomeZh: '在切换瞬间检出客户簿插针',
    severity: 'BREACH',
    hasGap: true,
  },
  {
    id: 'SCN-FB-OSC',
    failureMode: 'Repeated fallback oscillation',
    failureModeZh: 'Fallback 反复震荡切换',
    rootCause: 'Primary flaps; PE toggles primary↔standby',
    rootCauseZh: '主源抖动导致主备反复切换',
    affectedComponent: 'OZ/MAHI / PE',
    existingMonitors: ['M2-LP-022'],
    monitoringGap: 'Disconnect count alone; no oscillation / chatter window rule',
    monitoringGapZh: '仅有断流计数，无震荡／抖动窗口规则',
    requiredData: ['fallback_count_5m', 'client_mid_volatility'],
    proposedDetection: 'L2: ≥N fallbacks in 5m with mid oscillation',
    proposedDetectionZh: 'L2：5 分钟内 Fallback ≥N 次且中间价震荡',
    simulationInput: { fallback_count_5m: 7, mid_vol_bps: 22 },
    expectedOutcome: 'Flag unstable routing before client complaints',
    expectedOutcomeZh: '在客户投诉前标记路由不稳',
    severity: 'WARN',
    hasGap: true,
  },
  {
    id: 'SCN-COMMON-UP',
    failureMode: 'Primary and standby share upstream — joint failure',
    failureModeZh: '主备共用上游 — 同时失效',
    rootCause: 'Both LPs fed by same venue / aggregator',
    rootCauseZh: '两路 LP 同源交易所／聚合器',
    affectedComponent: 'LP / BIT',
    existingMonitors: ['M2-LP-022', 'M2-HEDGE-007'],
    monitoringGap: 'Per-LP health; no leave-one-out / common-cause check',
    monitoringGapZh: '按单 LP 健康度，无共因／留一法校验',
    requiredData: ['lp_upstream_id', 'multi_lp_availability'],
    proposedDetection: 'L2: correlated LP downs with shared upstream tag',
    proposedDetectionZh: 'L2：同上游标签的多 LP 同时不可用',
    simulationInput: { shared_upstream: true, both_down: true },
    expectedOutcome: 'Surface common-cause risk not visible on single LP L1',
    expectedOutcomeZh: '暴露单 LP L1 看不见的共因风险',
    severity: 'BREACH',
    hasGap: true,
  },
  {
    id: 'SCN-FB-DOWNSTREAM',
    failureMode: 'Fallback OK but downstream MT quote not updated',
    failureModeZh: 'Fallback 正常但下游 MT 报价未更新',
    rootCause: 'PE published new source; MT cache lag',
    rootCauseZh: 'PE 已切源但 MT 缓存滞后',
    affectedComponent: 'PE → MT',
    existingMonitors: ['M2-FEED-003'],
    monitoringGap: 'Stale symbols count may lag path-level source switch confirmation',
    monitoringGapZh: '陈旧商品计数可能滞后于路径级切源确认',
    requiredData: ['pe_source_id', 'mt_source_id', 'mt_quote_age'],
    proposedDetection: 'L1 PE≠MT source after fallback + age gate',
    proposedDetectionZh: 'L1：Fallback 后 PE 与 MT 源不一致 + 老化门限',
    simulationInput: { pe_source: 'B', mt_source: 'A', mt_age_ms: 1800 },
    expectedOutcome: 'Catch silent downstream lag',
    expectedOutcomeZh: '捕获静默下游滞后',
    severity: 'WARN',
    hasGap: true,
  },
  {
    id: 'SCN-PRIMARY-ONLY',
    failureMode: 'Primary LP disconnect (already monitored)',
    failureModeZh: '主 LP 断流（已有监控）',
    rootCause: 'LP session drop',
    rootCauseZh: 'LP 会话断开',
    affectedComponent: 'LP',
    existingMonitors: ['M2-LP-022'],
    monitoringGap: 'Covered by existing L1 reject / disconnect — keep as control sample',
    monitoringGapZh: '已被现有 L1 断流／拒单覆盖 — 作为对照样本',
    requiredData: ['lp_session_state'],
    proposedDetection: 'Existing M2-LP-022',
    proposedDetectionZh: '沿用现有 M2-LP-022',
    simulationInput: { primary_down: true },
    expectedOutcome: 'Existing L1 should fire — not a new gap',
    expectedOutcomeZh: '现有 L1 应触发 — 非新缺口',
    severity: 'WARN',
    hasGap: false,
  },
]
