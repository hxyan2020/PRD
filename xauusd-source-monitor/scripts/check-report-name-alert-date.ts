/**
 * Report / incident titles use alert name + date: 【名】· YYYY-MM-DD
 * Run: npx tsx scripts/check-report-name-alert-date.ts
 */
import {
  alertReportTitle,
  extractAlertDateFromText,
  extractAlertNameFromText,
} from '../api/lark/_lib/parse.ts'
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import { clearSession, getSession } from '../api/lark/_lib/store.ts'
import { getIncidentDurable } from '../api/lark/_lib/store.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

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
const title = alertReportTitle([paste], { lang: 'zh-Hans' })
if (title !== '【指数源变更剔除告警】· 2026-11-26') {
  fails.push(`title=${title}`)
}

const depth = `【档位深度监控】深度告警
合约: XAU_USD
触发时间：2026-11-29 14:30:00`
if (alertReportTitle([depth]) !== '【档位深度监控】· 2026-11-29') {
  fails.push(`depth title=${alertReportTitle([depth])}`)
}

// Done-step facts must not rename away from alert
const withDone = alertReportTitle(
  [paste, '值班人员已完成步骤：Lark核对源名称'],
  { lang: 'zh-Hans' },
)
if (withDone !== '【指数源变更剔除告警】· 2026-11-26') {
  fails.push(`withDone=${withDone}`)
}

// No more “排查 @_user_” style
const bad = alertReportTitle(['排查 @someone Mark vs Index'], { lang: 'zh-Hans' })
if (/排查\s*@/.test(bad)) fails.push(`still mention title: ${bad}`)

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
  else if (inc.title !== '【指数源变更剔除告警】· 2026-11-26') {
    fails.push(`incident title=${inc.title}`)
  }
}
clearSession(chatId, openId)

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok report-name-alert-date', { title })
