/**
 * Review board list: flat numbered rows, no nested summary/evidence dump.
 * Run: npx tsx scripts/check-review-list-clean-format.ts
 */
import {
  formatReviewListEntry,
  reviewCard,
} from '../api/lark/_lib/cards.ts'
import type { IncidentRecord } from '../api/lark/_lib/types.ts'

const fails: string[] = []

const sampleSummary = [
  '📋 **摘要**',
  '',
  '• **已摄入事实／证据：** **1**',
  '• **命中 Skill：** **L1-13 · 指数源变更剔除 / 恢复**',
  '',
  '📥 **用户告警／截图／转发**',
  '',
  '1. 【指数源变更剔除告警】指数:XAU_USD 触发时间:2026-11-26 00:54:45',
].join('\n')

const incidents: IncidentRecord[] = [
  {
    id: 'inc_1',
    chatId: 'c',
    openId: 'u',
    title: '【指数源变更剔除告警】指数:XAU_USD 触发时间:2026-11-26 00:54:45',
    facts: ['alert'],
    severity: 'P2',
    skills: ['L1-13 · 指数源变更剔除 / 恢复'],
    knowledge: [],
    summary: sampleSummary,
    recommendations: [],
    riskVerdict: 'no_risk',
    status: 'archived',
    createdAt: Date.now() - 3600_000,
    updatedAt: Date.now(),
    lang: 'zh-Hans',
  },
  {
    id: 'inc_2',
    chatId: 'c',
    openId: 'u',
    title: '【档位深度监控】深度告警 合约:XAU_USD 侧别:SELL',
    facts: ['a', 'b'],
    severity: 'P1',
    skills: ['L1-02 · 订单簿档位深度不足'],
    knowledge: [],
    summary: sampleSummary.replace(/L1-13/g, 'L1-02'),
    recommendations: [],
    riskVerdict: 'unclear',
    status: 'open',
    createdAt: Date.now() - 7200_000,
    updatedAt: Date.now() - 1000,
    lang: 'zh-Hans',
  },
]

const entry = formatReviewListEntry(incidents[0]!, 0, 'zh-Hans')
if (!entry.startsWith('**1.**')) fails.push(`bad number: ${entry}`)
if (/已摄入事实|用户告警|📋 \*\*摘要\*\*/.test(entry)) {
  fails.push(`summary dump leaked into list entry: ${entry}`)
}
// Nested "1. 【指数" from evidence must not appear
if (/\n1\.\s*【/.test(entry)) fails.push(`nested evidence numbering: ${entry}`)
if (!/P2 · 已归档 · 无风险/.test(entry)) fails.push(`meta line missing: ${entry}`)
if (!/Skill L1-13/.test(entry)) fails.push(`skill line missing: ${entry}`)
if ((entry.match(/\n/g) || []).length !== 2) {
  fails.push(`want 3 lines, got: ${JSON.stringify(entry)}`)
}

const entry2 = formatReviewListEntry(incidents[1]!, 1, 'zh-Hans')
if (!entry2.startsWith('**2.**')) fails.push(`second entry number: ${entry2}`)

const card = reviewCard({ lang: 'zh-Hans', incidents })
const blob = JSON.stringify(card)
if (!blob.includes('近期告警／报告')) fails.push('missing list title')
if (blob.includes('已摄入事实／证据')) {
  fails.push('review card list still embeds summary evidence block')
}
if (blob.includes('用户告警／截图／转发')) {
  fails.push('review card list still embeds user-alert sublist')
}
// Buttons still numbered 1. / 2.
if (!/"content":"1\./.test(blob) || !/"content":"2\./.test(blob)) {
  fails.push('open buttons should keep 1. / 2. labels')
}

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok review-list-clean-format')
console.log(entry)
console.log('---')
console.log(entry2)
