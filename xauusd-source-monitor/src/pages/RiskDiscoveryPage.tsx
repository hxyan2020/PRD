import { useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import {
  APPROACH_LABEL,
  METHOD_LABEL,
  applyReview,
  mockAnalyse,
  runDiscoveryScan,
} from '../engine/riskDiscovery/engine'
import {
  KB_DOCS,
  mockAnalyseKnowledge,
  runKnowledgeDiscovery,
} from '../engine/riskDiscovery/knowledgeEngine'
import {
  loadDiscoveryState,
  resetDiscoveryState,
  saveDiscoveryState,
} from '../engine/riskDiscovery/store'
import type {
  DiscoveryApproach,
  DiscoveryCandidate,
  DiscoveryReviewAction,
  DiscoveryState,
  DiscoveryStatus,
  DiscoverySuggestion,
} from '../engine/riskDiscovery/types'
import { normalizeStatus, statusLabel } from '../engine/riskDiscovery/types'
import { useLocale } from '../i18n/locale'
import { isZhLang } from '../i18n/messages'

const CRMP_DISCOVERY_URL = 'https://hxyan2020.github.io/PRD/crmp-admin/admin/discovery/'
const NOTEBOOK_HTML = 'https://hxyan2020.github.io/PRD/risk-discovery/'

type DeskTab = 'overview' | 'data' | 'knowledge' | 'registry' | 'governance'
type Filter = DiscoveryStatus | 'ALL'

const FILTERS: Filter[] = [
  'DISCOVERED',
  'UNDER_REVIEW',
  'APPROVED_FOR_VALIDATION',
  'VALIDATED',
  'READY_FOR_PRODUCTION',
  'DEPLOYED',
  'INDETERMINATE',
  'REJECTED',
  'ALL',
]

function formatSgt(iso: string | null | undefined) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-SG', { timeZone: 'Asia/Singapore' })
}

export function RiskDiscoveryPage() {
  const { t, lang } = useLocale()
  const zh = isZhLang(lang)
  const { user } = useAuth()
  const [state, setState] = useState<DiscoveryState>(() => loadDiscoveryState())
  const [deskTab, setDeskTab] = useState<DeskTab>('overview')
  const [filter, setFilter] = useState<Filter>('DISCOVERED')
  const [approachFilter, setApproachFilter] = useState<DiscoveryApproach | 'ALL'>('ALL')
  const [selectedId, setSelectedId] = useState<string | null>(
    () =>
      loadDiscoveryState().candidates.find((c) => normalizeStatus(c.status) === 'DISCOVERED')
        ?.candidate_id ??
      loadDiscoveryState().candidates[0]?.candidate_id ??
      null,
  )
  const [reviewer, setReviewer] = useState(user?.name || 'DEMO_RISK_OWNER')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState<'scanA' | 'scanB' | 'analyse' | 'review' | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [suggestion, setSuggestion] = useState<DiscoverySuggestion | null>(null)

  const persist = (next: DiscoveryState) => {
    saveDiscoveryState(next)
    setState(next)
  }

  const filtered = useMemo(() => {
    let list = state.candidates.map((c) => ({ ...c, status: normalizeStatus(c.status) }))
    if (approachFilter !== 'ALL') list = list.filter((c) => c.approach === approachFilter)
    if (filter !== 'ALL') list = list.filter((c) => normalizeStatus(c.status) === filter)
    return list
  }, [state.candidates, filter, approachFilter])

  const selected =
    state.candidates.find((c) => c.candidate_id === selectedId) ?? filtered[0] ?? null

  const stats = useMemo(() => {
    const norm = state.candidates.map((c) => normalizeStatus(c.status))
    return {
      discovered: norm.filter((s) => s === 'DISCOVERED' || s === 'UNDER_REVIEW').length,
      validation: norm.filter((s) => s === 'APPROVED_FOR_VALIDATION' || s === 'VALIDATED').length,
      deployed: norm.filter((s) => s === 'DEPLOYED').length,
      data: state.candidates.filter((c) => c.approach !== 'knowledge').length,
      knowledge: state.candidates.filter((c) => c.approach === 'knowledge').length,
      gaps: state.coverage.filter((g) => g.gap).length,
    }
  }, [state])

  async function scanData() {
    setBusy('scanA')
    setMsg(null)
    setSuggestion(null)
    try {
      await new Promise((r) => setTimeout(r, 260))
      const { scan, candidates, created } = runDiscoveryScan({
        monitors: state.monitors,
        actor: reviewer || 'desk-sim',
        trigger: 'MANUAL_A',
        seed: Date.now() % 1_000_000,
        existing: state.candidates,
      })
      const next: DiscoveryState = {
        ...state,
        scans: [scan, ...state.scans].slice(0, 40),
        candidates: [...candidates, ...state.candidates],
        audits: [
          {
            at: scan.started_at,
            actor: scan.actor,
            action: 'RUN_DATA_DISCOVERY',
            detail: `${scan.scan_id} → +${created}`,
          },
          ...state.audits,
        ].slice(0, 80),
      }
      persist(next)
      if (candidates[0]) setSelectedId(candidates[0].candidate_id)
      setFilter('DISCOVERED')
      setApproachFilter('data')
      setDeskTab('registry')
      setMsg(zh ? `方法 A 完成：+${created} 候选` : `Approach A done: +${created}`)
    } finally {
      setBusy(null)
    }
  }

  async function scanKnowledge() {
    setBusy('scanB')
    setMsg(null)
    setSuggestion(null)
    try {
      await new Promise((r) => setTimeout(r, 280))
      const { scan, candidates, created, coverage } = runKnowledgeDiscovery({
        monitors: state.monitors,
        actor: reviewer || 'desk-sim',
        existing: state.candidates,
        zh,
      })
      const next: DiscoveryState = {
        ...state,
        scans: [scan, ...state.scans].slice(0, 40),
        candidates: [...candidates, ...state.candidates],
        coverage,
        audits: [
          {
            at: scan.started_at,
            actor: scan.actor,
            action: 'RUN_KNOWLEDGE_DISCOVERY',
            detail: `${scan.scan_id} → +${created} · gaps ${coverage.filter((g) => g.gap).length}`,
          },
          ...state.audits,
        ].slice(0, 80),
      }
      persist(next)
      if (candidates[0]) setSelectedId(candidates[0].candidate_id)
      setFilter('DISCOVERED')
      setApproachFilter('knowledge')
      setDeskTab('registry')
      setMsg(zh ? `方法 B 完成：+${created} 场景缺口` : `Approach B done: +${created} gaps`)
    } finally {
      setBusy(null)
    }
  }

  async function analyseSelected() {
    if (!selected) return
    setBusy('analyse')
    setMsg(null)
    try {
      await new Promise((r) => setTimeout(r, 200))
      const s =
        selected.approach === 'knowledge' ? mockAnalyseKnowledge(selected) : mockAnalyse(selected)
      setSuggestion(s)
      const next: DiscoveryState = {
        ...state,
        audits: [
          {
            at: new Date().toISOString(),
            actor: reviewer || 'desk-sim',
            action: 'ANALYSE_MOCK',
            candidate_id: selected.candidate_id,
            detail: `${selected.approach} · ${s.priority}`,
          },
          ...state.audits,
        ].slice(0, 80),
      }
      persist(next)
      setMsg(zh ? 'MOCK 分析完成（只读，未改生产）' : 'MOCK analyse done (read-only)')
    } finally {
      setBusy(null)
    }
  }

  async function review(action: DiscoveryReviewAction) {
    const id = selectedId ?? selected?.candidate_id
    if (!id) return
    setBusy('review')
    setMsg(null)
    try {
      await new Promise((r) => setTimeout(r, 160))
      // Always read latest candidate from persisted state — rapid successive
      // governance clicks must not re-apply actions onto a stale DISCOVERED row.
      const latestState = loadDiscoveryState()
      const current =
        latestState.candidates.find((c) => c.candidate_id === id) ??
        state.candidates.find((c) => c.candidate_id === id)
      if (!current) return
      const updated = applyReview(current, action, { reviewer, note })
      const next: DiscoveryState = {
        ...latestState,
        candidates: latestState.candidates.map((c) =>
          c.candidate_id === updated.candidate_id ? updated : c,
        ),
        audits: [
          {
            at: updated.reviewed_at || new Date().toISOString(),
            actor: reviewer,
            action,
            candidate_id: updated.candidate_id,
            detail: note || updated.status,
          },
          ...latestState.audits,
        ].slice(0, 80),
      }
      persist(next)
      setSelectedId(updated.candidate_id)
      setFilter(normalizeStatus(updated.status))
      setApproachFilter(updated.approach ?? 'ALL')
      setNote('')
      setMsg(
        zh
          ? `已记录：${statusLabel(updated.status, true)}`
          : `Recorded: ${statusLabel(updated.status, false)}`,
      )
    } finally {
      setBusy(null)
    }
  }

  function resetSim() {
    const next = resetDiscoveryState()
    setState(next)
    setSuggestion(null)
    setNote('')
    setMsg(zh ? '已重置并重新播种 A+B' : 'Reset and re-seeded A+B')
    setSelectedId(
      next.candidates.find((c) => normalizeStatus(c.status) === 'DISCOVERED')?.candidate_id ??
        next.candidates[0]?.candidate_id ??
        null,
    )
    setFilter('DISCOVERED')
    setApproachFilter('ALL')
    setDeskTab('overview')
  }

  const tabs: Array<{ id: DeskTab; en: string; zh: string }> = [
    { id: 'overview', en: 'Overview', zh: '总览' },
    { id: 'data', en: 'Engine A · Data', zh: '引擎 A · 数据' },
    { id: 'knowledge', en: 'Engine B · Knowledge', zh: '引擎 B · 知识' },
    { id: 'registry', en: 'Registry', zh: '候选注册表' },
    { id: 'governance', en: 'Governance', zh: '审核与入库' },
  ]

  return (
    <div className="panel risk-discovery-page risk-discovery-native" data-testid="risk-discovery-page">
      <header className="panel-head risk-discovery-head">
        <div>
          <p className="kicker">{t('riskDiscoveryKicker')}</p>
          <h2>{t('riskDiscoveryTitle')}</h2>
          <p className="muted risk-discovery-sub">{t('riskDiscoverySub')}</p>
          <p className="muted risk-discovery-sim-badge" data-testid="risk-discovery-sim-badge">
            {t('riskDiscoverySimBadge')}
          </p>
        </div>
        <div className="risk-discovery-actions">
          <button type="button" className="archive-btn" onClick={resetSim} data-testid="rd-reset">
            {t('riskDiscoveryReset')}
          </button>
          <a className="archive-btn" href={NOTEBOOK_HTML} target="_blank" rel="noreferrer">
            {t('riskDiscoveryNotebookHtml')}
          </a>
          <a className="archive-btn rd-action-secondary" href={CRMP_DISCOVERY_URL} target="_blank" rel="noreferrer">
            {t('riskDiscoveryOpenExternal')}
          </a>
        </div>
      </header>

      <div className="rd-desk-tabs" role="tablist" data-testid="rd-desk-tabs" aria-label={zh ? '发现分区' : 'Discovery sections'}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={deskTab === tab.id}
            className={deskTab === tab.id ? 'active' : ''}
            onClick={() => setDeskTab(tab.id)}
            data-testid={`rd-tab-${tab.id}`}
          >
            <span className="rd-tab-label-full">{zh ? tab.zh : tab.en}</span>
            <span className="rd-tab-label-short">{zh ? tab.zh.split('·')[0].trim() : tab.en.split('·')[0].trim()}</span>
          </button>
        ))}
      </div>

      <div className="rd-stats" data-testid="rd-stats">
        <div className="rd-stat">
          <span className="rd-stat-label">{zh ? '待审 / 已发现' : 'Open / discovered'}</span>
          <strong data-testid="rd-stat-pending">{stats.discovered}</strong>
        </div>
        <div className="rd-stat">
          <span className="rd-stat-label">{zh ? '方法 A 候选' : 'Approach A'}</span>
          <strong data-testid="rd-stat-data">{stats.data}</strong>
        </div>
        <div className="rd-stat">
          <span className="rd-stat-label">{zh ? '方法 B 候选' : 'Approach B'}</span>
          <strong data-testid="rd-stat-knowledge">{stats.knowledge}</strong>
        </div>
        <div className="rd-stat">
          <span className="rd-stat-label">{zh ? '监控缺口' : 'Coverage gaps'}</span>
          <strong data-testid="rd-stat-gaps">{stats.gaps}</strong>
        </div>
        <div className="rd-stat">
          <span className="rd-stat-label">{zh ? '验证中' : 'In validation'}</span>
          <strong>{stats.validation}</strong>
        </div>
        <div className="rd-stat">
          <span className="rd-stat-label">{zh ? '已入库 Monitor 2.0' : 'Deployed'}</span>
          <strong data-testid="rd-stat-monitoring">{stats.deployed}</strong>
        </div>
      </div>

      {deskTab === 'overview' ? (
        <OverviewPanel zh={zh} onGoA={() => setDeskTab('data')} onGoB={() => setDeskTab('knowledge')} />
      ) : null}

      {deskTab === 'data' ? (
        <section className="rd-engine cardish" data-testid="rd-engine-a">
          <h3>{zh ? '方法 A：数据驱动发现' : 'Approach A — Data-driven discovery'}</h3>
          <p className="muted">
            {zh
              ? '从模拟 Monitor 2.0 历史序列出发：孤立森林、CUSUM、联合距离、LOF、子群切片、领先—滞后、相关网络 → 对照现有 L1 → 候选风险。'
              : 'From simulated Monitor 2.0 series: Isolation Forest, CUSUM, joint distance, LOF, subgroup, lead-lag, corr network → compare existing L1 → candidates.'}
          </p>
          <ol className="rd-pipeline rd-pipeline-5">
            <li>{zh ? '1 清洗 / 特征' : '1 Features'}</li>
            <li>{zh ? '2 统计 / ML' : '2 Stats / ML'}</li>
            <li>{zh ? '3 聚类对照 L1' : '3 Cluster vs L1'}</li>
            <li>{zh ? '4 候选假设' : '4 Hypothesis'}</li>
            <li>{zh ? '5 进入注册表' : '5 Registry'}</li>
          </ol>
          <section className="rd-monitors" data-testid="rd-monitors">
            <h4>{t('riskDiscoveryMonitorsTitle')}</h4>
            <p className="muted">{t('riskDiscoveryMonitorsSub')}</p>
            <div className="rd-monitor-grid">
              {state.monitors.map((m) => (
                <div key={m.monitor_id} className={`rd-monitor rd-sev-${m.status.toLowerCase()}`}>
                  <div className="rd-monitor-id">{m.monitor_id}</div>
                  <div className="rd-monitor-name">{m.name}</div>
                  <div className="rd-monitor-val">
                    {m.last_value} {m.unit}
                  </div>
                  <span className={`rd-pill rd-pill-${m.status.toLowerCase()}`}>{m.status}</span>
                </div>
              ))}
            </div>
          </section>
          <button
            type="button"
            className="archive-btn primary-archive"
            disabled={busy === 'scanA'}
            onClick={() => void scanData()}
            data-testid="rd-scan-a"
          >
            {busy === 'scanA'
              ? t('riskDiscoveryScanning')
              : zh
                ? '运行方法 A（数据驱动）'
                : 'Run Approach A (data)'}
          </button>
        </section>
      ) : null}

      {deskTab === 'knowledge' ? (
        <section className="rd-engine cardish" data-testid="rd-engine-b">
          <h3>{zh ? '方法 B：知识驱动发现' : 'Approach B — Knowledge-driven discovery'}</h3>
          <p className="muted">
            {zh
              ? '风险知识库 + 场景反推 + 覆盖缺口矩阵 + 合成模拟（隔离环境，不注入生产报价链路）。'
              : 'Risk KB + scenario reverse engineering + coverage matrix + synthetic sim (isolated; never inject production quote path).'}
          </p>
          <ol className="rd-pipeline rd-pipeline-5">
            <li>{zh ? '1 知识检索' : '1 KB retrieve'}</li>
            <li>{zh ? '2 故障反推' : '2 Reverse eng.'}</li>
            <li>{zh ? '3 对照 L1/L2' : '3 Cover check'}</li>
            <li>{zh ? '4 合成模拟' : '4 Synthetic sim'}</li>
            <li>{zh ? '5 进入注册表' : '5 Registry'}</li>
          </ol>
          <h4>{zh ? '知识库摘录' : 'Knowledge base excerpt'}</h4>
          <ul className="rd-kb-list" data-testid="rd-kb-list">
            {KB_DOCS.map((d) => (
              <li key={d.id}>
                <span className="rd-kb-cat">{d.category}</span>
                <strong>{zh ? d.titleZh : d.title}</strong>
                <span className="muted">{zh ? d.summaryZh : d.summary}</span>
              </li>
            ))}
          </ul>
          <h4>{zh ? '覆盖缺口矩阵' : 'Coverage gap matrix'}</h4>
          {state.coverage.length === 0 ? (
            <p className="muted">{zh ? '运行方法 B 后生成' : 'Generated after Approach B run'}</p>
          ) : (
            <div className="rd-table-wrap">
              <table className="rd-table" data-testid="rd-coverage">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>{zh ? '故障模式' : 'Failure mode'}</th>
                    <th>{zh ? '已有监控' : 'Existing'}</th>
                    <th>{zh ? '缺口' : 'Gap'}</th>
                  </tr>
                </thead>
                <tbody>
                  {state.coverage.map((g) => (
                    <tr key={g.scenario_id}>
                      <td className="mono">{g.scenario_id}</td>
                      <td>{g.failure_mode}</td>
                      <td className="mono">{g.existing_monitors.join(', ') || '—'}</td>
                      <td>{g.gap ? (zh ? '是' : 'Yes') : zh ? '否' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <button
            type="button"
            className="archive-btn primary-archive"
            disabled={busy === 'scanB'}
            onClick={() => void scanKnowledge()}
            data-testid="rd-scan-b"
          >
            {busy === 'scanB'
              ? t('riskDiscoveryScanning')
              : zh
                ? '运行方法 B（知识驱动）'
                : 'Run Approach B (knowledge)'}
          </button>
        </section>
      ) : null}

      {deskTab === 'registry' || deskTab === 'governance' ? (
        <>
          <section className="rd-controls cardish" data-testid="rd-controls">
            <div className="rd-controls-row">
              <button
                type="button"
                className="archive-btn"
                disabled={busy === 'scanA'}
                onClick={() => void scanData()}
                data-testid="rd-scan"
              >
                {zh ? '跑 A' : 'Run A'}
              </button>
              <button
                type="button"
                className="archive-btn"
                disabled={busy === 'scanB'}
                onClick={() => void scanKnowledge()}
                data-testid="rd-scan-b-mini"
              >
                {zh ? '跑 B' : 'Run B'}
              </button>
              <button
                type="button"
                className="archive-btn"
                disabled={!selected || !!busy}
                onClick={() => void analyseSelected()}
                data-testid="rd-analyse"
              >
                {busy === 'analyse' ? t('riskDiscoveryAnalysing') : t('riskDiscoveryAnalyse')}
              </button>
            </div>

            <div className="rd-approach-filters" data-testid="rd-approach-filters">
              {(['ALL', 'data', 'knowledge'] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  className={approachFilter === a ? 'active' : ''}
                  onClick={() => setApproachFilter(a)}
                >
                  {a === 'ALL'
                    ? zh
                      ? '全部引擎'
                      : 'All engines'
                    : zh
                      ? APPROACH_LABEL[a].zh
                      : APPROACH_LABEL[a].en}
                </button>
              ))}
            </div>

            <label className="rd-field">
              <span>{t('riskDiscoveryCandidate')}</span>
              <select
                value={selected?.candidate_id ?? ''}
                onChange={(e) => {
                  setSelectedId(e.target.value)
                  setSuggestion(null)
                }}
                data-testid="rd-candidate-select"
              >
                {filtered.map((c) => (
                  <option key={c.candidate_id} value={c.candidate_id}>
                    [{c.approach}] {c.method} · {c.scenario.slice(0, 64)}
                  </option>
                ))}
              </select>
            </label>

            {deskTab === 'governance' ? (
              <>
                <div className="rd-fields-grid">
                  <label className="rd-field">
                    <span>{t('riskDiscoveryReviewer')}</span>
                    <input
                      value={reviewer}
                      onChange={(e) => setReviewer(e.target.value)}
                      data-testid="rd-reviewer"
                    />
                  </label>
                  <label className="rd-field rd-field-wide">
                    <span>{t('riskDiscoveryNote')}</span>
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      data-testid="rd-note"
                    />
                  </label>
                </div>
                <div className="rd-review-actions">
                  <button
                    type="button"
                    className="archive-btn"
                    disabled={!selected || !!busy}
                    onClick={() => void review('START_REVIEW')}
                    data-testid="rd-start-review"
                  >
                    {zh ? '开始审核' : 'Start review'}
                  </button>
                  <button
                    type="button"
                    className="archive-btn"
                    disabled={!selected || !!busy}
                    onClick={() => void review('APPROVE_FOR_VALIDATION')}
                    data-testid="rd-approve-validation"
                  >
                    {t('riskDiscoveryApproveValidation')}
                  </button>
                  <button
                    type="button"
                    className="archive-btn"
                    disabled={!selected || !!busy}
                    onClick={() => void review('RUN_BACKTEST')}
                    data-testid="rd-backtest"
                  >
                    {zh ? '回测 / Shadow' : 'Backtest / Shadow'}
                  </button>
                  <button
                    type="button"
                    className="archive-btn"
                    disabled={!selected || !!busy}
                    onClick={() => void review('MARK_VALIDATED')}
                    data-testid="rd-validated"
                  >
                    {zh ? '标记已验证' : 'Mark validated'}
                  </button>
                  <button
                    type="button"
                    className="archive-btn"
                    disabled={!selected || !!busy}
                    onClick={() => void review('MARK_READY')}
                    data-testid="rd-ready"
                  >
                    {zh ? '待生产发布' : 'Ready for prod'}
                  </button>
                  <button
                    type="button"
                    className="archive-btn primary-archive"
                    disabled={!selected || !!busy}
                    onClick={() => void review('APPROVE_FOR_MONITORING')}
                    data-testid="rd-approve-monitoring"
                  >
                    {t('riskDiscoveryApproveMonitoring')}
                  </button>
                  <button
                    type="button"
                    className="archive-btn"
                    disabled={!selected || !!busy}
                    onClick={() => void review('ASK_MORE_INFO')}
                    data-testid="rd-ask-more"
                  >
                    {t('riskDiscoveryAskMore')}
                  </button>
                  <button
                    type="button"
                    className="archive-btn"
                    disabled={!selected || !!busy}
                    onClick={() => void review('DISMISS')}
                    data-testid="rd-dismiss"
                  >
                    {t('riskDiscoveryDismiss')}
                  </button>
                </div>
                <p className="muted rd-hint">{t('riskDiscoveryReviewHint')}</p>
              </>
            ) : null}
            {msg ? (
              <p className="rd-msg" data-testid="rd-msg">
                {msg}
              </p>
            ) : null}
          </section>

          <div className="rd-filters" role="tablist">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                className={filter === f ? 'active' : ''}
                onClick={() => setFilter(f)}
                data-testid={`rd-filter-${f}`}
              >
                {f === 'ALL' ? (zh ? '全部' : 'All') : statusLabel(f, zh)}
              </button>
            ))}
          </div>

          {suggestion ? (
            <section className="rd-suggestion cardish" data-testid="rd-suggestion">
              <h3>{t('riskDiscoverySuggestionTitle')}</h3>
              <p>
                <strong>{t('riskDiscoveryAssessment')}</strong> {suggestion.assessment}
              </p>
              <p>
                <strong>{t('riskDiscoveryPriority')}</strong> {suggestion.priority} ·{' '}
                {suggestion.confidence} · {suggestion.analysis_source}
              </p>
              <ul>
                {suggestion.possible_root_causes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p>
                <strong>{t('riskDiscoveryValidation')}</strong>
              </p>
              <ol>
                {suggestion.recommended_validation_steps.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </section>
          ) : null}

          {selected ? <CandidateDetail c={selected} zh={zh} /> : null}

          <section className="rd-queue cardish" data-testid="rd-queue">
            <h3>{t('riskDiscoveryQueueTitle')}</h3>
            {filtered.length === 0 ? (
              <p className="muted">{t('riskDiscoveryQueueEmpty')}</p>
            ) : (
              <ul className="rd-queue-list">
                {filtered.map((c) => (
                  <li key={c.candidate_id}>
                    <button
                      type="button"
                      className={c.candidate_id === selected?.candidate_id ? 'active' : ''}
                      onClick={() => {
                        setSelectedId(c.candidate_id)
                        setSuggestion(null)
                      }}
                    >
                      <span className="rd-queue-approach">
                        {zh ? APPROACH_LABEL[c.approach ?? 'data'].zh : APPROACH_LABEL[c.approach ?? 'data'].en}
                      </span>
                      <span className="rd-queue-method">
                        {METHOD_LABEL[c.method]
                          ? zh
                            ? METHOD_LABEL[c.method].zh
                            : METHOD_LABEL[c.method].en
                          : c.method}
                      </span>
                      <span className={`rd-pill rd-pill-${c.severity.toLowerCase()}`}>{c.severity}</span>
                      <span className="rd-queue-status">{statusLabel(c.status, zh)}</span>
                      <span className="rd-queue-scenario">{c.scenario}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rd-audit cardish" data-testid="rd-audit">
            <h3>{t('riskDiscoveryAuditTitle')}</h3>
            {state.audits.length === 0 ? (
              <p className="muted">—</p>
            ) : (
              <ul className="rd-audit-list">
                {state.audits.slice(0, 14).map((a, i) => (
                  <li key={`${a.at}-${i}`}>
                    <span className="rd-audit-at">{formatSgt(a.at)} SGT</span>
                    <span className="rd-audit-actor">{a.actor}</span>
                    <span className="rd-audit-action">{a.action}</span>
                    {a.candidate_id ? <span className="rd-audit-id">{a.candidate_id}</span> : null}
                    {a.detail ? <span className="muted">{a.detail}</span> : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}

function OverviewPanel({
  zh,
  onGoA,
  onGoB,
}: {
  zh: boolean
  onGoA: () => void
  onGoB: () => void
}) {
  return (
    <section className="rd-overview cardish" data-testid="rd-overview">
      <h3>{zh ? '两条核心发现路线（共用闭环）' : 'Two discovery engines · one governance loop'}</h3>
      <p className="muted">
        {zh
          ? '自动发现只读、异步；不直接改 PE、不停价、不自动交易。候选经人工审核 → 回测 / Shadow → UAT → 版本发布 → Monitor 2.0 L1/L2。'
          : 'Discovery is read-only and async; never mutates PE, stops quotes, or trades. Candidates go through human review → backtest/shadow → UAT → versioned publish → Monitor 2.0 L1/L2.'}
      </p>
      <div className="rd-compare" data-testid="rd-compare">
        <article>
          <h4>{zh ? '方法 A · 数据驱动' : 'Approach A · Data-driven'}</h4>
          <dl>
            <div>
              <dt>{zh ? '出发点' : 'Start from'}</dt>
              <dd>{zh ? '实际数据发生了什么异常？' : 'What anomalies already happened in data?'}</dd>
            </div>
            <div>
              <dt>{zh ? '核心技术' : 'Tech'}</dt>
              <dd>{zh ? '统计检测、ML、时序、关联挖掘' : 'Stats, ML, time-series, association mining'}</dd>
            </div>
            <div>
              <dt>{zh ? '能发现' : 'Finds'}</dt>
              <dd>{zh ? '隐藏模式、新关联、指标漂移' : 'Hidden patterns, new links, drift'}</dd>
            </div>
            <div>
              <dt>{zh ? '局限' : 'Limit'}</dt>
              <dd>{zh ? '未发生过的风险难从历史发现' : 'Hard to find risks never seen in history'}</dd>
            </div>
          </dl>
          <button type="button" className="archive-btn primary-archive" onClick={onGoA}>
            {zh ? '打开引擎 A' : 'Open Engine A'}
          </button>
        </article>
        <article>
          <h4>{zh ? '方法 B · 知识驱动' : 'Approach B · Knowledge-driven'}</h4>
          <dl>
            <div>
              <dt>{zh ? '出发点' : 'Start from'}</dt>
              <dd>{zh ? '什么风险可能发生但尚未被监控？' : 'What risks may happen but are unmonitored?'}</dd>
            </div>
            <div>
              <dt>{zh ? '核心技术' : 'Tech'}</dt>
              <dd>{zh ? 'RAG、Skills、FMEA、场景推导、模拟回测' : 'RAG, Skills, FMEA, reverse eng., sim'}</dd>
            </div>
            <div>
              <dt>{zh ? '能发现' : 'Finds'}</dt>
              <dd>{zh ? '缺失场景、规则漏洞、SOP 盲区' : 'Missing scenes, rule holes, SOP blinds'}</dd>
            </div>
            <div>
              <dt>{zh ? '局限' : 'Limit'}</dt>
              <dd>{zh ? '推导风险可能不真实或不可观测' : 'Derived risks may be unreal / unobservable'}</dd>
            </div>
          </dl>
          <button type="button" className="archive-btn primary-archive" onClick={onGoB}>
            {zh ? '打开引擎 B' : 'Open Engine B'}
          </button>
        </article>
      </div>
      <ol className="rd-pipeline rd-pipeline-gov">
        <li>{zh ? '发现' : 'Discover'}</li>
        <li>{zh ? '注册表合并去重' : 'Registry merge'}</li>
        <li>{zh ? '人工审核' : 'Human review'}</li>
        <li>{zh ? '回测 / Shadow' : 'Backtest'}</li>
        <li>{zh ? 'UAT' : 'UAT'}</li>
        <li>{zh ? '发布 L1/L2' : 'Publish L1/L2'}</li>
      </ol>
    </section>
  )
}

function CandidateDetail({ c, zh }: { c: DiscoveryCandidate; zh: boolean }) {
  const approach = c.approach ?? 'data'
  return (
    <section className="rd-detail cardish" data-testid="rd-detail">
      <div className="rd-detail-head">
        <div>
          <div className="rd-detail-id">{c.candidate_id}</div>
          <h3>{c.proposed_indicator}</h3>
          <p className="muted">{c.scenario}</p>
        </div>
        <span className="rd-pill">{statusLabel(c.status, zh)}</span>
      </div>
      <dl className="rd-detail-grid">
        <div>
          <dt>{zh ? '引擎' : 'Engine'}</dt>
          <dd>{zh ? APPROACH_LABEL[approach].zh : APPROACH_LABEL[approach].en}</dd>
        </div>
        <div>
          <dt>{zh ? '方法' : 'Method'}</dt>
          <dd>
            {METHOD_LABEL[c.method]
              ? zh
                ? METHOD_LABEL[c.method].zh
                : METHOD_LABEL[c.method].en
              : c.method}
          </dd>
        </div>
        <div>
          <dt>{zh ? '维度' : 'Dimension'}</dt>
          <dd>{c.proposed_dimension}</dd>
        </div>
        <div>
          <dt>{zh ? '严重度' : 'Severity'}</dt>
          <dd>{c.severity}</dd>
        </div>
        <div>
          <dt>{zh ? '提案指标' : 'Proposed monitor'}</dt>
          <dd className="mono">{c.proposed_monitor_id}</dd>
        </div>
        <div>
          <dt>{zh ? '分数' : 'Score'}</dt>
          <dd>
            {c.score.toFixed(3)} · rel {(c.relative_score * 100).toFixed(0)}%
          </dd>
        </div>
        {c.failure_mode ? (
          <div>
            <dt>{zh ? '故障模式' : 'Failure mode'}</dt>
            <dd>{c.failure_mode}</dd>
          </div>
        ) : null}
        {c.monitoring_gap ? (
          <div>
            <dt>{zh ? '监控缺口' : 'Monitoring gap'}</dt>
            <dd>{c.monitoring_gap}</dd>
          </div>
        ) : null}
        {c.simulation_outcome ? (
          <div>
            <dt>{zh ? '模拟结果' : 'Simulation'}</dt>
            <dd>{c.simulation_outcome}</dd>
          </div>
        ) : null}
        <div>
          <dt>{zh ? '窗口' : 'Window'}</dt>
          <dd>
            {formatSgt(c.window_start)} → {formatSgt(c.window_end)} SGT
          </dd>
        </div>
        {c.reviewed_by ? (
          <div>
            <dt>{zh ? '复核人' : 'Reviewed by'}</dt>
            <dd>
              {c.reviewed_by} · {formatSgt(c.reviewed_at)} SGT
            </dd>
          </div>
        ) : null}
      </dl>
      {c.skill_code || c.monitor_id ? (
        <p className="rd-promoted" data-testid="rd-promoted">
          {zh ? '已晋升高拟 Monitor 2.0：' : 'Promoted into simulated Monitor 2.0: '}
          <span className="mono">{c.skill_code}</span> · <span className="mono">{c.monitor_id}</span>
        </p>
      ) : null}
      <pre className="rd-evidence">{JSON.stringify(c.evidence, null, 2)}</pre>
    </section>
  )
}
