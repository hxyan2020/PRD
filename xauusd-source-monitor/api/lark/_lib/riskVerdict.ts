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
 * Strip LLM chat fluff + leaked draft-tip copy from report markdown so the
 * card body is only the report (instructions live in the card tip above).
 * Also normalizes blank lines between emoji section headers.
 */
export function scrubReportMarkdown(body: string): string {
  const raw = String(body || '').replace(/\r\n/g, '\n')
  if (!raw.trim()) return ''

  const dropLine = (line: string): boolean => {
    const s = line.trim()
    if (!s) return false
    if (/^(---|\*\*\*|___)$/.test(s)) return true
    if (/^当前仍在/.test(s) && /排查报告草稿/.test(s)) return true
    if (/^目前仍在/.test(s) && /排查報告草稿/.test(s)) return true
    if (/^Still on an?\b/i.test(s) && /investigation report draft/i.test(s)) return true
    if (/打招呼不会改写报告|打招呼不會改寫報告|Greetings do not rewrite/i.test(s)) {
      return true
    }
    if (/若要改报告|若要改報告|Send a real edit|确认后点|確認後點|Archive & finish/i.test(s) &&
      /草稿|draft|复盘|複盤|review/i.test(s)
    ) {
      return true
    }
    if (/^📝\s*\*{0,2}(排查报告草稿|排查報告草稿|Investigation report draft)\*{0,2}\s*$/i.test(s)) {
      return true
    }
    if (/^•\s*(直接发文字告诉我怎么改|直接發文字告訴我怎麼改|Chat edits|确认无误后点|確認無誤後點|When ready, tap)/i.test(s)) {
      return true
    }
    if (
      /^(Sure[!！]?|Of course[!！]?|Absolutely[!！]?|Okay[!！]?|OK[!！]?|好的[!！]?|当然[!！]?|當然[!！]?)(\s|$)/i.test(
        s,
      ) &&
      s.length < 160
    ) {
      return true
    }
    if (
      /^(Sure[!！]?\s*)?(Here'?s|Here is|Below is)\s+(the\s+)?(revised\s+|updated\s+|full\s+)?(investigation\s+)?report\b/i.test(
        s,
      )
    ) {
      return true
    }
    if (
      /^(根据|根據|按|依据|依據).{0,40}(要求|意见|意見|指示|context|instructions?).{0,60}(改写|改寫|如下)/i.test(
        s,
      )
    ) {
      return true
    }
    return false
  }

  const kept: string[] = []
  let started = false
  for (const line of raw.split('\n')) {
    if (!started) {
      if (!line.trim() || dropLine(line) || /^(---|\*\*\*|___)$/.test(line.trim())) {
        continue
      }
      started = true
    }
    if (dropLine(line)) continue
    kept.push(line)
  }

  let t = kept.join('\n').trim()
  // Ensure a blank line before major emoji section headers.
  t = t.replace(
    /\n(?!\n)(?=(?:📋|🕒|📥|✅|🧭|⚖️|🟠|⚠️|📌|📊|🔗)\s*\*\*)/g,
    '\n\n',
  )
  t = t.replace(/\n{3,}/g, '\n\n')
  return t.trim()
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
  const scrubbed = scrubReportMarkdown(body)
  if (!verdict) return scrubbed
  const label = `${riskVerdictEmoji(verdict)} **${riskVerdictLabel(verdict, lang)}**`
  const lines = String(scrubbed || '').split('\n')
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
    // Rebuild a clean "label：** verdict" line (avoid nested ** from LLM drafts).
    const kw =
      line.match(/(最终判定|最終判定|Final\s*(?:verdict|determination)|Current\s*verdict|当前判定|當前判定|助手推荐判定|助手推薦判定|Assistant recommends)/i)?.[0] ||
      '最终判定'
    const lead = line
      .slice(0, line.toLowerCase().indexOf(kw.toLowerCase()))
      .replace(/\*+\s*$/, '')
      .trimEnd()
    return `${lead}${lead ? ' ' : ''}**${kw}：** ${label}`.trim()
  })
  if (touched) return next.join('\n')
  // No verdict line present — append a canonical one under the header area.
  const insert =
    lang === 'zh-Hans'
      ? `⚖️ **最终判定：** ${label}`
      : lang === 'zh-Hant'
        ? `⚖️ **最終判定：** ${label}`
        : `⚖️ **Final verdict:** ${label}`
  return `${insert}\n\n${scrubbed}`.trim()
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
