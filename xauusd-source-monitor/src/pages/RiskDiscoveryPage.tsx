import { useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import {
  METHOD_LABEL,
  applyReview,
  mockAnalyse,
  runDiscoveryScan,
} from '../engine/riskDiscovery/engine'
import {
  loadDiscoveryState,
  resetDiscoveryState,
  saveDiscoveryState,
} from '../engine/riskDiscovery/store'
import type {
  DiscoveryCandidate,
  DiscoveryReviewAction,
  DiscoveryState,
  DiscoveryStatus,
  DiscoverySuggestion,
} from '../engine/riskDiscovery/types'
import { useLocale } from '../i18n/locale'
import { isZhLang } from '../i18n/messages'

const CRMP_DISCOVERY_URL = 'https://hxyan2020.github.io/PRD/crmp-admin/admin/discovery/'
const NOTEBOOK_HTML = 'https://hxyan2020.github.io/PRD/risk-discovery/'
const NOTEBOOK_IPYNB = 'https://hxyan2020.github.io/PRD/risk-discovery/risk_discovery.ipynb'
const NOTEBOOK_COLAB =
  'https://colab.research.google.com/drive/1xIEKvbEDWn88zIySa60X3j88M_stKlnP?usp=sharing'

type Filter = DiscoveryStatus | 'ALL'

const FILTERS: Array<{ code: Filter; en: string; zh: string }> = [
  { code: 'PENDING_RO', en: 'Pending RO', zh: '待 RO' },
  { code: 'ASK_MORE_INFO', en: 'Ask more', zh: '需更多信息' },
  { code: 'APPROVED_FOR_VALIDATION', en: 'Validation', zh: '验证中' },
  { code: 'IN_MONITORING', en: 'Monitoring', zh: '监控中' },
  { code: 'DISMISSED', en: 'Dismissed', zh: '已驳回' },
  { code: 'ALL', en: 'All', zh: '全部' },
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
  const [filter, setFilter] = useState<Filter>('PENDING_RO')
  const [selectedId, setSelectedId] = useState<string | null>(
    () =>
      loadDiscoveryState().candidates.find((c) => c.status === 'PENDING_RO')?.candidate_id ??
      loadDiscoveryState().candidates[0]?.candidate_id ??
      null,
  )
  const [reviewer, setReviewer] = useState(user?.name || 'DEMO_RISK_OWNER')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState<'scan' | 'analyse' | 'review' | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [suggestion, setSuggestion] = useState<DiscoverySuggestion | null>(null)

  const persist = (next: DiscoveryState) => {
    saveDiscoveryState(next)
    setState(next)
  }

  const filtered = useMemo(() => {
    const list = state.candidates
    if (filter === 'ALL') return list
    return list.filter((c) => c.status === filter)
  }, [state.candidates, filter])

  const selected =
    state.candidates.find((c) => c.candidate_id === selectedId) ?? filtered[0] ?? null

  const stats = useMemo(
    () => ({
      pending: state.candidates.filter((c) => c.status === 'PENDING_RO').length,
      candidates: state.candidates.length,
      monitoring: state.candidates.filter((c) => c.status === 'IN_MONITORING').length,
      latest: state.scans[0] ?? null,
    }),
    [state],
  )

  async function scanNow() {
    setBusy('scan')
    setMsg(null)
    setSuggestion(null)
    try {
      await new Promise((r) => setTimeout(r, 280))
      const { scan, candidates, created } = runDiscoveryScan({
        monitors: state.monitors,
        actor: reviewer || 'desk-sim',
        trigger: 'MANUAL',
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
            action: 'RUN_DISCOVERY',
            detail: `${scan.scan_id} → +${created} (methods: ${scan.methods.join(', ') || '—'})`,
          },
          ...state.audits,
        ].slice(0, 80),
      }
      persist(next)
      const first = candidates[0] ?? next.candidates.find((c) => c.status === 'PENDING_RO')
      if (first) setSelectedId(first.candidate_id)
      setFilter('PENDING_RO')
      setMsg(
        zh
          ? `扫描完成：新增 ${created} 个候选 · ${scan.scan_id}`
          : `Scan done: +${created} candidates · ${scan.scan_id}`,
      )
    } finally {
      setBusy(null)
    }
  }

  async function analyseSelected() {
    if (!selected) return
    setBusy('analyse')
    setMsg(null)
    try {
      await new Promise((r) => setTimeout(r, 220))
      const s = mockAnalyse(selected)
      setSuggestion(s)
      const next: DiscoveryState = {
        ...state,
        audits: [
          {
            at: new Date().toISOString(),
            actor: reviewer || 'desk-sim',
            action: 'ANALYSE_MOCK',
            candidate_id: selected.candidate_id,
            detail: `priority ${s.priority} · ${s.confidence}`,
          },
          ...state.audits,
        ].slice(0, 80),
      }
      persist(next)
      setMsg(zh ? 'MOCK 分析完成（未调用 LLM）' : 'MOCK analyse complete (no LLM call)')
    } finally {
      setBusy(null)
    }
  }

  async function review(action: DiscoveryReviewAction) {
    if (!selected) return
    setBusy('review')
    setMsg(null)
    try {
      await new Promise((r) => setTimeout(r, 180))
      const updated = applyReview(selected, action, { reviewer, note })
      const next: DiscoveryState = {
        ...state,
        candidates: state.candidates.map((c) =>
          c.candidate_id === updated.candidate_id ? updated : c,
        ),
        audits: [
          {
            at: updated.reviewed_at || new Date().toISOString(),
            actor: reviewer,
            action: action,
            candidate_id: updated.candidate_id,
            detail: note || updated.status,
          },
          ...state.audits,
        ].slice(0, 80),
      }
      persist(next)
      setSelectedId(updated.candidate_id)
      setNote('')
      setMsg(zh ? `已记录：${updated.status}` : `Recorded: ${updated.status}`)
    } finally {
      setBusy(null)
    }
  }

  function resetSim() {
    const next = resetDiscoveryState()
    setState(next)
    setSuggestion(null)
    setNote('')
    setMsg(zh ? '已重置模拟数据并重新播种扫描' : 'Reset simulated data and re-seeded scan')
    setSelectedId(
      next.candidates.find((c) => c.status === 'PENDING_RO')?.candidate_id ??
        next.candidates[0]?.candidate_id ??
        null,
    )
    setFilter('PENDING_RO')
  }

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
          <a className="archive-btn" href={NOTEBOOK_IPYNB} target="_blank" rel="noreferrer">
            {t('riskDiscoveryNotebookIpynb')}
          </a>
          <a className="archive-btn" href={NOTEBOOK_COLAB} target="_blank" rel="noreferrer">
            {t('riskDiscoveryNotebookColab')}
          </a>
          <a className="archive-btn" href={CRMP_DISCOVERY_URL} target="_blank" rel="noreferrer">
            {t('riskDiscoveryOpenExternal')}
          </a>
        </div>
      </header>

      <ol className="rd-pipeline" data-testid="rd-pipeline">
        <li>{t('riskDiscoveryStep1')}</li>
        <li>{t('riskDiscoveryStep2')}</li>
        <li>{t('riskDiscoveryStep3')}</li>
        <li>{t('riskDiscoveryStep4')}</li>
      </ol>

      <div className="rd-stats" data-testid="rd-stats">
        <div className="rd-stat">
          <span className="rd-stat-label">{t('riskDiscoveryPending')}</span>
          <strong data-testid="rd-stat-pending">{stats.pending}</strong>
        </div>
        <div className="rd-stat">
          <span className="rd-stat-label">{t('riskDiscoveryCandidates')}</span>
          <strong data-testid="rd-stat-candidates">{stats.candidates}</strong>
        </div>
        <div className="rd-stat">
          <span className="rd-stat-label">{t('riskDiscoveryMonitoring')}</span>
          <strong data-testid="rd-stat-monitoring">{stats.monitoring}</strong>
        </div>
        <div className="rd-stat">
          <span className="rd-stat-label">{t('riskDiscoveryLatestScan')}</span>
          <strong data-testid="rd-stat-latest">{stats.latest?.candidates_new ?? 0}</strong>
          <span className="rd-stat-hint">{stats.latest?.scan_id ?? '—'}</span>
        </div>
      </div>

      <section className="rd-monitors cardish" data-testid="rd-monitors">
        <h3>{t('riskDiscoveryMonitorsTitle')}</h3>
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

      <section className="rd-controls cardish" data-testid="rd-controls">
        <div className="rd-controls-row">
          <button
            type="button"
            className="archive-btn primary-archive"
            disabled={busy === 'scan'}
            onClick={() => void scanNow()}
            data-testid="rd-scan"
          >
            {busy === 'scan' ? t('riskDiscoveryScanning') : t('riskDiscoveryScan')}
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
            {(filter === 'ALL' ? state.candidates : filtered).map((c) => (
              <option key={c.candidate_id} value={c.candidate_id}>
                {c.method} · {c.scenario.slice(0, 72)} · {c.candidate_id}
              </option>
            ))}
          </select>
        </label>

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
            onClick={() => void review('APPROVE_FOR_VALIDATION')}
            data-testid="rd-approve-validation"
          >
            {t('riskDiscoveryApproveValidation')}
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
          <button
            type="button"
            className="archive-btn primary-archive"
            disabled={!selected || !!busy}
            onClick={() => void review('APPROVE_FOR_MONITORING')}
            data-testid="rd-approve-monitoring"
          >
            {t('riskDiscoveryApproveMonitoring')}
          </button>
        </div>
        {msg ? (
          <p className="rd-msg" data-testid="rd-msg">
            {msg}
          </p>
        ) : null}
        <p className="muted rd-hint">{t('riskDiscoveryReviewHint')}</p>
      </section>

      <div className="rd-filters" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f.code}
            type="button"
            role="tab"
            className={filter === f.code ? 'active' : ''}
            onClick={() => setFilter(f.code)}
            data-testid={`rd-filter-${f.code}`}
          >
            {zh ? f.zh : f.en}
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
                  <span className="rd-queue-method">
                    {zh ? METHOD_LABEL[c.method].zh : METHOD_LABEL[c.method].en}
                  </span>
                  <span className={`rd-pill rd-pill-${c.severity.toLowerCase()}`}>{c.severity}</span>
                  <span className="rd-queue-status">{c.status}</span>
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
            {state.audits.slice(0, 12).map((a, i) => (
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
    </div>
  )
}

function CandidateDetail({ c, zh }: { c: DiscoveryCandidate; zh: boolean }) {
  return (
    <section className="rd-detail cardish" data-testid="rd-detail">
      <div className="rd-detail-head">
        <div>
          <div className="rd-detail-id">{c.candidate_id}</div>
          <h3>{c.proposed_indicator}</h3>
          <p className="muted">{c.scenario}</p>
        </div>
        <span className="rd-pill">{c.status}</span>
      </div>
      <dl className="rd-detail-grid">
        <div>
          <dt>{zh ? '方法' : 'Method'}</dt>
          <dd>{zh ? METHOD_LABEL[c.method].zh : METHOD_LABEL[c.method].en}</dd>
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
          <dt>{zh ? '提案技能' : 'Proposed skill'}</dt>
          <dd className="mono">{c.proposed_skill_code}</dd>
        </div>
        <div>
          <dt>{zh ? '分数' : 'Score'}</dt>
          <dd>
            {c.score.toFixed(3)} · rel {(c.relative_score * 100).toFixed(0)}%
          </dd>
        </div>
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
          {zh ? '已晋升高拟监控：' : 'Promoted into simulated monitoring: '}
          <span className="mono">{c.skill_code}</span> · <span className="mono">{c.monitor_id}</span>
        </p>
      ) : null}
      <pre className="rd-evidence">{JSON.stringify(c.evidence, null, 2)}</pre>
    </section>
  )
}
