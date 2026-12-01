/**
 * Weekly opt accept buttons show index + report name only.
 * Run: npx tsx scripts/check-weekly-opt-btn-label.ts
 */
import {
  buildWeeklyReport,
  weeklyOptAcceptButtonLabel,
  weeklyReportCard,
} from '../api/lark/_lib/weeklyReport.ts'
import type { IncidentRecord } from '../api/lark/_lib/types.ts'

const fails: string[] = []

const label = weeklyOptAcceptButtonLabel(
  1,
  '【指数源变更剔除告警 · 2026-11-26】问题：指数源变更剔除告警 → 建议：复核权重',
  'open',
)
if (label !== '☐ 1. 指数源变更剔除告警') {
  fails.push(`label=${label}`)
}
const done = weeklyOptAcceptButtonLabel(2, '【档位深度监控】问题：深度 → 建议：收紧阈值', true)
if (!done.startsWith('✓ 2. 档位深度监控')) {
  fails.push(`done=${done}`)
}
if (/^✓ 采纳|Accept selected/i.test(label) || label === '✓ 采纳') {
  fails.push('button must not be legacy bare 采纳')
}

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
]
const report = buildWeeklyReport(incs, Date.parse('2026-11-28T08:00:00Z'), 'zh-Hans', 'ou_admin')
const card = weeklyReportCard(report, { lang: 'zh-Hans' })
const js = JSON.stringify(card)
if (!js.includes('weekly_opt_toggle')) fails.push('missing toggle action')
if (!js.includes('weekly_opt_accept_selected')) fails.push('missing accept_selected')
if (!/"content":"☐ 1\.\s*指数源变更剔除告警"/.test(js)) {
  fails.push(`button label missing in card: ${js.slice(0, 400)}`)
}
if (js.includes('✓ 采纳') || js.includes('"content":"✓ Accept"')) {
  fails.push('legacy 采纳 label still present')
}

console.log({ label, done, recs: report.recommendationItems.length })
console.log(fails.length ? `FAIL\n${fails.join('\n')}` : 'WEEKLY_OPT_BTN_LABEL_OK')
process.exit(fails.length ? 1 : 0)
