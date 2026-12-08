/**
 * A report detail shows one timeline, and a saved report is not quoted back into the log.
 * Run: npx tsx scripts/check-report-single-timeline.ts
 */
import { incidentDetailCard } from '../api/lark/_lib/cards.ts'
import type { IncidentRecord } from '../api/lark/_lib/types.ts'

const fails: string[] = []
const at = Date.parse('2026-12-02T12:51:00+08:00')
const savedReport = [
  '📋 **排查过程报告**',
  '',
  '⏰ **时间线摘要**',
  '1. 2026-12-02 04:51:46 - 用户提供深度告警信息。',
  '',
  '📥 **摄入告警／证据**',
  '1. 合约 XAU_USD',
].join('\n')

const base: IncidentRecord = {
  id: 'inc_tl',
  chatId: 'c',
  openId: 'ou',
  title: '档位深度监控',
  facts: ['【档位深度监控】深度告警 合约: XAU_USD'],
  severity: 'P1',
  skills: ['L1-02'],
  knowledge: [],
  summary: savedReport,
  recommendations: [],
  status: 'archived',
  createdAt: at,
  updatedAt: at,
  lang: 'zh-Hans',
  interactions: [
    { at, role: 'user', kind: 'alert', text: '【档位深度监控】深度告警 合约: XAU_USD' },
    { at: at + 1000, role: 'user', kind: 'command', text: 'end_investigation' },
    { at: at + 2000, role: 'bot', kind: 'report', text: savedReport },
  ],
}

const withSummary = JSON.stringify(incidentDetailCard({ lang: 'zh-Hans', incident: base, expand: { summary: true, facts: true, timeline: true } }))
if ((withSummary.match(/时间线摘要/g) || []).length !== 1) {
  fails.push(`summary timeline count=${(withSummary.match(/时间线摘要/g) || []).length}`)
}
if (withSummary.includes('互动时间线')) {
  fails.push('raw 互动时间线 shown alongside the summary timeline')
}

const noSummary: IncidentRecord = {
  ...base,
  summary: '📋 **摘要**\n\n• **命中 Skill：** L1-02',
}
const rawOnly = JSON.stringify(incidentDetailCard({ lang: 'zh-Hans', incident: noSummary, expand: { summary: true, facts: true, timeline: true } }))
if ((rawOnly.match(/互动时间线/g) || []).length !== 1) {
  fails.push(`raw timeline count=${(rawOnly.match(/互动时间线/g) || []).length}`)
}
if (rawOnly.includes('时间线摘要')) {
  fails.push('saved report text leaked into the raw timeline')
}
if ((rawOnly.match(/用户提供深度告警信息/g) || []).length !== 0) {
  fails.push('saved report quoted back into the timeline')
}

if (fails.length) {
  console.error('REPORT_SINGLE_TIMELINE_FAIL', fails)
  process.exit(1)
}
console.log('REPORT_SINGLE_TIMELINE_OK')
