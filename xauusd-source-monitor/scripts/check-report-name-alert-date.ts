/**
 * Report / incident titles use alert name + investigation date: 【名】· YYYY-MM-DD
 * Run: npx tsx scripts/check-report-name-alert-date.ts
 */
import {
  alertReportTitle,
  extractAlertDateFromText,
  extractAlertNameFromText,
  reportDisplayTitle,
  sgtDateKey,
} from '../api/lark/_lib/parse.ts'
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import { clearSession, getSession } from '../api/lark/_lib/store.ts'
import { getIncidentDurable } from '../api/lark/_lib/store.ts'
import { formatReviewListEntry } from '../api/lark/_lib/cards.ts'
import type { IncomingMessage, IncidentRecord } from '../api/lark/_lib/types.ts'

const fails: string[] = []

const paste = `指数价格源告警：【指数源变更剔除告警】
指数：XAU_USD
触发时间：2026-11-26 00:54:45`

if (extractAlertNameFromText(paste) !== '指数源变更剔除告警') {
  fails.push(`name=${extractAlertNameFromText(paste)}`)
}
if (extractAlertDateFromText(paste) !== '2026-11-26') {
  fails.push(`date=${extractAlertDateFromText(paste)}`)
}

// Title date is 排查日期 (investigation day), not necessarily 触发时间.
const invMs = Date.parse('2026-11-28T04:00:00+08:00')
const invDate = sgtDateKey(invMs)
const title = alertReportTitle([paste], { lang: 'zh-Hans', fallbackMs: invMs })
if (title !== `【指数源变更剔除告警】· ${invDate}`) {
  fails.push(`title=${title} want=【指数源变更剔除告警】· ${invDate}`)
}

const depth = `【档位深度监控】深度告警
合约: XAU_USD
触发时间：2026-11-29 14:30:00`
const depthMs = Date.parse('2026-11-29T16:00:00+08:00')
if (
  alertReportTitle([depth], { fallbackMs: depthMs }) !==
  `【档位深度监控】· ${sgtDateKey(depthMs)}`
) {
  fails.push(`depth title=${alertReportTitle([depth], { fallbackMs: depthMs })}`)
}

// Done-step facts must not rename away from alert
const withDone = alertReportTitle(
  [paste, '值班人员已完成步骤：Lark核对源名称'],
  { lang: 'zh-Hans', fallbackMs: invMs },
)
if (withDone !== `【指数源变更剔除告警】· ${invDate}`) {
  fails.push(`withDone=${withDone}`)
}

// No more “排查 @_user_” style
const bad = alertReportTitle(['排查 @someone Mark vs Index'], { lang: 'zh-Hans', fallbackMs: invMs })
if (/排查\s*@/.test(bad)) fails.push(`still mention title: ${bad}`)

// Dashboard / legacy rows: rebuild from facts or undated English title
const legacy: IncidentRecord = {
  id: 'legacy1',
  chatId: 'c',
  openId: 'u',
  title: 'Mark vs Index 55bps Funding spike',
  facts: ['Mark vs Index 55bps Funding spike\nFunding: +12bps'],
  severity: 'P1',
  skills: ['L1-07'],
  knowledge: [],
  summary: '',
  recommendations: [],
  status: 'open',
  createdAt: Date.parse('2025-11-25T14:04:00+08:00'),
  updatedAt: Date.parse('2025-11-25T14:04:00+08:00'),
  lang: 'zh-Hans',
}
const legacyTitle = reportDisplayTitle(legacy)
const legacyDate = sgtDateKey(legacy.createdAt)
if (legacyTitle !== `【Mark vs Index 55bps Funding spike】· ${legacyDate}`) {
  fails.push(`legacyTitle=${legacyTitle}`)
}
const entry = formatReviewListEntry(legacy, 7, 'zh-Hans')
if (!entry.includes(legacyTitle.slice(0, 24))) {
  fails.push(`review entry missing title: ${entry}`)
}

const mentionLegacy = reportDisplayTitle({
  title: '排查 @_user_',
  facts: [paste],
  createdAt: invMs,
  lang: 'zh-Hans',
})
if (mentionLegacy !== `【指数源变更剔除告警】· ${invDate}`) {
  fails.push(`mentionLegacy=${mentionLegacy}`)
}

const chatId = 'smoke_report_name_chat'
const openId = 'smoke_report_name_user'
function msg(text: string, id: string): IncomingMessage {
  return {
    messageId: id,
    chatId,
    chatType: 'p2p',
    openId,
    messageType: 'text',
    text,
    mentionedBot: true,
    rawContent: JSON.stringify({ text }),
  }
}

clearSession(chatId, openId)
await handleMessage(msg(paste, 'm1'))
await handleCardAction({
  openId,
  chatId,
  messageId: 'm2',
  value: { action: 'start_analysis', chatId, chatType: 'p2p', lang: 'zh-Hans' },
})
const sess = getSession(chatId, openId)
const incId = sess.lastReportId
if (!incId) fails.push('no incident id')
else {
  const inc = await getIncidentDurable(incId)
  if (!inc) fails.push('incident missing')
  else {
    const want = `【指数源变更剔除告警】· ${sgtDateKey(inc.createdAt)}`
    if (inc.title !== want) fails.push(`incident title=${inc.title} want=${want}`)
  }
}
clearSession(chatId, openId)

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok report-name-alert-date', { title, legacyTitle, mentionLegacy })
