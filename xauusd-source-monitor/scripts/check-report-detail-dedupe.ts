/**
 * End-of-case report detail lists alerts once and has no 建议动作 section.
 * Run: npx tsx scripts/check-report-detail-dedupe.ts
 */
import { incidentDetailCard } from '../api/lark/_lib/cards.ts'
import type { IncidentRecord } from '../api/lark/_lib/types.ts'

const fails: string[] = []
const alert = 'DB账户长时间持仓预警 当前持仓时间已超过【10】分钟'
const summary = [
  '📋 **摘要**',
  '',
  '• **已摄入事实／证据：** **6**',
  '• **命中 Skill：** **L1-28 · 资金流水类型未匹配**',
  '',
  '📥 **用户告警／截图／转发**',
  '',
  `1. ${alert}`,
  '2. 值班人员已完成步骤：Lark核对账户、权益、阈值及时间',
  '3. 这是一条补充信息 (skills-path)',
].join('\n')

const inc: IncidentRecord = {
  id: 'inc_dup',
  chatId: 'c',
  openId: 'ou',
  title: '资金流水',
  facts: [
    alert,
    '值班人员已完成步骤：Lark核对账户、权益、阈值及时间',
    '这是一条补充信息',
    '值班人员已完成步骤：后管→DB接仓账户管理',
    '值班人员已完成步骤：同页查看合约',
    '值班人员已完成步骤：资金流水',
  ],
  severity: 'P2',
  skills: ['L1-28'],
  knowledge: ['告警清单'],
  summary,
  recommendations: ['后管→划转记录'],
  status: 'open',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  lang: 'zh-Hans',
}

const body = JSON.stringify(incidentDetailCard({ lang: 'zh-Hans', incident: inc, expand: { summary: true, facts: true, timeline: true } }))
if (/建议动作|Preferred/.test(body)) fails.push('建议动作 section still shown')
if (/用户告警／截图／转发/.test(body)) fails.push('truncated 用户告警 block still shown')
if (body.split(alert).length - 1 !== 1) {
  fails.push('alert text is not listed exactly once')
}
if (!body.includes('摄入告警／证据')) fails.push('full facts section missing')
if (!body.includes('资金流水')) fails.push('later fact missing from the single list')
if (body.includes('skills-path')) fails.push('skills-path tag leaked into the report')

const already: IncidentRecord = {
  ...inc,
  summary: '📋 **排查过程报告**\n\n📥 **摄入告警／证据**\n1. only-here',
  facts: ['only-here', 'should-not-repeat'],
}
const body2 = JSON.stringify(incidentDetailCard({ lang: 'zh-Hans', incident: already, expand: { summary: true, facts: true, timeline: true } }))
if ((body2.match(/摄入告警／证据/g) || []).length !== 1) {
  fails.push('facts section repeated when the summary already lists them')
}
if (body2.includes('should-not-repeat')) fails.push('second facts list still appended')

if (fails.length) {
  console.error('REPORT_DETAIL_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('REPORT_DETAIL_OK')
