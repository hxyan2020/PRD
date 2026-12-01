import type { IncidentRecord, Lang, RiskVerdict } from './types.js'

export type RiskVerdictCounts = {
  at_risk: number
  no_risk: number
  unclear: number
  unset: number
}

export function normalizeRiskVerdict(raw: unknown): RiskVerdict | null {
  const s = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, '_')
  if (s === 'at_risk' || s === 'risk' || s === 'yes' || s === '有风险' || s === '有風險') {
    return 'at_risk'
  }
  if (
    s === 'no_risk' ||
    s === 'norisk' ||
    s === 'no' ||
    s === '无风险' ||
    s === '無風險' ||
    s === '没有风险' ||
    s === '沒有風險'
  ) {
    return 'no_risk'
  }
  if (s === 'unclear' || s === 'unknown' || s === '尚不明确' || s === '尚不明確' || s === '待确认') {
    return 'unclear'
  }
  return null
}

export function riskVerdictLabel(v: RiskVerdict | null | undefined, lang: Lang): string {
  const hans = lang === 'zh-Hans'
  const zh = lang === 'zh-Hans' || lang === 'zh-Hant'
  if (v === 'at_risk') return hans ? '有风险' : zh ? '有風險' : 'At risk'
  if (v === 'no_risk') return hans ? '无风险' : zh ? '無風險' : 'No risk'
  if (v === 'unclear') return hans ? '尚不明确' : zh ? '尚不明確' : 'Unclear'
  return hans ? '未判定' : zh ? '未判定' : 'Unset'
}

export function riskVerdictEmoji(v: RiskVerdict | null | undefined): string {
  if (v === 'at_risk') return '🔴'
  if (v === 'no_risk') return '🟢'
  if (v === 'unclear') return '🟡'
  return '⚪'
}

/**
 * Force report markdown verdict lines to match the durable incident ruling.
 * Stops LLM rewrites from saying「尚不明确／Undetermined」while the draft tip
 * already shows 🟢 无风险 / No risk (or the reverse).
 */
export function syncReportBodyWithVerdict(
  body: string,
  verdict: RiskVerdict | null | undefined,
  lang: Lang,
): string {
  if (!verdict) return body
  const label = `${riskVerdictEmoji(verdict)} **${riskVerdictLabel(verdict, lang)}**`
  const lines = String(body || '').split('\n')
  let touched = false
  const next = lines.map((line) => {
    if (
      !/(最终判定|最終判定|Final\s*(?:verdict|determination)|Current\s*verdict|当前判定|當前判定|助手推荐判定|助手推薦判定|Assistant recommends)/i.test(
        line,
      )
    ) {
      return line
    }
    touched = true
    // Keep leading bullets / emoji section labels; replace the value after ：/:
    if (/[：:]/.test(line)) {
      return line.replace(/([：:]\s*)(.*)$/, `$1${label}`)
    }
    return `${line.replace(/\s*$/, '')}：${label}`
  })
  if (touched) return next.join('\n')
  // No verdict line present — append a canonical one under the header area.
  const insert =
    lang === 'zh-Hans'
      ? `⚖️ **最终判定：** ${label}`
      : lang === 'zh-Hant'
        ? `⚖️ **最終判定：** ${label}`
        : `⚖️ **Final verdict:** ${label}`
  return `${insert}\n\n${body}`.trim()
}

export function countRiskVerdicts(incidents: IncidentRecord[]): RiskVerdictCounts {
  const out: RiskVerdictCounts = { at_risk: 0, no_risk: 0, unclear: 0, unset: 0 }
  for (const inc of incidents) {
    if (inc.riskVerdict === 'at_risk') out.at_risk += 1
    else if (inc.riskVerdict === 'no_risk') out.no_risk += 1
    else if (inc.riskVerdict === 'unclear') out.unclear += 1
    else out.unset += 1
  }
  return out
}

/**
 * True when the operator supplied mid-case evidence (supplement paste, skip
 * reason, escalate feedback, or free-text evidence after step actions started).
 * Opening alert gather alone does **not** count — Done-only click-throughs
 * should recommend 尚不明确, not 有风险 from severity.
 */
export function hasOperatorStepEvidence(session: {
  interactions?: { kind: string; text?: string }[]
}): boolean {
  const ix = session.interactions || []
  for (const i of ix) {
    const t = (i.text || '').trim()
    if (i.kind === 'escalate_feedback' && t) return true
    if (i.kind === 'evidence' && /^supplement:/i.test(t)) return true
    // Required-skip text reply (button tap is guide_step_skip_*).
    if (i.kind === 'step_skip' && t && !/^guide_step_skip/i.test(t)) return true
  }
  let stepFlowStarted = false
  for (const i of ix) {
    const t = (i.text || '').trim()
    if (
      i.kind === 'step_done' ||
      i.kind === 'step_skip' ||
      i.kind === 'escalate' ||
      (i.kind === 'command' && /guide_step_/.test(t))
    ) {
      stepFlowStarted = true
      continue
    }
    if (!stepFlowStarted) continue
    if (
      (i.kind === 'evidence' ||
        i.kind === 'alert' ||
        i.kind === 'note' ||
        i.kind === 'escalate_feedback') &&
      t &&
      !/^guide_step_/i.test(t) &&
      !/^(?:值班人员已完成步骤|值班人員已完成步驟|Operator marked step done|值班人员跳过|值班人員跳過|Operator skipped)/i.test(
        t,
      )
    ) {
      return true
    }
  }
  return false
}

/** Soft suggestion only — never auto-write without human confirm. */
export function suggestRiskVerdict(
  severity: string,
  opts?: { hasOperatorEvidence?: boolean },
): RiskVerdict {
  // Clicked Done/Skip through the path with no evidence → never bias to 有风险.
  if (opts && opts.hasOperatorEvidence === false) return 'unclear'
  const s = (severity || '').toUpperCase()
  if (s.includes('P0') || s.includes('P1')) return 'at_risk'
  if (s.includes('P3')) return 'no_risk'
  return 'unclear'
}
