/**
 * 「结束本案并新开」 must not answer「无新告警内容」when the session stash is gone
 * (stale instance / duplicate callback). The button carries the alert text.
 * Run: npx tsx scripts/check-new-alert-confirm-resilient.ts
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import {
  clearSessionDurable,
  getSessionDurable,
  saveSessionDurable,
} from '../api/lark/_lib/store.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

const fails: string[] = []
const chatId = 'smoke_confirm_chat'
const openId = 'smoke_confirm_user'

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

const a1 =
  '【价差预警监控】最新成交价与指数价格价差\n合约: XAU_USD\n监控价格1：买卖中间价=3576.69\n监控价格2：指数价格=3573.19\n当前价差比例：0.10%\n告警阈值：>=0.1%\n告警时间：2026-11-20 21:55:52'
const a2 =
  '【价差预警监控】最新成交价与指数价格价差\n合约: XAU_USD\n监控价格1：买卖中间价=3576.69\n监控价格2：指数价格=3573.19\n当前价差比例：0.10%\n告警阈值：>=0.1%\n告警时间：2026-11-20 22:00:52'

async function freshInvestigate() {
  await clearSessionDurable(chatId, openId)
  await handleMessage(msg(a1, 'c1'))
  await handleCardAction({
    openId,
    chatId,
    messageId: 'c1_start',
    value: { action: 'start_analysis' },
    chatType: 'p2p',
  })
  const s = await getSessionDurable(chatId, openId)
  if (s.mode !== 'investigate') fails.push(`setup mode=${s.mode}`)
}

function buttonValue(card: unknown, action: string): Record<string, unknown> | null {
  const blob = JSON.stringify(card || {})
  const re = new RegExp(`"value":(\\{[^}]*"action":"${action}"[^}]*\\})`)
  const m = blob.match(re)
  return m ? (JSON.parse(m[1]!) as Record<string, unknown>) : null
}

function cardText(r: unknown): string {
  return JSON.stringify((r as { card?: unknown } | null)?.card || {})
}

// 1. Normal flow: confirm card buttons carry the alert text.
await freshInvestigate()
const confirm = await handleMessage(msg(a2, 'c2'))
const replaceVal = buttonValue(confirm?.card, 'new_alert_replace_confirm')
const suppVal = buttonValue(confirm?.card, 'new_alert_as_supplement')
if (!replaceVal?.alertText || !String(replaceVal.alertText).includes('22:00:52')) {
  fails.push('replace button missing alertText')
}
if (!suppVal?.alertText || !String(suppVal.alertText).includes('22:00:52')) {
  fails.push('supplement button missing alertText')
}

// 2. Stash lost (stale/other instance consumed it) → still replaces using the button copy.
const s2 = await getSessionDurable(chatId, openId)
s2.pendingCommandText = undefined
s2.pendingCommand = undefined
await saveSessionDurable(chatId, openId, s2)
const value = replaceVal || { action: 'new_alert_replace_confirm', chatId, chatType: 'p2p' }
const r1 = await handleCardAction({
  openId,
  chatId,
  messageId: 'c2_replace',
  value,
  chatType: 'p2p',
})
if (/无新告警内容|No alert text/.test(cardText(r1))) fails.push('lost stash → 无新告警内容')
const after1 = await getSessionDurable(chatId, openId)
const facts1 = after1.facts.filter((f) => !f.startsWith('[chat-history]'))
if (after1.mode !== 'gather_alerts') fails.push(`after replace mode=${after1.mode}`)
if (facts1.length !== 1 || !facts1[0]!.includes('22:00:52')) {
  fails.push(`after replace facts=${facts1.length} (want the new alert only)`)
}
if (!/已收集 1|collected 1|1 条/i.test(cardText(r1))) fails.push('gather card should show 1 alert')

// 3. Duplicate callback → same gather card, not the error, not wiped.
const r2 = await handleCardAction({
  openId,
  chatId,
  messageId: 'c2_replace_dup',
  value,
  chatType: 'p2p',
})
if (/无新告警内容|No alert text/.test(cardText(r2))) fails.push('duplicate tap → 无新告警内容')
if (!r2?.card || !/start_analysis/.test(cardText(r2))) fails.push('duplicate tap should re-show gather card')
const after2 = await getSessionDurable(chatId, openId)
const facts2 = after2.facts.filter((f) => !f.startsWith('[chat-history]'))
if (after2.mode !== 'gather_alerts' || facts2.length !== 1) {
  fails.push(`duplicate tap changed state: mode=${after2.mode} facts=${facts2.length}`)
}

// 4. Supplement path: lost stash + duplicate tap does not double-count evidence.
await freshInvestigate()
await handleMessage(msg(a2, 'd2'))
const confirm2 = await handleMessage(msg(a2.replace('22:00:52', '22:05:52'), 'd3'))
const sv = buttonValue(confirm2?.card, 'new_alert_as_supplement')
const s4 = await getSessionDurable(chatId, openId)
s4.pendingCommandText = undefined
await saveSessionDurable(chatId, openId, s4)
const sv1 = await handleCardAction({
  openId,
  chatId,
  messageId: 'd3_supp',
  value: sv || { action: 'new_alert_as_supplement', chatId, chatType: 'p2p' },
  chatType: 'p2p',
})
if (/无新告警内容|No alert text/.test(cardText(sv1))) fails.push('supplement lost stash → 无新告警内容')
await handleCardAction({
  openId,
  chatId,
  messageId: 'd3_supp_dup',
  value: sv || { action: 'new_alert_as_supplement', chatId, chatType: 'p2p' },
  chatType: 'p2p',
})
const s4b = await getSessionDurable(chatId, openId)
const copies = s4b.facts.filter((f) => f.includes('22:05:52')).length
if (copies !== 1) fails.push(`supplement evidence copies=${copies} (want 1)`)

// 5. No stash and no button copy → graceful error still works.
await freshInvestigate()
const bare = await handleCardAction({
  openId,
  chatId,
  messageId: 'e_bare',
  value: { action: 'new_alert_replace_confirm', chatId, chatType: 'p2p' },
  chatType: 'p2p',
})
if (!/无新告警内容|No alert text/.test(cardText(bare))) fails.push('empty confirm should still explain')

await clearSessionDurable(chatId, openId)

if (fails.length) {
  console.error('NEW_ALERT_CONFIRM_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('NEW_ALERT_CONFIRM_OK')
