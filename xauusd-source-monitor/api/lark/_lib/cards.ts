import { atOpenIdMarkdown } from './client.js'
import { ESCALATE_TARGET_NAME } from './escalate.js'
import { isZh } from './lang.js'
import { reportDisplayTitle } from './parse.js'
import { formatNodeBodyForLark } from './plain.js'
import {
  countRiskVerdicts,
  riskVerdictEmoji,
  riskVerdictLabel,
  scrubReportMarkdown,
} from './riskVerdict.js'
import type {
  GuideStep,
  IncidentRecord,
  KbItem,
  Lang,
  RiskVerdict,
  SkillRec,
} from './types.js'

const SKILLS_URL = 'https://vex-llm-proxy.vercel.app/#/skills'
const KNOWLEDGE_URL = 'https://vex-llm-proxy.vercel.app/#/knowledge'
const MARKET_URL = 'https://vex-llm-proxy.vercel.app/#/market'
const DASHBOARD_URL = 'https://vex-llm-proxy.vercel.app/#/reports'
const ALERT_OPTIMIZE_URL = 'https://vex-llm-proxy.vercel.app/#/alert-optimize'

/** Desk entry for alert-threshold / CSV+API analysis. */
export function alertOptimizeCard(lang: Lang): Record<string, unknown> {
  const hans = lang === 'zh-Hans'
  const zh = isZh(lang)
  const title = hans
    ? '告警优化'
    : zh
      ? '告警優化'
      : 'Alert optimize'
  const body = hans
    ? [
        '🛠️ **告警优化／通用分析（桌面）**',
        '',
        '页面两个入口：',
        '• **告警优化** — 三槽数据源（底层数据／告警日志／人工标注是否有效，至少一项）→ 可选告警名称 → 多选优化方向（阈值／窗口／扫描频率／未监控风险…）→ 按排查路径产出',
        '• **通用分析** — CSV／API + 自由问题 → 读到什么／图表／答案／数据问题／假设',
        '',
        '均可一键报告／复制。',
        '',
        `[打开告警优化页](${ALERT_OPTIMIZE_URL})`,
      ].join('\n')
    : zh
      ? [
          '🛠️ **告警優化／通用分析（桌面）**',
          '',
          '兩個入口：**告警優化**（三槽數據 + 告警名／優化方向）與 **通用分析**（CSV／API + 問題）；均含圖表與一鍵報告／複製。',
          '',
          `[打開告警優化頁](${ALERT_OPTIMIZE_URL})`,
        ].join('\n')
      : [
          '🛠️ **Alert optimize / General analysis (web desk)**',
          '',
          'Two entries:',
          '• **Alert optimize** — three slots (underlying / alert logs / human labels; ≥1) → optional alert name → multi-select directions → investigation path',
          '• **General analysis** — CSV/API + free-form question → readback / charts / answer / issues / assumptions',
          '',
          'One-click report / copy on both.',
          '',
          `[Open Alert optimize](${ALERT_OPTIMIZE_URL})`,
        ].join('\n')
  return simpleCard(title, body, 'turquoise')
}

function severityEmoji(sev: string): string {
  const s = (sev || '').toUpperCase()
  if (s.includes('P0')) return '🔴'
  if (s.includes('P1')) return '🟠'
  if (s.includes('P2')) return '🔵'
  if (s.includes('P3')) return '⚪'
  return '📌'
}

/** Step number + check text only (skill id lives on the overview header). */
function stripSkillIdPrefix(raw: string): string {
  return raw.replace(/^(?:\[[^\]]+\]|【[^】]+】)\s*/, '').trim() || raw.trim()
}

function formatStepLine(raw: string, index: number): string {
  return `${index + 1}. ${stripSkillIdPrefix(raw)}`
}

export function investigationCard(args: {
  lang: Lang
  title: string
  severity: string
  summary: string
  nextSteps: string[]
  actions: string[]
  skills: string[]
  knowledge: string[]
  incidentId?: string
  riskVerdict?: RiskVerdict
  /** First report in a case — remind user they can paste another alert into the same review. */
  showAddAlertHint?: boolean
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const zh = isZh(args.lang)
  const hans = args.lang === 'zh-Hans'
  // Final verdict is only after the path completes — not mid-investigation.
  void args.riskVerdict
  const emoji = severityEmoji(args.severity)
  // Path is rendered once on investigationPathOverviewCard — never again here.
  // Preferred Action / 文末参考 removed from investigate cards.
  void args.knowledge
  void args.nextSteps
  void args.actions
  void args.skills

  const sevLabel = hans
    ? `${emoji} **建议严重度：** **${args.severity}**（需当班确认）`
    : zh
      ? `${emoji} **建議嚴重度：** **${args.severity}**（需當班確認）`
      : `${emoji} **Severity proposal:** **${args.severity}** (on-duty confirm)`

  return {
    config: { wide_screen_mode: true },
    header: {
      template: args.severity === 'P0' ? 'red' : args.severity === 'P1' ? 'orange' : 'blue',
      title: { tag: 'plain_text', content: args.title },
    },
    elements: [
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content: `${sevLabel}\n\n${args.summary}`,
        },
      },
      ...(args.showAddAlertHint
        ? [
            { tag: 'hr' },
            {
              tag: 'div',
              text: {
                tag: 'lark_md',
                content: hans
                  ? [
                      '💡 **提示：**',
                      '• 直接跟我说下一步／贴证据／截图，我会继续本条排查。',
                      '• 若再贴 **新告警**，会结束本条并只分析新告警；要串联多条，请在「还有其他告警吗」时继续粘贴后再点 **开始分析**。',
                      '• 排查告一段落后点 **结束排查** — 再选是否生成报告。',
                    ].join('\n')
                  : zh
                    ? [
                        '💡 **提示：**',
                        '• 直接跟我說下一步／貼證據／截圖，我會繼續本條排查。',
                        '• 若再貼 **新告警**，會結束本條並只分析新告警；要串聯多條，請在「還有其他告警嗎」時繼續貼上後再點 **開始分析**。',
                        '• 排查告一段落後點 **結束排查** — 再選是否生成報告。',
                      ].join('\n')
                    : [
                        '💡 **Tip:**',
                        '• Keep chatting / paste step evidence — I’ll continue this case.',
                        '• Pasting a **new alert** closes this case and analyzes only that alert. To bundle several, add them at the “any more alerts?” step, then tap **Start analysis**.',
                        '• When ready, tap **End & generate report**.',
                      ].join('\n'),
              },
            },
          ]
        : []),
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content: hans
            ? '⌨️ **操作** — 自由对话继续排查；结束后点下方按钮'
            : zh
              ? '⌨️ **操作** — 自由對話繼續排查；結束後點下方按鈕'
              : '⌨️ **Actions** — keep chatting; tap below when ready to end',
        },
      },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '结束排查' : zh ? '結束排查' : 'End case',
            },
            type: 'primary',
            value: {
              action: 'end_investigation',
              incidentId: args.incidentId || '',
              ...invButtonRoute(args),
            },
          },
        ],
      },
    ],
  }
}

function formatGuidePathLines(steps: GuideStep[], lang: Lang): string {
  const hans = lang === 'zh-Hans'
  const zh = isZh(lang)
  if (!steps.length) {
    return hans
      ? '_暂无 Skill.check 步骤 — 请补充告警原文。_'
      : zh
        ? '_暫無 Skill.check 步驟 — 請補充告警原文。_'
        : '_No Skill.check steps yet — paste the alert text._'
  }
  return steps
    .map((s, i) => {
      const mark =
        s.status === 'done'
          ? '✅'
          : s.status === 'skipped'
            ? '⏭'
            : '⬜'
      const opt = s.required
        ? hans
          ? '必做'
          : zh
            ? '必做'
            : 'required'
        : hans
          ? '可选'
          : zh
            ? '可選'
            : 'optional'
      const body = stripSkillIdPrefix(s.label)
      return `${mark} ${i + 1}. ${body} _(${opt})_`
    })
    .join('\n')
}

/** Normalize Skill.action atom for display: 「若A：则B」→「A → B」. */
export function formatDecisionBranchLine(raw: string): string {
  const t = raw.replace(/\s+/g, ' ').trim()
  if (!t) return t
  const m = t.match(/^(.+?)[：:]\s*(.+)$/)
  if (m) return `${m[1]!.trim()} → ${m[2]!.trim()}`
  return t
}

/**
 * One organic block: Skill.check path + Skill.action decisions together.
 */
export function formatPathWithDecisions(args: {
  lang: Lang
  steps: GuideStep[]
  decisionBranches?: string[]
}): string {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const pathMd = formatGuidePathLines(args.steps, args.lang)
  const doneCount = args.steps.filter((s) => s.status === 'done' || s.status === 'skipped').length
  const branches = (args.decisionBranches || []).map(formatDecisionBranchLine).filter(Boolean)
  const head = hans
    ? `🧭 **排查路径与决策**（${doneCount}/${args.steps.length}）`
    : zh
      ? `🧭 **排查路徑與決策**（${doneCount}/${args.steps.length}）`
      : `🧭 **Path & decisions** (${doneCount}/${args.steps.length})`
  if (!branches.length) {
    return `${head}\n\n${pathMd}`
  }
  const decHead = hans
    ? '↳ **决策（随本链路推进）**'
    : zh
      ? '↳ **決策（隨本鏈路推進）**'
      : '↳ **Decisions (with this path)**'
  const decLines = branches.map((b) => `• ${b}`).join('\n')
  return `${head}\n\n${pathMd}\n\n${decHead}\n${decLines}`
}

/**
 * Pack as many alert clips as fit in Feishu button `value` (~1KB for the whole
 * object). Shrinks per-alert length first; never hard-caps at 8 so large batches
 * still recover when durable session is cold.
 */
export function packAlertsForButtonStash(
  alerts: string[],
  budgetChars = 800,
): string[] {
  const cleaned = alerts
    .map((a) => a.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
  if (!cleaned.length) return []
  const n = cleaned.length
  let per = n <= 3 ? 220 : n <= 8 ? 140 : n <= 16 ? 80 : 48
  for (; per >= 36; per -= 12) {
    const packed = cleaned.map((a) => a.slice(0, per))
    if (JSON.stringify(packed).length <= budgetChars) return packed
  }
  const min = 36
  const out: string[] = []
  for (const a of cleaned) {
    const next = [...out, a.slice(0, min)]
    if (JSON.stringify(next).length > budgetChars) break
    out.push(a.slice(0, min))
  }
  return out.length ? out : [cleaned[0]!.slice(0, min)]
}

/**
 * Pre-analysis gate: stash alert(s), ask for more, start only on button.
 */
export function alertGatherCard(args: {
  lang: Lang
  alerts: string[]
  /** Stash on the button so start_analysis still finds the session if callback omits chat_id. */
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const n = args.alerts.length
  const title = hans
    ? '收到告警 — 是否还有其他？'
    : zh
      ? '收到告警 — 是否還有其他？'
      : 'Alert received — any more?'
  // Keep each list row short so multi-alert pastes stay scannable on mobile.
  // Never drop rows — operators must see every collected alert.
  const rowMax = n <= 3 ? 180 : n <= 8 ? 120 : n <= 16 ? 80 : 56
  const list =
    args.alerts
      .map((a, i) => {
        const one = a.replace(/\s+/g, ' ').trim().slice(0, rowMax)
        return `${i + 1}. ${one}${a.trim().length > rowMax ? '…' : ''}`
      })
      .join('\n') || (hans ? '（暂无）' : zh ? '（暫無）' : '(none)')
  const body = hans
    ? [
        `📥 **已收集 ${n} 条告警**（可继续粘贴更多，串联分析）`,
        '',
        list,
        '',
        '还有其他告警要一起看吗？没有的话点 **开始分析**。',
      ].join('\n')
    : zh
      ? [
          `📥 **已收集 ${n} 條告警**（可繼續貼上更多，串聯分析）`,
          '',
          list,
          '',
          '還有其他告警要一起看嗎？沒有的話點 **開始分析**。',
        ].join('\n')
      : [
          `📥 **Collected ${n} alert(s)** — paste more to analyze together.`,
          '',
          list,
          '',
          'Any more alerts? If not, tap **Start analysis**.',
        ].join('\n')
  // Embed truncated alerts on the button so start_analysis works even if durable
  // session is missing on another serverless instance (Feishu value ~1KB budget).
  const stashedAlerts = packAlertsForButtonStash(args.alerts)
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'wathet',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '开始分析' : zh ? '開始分析' : 'Start analysis',
            },
            type: 'primary',
            value: {
              action: 'start_analysis',
              lang: args.lang,
              alerts: stashedAlerts,
              ...(args.chatId ? { chatId: args.chatId } : {}),
              ...(args.chatType ? { chatType: args.chatType } : {}),
            },
          },
        ],
      },
    ],
  }
}

/**
 * Receipt when the operator adds a free-text note during alert gather
 * (not a new alert paste) — echo what was received, keep 开始分析.
 */
export function gatherSupplementAckCard(args: {
  lang: Lang
  note: string
  alerts: string[]
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const n = args.alerts.filter((a) => !/^\[补充\]/.test(a.trim())).length
  const note = args.note.replace(/\s+/g, ' ').trim().slice(0, 400)
  const title = hans
    ? '收到补充信息'
    : zh
      ? '收到補充資訊'
      : 'Supplement received'
  const body = hans
    ? [
        '📥 **本条已收到：**',
        note || '（空）',
        '',
        `📚 **当前已收集 ${n} 条告警**（可继续贴告警或补充说明）`,
        '',
        '没有更多了请点 **开始分析**。',
      ].join('\n')
    : zh
      ? [
          '📥 **本條已收到：**',
          note || '（空）',
          '',
          `📚 **當前已收集 ${n} 條告警**（可繼續貼告警或補充說明）`,
          '',
          '沒有更多了請點 **開始分析**。',
        ].join('\n')
      : [
          '📥 **Just received:**',
          note || '(empty)',
          '',
          `📚 **${n} alert(s) collected** — paste more alerts or notes.`,
          '',
          'When ready, tap **Start analysis**.',
        ].join('\n')
  const stashedAlerts = packAlertsForButtonStash(args.alerts)
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'blue',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '开始分析' : zh ? '開始分析' : 'Start analysis',
            },
            type: 'primary',
            value: {
              action: 'start_analysis',
              lang: args.lang,
              alerts: stashedAlerts,
              ...(args.chatId ? { chatId: args.chatId } : {}),
              ...(args.chatType ? { chatType: args.chatType } : {}),
            },
          },
        ],
      },
    ],
  }
}

/**
 * Message 1: 排查总览 — severity + analysis summary + full path/decisions (once).
 * Followed by investigationStepGuideCard as a second message.
 */
export function investigationPathOverviewCard(args: {
  lang: Lang
  title: string
  severity: string
  summary: string
  steps: GuideStep[]
  actions: string[]
  /** Skill.action atoms — rendered with the path as one organic block. */
  decisionBranches?: string[]
  skills: string[]
  knowledge: string[]
  incidentId?: string
  riskVerdict?: RiskVerdict
  showAddAlertHint?: boolean
  /** 1-based index promised for the follow-up step card (defaults to 1). */
  nextStepNumber?: number
}): Record<string, unknown> {
  const zh = isZh(args.lang)
  const hans = args.lang === 'zh-Hans'
  // Final verdict only after path complete — omit mid-flow verdict UI.
  void args.riskVerdict
  const emoji = severityEmoji(args.severity)
  // Preferred Action / 文末参考 removed — decisions live under 排查路径与决策.
  void args.knowledge
  void args.actions
  const skillLine = (args.skills || []).filter(Boolean).slice(0, 4).join('；')
  const skillBlock = skillLine
    ? hans
      ? `🧩 **命中 Skill：** ${skillLine}`
      : zh
        ? `🧩 **命中 Skill：** ${skillLine}`
        : `🧩 **Matched Skill:** ${skillLine}`
    : ''
  const sevLabel = hans
    ? `${emoji} **建议严重度：** **${args.severity}**（需当班确认）`
    : zh
      ? `${emoji} **建議嚴重度：** **${args.severity}**（需當班確認）`
      : `${emoji} **Severity proposal:** **${args.severity}** (on-duty confirm)`
  const pathLabel = formatPathWithDecisions({
    lang: args.lang,
    steps: args.steps,
    decisionBranches: args.decisionBranches,
  })
  const headBody = [sevLabel, skillBlock, args.summary].filter(Boolean).join('\n\n')

  return {
    config: { wide_screen_mode: true },
    header: {
      template: args.severity === 'P0' ? 'red' : args.severity === 'P1' ? 'orange' : 'blue',
      title: { tag: 'plain_text', content: args.title },
    },
    elements: [
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content: headBody,
        },
      },
      { tag: 'hr' },
      { tag: 'div', text: { tag: 'lark_md', content: pathLabel } },
      ...(args.showAddAlertHint
        ? [
            { tag: 'hr' },
            {
              tag: 'div',
              text: {
                tag: 'lark_md',
                content: (() => {
                  const n = Math.max(1, Math.floor(args.nextStepNumber || 1))
                  return hans
                    ? `💡 **下一条消息**会给出第 ${n} 步。`
                    : zh
                      ? `💡 **下一則訊息**會給出第 ${n} 步。`
                      : `💡 **Next message** starts step ${n}.`
                })(),
              },
            },
          ]
        : []),
      // End options live on each step card (4th / 5th), not on the path overview.
    ],
  }
}

/**
 * Shared step actions.
 * Primary: 补充信息 / 升级 · 已完成此步
 * Divider, then exit-ish: 跳过 / 结束排查
 * 「结束排查」opens a follow-up asking whether to generate a report.
 */
/** Stash chat routing on investigation buttons (survives empty open_chat_id / Yan-only). */
function invButtonRoute(args: {
  lang: Lang
  chatId?: string
  chatType?: string
}): { lang: Lang; chatId: string; chatType: string } {
  return {
    lang: args.lang,
    chatId: args.chatId || '',
    chatType: args.chatType || '',
  }
}

function stepGuideActionElements(args: {
  lang: Lang
  step: GuideStep
  incidentId?: string
  escalateRoles?: string[]
  chatId?: string
  chatType?: string
}): Record<string, unknown>[] {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  // Escalate always routes to Yan Haixiang (unique open_id) — never RC/BIT peers.
  const rolesLabel = ESCALATE_TARGET_NAME
  void args.escalateRoles
  const route = invButtonRoute(args)
  // Two buttons per action row — Lark mobile truncates 4+ in one row.
  const primaryRow: Record<string, unknown>[] = [
    {
      tag: 'button',
      text: {
        tag: 'plain_text',
        content: hans ? '补充信息' : zh ? '補充資訊' : 'Add info',
      },
      type: 'default',
      value: {
        action: 'guide_step_supplement',
        stepId: args.step.id,
        incidentId: args.incidentId || '',
        ...route,
      },
    },
    {
      tag: 'button',
      text: {
        tag: 'plain_text',
        // Label names the unique escalatee — delivery is always Yan open_id.
        content: hans
          ? `升级 · ${ESCALATE_TARGET_NAME}`
          : zh
            ? `升級 · ${ESCALATE_TARGET_NAME}`
            : `Escalate · ${ESCALATE_TARGET_NAME}`,
      },
      type: 'default',
      value: {
        action: 'guide_step_escalate',
        stepId: args.step.id,
        incidentId: args.incidentId || '',
        roles: [rolesLabel],
        targetName: ESCALATE_TARGET_NAME,
        ...route,
      },
    },
  ]
  const doneRow: Record<string, unknown>[] = [
    {
      tag: 'button',
      text: {
        tag: 'plain_text',
        content: hans ? '已完成此步' : zh ? '已完成此步' : 'Done this step',
      },
      // Default (no color) — only Archive elsewhere stays primary blue.
      type: 'default',
      value: {
        action: 'guide_step_done',
        stepId: args.step.id,
        incidentId: args.incidentId || '',
        ...route,
      },
    },
  ]
  // Skip + End case sit below a divider — opt-out / exit, not the main path.
  const exitRow: Record<string, unknown>[] = [
    {
      tag: 'button',
      text: { tag: 'plain_text', content: hans ? '跳过' : zh ? '跳過' : 'Skip' },
      type: 'default',
      value: {
        action: 'guide_step_skip',
        stepId: args.step.id,
        incidentId: args.incidentId || '',
        ...route,
      },
    },
    {
      tag: 'button',
      text: {
        tag: 'plain_text',
        content: hans ? '结束排查' : zh ? '結束排查' : 'End case',
      },
      type: 'default',
      value: {
        action: 'end_investigation',
        stepId: args.step.id,
        incidentId: args.incidentId || '',
        ...route,
      },
    },
  ]
  return [
    { tag: 'action', actions: primaryRow },
    { tag: 'action', actions: doneRow },
    { tag: 'hr' },
    { tag: 'action', actions: exitRow },
  ]
}

/** After「结束排查」: ask whether to generate a report. */
export function investigationEndAskReportCard(args: {
  lang: Lang
  incidentId?: string
  stepId?: string
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const route = invButtonRoute(args)
  const title = hans ? '结束排查' : zh ? '結束排查' : 'End investigation'
  const body = hans
    ? [
        '准备结束本次排查。',
        '',
        '**是否需要生成排查报告？**',
        '',
        '• **生成报告** — 输出全文草稿，你可再改后归档',
        '• **不生成报告** — 直接结束，记为排查过 · 无风险',
      ].join('\n')
    : zh
      ? [
          '準備結束本次排查。',
          '',
          '**是否需要生成排查報告？**',
          '',
          '• **生成報告** — 輸出全文草稿，你可再改後歸檔',
          '• **不生成報告** — 直接結束，記為排查過 · 無風險',
        ].join('\n')
      : [
          'Ready to end this investigation.',
          '',
          '**Generate an investigation report?**',
          '',
          '• **Generate report** — draft full text for edit / archive',
          '• **No report** — end now (investigated · no risk)',
        ].join('\n')
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'orange',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '生成报告' : zh ? '生成報告' : 'Generate report',
            },
            type: 'primary',
            value: {
              action: 'end_and_report',
              incidentId: args.incidentId || '',
              stepId: args.stepId || '',
              ...route,
            },
          },
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '不生成报告' : zh ? '不生成報告' : 'No report',
            },
            type: 'default',
            value: {
              action: 'end_without_report',
              incidentId: args.incidentId || '',
              stepId: args.stepId || '',
              ...route,
            },
          },
        ],
      },
    ],
  }
}

/** Message 2+: step card — row1 补充/跳过 · row2 升级/结束 · row3 已完成此步. */
export function investigationStepGuideCard(args: {
  lang: Lang
  step: GuideStep
  stepIndex: number
  totalSteps: number
  incidentId?: string
  /** When set, show 升级 button targeting these roles (RC/BIT/…). */
  escalateRoles?: string[]
  /** Skill.action atoms — shown with this step as one path+decision unit. */
  decisionBranches?: string[]
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const n = args.stepIndex + 1
  const optBadge = args.step.required
    ? hans
      ? '必做'
      : zh
        ? '必做'
        : 'Required'
    : hans
      ? '可选'
      : zh
        ? '可選'
        : 'Optional'
  const title = hans
    ? `排查步骤 ${n}/${args.totalSteps}`
    : zh
      ? `排查步驟 ${n}/${args.totalSteps}`
      : `Investigation step ${n}/${args.totalSteps}`
  const branches = (args.decisionBranches || []).map(formatDecisionBranchLine).filter(Boolean)
  const decBlock = branches.length
    ? [
        '',
        hans
          ? '↳ **本链路决策（随路径）**'
          : zh
            ? '↳ **本鏈路決策（隨路徑）**'
            : '↳ **Path decisions**',
        ...branches.map((b) => `• ${b}`),
      ]
    : []
  // Buttons only — no 已完成此步／跳过／升级 prose under the step line.
  const body = hans
    ? [
        `📍 **当前步骤（${optBadge}）**`,
        '',
        formatStepLine(args.step.label, args.stepIndex),
        ...decBlock,
      ].join('\n')
    : zh
      ? [
          `📍 **當前步驟（${optBadge}）**`,
          '',
          formatStepLine(args.step.label, args.stepIndex),
          ...decBlock,
        ].join('\n')
      : [
          `📍 **Current step (${optBadge})**`,
          '',
          formatStepLine(args.step.label, args.stepIndex),
          ...decBlock,
        ].join('\n')

  return {
    config: { wide_screen_mode: true },
    header: {
      template: args.step.required ? 'orange' : 'turquoise',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      ...stepGuideActionElements({
        lang: args.lang,
        step: args.step,
        incidentId: args.incidentId,
        escalateRoles: args.escalateRoles,
        chatId: args.chatId,
        chatType: args.chatType,
      }),
    ],
  }
}

/** After 补充信息: guide user to send evidence (multi-collect until 补充完成). */
export function investigationSupplementPromptCard(args: {
  lang: Lang
  step: GuideStep
  stepIndex: number
  totalSteps: number
  incidentId?: string
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const title = hans
    ? '请补充信息'
    : zh
      ? '請補充資訊'
      : 'Add supplementary info'
  const body = hans
    ? [
        `📎 当前第 **${args.stepIndex + 1}/${args.totalSteps}** 步 — ${args.step.label}`,
        '',
        '请直接回复要补充的 **证据／截图说明／数值／核对结论**。',
        '',
        '发出后我会 **复述收集到的内容**，并问你还有没有更多。',
        '**补充完成** 会在你发出第一条补充之后才出现。',
      ].join('\n')
    : zh
      ? [
          `📎 當前第 **${args.stepIndex + 1}/${args.totalSteps}** 步 — ${args.step.label}`,
          '',
          '請直接回覆要補充的 **證據／截圖說明／數值／核對結論**。',
          '',
          '發出後我會 **複述收集到的內容**，並問你還有沒有更多。',
          '**補充完成** 會在你發出第一條補充之後才出現。',
        ].join('\n')
      : [
          `📎 Step **${args.stepIndex + 1}/${args.totalSteps}** — ${args.step.label}`,
          '',
          'Reply with **evidence** (screenshot notes / numbers / findings).',
          '',
          'After you send one, I’ll echo it and ask if there’s more.',
          '**Supplement done** appears only after that first message.',
        ].join('\n')
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'wathet',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: awaitingEscapeActions({
          lang: args.lang,
          step: args.step,
          incidentId: args.incidentId,
          chatId: args.chatId,
          chatType: args.chatType,
        }),
      },
    ],
  }
}

/** Ack after each supplement paste — echo + ask for more until 补充完成. */
export function investigationSupplementAckCard(args: {
  lang: Lang
  step: GuideStep
  stepIndex: number
  totalSteps: number
  /** Latest paste echoed back. */
  submittedSummary: string
  /** All items collected in this supplement round. */
  collectedItems?: string[]
  helpSummary?: string
  incidentId?: string
  escalateRoles?: string[]
  decisionBranches?: string[]
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const collected = (args.collectedItems || []).filter(Boolean)
  const list =
    collected.length > 0
      ? collected.map((c, i) => `${i + 1}. ${c}`).join('\n')
      : args.submittedSummary
  const title = hans
    ? '收到补充信息'
    : zh
      ? '收到補充資訊'
      : 'Supplement received'
  const helpBlock = args.helpSummary
    ? hans
      ? [`🧭 **简要说明：**`, args.helpSummary, '']
      : zh
        ? [`🧭 **簡要說明：**`, args.helpSummary, '']
        : [`🧭 **Note:**`, args.helpSummary, '']
    : []
  const body = hans
    ? [
        `📥 **本条已收集：**`,
        args.submittedSummary,
        '',
        `📚 **本轮已收集（${collected.length || 1} 条）：**`,
        list,
        '',
        ...helpBlock,
        `📍 **当前仍在第 ${args.stepIndex + 1}/${args.totalSteps} 步** — ${args.step.label}`,
        '',
        '❓ **还有更多补充信息吗？**',
        '• 有 → 继续直接发下一条',
        '• 没有 → 点 **补充完成**',
      ].join('\n')
    : zh
      ? [
          `📥 **本條已收集：**`,
          args.submittedSummary,
          '',
          `📚 **本輪已收集（${collected.length || 1} 條）：**`,
          list,
          '',
          ...helpBlock,
          `📍 **當前仍在第 ${args.stepIndex + 1}/${args.totalSteps} 步** — ${args.step.label}`,
          '',
          '❓ **還有更多補充資訊嗎？**',
          '• 有 → 繼續直接發下一條',
          '• 沒有 → 點 **補充完成**',
        ].join('\n')
      : [
          `📥 **Just collected:**`,
          args.submittedSummary,
          '',
          `📚 **This round (${collected.length || 1}):**`,
          list,
          '',
          ...helpBlock,
          `📍 **Still on step ${args.stepIndex + 1}/${args.totalSteps}** — ${args.step.label}`,
          '',
          '❓ **Any more supplements?**',
          '• Yes → send the next message',
          '• No → tap **Supplement done**',
        ].join('\n')
  void args.decisionBranches
  void args.escalateRoles
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'blue',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '补充完成' : zh ? '補充完成' : 'Supplement done',
            },
            type: 'primary',
            value: {
              action: 'guide_step_supplement_done',
              stepId: args.step.id,
              incidentId: args.incidentId || '',
              ...invButtonRoute(args),
            },
          },
        ],
      },
      { tag: 'hr' },
      {
        tag: 'action',
        actions: awaitingEscapeActions({
          lang: args.lang,
          step: args.step,
          incidentId: args.incidentId,
          chatId: args.chatId,
          chatType: args.chatType,
        }),
      },
    ],
  }
}

/** After 补充完成 — collection closed; restore six step options. */
export function investigationSupplementDoneCard(args: {
  lang: Lang
  step: GuideStep
  stepIndex: number
  totalSteps: number
  collectedItems: string[]
  incidentId?: string
  escalateRoles?: string[]
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const collected = args.collectedItems || []
  const list =
    collected.length > 0
      ? collected.map((c, i) => `${i + 1}. ${c}`).join('\n')
      : hans
        ? '_（本轮未收到新补充）_'
        : zh
          ? '_（本輪未收到新補充）_'
          : '_(No new supplements this round)_'
  const title = hans
    ? '补充收集完成'
    : zh
      ? '補充收集完成'
      : 'Collection complete'
  const body = hans
    ? [
        `✅ **补充信息收集完成**（共 ${collected.length} 条）`,
        '',
        list,
        '',
        `📍 **当前仍在第 ${args.stepIndex + 1}/${args.totalSteps} 步** — ${args.step.label}`,
        '',
        '⌨️ **继续操作：** 补充信息／升级 · 已完成此步 ｜ 跳过／结束排查',
      ].join('\n')
    : zh
      ? [
          `✅ **補充資訊收集完成**（共 ${collected.length} 條）`,
          '',
          list,
          '',
          `📍 **當前仍在第 ${args.stepIndex + 1}/${args.totalSteps} 步** — ${args.step.label}`,
          '',
          '⌨️ **繼續操作：** 補充資訊／升級 · 已完成此步 ｜ 跳過／結束排查',
        ].join('\n')
      : [
          `✅ **Supplement collection done** (${collected.length})`,
          '',
          list,
          '',
          `📍 **Still on step ${args.stepIndex + 1}/${args.totalSteps}** — ${args.step.label}`,
          '',
          '⌨️ **Continue:** Add info / Escalate · Done this step | Skip / End case',
        ].join('\n')
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'green',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      { tag: 'hr' },
      ...stepGuideActionElements({
        lang: args.lang,
        step: args.step,
        incidentId: args.incidentId,
        escalateRoles: args.escalateRoles,
        chatId: args.chatId,
        chatType: args.chatType,
      }),
    ],
  }
}

/** Escape hatches while waiting for text (evidence / skip reason / escalate feedback). */
function awaitingEscapeActions(args: {
  lang: Lang
  step: GuideStep
  incidentId?: string
  chatId?: string
  chatType?: string
}): Record<string, unknown>[] {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const route = invButtonRoute(args)
  return [
    {
      tag: 'button',
      text: {
        tag: 'plain_text',
        content: hans ? '返回步骤选项' : zh ? '返回步驟選項' : 'Back to step options',
      },
      type: 'default',
      value: {
        action: 'guide_step_cancel_await',
        stepId: args.step.id,
        incidentId: args.incidentId || '',
        ...route,
      },
    },
    {
      tag: 'button',
      text: {
        tag: 'plain_text',
        content: hans ? '结束排查' : zh ? '結束排查' : 'End case',
      },
      type: 'default',
      value: {
        action: 'end_investigation',
        stepId: args.step.id,
        incidentId: args.incidentId || '',
        ...route,
      },
    },
  ]
}

/** After Done: require evidence before advancing. */
export function investigationEvidencePromptCard(args: {
  lang: Lang
  step: GuideStep
  stepIndex: number
  totalSteps: number
  incidentId?: string
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const title = hans
    ? '请补齐证据'
    : zh
      ? '請補齊證據'
      : 'Add evidence'
  const body = hans
    ? [
        `✅ 已标记第 **${args.stepIndex + 1}/${args.totalSteps}** 步完成。`,
        '',
        `步骤：${args.step.label}`,
        '',
        '**下一步：** 请直接回复本步的 **证据**（截图说明／数值／核对结论）。收到后我会进入下一步。',
        '',
        '_也可点下方返回步骤选项，或结束排查。_',
      ].join('\n')
    : zh
      ? [
          `✅ 已標記第 **${args.stepIndex + 1}/${args.totalSteps}** 步完成。`,
          '',
          `步驟：${args.step.label}`,
          '',
          '**下一步：** 請直接回覆本步的 **證據**。收到後我會進入下一步。',
          '',
          '_也可點下方返回六個選項，或結束排查。_',
        ].join('\n')
      : [
          `✅ Marked step **${args.stepIndex + 1}/${args.totalSteps}** done.`,
          '',
          `Step: ${args.step.label}`,
          '',
          '**Next:** Reply with **evidence** for this step. I’ll advance after that.',
          '',
          '_Or tap below to return to the six options / end the case._',
        ].join('\n')
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'wathet',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: awaitingEscapeActions({
          lang: args.lang,
          step: args.step,
          incidentId: args.incidentId,
          chatId: args.chatId,
          chatType: args.chatType,
        }),
      },
    ],
  }
}

/** Operator side after tapping 升级. */
export function investigationEscalatedWaitingCard(args: {
  lang: Lang
  step: GuideStep
  stepIndex: number
  totalSteps: number
  roles: string[]
  notifiedCount: number
  incidentId?: string
  chatId?: string
  chatType?: string
  /** Yan Haixiang open_id — always the escalatee. */
  targetOpenId?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const targetName = ESCALATE_TARGET_NAME
  const atTarget = atOpenIdMarkdown(args.targetOpenId, `**@${targetName}**`)
  const title = hans
    ? '已升级等待反馈'
    : zh
      ? '已升級等待反饋'
      : 'Escalated — awaiting feedback'
  const body = hans
    ? [
        `🚨 第 **${args.stepIndex + 1}/${args.totalSteps}** 步已升级给 ${atTarget}（**${targetName}** · 已通知 ${args.notifiedCount} 人）。`,
        '',
        `步骤：${args.step.label}`,
        '',
        '对方会收到本步说明与完整排查时间线／记录。',
        '',
        '**下一步：** 收到对方结论后，请直接回复本对话；我会记入时间线并继续下一步。',
        '',
        '_也可返回步骤选项，或结束排查。_',
      ].join('\n')
    : zh
      ? [
          `🚨 第 **${args.stepIndex + 1}/${args.totalSteps}** 步已升級給 ${atTarget}（**${targetName}** · 已通知 ${args.notifiedCount} 人）。`,
          '',
          `步驟：${args.step.label}`,
          '',
          '對方會收到本步說明與完整排查時間線／記錄。',
          '',
          '**下一步：** 收到對方結論後，請直接回覆本對話；我會記入時間線並繼續下一步。',
          '',
          '_也可返回步驟六個選項，或結束排查。_',
        ].join('\n')
      : [
          `🚨 Step **${args.stepIndex + 1}/${args.totalSteps}** escalated to ${atTarget} (**${targetName}**, notified ${args.notifiedCount}).`,
          '',
          `Step: ${args.step.label}`,
          '',
          'They received this step plus the full investigation timeline.',
          '',
          '**Next:** Paste their reply here to log it and advance.',
          '',
          '_Or return to the six step options / end the case._',
        ].join('\n')
  void args.roles
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'red',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: awaitingEscapeActions({
          lang: args.lang,
          step: args.step,
          incidentId: args.incidentId,
          chatId: args.chatId,
          chatType: args.chatType,
        }),
      },
    ],
  }
}

/** Escalatee DM: current step + facts + full interaction timeline + senior actions. */
export function investigationEscalateBriefingCard(args: {
  lang: Lang
  roles: string[]
  stepId?: string
  stepLabel: string
  stepIndex: number
  totalSteps: number
  incidentId?: string
  operatorName?: string
  factsMarkdown: string
  timelineMarkdown: string
  /** Yan Haixiang open_id — always the escalatee. */
  targetOpenId?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const targetName = ESCALATE_TARGET_NAME
  const atTarget = atOpenIdMarkdown(args.targetOpenId, `**@${targetName}**`)
  const who = args.operatorName || (hans || zh ? '值班同学' : 'operator')
  const title = hans
    ? `排查升级 · ${targetName}`
    : zh
      ? `排查升級 · ${targetName}`
      : `Investigation escalate · ${targetName}`
  void args.roles
  const body = hans
    ? [
        `📬 **${who}** 在根因排查中升级给 ${atTarget}（**${targetName}**）。`,
        '',
        `📍 **当前步骤 ${args.stepIndex + 1}/${args.totalSteps}**`,
        args.stepLabel,
        args.incidentId ? `\n事故 ID：\`${args.incidentId}\`` : '',
        '',
        '**已摄入事实／证据：**',
        args.factsMarkdown || '（暂无）',
        '',
        '**排查时间线／记录：**',
        args.timelineMarkdown || '（暂无）',
        '',
        '⌨️ **你可：** 补充证据 ｜ 进入下一步 ｜ 结束排查 ｜ 交回升级方',
        '也可直接回复文字结论（会回传升级方并推进步骤）。',
      ]
        .filter((l) => l !== '')
        .join('\n')
    : zh
      ? [
          `📬 **${who}** 在根因排查中升級給 ${atTarget}（**${targetName}**）。`,
          '',
          `📍 **當前步驟 ${args.stepIndex + 1}/${args.totalSteps}**`,
          args.stepLabel,
          args.incidentId ? `\n事故 ID：\`${args.incidentId}\`` : '',
          '',
          '**已攝入事實／證據：**',
          args.factsMarkdown || '（暫無）',
          '',
          '**排查時間線／記錄：**',
          args.timelineMarkdown || '（暫無）',
          '',
          '⌨️ **你可：** 補充證據 ｜ 進入下一步 ｜ 結束排查 ｜ 交回升級方',
          '也可直接回覆文字結論（會回傳升級方並推進步驟）。',
        ]
          .filter((l) => l !== '')
          .join('\n')
      : [
          `📬 **${who}** escalated this investigation to ${atTarget} (**${targetName}**).`,
          '',
          `📍 **Current step ${args.stepIndex + 1}/${args.totalSteps}**`,
          args.stepLabel,
          args.incidentId ? `\nIncident: \`${args.incidentId}\`` : '',
          '',
          '**Facts / evidence:**',
          args.factsMarkdown || '(none)',
          '',
          '**Timeline / records:**',
          args.timelineMarkdown || '(none)',
          '',
          '⌨️ **You can:** Add evidence | Next step | Close case | Hand back',
          'Or reply with text feedback (logged and advances the step).',
        ]
          .filter((l) => l !== '')
          .join('\n')
  const route = {
    stepId: args.stepId || '',
    incidentId: args.incidentId || '',
  }
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'orange',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '补充证据' : zh ? '補充證據' : 'Add evidence',
            },
            type: 'default',
            value: { action: 'escalatee_add_evidence', ...route },
          },
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '进入下一步' : zh ? '進入下一步' : 'Next step',
            },
            type: 'default',
            value: { action: 'escalatee_next_step', ...route },
          },
        ],
      },
      { tag: 'hr' },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '结束排查' : zh ? '結束排查' : 'Close case',
            },
            type: 'default',
            value: { action: 'escalatee_close', ...route },
          },
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '交回升级方' : zh ? '交回升級方' : 'Hand back',
            },
            type: 'primary',
            value: { action: 'escalatee_revert', ...route },
          },
        ],
      },
    ],
  }
}

/** After Skip on a required step: must reply. */
export function investigationRequiredSkipPromptCard(args: {
  lang: Lang
  step: GuideStep
  stepIndex: number
  totalSteps: number
  incidentId?: string
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const title = hans
    ? '必做步需说明'
    : zh
      ? '必做步需說明'
      : 'Required step — reply needed'
  const body = hans
    ? [
        `⏭ 第 **${args.stepIndex + 1}/${args.totalSteps}** 步为 **必做**，不能直接跳过。`,
        '',
        `步骤：${args.step.label}`,
        '',
        '**下一步：** 请回复跳过原因或替代核对结论；收到后才会进入下一步。',
        '',
        '_也可点下方返回步骤选项，或结束排查。_',
      ].join('\n')
    : zh
      ? [
          `⏭ 第 **${args.stepIndex + 1}/${args.totalSteps}** 步為 **必做**，不能直接跳過。`,
          '',
          `步驟：${args.step.label}`,
          '',
          '**下一步：** 請回覆跳過原因或替代核對結論；收到後才會進入下一步。',
          '',
          '_也可點下方返回六個選項，或結束排查。_',
        ].join('\n')
      : [
          `⏭ Step **${args.stepIndex + 1}/${args.totalSteps}** is **required** — cannot skip silently.`,
          '',
          `Step: ${args.step.label}`,
          '',
          '**Next:** Reply with why you’re skipping or an alternate check result; then I’ll advance.',
          '',
          '_Or tap below to return to the six options / end the case._',
        ].join('\n')
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'orange',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: awaitingEscapeActions({
          lang: args.lang,
          step: args.step,
          incidentId: args.incidentId,
          chatId: args.chatId,
          chatType: args.chatType,
        }),
      },
    ],
  }
}

/** All guide steps finished — assistant recommends; user still rules. */
export function investigationGuideCompleteCard(args: {
  lang: Lang
  incidentId?: string
  /** Soft recommendation from severity / evidence — never auto-applied. */
  recommendedVerdict?: RiskVerdict
  recommendReason?: string
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const rec = args.recommendedVerdict || 'unclear'
  const route = invButtonRoute(args)
  const title = hans
    ? '排查链路已走完'
    : zh
      ? '排查鏈路已走完'
      : 'Investigation path complete'
  const reason =
    args.recommendReason ||
    (hans
      ? '综合本轮告警、步骤证据与严重度倾向'
      : zh
        ? '綜合本輪告警、步驟證據與嚴重度傾向'
        : 'Based on alerts, step evidence, and severity')
  const body = hans
    ? [
        '全部步骤已完成或跳过。',
        '',
        `⚖️ **助手推荐判定：** ${riskVerdictEmoji(rec)} **${riskVerdictLabel(rec, args.lang)}**`,
        `• _${reason}_ — 仅供参考，**最终由你裁定**。`,
        '',
        '请选择最终判定，或点 **结束排查**（再选是否生成报告）。',
      ].join('\n')
    : zh
      ? [
          '全部步驟已完成或跳過。',
          '',
          `⚖️ **助手推薦判定：** ${riskVerdictEmoji(rec)} **${riskVerdictLabel(rec, args.lang)}**`,
          `• _${reason}_ — 僅供參考，**最終由你裁定**。`,
          '',
          '請選擇最終判定，或點 **結束排查**（再選是否生成報告）。',
        ].join('\n')
      : [
          'All steps done or skipped.',
          '',
          `⚖️ **Assistant recommends:** ${riskVerdictEmoji(rec)} **${riskVerdictLabel(rec, args.lang)}**`,
          `• _${reason}_ — advisory only; **you decide**.`,
          '',
          'Pick a final verdict, or tap **End case** (then choose report).',
        ].join('\n')
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'green',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '裁定：有风险' : zh ? '裁定：有風險' : 'Rule: At risk',
            },
            type: 'danger',
            value: {
              action: 'set_risk_verdict',
              verdict: 'at_risk',
              incidentId: args.incidentId || '',
              ...route,
            },
          },
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '裁定：无风险' : zh ? '裁定：無風險' : 'Rule: No risk',
            },
            type: 'primary',
            value: {
              action: 'set_risk_verdict',
              verdict: 'no_risk',
              incidentId: args.incidentId || '',
              ...route,
            },
          },
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '裁定：尚不明确' : zh ? '裁定：尚不明確' : 'Rule: Unclear',
            },
            type: 'default',
            value: {
              action: 'set_risk_verdict',
              verdict: 'unclear',
              incidentId: args.incidentId || '',
              ...route,
            },
          },
        ],
      },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '结束排查' : zh ? '結束排查' : 'End case',
            },
            type: 'primary',
            value: {
              action: 'end_investigation',
              incidentId: args.incidentId || '',
              ...route,
            },
          },
        ],
      },
    ],
  }
}

/** Full report draft after「结束排查并生成报告」— edit via chat or archive. */
export function investigationReportDraftCard(args: {
  lang: Lang
  title: string
  body: string
  incidentId?: string
  riskVerdict?: RiskVerdict
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const tip = hans
    ? [
        '📝 **排查报告草稿**',
        '• 直接发文字告诉我怎么改（例如「把结论改成无风险」「补上 LP 延迟」），我会更新全文。',
        '• 确认无误后点 **归档并完成复盘**。',
        args.riskVerdict
          ? `• 当前最终判定：${riskVerdictEmoji(args.riskVerdict)} **${riskVerdictLabel(args.riskVerdict, args.lang)}**`
          : '• 归档前若未判定，会先请你选择有／无风险。',
      ].join('\n')
    : zh
      ? [
          '📝 **排查報告草稿**',
          '• 直接發文字告訴我怎麼改，我會更新全文。',
          '• 確認無誤後點 **歸檔並完成複盤**。',
          args.riskVerdict
            ? `• 當前最終判定：${riskVerdictEmoji(args.riskVerdict)} **${riskVerdictLabel(args.riskVerdict, args.lang)}**`
            : '• 歸檔前若未判定，會先請你選擇有／無風險。',
        ].join('\n')
      : [
          '📝 **Investigation report draft**',
          '• Chat edits (e.g. “change conclusion to no risk”) — I’ll refresh the full text.',
          '• When ready, tap **Archive & finish review**.',
          args.riskVerdict
            ? `• Current verdict: ${riskVerdictEmoji(args.riskVerdict)} **${riskVerdictLabel(args.riskVerdict, args.lang)}**`
            : '• If verdict unset, you’ll be asked before archive.',
        ].join('\n')
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'blue',
      title: {
        tag: 'plain_text',
        content: (hans ? '排查报告' : zh ? '排查報告' : 'Investigation report').slice(0, 50),
      },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: tip } },
      { tag: 'hr' },
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          // Body is the report only — tip/instructions already rendered above the hr.
          content: scrubReportMarkdown(args.body || '').slice(0, 11000),
        },
      },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '归档并完成复盘' : zh ? '歸檔並完成複盤' : 'Archive & finish review',
            },
            type: 'primary',
            value: {
              action: 'archive',
              incidentId: args.incidentId || '',
              ...invButtonRoute(args),
            },
          },
        ],
      },
    ],
  }
}

/** Shown when archiving without a final 有风险 / 无风险 ruling. */
export function riskVerdictPromptCard(args: {
  lang: Lang
  incidentId: string
  title?: string
  thenArchive?: boolean
  chatId?: string
  chatType?: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const then = args.thenArchive ? 'archive' : ''
  const route = invButtonRoute(args)
  const body = hans
    ? [
        '⚖️ **归档前请裁定：有风险 或 无风险**',
        args.title ? `• **案件：** ${args.title}` : null,
        '正式归档后按你的裁定计入 **复盘** 与 **周报**。',
        '（中途退出／未点归档 → 系统记为排查过 · 无风险。）',
        '请选择一项：',
      ]
        .filter(Boolean)
        .join('\n')
    : zh
      ? [
          '⚖️ **歸檔前請裁定：有風險 或 無風險**',
          args.title ? `• **案件：** ${args.title}` : null,
          '正式歸檔後按你的裁定計入 **複盤** 與 **週報**。',
          '（中途退出／未點歸檔 → 系統記為排查過 · 無風險。）',
          '請選擇一項：',
        ]
          .filter(Boolean)
          .join('\n')
      : [
          '⚖️ **Before archive, rule: At risk or No risk**',
          args.title ? `• **Case:** ${args.title}` : null,
          'Formal archive counts your ruling on **review** / **weekly report**.',
          '(Mid-exit / no archive → recorded as investigated · no risk.)',
          'Pick one:',
        ]
          .filter(Boolean)
          .join('\n')
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'orange',
      title: {
        tag: 'plain_text',
        content: hans ? '最终判定' : zh ? '最終判定' : 'Final risk verdict',
      },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '有风险并归档' : zh ? '有風險並歸檔' : 'At risk → archive',
            },
            type: 'danger',
            value: {
              action: 'set_risk_verdict',
              verdict: 'at_risk',
              incidentId: args.incidentId,
              then,
              ...route,
            },
          },
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '无风险并归档' : zh ? '無風險並歸檔' : 'No risk → archive',
            },
            type: 'primary',
            value: {
              action: 'set_risk_verdict',
              verdict: 'no_risk',
              incidentId: args.incidentId,
              then,
              ...route,
            },
          },
        ],
      },
    ],
  }
}

/** Unicode bar for in-card charts (Lark has no canvas). */
function bar(n: number, max: number, width = 10): string {
  const filled = max <= 0 ? 0 : Math.max(0, Math.round((n / max) * width))
  return `${'█'.repeat(filled)}${'░'.repeat(Math.max(0, width - filled))}`
}

function sgtDayKey(ts: number): string {
  return new Date(ts).toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' })
}

function kpiColumn(label: string, value: string): Record<string, unknown> {
  return {
    tag: 'column',
    width: 'weighted',
    weight: 1,
    vertical_align: 'top',
    elements: [
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content: `${label}\n**${value}**`,
        },
      },
    ],
  }
}

/**
 * Compact review-board row — one number, title, meta, skill.
 * Do not embed buildSummary markdown (nested 1. / bullets / truncated mid-line).
 */
export function formatReviewListEntry(
  inc: IncidentRecord,
  index: number,
  lang: Lang,
): string {
  const hans = lang === 'zh-Hans'
  const zh = isZh(lang)
  const when = new Date(inc.updatedAt).toLocaleString('en-SG', {
    timeZone: 'Asia/Singapore',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
  const statusLabel = hans
    ? inc.status === 'open'
      ? '进行中'
      : '已归档'
    : zh
      ? inc.status === 'open'
        ? '進行中'
        : '已歸檔'
      : inc.status === 'open'
        ? 'open'
        : 'archived'
  const rv = riskVerdictLabel(inc.riskVerdict, lang)
  const title = reportDisplayTitle({
    title: inc.title,
    facts: inc.facts,
    createdAt: inc.createdAt,
    lang,
  })
    .replace(/\s+/g, ' ')
    .trim()
  const skillRaw = (inc.skills || [])[0] || ''
  // skills may be "L1-13 · name" or "L1-13 name" already
  const skill = skillRaw.replace(/\s+/g, ' ').trim().slice(0, 48)
  const skillLine = skill
    ? hans || zh
      ? `Skill ${skill}`
      : `Skill ${skill}`
    : hans
      ? 'Skill —'
      : zh
        ? 'Skill —'
        : 'Skill —'
  const n = index + 1
  // Flat 3-line block; no nested numbered lists / summary dump.
  return [
    `**${n}.** ${severityEmoji(inc.severity)} ${title}`,
    `${inc.severity} · ${statusLabel} · ${rv} · ${when}`,
    skillLine,
  ].join('\n')
}

export type ReviewCardExpand = {
  /** Status / risk / severity / 7-day charts. Default collapsed. */
  charts?: boolean
}

export function reviewCard(args: {
  lang: Lang
  incidents: IncidentRecord[]
  /** Shown after archive — e.g. 已完成复盘 */
  doneBanner?: string
  /** Which secondary modules are visible. Charts stay collapsed by default. */
  expand?: ReviewCardExpand
}): Record<string, unknown> {
  const zh = isZh(args.lang)
  const hans = args.lang === 'zh-Hans'
  const total = args.incidents.length
  const open = args.incidents.filter((i) => i.status === 'open').length
  const archived = args.incidents.filter((i) => i.status === 'archived').length
  const riskCounts = countRiskVerdicts(args.incidents)
  const riskMax = Math.max(
    1,
    riskCounts.at_risk,
    riskCounts.no_risk,
    riskCounts.unclear,
    riskCounts.unset,
  )
  const riskChart = hans
    ? [
        `🔴 有风险 ${bar(riskCounts.at_risk, riskMax)} **${riskCounts.at_risk}**`,
        `🟢 无风险 ${bar(riskCounts.no_risk, riskMax)} **${riskCounts.no_risk}**`,
        `🟡 尚不明确 ${bar(riskCounts.unclear, riskMax)} **${riskCounts.unclear}**`,
        `⚪ 未判定 ${bar(riskCounts.unset, riskMax)} **${riskCounts.unset}**`,
      ].join('\n')
    : zh
      ? [
          `🔴 有風險 ${bar(riskCounts.at_risk, riskMax)} **${riskCounts.at_risk}**`,
          `🟢 無風險 ${bar(riskCounts.no_risk, riskMax)} **${riskCounts.no_risk}**`,
          `🟡 尚不明確 ${bar(riskCounts.unclear, riskMax)} **${riskCounts.unclear}**`,
          `⚪ 未判定 ${bar(riskCounts.unset, riskMax)} **${riskCounts.unset}**`,
        ].join('\n')
      : [
          `🔴 At risk  ${bar(riskCounts.at_risk, riskMax)} **${riskCounts.at_risk}**`,
          `🟢 No risk  ${bar(riskCounts.no_risk, riskMax)} **${riskCounts.no_risk}**`,
          `🟡 Unclear  ${bar(riskCounts.unclear, riskMax)} **${riskCounts.unclear}**`,
          `⚪ Unset    ${bar(riskCounts.unset, riskMax)} **${riskCounts.unset}**`,
        ].join('\n')
  const riskTitle = hans
    ? '⚖️ **最终判定（有无风险）**'
    : zh
      ? '⚖️ **最終判定（有無風險）**'
      : '⚖️ **Final risk verdict**'

  const bySev: Record<string, number> = {}
  for (const inc of args.incidents) {
    const key = (inc.severity || '—').toUpperCase()
    bySev[key] = (bySev[key] || 0) + 1
  }
  // Always show P0–P3 rails so empty boards still look like a viz
  for (const sev of ['P0', 'P1', 'P2', 'P3']) {
    if (bySev[sev] == null) bySev[sev] = 0
  }
  const sevMax = Math.max(1, ...Object.values(bySev))
  const sevOrder = ['P0', 'P1', 'P2', 'P3', ...Object.keys(bySev).filter((k) => !/^P[0-3]$/.test(k))]
  const sevChart = sevOrder
    .filter((k, i, arr) => arr.indexOf(k) === i)
    .map((sev) => {
      const n = bySev[sev] || 0
      return `${severityEmoji(sev)} ${sev.padEnd(4)} ${bar(n, sevMax)} **${n}**`
    })
    .join('\n')

  const statusMax = Math.max(1, open, archived)
  const statusChart = hans
    ? `🟢 进行中 ${bar(open, statusMax)} **${open}**\n📦 已归档 ${bar(archived, statusMax)} **${archived}**`
    : zh
      ? `🟢 進行中 ${bar(open, statusMax)} **${open}**\n📦 已歸檔 ${bar(archived, statusMax)} **${archived}**`
      : `🟢 Open     ${bar(open, statusMax)} **${open}**\n📦 Archived ${bar(archived, statusMax)} **${archived}**`

  // Last 7 SGT days activity sparkline
  const dayCounts: Record<string, number> = {}
  for (const inc of args.incidents) {
    const d = sgtDayKey(inc.updatedAt)
    dayCounts[d] = (dayCounts[d] || 0) + 1
  }
  const days: string[] = []
  const now = Date.now()
  for (let i = 6; i >= 0; i--) {
    days.push(sgtDayKey(now - i * 86_400_000))
  }
  const dayMax = Math.max(1, ...days.map((d) => dayCounts[d] || 0))
  const dayChart = days
    .map((d) => {
      const n = dayCounts[d] || 0
      const md = d.slice(5) // MM-DD
      return `${md} ${bar(n, dayMax, 8)} **${n}**`
    })
    .join('\n')

  const listTitle = hans
    ? '**近期告警／报告**\n_点下方同号按钮打开完整报告_'
    : zh
      ? '**近期告警／報告**\n_點下方同號按鈕打開完整報告_'
      : '**Recent alerts & reports**\n_Tap the matching numbered button for the full report_'

  const topIncidents = args.incidents.slice(0, 8)
  const lines =
    topIncidents.length === 0
      ? hans
        ? '_暂无记录 — 发送 **investigate** 并贴告警后，这里会累积可视化与列表。_'
        : zh
          ? '_暫無記錄 — 發送 **investigate** 並貼告警後，這裡會累積可視化與列表。_'
          : '_No records yet — type **investigate** and paste an alert; this review fills as you go._'
      : topIncidents
          .map((inc, i) => formatReviewListEntry(inc, i, args.lang))
          .join('\n\n')

  // One button per row — full report name (告警名 · 排查日期) must be visible.
  const openActionRows: Record<string, unknown>[] = topIncidents.map((inc, i) => {
    const se = severityEmoji(inc.severity)
    const displayTitle = reportDisplayTitle({
      title: inc.title,
      facts: inc.facts,
      createdAt: inc.createdAt,
      lang: args.lang,
    })
    const label = reviewOpenButtonLabel(`${i + 1}. ${se}`, displayTitle)
    return {
      tag: 'action',
      actions: [
        {
          tag: 'button',
          text: { tag: 'plain_text', content: label },
          type: i === 0 ? 'primary' : 'default',
          value: { action: 'open_incident', incidentId: inc.id },
        },
      ],
    }
  })

  const intro = hans
    ? '🗂️ **Lark 侧告警／报告可视化**（下方为复盘；桌面完整版链接见卡片底部）'
    : zh
      ? '🗂️ **Lark 側告警／報告可視化**（下方為複盤；桌面完整版連結見卡片底部）'
      : '🗂️ **Lark alerts & reports visualization** (review below; full desk link at the bottom)'

  const sevTitle = hans ? '📉 **按严重度**' : zh ? '📉 **按嚴重度**' : '📉 **By severity**'
  const statusTitle = hans ? '📊 **按状态**' : zh ? '📊 **按狀態**' : '📊 **By status**'
  const dayTitle = hans
    ? '📅 **近 7 日活跃（SGT）**'
    : zh
      ? '📅 **近 7 日活躍（SGT）**'
      : '📅 **Last 7 days (SGT)**'

  const labelTotal = hans ? '合计' : zh ? '合計' : 'Total'
  const labelOpen = hans ? '进行中' : zh ? '進行中' : 'Open'
  const labelArchived = hans ? '已归档' : zh ? '已歸檔' : 'Archived'
  const labelAtRisk = hans ? '有风险' : zh ? '有風險' : 'At risk'
  const labelNoRisk = hans ? '无风险' : zh ? '無風險' : 'No risk'
  const showCharts = Boolean(args.expand?.charts)
  const chartsToggleLabel = showCharts
    ? hans
      ? '收起统计图表'
      : zh
        ? '收起統計圖表'
        : 'Hide charts'
    : hans
      ? '展开统计图表'
      : zh
        ? '展開統計圖表'
        : 'Show charts'
  const chartElements: Record<string, unknown>[] = showCharts
    ? [
        { tag: 'hr' },
        {
          tag: 'div',
          text: { tag: 'lark_md', content: `${statusTitle}\n${statusChart}` },
        },
        {
          tag: 'div',
          text: { tag: 'lark_md', content: `${riskTitle}\n${riskChart}` },
        },
        {
          tag: 'div',
          text: { tag: 'lark_md', content: `${sevTitle}\n${sevChart}` },
        },
        {
          tag: 'div',
          text: { tag: 'lark_md', content: `${dayTitle}\n${dayChart}` },
        },
      ]
    : []

  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'turquoise',
      title: {
        tag: 'plain_text',
        content: hans
          ? '告警／报告复盘'
          : zh
            ? '告警／報告複盤'
            : 'Alerts & reports review',
      },
    },
    elements: [
      ...(args.doneBanner
        ? [
            {
              tag: 'div',
              text: { tag: 'lark_md', content: args.doneBanner },
            },
            { tag: 'hr' },
          ]
        : []),
      { tag: 'div', text: { tag: 'lark_md', content: intro } },
      {
        tag: 'column_set',
        flex_mode: 'none',
        background_style: 'grey',
        columns: [
          kpiColumn(labelTotal, String(total)),
          kpiColumn(labelOpen, String(open)),
          kpiColumn(labelArchived, String(archived)),
        ],
      },
      {
        tag: 'column_set',
        flex_mode: 'none',
        background_style: 'grey',
        columns: [
          kpiColumn(labelAtRisk, String(riskCounts.at_risk)),
          kpiColumn(labelNoRisk, String(riskCounts.no_risk)),
          kpiColumn(
            hans ? '未判定' : zh ? '未判定' : 'Unset',
            String(riskCounts.unclear + riskCounts.unset),
          ),
        ],
      },
      ...chartElements,
      { tag: 'hr' },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: { tag: 'plain_text', content: chartsToggleLabel },
            type: 'default',
            value: { action: 'review_expand', charts: showCharts ? '0' : '1' },
          },
        ],
      },
      {
        tag: 'div',
        text: { tag: 'lark_md', content: `${listTitle}\n\n${lines}` },
      },
      ...openActionRows,
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content: hans
            ? `[打开复盘桌面页](${DASHBOARD_URL})`
            : zh
              ? `[打開複盤桌面頁](${DASHBOARD_URL})`
              : `[Open review desk](${DASHBOARD_URL})`,
        },
      },
    ],
  }
}

/**
 * Feishu interactive button `plain_text` hard limit.
 * Keep report buttons under this so the full 【告警名】· YYYY-MM-DD fits.
 */
export const REVIEW_OPEN_BTN_MAX = 100

/**
 * Build an action-button label: `{prefix} · {title}` clipped to `max`.
 * Prefer the title start (alert names are distinctive up front).
 */
export function truncateBtnLabel(prefix: string, title: string, max: number): string {
  const clean = (title || '').replace(/\s+/g, ' ').trim() || '—'
  const sep = ' · '
  const base = `${prefix}${sep}${clean}`
  if ([...base].length <= max) return base
  const prefixLen = [...prefix].length
  const room = Math.max(4, max - prefixLen - [...sep].length - 1)
  const clipped = [...clean].slice(0, room).join('')
  return `${prefix}${sep}${clipped}…`
}

/**
 * Review-board open-button label: show the **full** report name
 * (`【告警名】· 排查日期`) whenever it fits Feishu’s button limit.
 * If still too long, clip the name middle but always keep the date suffix.
 */
export function reviewOpenButtonLabel(
  prefix: string,
  reportTitle: string,
  max = REVIEW_OPEN_BTN_MAX,
): string {
  const clean = (reportTitle || '').replace(/\s+/g, ' ').trim() || '—'
  const sep = ' · '
  const full = `${prefix}${sep}${clean}`
  if ([...full].length <= max) return full

  const dated = clean.match(/^(【.+?】|.+?)\s*·\s*(\d{4}-\d{2}-\d{2})\s*$/)
  if (dated) {
    const namePart = dated[1]!.trim()
    const datePart = dated[2]!
    const tail = ` · ${datePart}`
    const budget =
      max - [...prefix].length - [...sep].length - [...tail].length - 1 /* … */
    const room = Math.max(4, budget)
    let clippedName: string
    if (namePart.startsWith('【') && namePart.endsWith('】') && [...namePart].length > 4) {
      const inner = namePart.slice(1, -1)
      const innerRoom = Math.max(2, room - 3) // 【】 + …
      clippedName = `【${[...inner].slice(0, innerRoom).join('')}…】`
    } else {
      clippedName = `${[...namePart].slice(0, room).join('')}…`
    }
    const out = `${prefix}${sep}${clippedName}${tail}`
    if ([...out].length <= max) return out
  }
  return truncateBtnLabel(prefix, clean, max)
}

/** Which long report-detail modules are visible. Default: all collapsed. */
export type IncidentDetailExpand = {
  summary?: boolean
  facts?: boolean
  timeline?: boolean
}

/** Full incident report card opened from the review board. */
export function incidentDetailCard(args: {
  lang: Lang
  incident: IncidentRecord
  /** Secondary modules. Meta + verdict actions stay on the main card. */
  expand?: IncidentDetailExpand
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const inc = args.incident
  const displayTitle = reportDisplayTitle({
    title: inc.title,
    facts: inc.facts,
    createdAt: inc.createdAt,
    lang: args.lang,
  })
  const se = severityEmoji(inc.severity)
  const when = new Date(inc.updatedAt).toLocaleString('en-SG', {
    timeZone: 'Asia/Singapore',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
  const created = new Date(inc.createdAt).toLocaleString('en-SG', {
    timeZone: 'Asia/Singapore',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
  const statusLabel = hans
    ? inc.status === 'open'
      ? '进行中'
      : '已归档'
    : zh
      ? inc.status === 'open'
        ? '進行中'
        : '已歸檔'
      : inc.status === 'open'
        ? 'open'
        : 'archived'
  const facts =
    (inc.facts || [])
      .filter((f) => f && !f.startsWith('[chat-history]'))
      .map((f, i) => `${i + 1}. ${f.replace(/\s+/g, ' ').trim().slice(0, 500)}`)
      .join('\n') || (hans || zh ? '（无）' : '(none)')
  // Summary already quotes the first alerts under 用户告警. The card lists every
  // fact once below, so drop that quoted block (and the skills-path tag).
  const summaryText = (inc.summary || '')
    .replace(/\s*\(skills-path(?:·soft)?\)\s*$/g, '')
    .replace(
      /\n*📥 \*\*(?:用户告警／截图／转发|使用者告警／截圖／轉發|User alert \/ screenshot \/ forward)\*\*\n(?:\n|(?:\d+\. .*(?:\n|$)))*/g,
      '\n',
    )
    .trim()
  const summaryAlreadyListsFacts = /摄入告警|攝入告警|Alerts \/ evidence/.test(summaryText)
  // One timeline per report: the summary's own timeline wins; the raw log is only a fallback.
  const summaryHasTimeline =
    /时间线摘要|時間線摘要|Timeline summary|互动时间线|互動時間線|Interaction timeline/.test(summaryText)
  const skills = (inc.skills || []).join(', ') || (hans || zh ? '尚未匹配' : 'none')
  const kb = (inc.knowledge || []).slice(0, 5).join(', ') || (hans || zh ? '无' : 'none')
  // The bot's own saved reports are kind `report`; their text already carries a timeline.
  const interactions = (Array.isArray(inc.interactions) ? inc.interactions : []).filter(
    (it) => it.kind !== 'report' && it.kind !== 'report_request',
  )
  const timeline =
    interactions.length === 0
      ? hans || zh
        ? '（尚无互动日志）'
        : '(no interaction log yet)'
      : interactions
          .slice(-40)
          .map((it, i) => {
            const who =
              it.role === 'user'
                ? hans || zh
                  ? '用户'
                  : 'User'
                : it.role === 'bot'
                  ? hans || zh
                    ? '助手'
                    : 'Bot'
                  : 'System'
            const at = new Date(it.at).toLocaleString('en-SG', {
              timeZone: 'Asia/Singapore',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            })
            return `${i + 1}. [${at}] ${who}/${it.kind}: ${String(it.text || '')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 400)}`
          })
          .join('\n')

  const verdictBlock = `${riskVerdictEmoji(inc.riskVerdict)} **${hans ? '最终判定' : zh ? '最終判定' : 'Final verdict'}:** **${riskVerdictLabel(inc.riskVerdict, args.lang)}**`
  const showSummary = Boolean(args.expand?.summary)
  const showFacts = Boolean(args.expand?.facts) && !summaryAlreadyListsFacts
  const showTimeline = Boolean(args.expand?.timeline) && !summaryHasTimeline
  const factsAvailable = !summaryAlreadyListsFacts
  const timelineAvailable = !summaryHasTimeline

  const metaBody = hans
    ? [
        `${se} **严重度：** **${inc.severity}** · ${statusLabel}`,
        verdictBlock,
        `• **ID：** \`${inc.id}\``,
        `• **创建：** ${created} SGT`,
        `• **更新：** ${when} SGT`,
        '',
        '_长内容默认折叠。点下方按钮展开对应模块（内容不删减）。_',
        `[打开复盘桌面页](${DASHBOARD_URL})`,
      ].join('\n')
    : zh
      ? [
          `${se} **嚴重度：** **${inc.severity}** · ${statusLabel}`,
          verdictBlock,
          `• **ID：** \`${inc.id}\``,
          `• **建立：** ${created} SGT`,
          `• **更新：** ${when} SGT`,
          '',
          '_長內容預設摺疊。點下方按鈕展開對應模組（內容不刪減）。_',
          `[打開複盤桌面頁](${DASHBOARD_URL})`,
        ].join('\n')
      : [
          `${se} **Severity:** **${inc.severity}** · ${statusLabel}`,
          verdictBlock,
          `• **ID:** \`${inc.id}\``,
          `• **Created:** ${created} SGT`,
          `• **Updated:** ${when} SGT`,
          '',
          '_Long sections stay folded. Tap a button below to expand that module (full content)._',
          `[Open review desk](${DASHBOARD_URL})`,
        ].join('\n')

  const sectionBlocks: Record<string, unknown>[] = []
  if (showSummary) {
    const summaryBody = hans
      ? ['📋 **完整摘要**', summaryText || '（无）', '', `🧩 **Skills：** ${skills}`, `📚 **知识库：** ${kb}`].join(
          '\n',
        )
      : zh
        ? ['📋 **完整摘要**', summaryText || '（無）', '', `🧩 **Skills：** ${skills}`, `📚 **知識庫：** ${kb}`].join(
            '\n',
          )
        : [
            '📋 **Full summary**',
            summaryText || '(none)',
            '',
            `🧩 **Skills:** ${skills}`,
            `📚 **Knowledge:** ${kb}`,
          ].join('\n')
    sectionBlocks.push({ tag: 'hr' }, { tag: 'div', text: { tag: 'lark_md', content: summaryBody } })
  }
  if (showFacts) {
    const factsBody = hans
      ? ['📥 **摄入告警／证据**', facts].join('\n')
      : zh
        ? ['📥 **攝入告警／證據**', facts].join('\n')
        : ['📥 **Alerts / evidence**', facts].join('\n')
    sectionBlocks.push({ tag: 'hr' }, { tag: 'div', text: { tag: 'lark_md', content: factsBody } })
  }
  if (showTimeline) {
    const tlBody = hans
      ? ['🕒 **互动时间线**', timeline].join('\n')
      : zh
        ? ['🕒 **互動時間線**', timeline].join('\n')
        : ['🕒 **Interaction timeline**', timeline].join('\n')
    sectionBlocks.push({ tag: 'hr' }, { tag: 'div', text: { tag: 'lark_md', content: tlBody } })
  }

  const expandValue = (next: IncidentDetailExpand) => ({
    action: 'incident_expand',
    incidentId: inc.id,
    summary: next.summary ? '1' : '0',
    facts: next.facts ? '1' : '0',
    timeline: next.timeline ? '1' : '0',
  })
  const expandButtons: Record<string, unknown>[] = [
    {
      tag: 'button',
      text: {
        tag: 'plain_text',
        content: showSummary
          ? hans
            ? '收起完整摘要'
            : zh
              ? '收起完整摘要'
              : 'Hide summary'
          : hans
            ? '展开完整摘要'
            : zh
              ? '展開完整摘要'
              : 'Show summary',
      },
      type: showSummary ? 'primary' : 'default',
      value: expandValue({
        summary: !showSummary,
        facts: Boolean(args.expand?.facts),
        timeline: Boolean(args.expand?.timeline),
      }),
    },
  ]
  if (factsAvailable) {
    expandButtons.push({
      tag: 'button',
      text: {
        tag: 'plain_text',
        content: showFacts
          ? hans
            ? '收起摄入告警'
            : zh
              ? '收起攝入告警'
              : 'Hide alerts'
          : hans
            ? '展开摄入告警'
            : zh
              ? '展開攝入告警'
              : 'Show alerts',
      },
      type: showFacts ? 'primary' : 'default',
      value: expandValue({
        summary: Boolean(args.expand?.summary),
        facts: !showFacts,
        timeline: Boolean(args.expand?.timeline),
      }),
    })
  }
  if (timelineAvailable) {
    expandButtons.push({
      tag: 'button',
      text: {
        tag: 'plain_text',
        content: showTimeline
          ? hans
            ? '收起时间线'
            : zh
              ? '收起時間線'
              : 'Hide timeline'
          : hans
            ? '展开时间线'
            : zh
              ? '展開時間線'
              : 'Show timeline',
      },
      type: showTimeline ? 'primary' : 'default',
      value: expandValue({
        summary: Boolean(args.expand?.summary),
        facts: Boolean(args.expand?.facts),
        timeline: !showTimeline,
      }),
    })
  }
  const allOpen =
    showSummary && (!factsAvailable || showFacts) && (!timelineAvailable || showTimeline)
  expandButtons.push({
    tag: 'button',
    text: {
      tag: 'plain_text',
      content: allOpen
        ? hans
          ? '收起全部'
          : zh
            ? '收起全部'
            : 'Collapse all'
        : hans
          ? '展开全部'
          : zh
            ? '展開全部'
            : 'Expand all',
    },
    type: 'default',
    value: expandValue(
      allOpen
        ? { summary: false, facts: false, timeline: false }
        : { summary: true, facts: factsAvailable, timeline: timelineAvailable },
    ),
  })

  // Feishu action rows typically hold ≤3 buttons; split into rows of 2–3.
  const expandActionRows: Record<string, unknown>[] = []
  for (let i = 0; i < expandButtons.length; i += 3) {
    expandActionRows.push({ tag: 'action', actions: expandButtons.slice(i, i + 3) })
  }

  const title = hans
    ? `报告详情 · ${displayTitle}`.slice(0, 50)
    : zh
      ? `報告詳情 · ${displayTitle}`.slice(0, 50)
      : `Report · ${displayTitle}`.slice(0, 50)

  return {
    config: { wide_screen_mode: true },
    header: {
      template: inc.status === 'archived' ? 'grey' : inc.severity?.includes('P0') ? 'red' : 'blue',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: metaBody } },
      ...sectionBlocks,
      { tag: 'hr' },
      ...expandActionRows,
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content: hans
            ? '⚖️ **改判／补判**（计入复盘与周报）'
            : zh
              ? '⚖️ **改判／補判**（計入複盤與週報）'
              : '⚖️ **Set / change verdict** (review + weekly stats)',
        },
      },
      // Verdict trio — default (no color); only Archive below is primary blue.
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '有风险' : zh ? '有風險' : 'At risk',
            },
            type: 'default',
            value: { action: 'set_risk_verdict', verdict: 'at_risk', incidentId: inc.id },
          },
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '无风险' : zh ? '無風險' : 'No risk',
            },
            type: 'default',
            value: { action: 'set_risk_verdict', verdict: 'no_risk', incidentId: inc.id },
          },
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '尚不明确' : zh ? '尚不明確' : 'Unclear',
            },
            type: 'default',
            value: { action: 'set_risk_verdict', verdict: 'unclear', incidentId: inc.id },
          },
        ],
      },
      { tag: 'hr' },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '返回复盘' : zh ? '返回複盤' : 'Back to review',
            },
            type: 'default',
            value: { action: 'review' },
          },
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '结束归档' : zh ? '結束歸檔' : 'Archive',
            },
            type: 'primary',
            value: { action: 'archive', incidentId: inc.id },
          },
        ],
      },
    ],
  }
}

/** Interactive card with lark_md so bold / bullets / spacing render in Lark. */
export function simpleCard(title: string, body: string, template = 'blue'): Record<string, unknown> {
  return {
    config: { wide_screen_mode: true },
    header: {
      template,
      title: { tag: 'plain_text', content: title },
    },
    elements: [{ tag: 'div', text: { tag: 'lark_md', content: body } }],
  }
}

/** Haixiang-only confirm before wiping all 复盘 case records. */
export function clearReviewConfirmCard(args: {
  lang: Lang
  count: number
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const title = hans
    ? '清空复盘 · 确认'
    : zh
      ? '清空複盤 · 確認'
      : 'Clear review · confirm'
  const body = hans
    ? [
        '⚠️ **将删除复盘中的全部历史案件**（进行中 + 已归档）。',
        '',
        `• 当前记录数：**${args.count}**`,
        '• 此操作 **不可撤销**，仅 **Yan Haixiang** 可执行。',
        '• 进行中的排查会话不受影响；桌面浏览器本地历史需自行清理。',
        '',
        '确认请点下方按钮，或回复 **确认清空复盘**。',
      ].join('\n')
    : zh
      ? [
          '⚠️ **將刪除複盤中的全部歷史案件**（進行中 + 已歸檔）。',
          '',
          `• 當前記錄數：**${args.count}**`,
          '• 此操作 **不可撤銷**，僅 **Yan Haixiang** 可執行。',
          '• 進行中的排查會話不受影響；桌面瀏覽器本地歷史需自行清理。',
          '',
          '確認請點下方按鈕，或回覆 **確認清空複盤**。',
        ].join('\n')
      : [
          '⚠️ **This will delete all cases in review** (open + archived).',
          '',
          `• Current count: **${args.count}**`,
          '• **Irreversible** — **Yan Haixiang** only.',
          '• Active investigate sessions are kept; browser-local desk history is separate.',
          '',
          'Tap confirm below, or reply **confirm clear review**.',
        ].join('\n')
  const confirmLabel = hans ? '确认清空' : zh ? '確認清空' : 'Confirm clear'
  const cancelLabel = hans ? '取消' : zh ? '取消' : 'Cancel'
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'red',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            type: 'danger',
            text: { tag: 'plain_text', content: confirmLabel },
            value: { action: 'clear_review_confirm', lang: args.lang },
          },
          {
            tag: 'button',
            type: 'default',
            text: { tag: 'plain_text', content: cancelLabel },
            value: { action: 'clear_review_cancel', lang: args.lang },
          },
        ],
      },
    ],
  }
}

/** Clickable desk links (lark_md markdown links — note/plain_text is not tappable). */
function deskFooterNote(lang: Lang): Record<string, unknown> {
  const hans = lang === 'zh-Hans'
  const zh = isZh(lang)
  const text = hans
    ? `桌面完整页 · [Skills](${SKILLS_URL}) · [知识库](${KNOWLEDGE_URL}) · [复盘](${DASHBOARD_URL}) · [行情](${MARKET_URL})`
    : zh
      ? `桌面完整頁 · [Skills](${SKILLS_URL}) · [知識庫](${KNOWLEDGE_URL}) · [複盤](${DASHBOARD_URL}) · [行情](${MARKET_URL})`
      : `Full desk · [Skills](${SKILLS_URL}) · [Knowledge](${KNOWLEDGE_URL}) · [Review](${DASHBOARD_URL}) · [Market](${MARKET_URL})`
  return {
    tag: 'div',
    text: { tag: 'lark_md', content: text },
  }
}

export function greetingCard(lang: Lang, body: string): Record<string, unknown> {
  const title =
    lang === 'zh-Hans'
      ? '你好 · Risk Copilot'
      : lang === 'zh-Hant'
        ? '你好 · Risk Copilot'
        : 'Hello · Risk Copilot'
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'turquoise',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      deskFooterNote(lang),
    ],
  }
}

export function helpCard(lang: Lang, body: string): Record<string, unknown> {
  const title =
    lang === 'zh-Hans' ? '使用说明' : lang === 'zh-Hant' ? '使用說明' : 'How to use'
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'blue',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      deskFooterNote(lang),
    ],
  }
}

/** In-Lark Skills catalogue preview; desk URL only in footer. */
export function skillsCatalogCard(args: {
  lang: Lang
  skills: SkillRec[]
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const l1 = args.skills.filter((s) => s.level === 'L1' || /^L1-/i.test(s.id))
  const l2 = args.skills.filter((s) => s.level === 'L2' || /^L2-/i.test(s.id))
  const line = (s: SkillRec) =>
    `• **${s.id}** · ${s.name}${s.severity ? ` · ${s.severity}` : ''}`

  const intro = hans
    ? `🧩 **技能＝34 个排查场景**（Runbook V18）\n\n共 **${args.skills.length}** · L1 **${l1.length}**（独立风险事件）· L2 **${l2.length}**（关联排查链路）\n\n贴告警／关键词会 RAG 命中这些场景。**监控指标／可能出现的风险**清单在知识库（发 **知识库**），不与技能混淆。`
    : zh
      ? `🧩 **技能＝34 個排查場景**（Runbook V18）\n\n共 **${args.skills.length}** · L1 **${l1.length}**（獨立風險事件）· L2 **${l2.length}**（關聯排查鏈路）\n\n貼告警／關鍵詞會 RAG 命中這些場景。**監控指標／可能出現的風險**清單在知識庫（發 **知識庫**），不與技能混淆。`
      : `🧩 **Skills = 34 investigation scenarios** (Runbook V18)\n\n**${args.skills.length}** total · L1 **${l1.length}** (standalone) · L2 **${l2.length}** (chains)\n\nAlerts/keywords RAG-match these. The **monitoring / possible-risks** inventory lives in Knowledge (send **knowledge**) — not Skills.`

  const openHint = hans
    ? '💬 **打开节点：** 直接回复某个 **ID**（如 `L1-07` / `L2-A`）查看该场景详情。'
    : zh
      ? '💬 **打開節點：** 直接回覆某個 **ID**（如 `L1-07` / `L2-A`）查看該場景詳情。'
      : '💬 **Open a node:** reply with an **ID** (e.g. `L1-07` / `L2-A`) to open that scenario.'

  const body = [
    intro,
    '',
    hans || zh ? '**L1 排查场景（28）**' : '**L1 scenarios (28)**',
    ...l1.map(line),
    '',
    hans || zh ? '**L2 关联链路（6）**' : '**L2 chains (6)**',
    ...l2.map(line),
    '',
    openHint,
  ].join('\n')

  const title = hans
    ? 'Skills · 34 排查场景'
    : zh
      ? 'Skills · 34 排查場景'
      : 'Skills · 34 scenarios'
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'indigo',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content: hans
            ? `[打开 Skills 桌面页](${SKILLS_URL})`
            : zh
              ? `[打開 Skills 桌面頁](${SKILLS_URL})`
              : `[Open Skills desk](${SKILLS_URL})`,
        },
      },
    ],
  }
}

/** In-Lark knowledge / RAG preview; desk URL only in footer. */
export function knowledgeCatalogCard(args: {
  lang: Lang
  knowledge: KbItem[]
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const ve = args.knowledge.filter((k) => /^ve-doc-/i.test(k.id) || /v\s*exchange|永续|永續/i.test(k.title))
  const pick = (ve.length ? ve : args.knowledge).slice(0, 12)
  const lines = pick
    .map((k) => {
      const excerpt = k.body.replace(/\s+/g, ' ').trim().slice(0, 140)
      return `• **${k.id}** · ${k.title}\n  ${excerpt}${k.body.length > 140 ? '…' : ''}`
    })
    .join('\n\n')

  const intro = hans
    ? `📚 **RAG 知识库（Lark 预览）**\n\n共 **${args.knowledge.length}** 篇（含「可能出现的风险」指标清单与 quote-ops 永续知识）。排查与问答会自动检索。`
    : zh
      ? `📚 **RAG 知識庫（Lark 預覽）**\n\n共 **${args.knowledge.length}** 篇（含「可能出現的風險」指標清單與 quote-ops 永續知識）。排查與問答會自動檢索。`
      : `📚 **RAG knowledge base (Lark preview)**\n\n**${args.knowledge.length}** articles (incl. possible-risks inventory + quote-ops perpetual KB).`

  const openHint = hans
    ? '💬 **打开节点：** 直接回复某个 **ID**（如 `ve-doc-alarms` / `kb_default_0`）查看全文。'
    : zh
      ? '💬 **打開節點：** 直接回覆某個 **ID**（如 `ve-doc-alarms` / `kb_default_0`）查看全文。'
      : '💬 **Open a node:** reply with an **ID** (e.g. `ve-doc-alarms` / `kb_default_0`) to open the full article.'

  const title = hans ? '知识库／RAG' : zh ? '知識庫／RAG' : 'Knowledge / RAG'
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'purple',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content: `${intro}\n\n${hans || zh ? '**节点**' : '**Nodes**'}\n\n${lines || '• —'}\n\n${openHint}`,
        },
      },
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content: hans
            ? `[打开知识库桌面页](${KNOWLEDGE_URL})`
            : zh
              ? `[打開知識庫桌面頁](${KNOWLEDGE_URL})`
              : `[Open Knowledge desk](${KNOWLEDGE_URL})`,
        },
      },
    ],
  }
}

/** Detail card when user replies with a Skills / KB node ID. */
export function nodeDetailCard(args: {
  lang: Lang
  kind: 'skill' | 'knowledge'
  id: string
  title: string
  body: string
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const header =
    args.kind === 'skill'
      ? `Skill · ${args.id}`
      : hans
        ? `知识节点 · ${args.id}`
        : zh
          ? `知識節點 · ${args.id}`
          : `Knowledge · ${args.id}`
  // Skills must keep every Check/Action/Opt step — use a high cap; never omit mid-step.
  const body = formatNodeBodyForLark(args.body, args.kind === 'skill' ? 12000 : 8000)
  const hint = hans
    ? '_回复其他 ID 继续打开节点；发 **skills** / **knowledge** 返回目录。_'
    : zh
      ? '_回覆其他 ID 繼續打開節點；發 **skills** / **knowledge** 返回目錄。_'
      : '_Reply with another ID to open a node; send **skills** / **knowledge** for the catalogue._'
  return {
    config: { wide_screen_mode: true },
    header: {
      template: args.kind === 'skill' ? 'indigo' : 'purple',
      title: { tag: 'plain_text', content: header },
    },
    elements: [
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content: `**${args.title}**\n\n${body}\n\n${hint}`,
        },
      },
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content:
            args.kind === 'skill'
              ? hans
                ? `[打开 Skills 桌面页](${SKILLS_URL})`
                : zh
                  ? `[打開 Skills 桌面頁](${SKILLS_URL})`
                  : `[Open Skills desk](${SKILLS_URL})`
              : hans
                ? `[打开知识库桌面页](${KNOWLEDGE_URL})`
                : zh
                  ? `[打開知識庫桌面頁](${KNOWLEDGE_URL})`
                  : `[Open Knowledge desk](${KNOWLEDGE_URL})`,
        },
      },
    ],
  }
}
