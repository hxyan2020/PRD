/**
 * Multi-alert pastes (group history / 4× 指数价格源告警) must split into N facts.
 * Run: npx tsx scripts/check-gather-split-multi-alerts.ts
 */
import { splitGatherAlerts } from '../api/lark/_lib/scope.ts'
import { handleMessage } from '../api/lark/_lib/agent.ts'
import { clearSession, getSession } from '../api/lark/_lib/store.ts'
import { alertGatherCard } from '../api/lark/_lib/cards.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

const fails: string[] = []

const paste = `Group chat history
指数价格源告警：【指数源变更剔除告警】
指数：XAU_USD
触发时间：2026-11-26 00:54:45
指数价格源告警：【指数价格线性过渡开始】
指数：XAU_USD
触发时间：2026-11-26 00:54:45
窗口：15秒
指数价格源告警：【指数源变更恢复告警】
指数：XAU_USD
触发时间：2026-11-26 00:55:00
指数价格源告警：【指数价格线性过渡结束】
指数：XAU_USD
触发时间：2026-11-26 00:55:15`

const parts = splitGatherAlerts(paste)
if (parts.length !== 4) fails.push(`splitGatherAlerts got ${parts.length} (want 4)`)
for (const title of [
  '指数源变更剔除告警',
  '指数价格线性过渡开始',
  '指数源变更恢复告警',
  '指数价格线性过渡结束',
]) {
  if (!parts.some((p) => p.includes(title))) fails.push(`missing part ${title}`)
}

const chatId = 'smoke_split_chat'
const openId = 'smoke_split_user'
clearSession(chatId, openId)
const msg: IncomingMessage = {
  messageId: `m_${Date.now()}`,
  chatId,
  chatType: 'p2p',
  openId,
  messageType: 'text',
  text: paste,
  mentionedBot: true,
  rawContent: JSON.stringify({ text: paste }),
}
const reply = await handleMessage(msg)
const sess = getSession(chatId, openId)
const alerts = sess.facts.filter((f) => !f.startsWith('[chat-history]'))
if (alerts.length !== 4) fails.push(`session facts=${alerts.length} (want 4)`)
const blob = JSON.stringify(reply?.card || {})
if (!/已收集 4 条|Collected 4/i.test(blob)) {
  fails.push(`gather card count wrong: ${blob.slice(0, 200)}`)
}
for (const title of [
  '指数源变更剔除告警',
  '指数价格线性过渡开始',
  '指数源变更恢复告警',
  '指数价格线性过渡结束',
]) {
  if (!blob.includes(title) && !alerts.some((a) => a.includes(title))) {
    fails.push(`card/session missing ${title}`)
  }
}

const card = alertGatherCard({ lang: 'zh-Hans', alerts, chatId, chatType: 'p2p' })
const stashed = (card.elements as { actions?: { value?: { alerts?: string[] } }[] }[])
  ?.flatMap((e) => e.actions || [])
  .map((a) => a.value?.alerts)
  .find(Boolean)
if (!stashed || stashed.length < 4) {
  fails.push(`button stash alerts=${stashed?.length || 0} (want >=4)`)
}

clearSession(chatId, openId)

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok gather-split-multi-alerts', { parts: parts.length, facts: alerts.length })
