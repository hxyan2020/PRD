/**
 * Weekly report: real @ by open_id + blank line between events + clean titles.
 * Run: npx tsx scripts/check-weekly-event-format.ts
 */
import { resolveMentionPlaceholders, sanitizeIncidentTitle } from '../api/lark/_lib/parse.ts'
import { buildWeeklyReport } from '../api/lark/_lib/weeklyReport.ts'
import type { IncidentRecord } from '../api/lark/_lib/types.ts'

const fails: string[] = []

const resolved = resolveMentionPlaceholders('@_user_1 排查一下 @_user_2', [
  { key: '@_user_1', name: '严海翔' },
  { key: '@_user_2', name: 'VE AI 风控助手' },
])
if (!resolved.includes('@严海翔') || resolved.includes('@_user_')) {
  fails.push(`resolveMentionPlaceholders failed: ${resolved}`)
}
console.log('resolve:', resolved)

const dirty =
  '[chat-history] [user] @_user_1 排查 [user] @user Mark vs Index'
const clean = sanitizeIncidentTitle(dirty)
if (clean.includes('@_user_') || clean.includes('[chat-history]') || /\[user\]/i.test(clean)) {
  fails.push(`sanitizeIncidentTitle failed: ${clean}`)
}
if (!/排查/.test(clean) && !/Mark/.test(clean)) {
  fails.push(`sanitizeIncidentTitle lost content: ${clean}`)
}
console.log('sanitize:', clean)

const incs: IncidentRecord[] = [
  {
    id: 'a',
    chatId: 'c',
    openId: 'ou_owner_alpha',
    title: '[chat-history] [user] @_user_1 排查 funding',
    facts: ['x'],
    severity: 'P1',
    skills: ['L1-07'],
    knowledge: [],
    summary: 'Summary one about funding spike.',
    recommendations: ['Rec A'],
    status: 'open',
    createdAt: Date.parse('2026-11-27T01:00:00Z'),
    updatedAt: Date.parse('2026-11-27T01:35:00Z'),
    lang: 'zh-Hans',
  },
  {
    id: 'b',
    chatId: 'c',
    openId: 'ou_owner_beta',
    title: '【档位深度监控】深度异常',
    facts: ['y'],
    severity: 'P2',
    skills: ['L1-02'],
    knowledge: [],
    summary: 'Summary two depth monitor.',
    recommendations: ['Rec B'],
    status: 'archived',
    createdAt: Date.parse('2026-11-26T02:00:00Z'),
    updatedAt: Date.parse('2026-11-26T03:00:00Z'),
    lang: 'zh-Hans',
  },
]

const report = buildWeeklyReport(incs, Date.parse('2026-11-28T08:00:00Z'), 'zh-Hans', 'ou_admin_yan')
const md = report.markdown

if (!md.includes('<at id="ou_admin_yan"></at>')) {
  fails.push('recipient @ missing open_id at-tag')
}
if (!md.includes('<at id="ou_owner_alpha"></at>') || !md.includes('<at id="ou_owner_beta"></at>')) {
  fails.push('event owner @ missing')
}
if (md.includes('@_user_') || md.includes('[chat-history]')) {
  fails.push('raw mention / chat-history leaked into weekly md')
}
// Blank line between event blocks: after summary of #1 before "2."
if (!/\n\n2\.\s\*\*/.test(md) && !/\n\n2\. \*\*/.test(md)) {
  // events joined with \n\n — look for double newline before "2."
  const idx = md.indexOf('📋 **本周事件**')
  const chunk = md.slice(idx, idx + 800)
  if (!/\n\n2\./.test(chunk)) {
    fails.push(`no blank line between events:\n${chunk.slice(0, 400)}`)
  }
}
console.log('--- events snippet ---')
const start = md.indexOf('📋 **本周事件**')
console.log(md.slice(start, start + 550))

if (md.includes('建议汇总') || md.includes('交易优化项') || md.includes('联系优化项')) {
  fails.push('section title should be 优化项 (not 建议汇总/交易优化项/联系优化项)')
}
// Sample recs are probe-like ("Rec A") — no concrete lever → section omitted
if (md.includes('🛠️ **优化项**') && !report.recommendations.length) {
  fails.push('empty 优化项 section should be omitted')
}
for (const r of report.recommendations) {
  if (!/问题：/.test(r) || !/建议：/.test(r) || !/【/.test(r)) {
    fails.push(`opt missing 问题/建议 binding: ${r.slice(0, 120)}`)
  }
  if (/决策分支|联系\s*@|Sure!|Investigation Report/i.test(r)) {
    fails.push(`opt still has clutter: ${r.slice(0, 120)}`)
  }
}

// Concrete levers from real alert titles should produce 优化项
const withLevers: IncidentRecord[] = [
  {
    id: 'c',
    chatId: 'c',
    openId: 'ou_owner_gamma',
    title: '【指数源变更剔除告警】· 2026-11-26',
    facts: ['指数价格源告警：【指数源变更剔除告警】\n指数：XAU_USD'],
    severity: 'P1',
    skills: ['L1-13'],
    knowledge: [],
    summary: 'Index source excluded; Mark–Index gap elevated.',
    recommendations: ['核对 Lark 源名称', '决策分支（需审批 · 联系 @Yan Haixiang）'],
    status: 'archived',
    riskVerdict: 'at_risk',
    createdAt: Date.parse('2026-11-27T01:00:00Z'),
    updatedAt: Date.parse('2026-11-27T01:35:00Z'),
    lang: 'zh-Hans',
  },
  {
    id: 'd',
    chatId: 'c',
    openId: 'ou_owner_delta',
    title: '排查 @_user_',
    facts: ['随便聊聊'],
    severity: 'P3',
    skills: [],
    knowledge: [],
    summary: 'Sure! Here\'s the revised investigation report based on your instructions: 📋 Investigation Report',
    recommendations: ['决策分支（需审批 · 联系 @Yan Haixiang）立即通知 RC'],
    status: 'open',
    riskVerdict: 'no_risk',
    createdAt: Date.parse('2026-11-26T02:00:00Z'),
    updatedAt: Date.parse('2026-11-26T03:00:00Z'),
    lang: 'zh-Hans',
  },
]
const leverReport = buildWeeklyReport(
  withLevers,
  Date.parse('2026-11-28T08:00:00Z'),
  'zh-Hans',
  'ou_admin_yan',
)
if (!leverReport.markdown.includes('🛠️ **优化项**')) {
  fails.push('expected 优化项 section when concrete levers exist')
}
if (!leverReport.recommendations.some((r) => /指数源变更剔除告警|Index|阈值|权重/i.test(r))) {
  fails.push('expected concrete index-source opt')
}
if (leverReport.recommendations.some((r) => /排查\s*@|Sure!|决策分支|联系\s*@/i.test(r))) {
  fails.push('junk cases / escalate boilerplate must not become opts')
}
if (leverReport.recommendations.length !== 1) {
  fails.push(`expected exactly 1 opt (got ${leverReport.recommendations.length})`)
}
// 无风险: counted in overview, omitted from event details
if (!/🟢无风险 \*\*1\*\*/.test(leverReport.markdown) && !leverReport.markdown.includes('无风险 **1**')) {
  fails.push('overview should still count the no_risk case')
}
if (!leverReport.markdown.includes('无风险 1 件') || !leverReport.markdown.includes('不展示报告细节')) {
  fails.push('no-risk note missing from 本周事件')
}
if (leverReport.markdown.includes('Sure! Here')) {
  fails.push('no_risk report details must not appear in 本周事件')
}
if (leverReport.markdown.includes('ou_owner_delta')) {
  fails.push('no_risk owner must not appear in event details')
}
console.log('--- opts ---')
for (const r of leverReport.recommendations) console.log(r.slice(0, 200))

// Group case stored as __group__ but judged by Kenny — weekly must @ Kenny, not Yan.
const groupOwned: IncidentRecord[] = [
  {
    id: 'g1',
    chatId: 'oc_group',
    openId: '__group__',
    title: '【价差预警监控】· 2026-11-27',
    facts: ['价差预警'],
    severity: 'P2',
    skills: ['L1-03'],
    knowledge: [],
    summary: 'Kenny investigated the spread alert in the group.',
    recommendations: [],
    status: 'archived',
    riskVerdict: 'at_risk',
    riskVerdictBy: 'ou_kenny_investigator',
    createdAt: Date.parse('2026-11-27T01:00:00Z'),
    updatedAt: Date.parse('2026-11-27T02:00:00Z'),
    lang: 'zh-Hans',
  },
  {
    id: 'g2',
    chatId: 'oc_group',
    openId: 'ou_other_owner',
    title: '【档位深度监控】· 2026-11-27',
    facts: ['深度告警'],
    severity: 'P1',
    skills: ['L1-02'],
    knowledge: [],
    summary: 'Other owner case.',
    recommendations: [],
    status: 'open',
    riskVerdict: 'unclear',
    createdAt: Date.parse('2026-11-27T03:00:00Z'),
    updatedAt: Date.parse('2026-11-27T04:00:00Z'),
    lang: 'zh-Hans',
  },
]
const owned = buildWeeklyReport(
  groupOwned,
  Date.parse('2026-11-28T08:00:00Z'),
  'zh-Hans',
  'ou_admin_yan',
)
if (!owned.markdown.includes('<at id="ou_kenny_investigator"></at>')) {
  fails.push('group case must @ riskVerdictBy investigator')
}
if (!owned.markdown.includes('<at id="ou_other_owner"></at>')) {
  fails.push('p2p/owned case must @ incident.openId')
}
if ((owned.markdown.match(/ou_admin_yan/g) || []).length !== 1) {
  fails.push('Yan should appear only as 收件人, not on every event')
}
// Compact no-risk still counted, and must not invent @Yan on the note line
if (owned.markdown.includes('**@Yan Haixiang**')) {
  fails.push('must not fall back to plain-text @Yan Haixiang on events')
}

console.log(fails.length ? `FAIL ${fails.length}\n${fails.join('\n')}` : 'WEEKLY_EVENT_FORMAT_OK')
process.exit(fails.length ? 1 : 0)
