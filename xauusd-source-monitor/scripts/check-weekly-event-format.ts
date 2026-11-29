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

if (!md.includes('交易优化项') || md.includes('建议汇总')) {
  fails.push('section title should be 交易优化项 (not 建议汇总)')
}
if (!report.recommendations.length) {
  fails.push('expected trading opt lines')
}
for (const r of report.recommendations) {
  if (!/问题：/.test(r) || !/建议：/.test(r) || !/【/.test(r)) {
    fails.push(`opt missing 问题/建议 binding: ${r.slice(0, 120)}`)
  }
}
// Must reference this week's concrete cases, not a floating generic line
if (!report.recommendations.some((r) => /funding|档位深度|深度异常/i.test(r))) {
  fails.push('opts should cite weekly incident titles/problems')
}
console.log('--- opts ---')
for (const r of report.recommendations) console.log(r.slice(0, 200))

console.log(fails.length ? `FAIL ${fails.length}\n${fails.join('\n')}` : 'WEEKLY_EVENT_FORMAT_OK')
process.exit(fails.length ? 1 : 0)
