/**
 * Weekly opt multi-select: toggle → accept selected / accept all.
 * Run: npx tsx scripts/check-weekly-opt-multi-accept.ts
 */
import {
  buildWeeklyReport,
  weeklyOptAcceptButtonLabel,
  weeklyReportCard,
} from '../api/lark/_lib/weeklyReport.ts'
import type { IncidentRecord } from '../api/lark/_lib/types.ts'
import {
  acceptWeeklyOptsBatch,
  clearWeeklyOptSelection,
  getWeeklyOptSelection,
  rememberWeeklyOptCard,
  toggleWeeklyOptSelection,
} from '../api/lark/_lib/weeklyOptAccept.ts'
import { handleCardAction } from '../api/lark/_lib/agent.ts'

const fails: string[] = []

const openLabel = weeklyOptAcceptButtonLabel(1, '【指数源变更剔除告警】问题：x → 建议：y', 'open')
const selLabel = weeklyOptAcceptButtonLabel(1, '【指数源变更剔除告警】问题：x → 建议：y', 'selected')
const doneLabel = weeklyOptAcceptButtonLabel(1, '【指数源变更剔除告警】问题：x → 建议：y', 'done')
if (!openLabel.startsWith('☐ 1.')) fails.push(`open=${openLabel}`)
if (!selLabel.startsWith('☑ 1.')) fails.push(`selected=${selLabel}`)
if (!doneLabel.startsWith('✓ 1.')) fails.push(`done=${doneLabel}`)

const incs: IncidentRecord[] = [
  {
    id: 'a',
    chatId: 'c',
    openId: 'ou_a',
    title: '【指数源变更剔除告警】· 2026-11-26',
    facts: ['指数价格源告警：【指数源变更剔除告警】'],
    severity: 'P1',
    skills: ['L1-13'],
    knowledge: [],
    summary: 'Index source excluded',
    recommendations: [],
    status: 'archived',
    riskVerdict: 'at_risk',
    createdAt: Date.parse('2026-11-27T01:00:00Z'),
    updatedAt: Date.parse('2026-11-27T01:35:00Z'),
    lang: 'zh-Hans',
  },
  {
    id: 'b',
    chatId: 'c',
    openId: 'ou_a',
    title: '【档位深度监控】· 2026-11-27',
    facts: ['深度告警'],
    severity: 'P2',
    skills: ['L1-02'],
    knowledge: [],
    summary: 'Depth thin',
    recommendations: [],
    status: 'archived',
    riskVerdict: 'at_risk',
    createdAt: Date.parse('2026-11-27T03:00:00Z'),
    updatedAt: Date.parse('2026-11-27T03:20:00Z'),
    lang: 'zh-Hans',
  },
]

const report = buildWeeklyReport(incs, Date.parse('2026-11-28T08:00:00Z'), 'zh-Hans', 'ou_admin')
await rememberWeeklyOptCard({
  weekKey: report.window.weekKey,
  lang: 'zh-Hans',
  markdown: report.markdown,
  empty: report.empty,
  items: report.recommendationItems,
})

const card0 = weeklyReportCard(report, { lang: 'zh-Hans' })
const js0 = JSON.stringify(card0)
if (!js0.includes('weekly_opt_toggle')) fails.push('missing toggle action')
if (!js0.includes('weekly_opt_accept_selected')) fails.push('missing accept_selected')
if (!js0.includes('weekly_opt_accept_all')) fails.push('missing accept_all')
if (!js0.includes('采纳已选')) fails.push('missing 采纳已选 label')
if (js0.includes('✓ 采纳') || js0.includes('"content":"✓ Accept"')) {
  fails.push('legacy single 采纳 label still present')
}

// Weekly accept is admin-only: the tester is the configured admin.
process.env.LARK_ADMIN_OPEN_ID = 'ou_multi_opt_tester'
const openId = 'ou_multi_opt_tester'
await clearWeeklyOptSelection(report.window.weekKey, openId)
const a = report.recommendationItems[0]
const b = report.recommendationItems[1]
if (!a || !b) fails.push('need >=2 recommendation items')

const t1 = await toggleWeeklyOptSelection({
  weekKey: report.window.weekKey,
  openId,
  recId: a!.id,
})
const t2 = await toggleWeeklyOptSelection({
  weekKey: report.window.weekKey,
  openId,
  recId: b!.id,
})
if (!t1.nowSelected || !t2.nowSelected) fails.push('toggle should select')
const selected = await getWeeklyOptSelection(report.window.weekKey, openId)
if (selected.size !== 2) fails.push(`selected size=${selected.size}`)

const cardSel = weeklyReportCard(report, {
  lang: 'zh-Hans',
  selectedRecIds: selected,
})
const jsSel = JSON.stringify(cardSel)
if (!jsSel.includes('☑ 1.') || !jsSel.includes('采纳已选 · 2')) {
  fails.push(`selected card labels missing: ${jsSel.slice(0, 500)}`)
}

// Card action path first (fresh ids), then batch helper on the same week.
await clearWeeklyOptSelection(report.window.weekKey, openId)
const toggleReply = await handleCardAction({
  openId,
  chatId: 'oc_multi_opt',
  messageId: 'om_multi_1',
  value: {
    action: 'weekly_opt_toggle',
    weekKey: report.window.weekKey,
    recId: a!.id,
    text: a!.text,
    lang: 'zh-Hans',
  },
  chatType: 'p2p',
})
const toggleJs = JSON.stringify(toggleReply.card || {})
if (!toggleJs.includes('weekly_opt_accept_selected')) {
  fails.push('toggle should refresh weekly card with batch buttons')
}
if (!toggleJs.includes('☑ 1.') && !toggleJs.includes('采纳已选 · 1')) {
  fails.push(`toggle card should show selected: ${toggleJs.slice(0, 400)}`)
}

await handleCardAction({
  openId,
  chatId: 'oc_multi_opt',
  messageId: 'om_multi_1b',
  value: {
    action: 'weekly_opt_toggle',
    weekKey: report.window.weekKey,
    recId: b!.id,
    text: b!.text,
    lang: 'zh-Hans',
  },
  chatType: 'p2p',
})

const acceptReply = await handleCardAction({
  openId,
  chatId: 'oc_multi_opt',
  messageId: 'om_multi_2',
  value: {
    action: 'weekly_opt_accept_selected',
    weekKey: report.window.weekKey,
    lang: 'zh-Hans',
  },
  chatType: 'p2p',
})
const acceptJs = JSON.stringify(acceptReply.card || {})
const followJs = JSON.stringify(acceptReply.followUpCards || [])
if (!acceptJs.includes('✓ 1.') && !acceptJs.includes('✓ 2.') && !followJs.includes('已采纳')) {
  fails.push(`accept_selected card unexpected: ${acceptJs.slice(0, 400)}`)
}
if (!(acceptReply.followUpCards || []).length && !acceptJs.includes('本周已采纳')) {
  fails.push('accept_selected should ack somehow')
}

const batch = await acceptWeeklyOptsBatch({
  weekKey: report.window.weekKey,
  items: [
    { text: a!.text, recId: a!.id },
    { text: b!.text, recId: b!.id },
  ],
  acceptedBy: openId,
  acceptedByName: 'tester',
  source: 'weekly_card',
})
// Both already accepted via card action → already >= 2
if (batch.already.length + batch.accepted.length < 2) {
  fails.push(
    `batch total=${batch.accepted.length}+${batch.already.length}`,
  )
}

console.log({
  openLabel,
  selLabel,
  doneLabel,
  items: report.recommendationItems.length,
  batchAccepted: batch.accepted.length,
  batchAlready: batch.already.length,
})
console.log(fails.length ? `FAIL\n${fails.join('\n')}` : 'WEEKLY_OPT_MULTI_ACCEPT_OK')
process.exit(fails.length ? 1 : 0)
