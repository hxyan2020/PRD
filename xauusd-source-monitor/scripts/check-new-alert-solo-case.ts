/**
 * Mid-investigate new alert → confirm replace / supplement / cancel.
 * Replace closes old case and gathers only the new alert.
 * Bundling only in gather_alerts when user pastes more before Start analysis.
 * Run: npx tsx scripts/check-new-alert-solo-case.ts
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import { clearSession, getSession, saveSession } from '../api/lark/_lib/store.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

const fails: string[] = []
const chatId = 'smoke_solo_chat'
const openId = 'smoke_solo_user'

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

const a1 =
  '【档位深度监控】深度告警\n合约: XAU_USD\n侧别: SELL\n当前深度: 157945.20 USD\n告警阈值: <= 2500000 USD\n时间: 2026-11-25 08:27:44'
const gather1 = await handleMessage(msg(a1, 'm1'))
const g1blob = JSON.stringify(gather1?.card || {})
if (!g1blob.includes('start_analysis')) fails.push('first paste should open gather')

await handleCardAction({
  openId,
  chatId,
  messageId: 'm1_start',
  value: { action: 'start_analysis' },
  chatType: 'p2p',
})
const afterStart = getSession(chatId, openId)
if (afterStart.mode !== 'investigate') fails.push(`after start mode=${afterStart.mode}`)

// Simulate mid-path progress so this is clearly an open case
afterStart.pathStepIndex = 1
afterStart.checkedSteps = ['读 Lark 告警']
saveSession(chatId, openId, afterStart)

const a2 =
  '【档位深度监控】深度告警\n合约: XAU_USD\n侧别: SELL\n当前深度: 163938.32 USD\n告警阈值: <= 2500000 USD\n时间: 2026-11-25 08:42:44'
const confirm = await handleMessage(msg(a2, 'm2'))
const confirmBlob = JSON.stringify(confirm?.card || {})
if (!/new_alert_replace_confirm/.test(confirmBlob)) {
  fails.push('mid new alert should show replace/supplement confirm')
}
const sessPending = getSession(chatId, openId)
if (sessPending.mode !== 'investigate') {
  fails.push(`after paste mode=${sessPending.mode} (want still investigate until confirm)`)
}
if (!String(sessPending.pendingCommandText || '').includes('163938')) {
  fails.push('stashed new alert missing from pendingCommandText')
}
if (sessPending.pendingCommand) {
  fails.push('pendingCommand must stay unset so soft ok does not re-loop')
}

// Soft ok must not re-loop the confirm (pendingCommand stays unset).
const softOk = await handleMessage(msg('好的', 'm2_ok'))
const softBlob = JSON.stringify(softOk?.card || {})
if (/检测到新告警|New alert detected/.test(softBlob)) {
  fails.push('soft ok re-showed new-alert confirm')
}
if (!/收到|Got it|已完成此步|Done this step|核对|guide_step/i.test(softBlob)) {
  fails.push('soft ok should tip / re-show step, not forgo')
}

const gather2 = await handleCardAction({
  openId,
  chatId,
  messageId: 'm2_replace',
  value: {
    action: 'new_alert_replace_confirm',
    chatId,
    chatType: 'p2p',
    lang: 'zh-Hans',
  },
  chatType: 'p2p',
})
const sess2 = getSession(chatId, openId)
const alerts2 = sess2.facts.filter((f) => !f.startsWith('[chat-history]'))
if (sess2.mode !== 'gather_alerts') fails.push(`after replace mode=${sess2.mode} (want gather_alerts)`)
if (alerts2.length !== 1) fails.push(`after replace count=${alerts2.length} (want 1)`)
if (/08:27:44|157945/.test(alerts2.join('\n'))) fails.push('old alert still in facts')
if (!/08:42:44|163938/.test(alerts2.join('\n'))) fails.push('new alert missing from facts')
const g2blob = JSON.stringify(gather2?.card || {})
if (!/已收集 1|collected 1|1 条|Alert received/i.test(g2blob)) {
  fails.push('gather card should show 1 alert only')
}

// Explicit bundle during gather
const a3 =
  '【档位深度监控】深度告警\n合约: XAU_USD\n侧别: BUY\n当前深度: 100000 USD\n告警阈值: <= 2500000 USD\n时间: 2026-11-25 09:00:00'
await handleMessage(msg(a3, 'm3'))
const sess3 = getSession(chatId, openId)
const alerts3 = sess3.facts.filter((f) => !f.startsWith('[chat-history]'))
if (alerts3.length !== 2) fails.push(`gather bundle count=${alerts3.length} (want 2)`)

clearSession(chatId, openId)

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok new-alert-solo-case', { afterMid: alerts2.length, afterBundle: alerts3.length })
