/**
 * The「新告警来啦」3-minute nudge only starts from an unattended alert card.
 * A person's text (including one that says 告警, or an @bot question about it) never arms it,
 * a person's text cancels a pending timer, and 知道了 still stops an active one.
 * Run: npx tsx scripts/check-nudge-trigger-guard.ts
 */
process.env.LARK_APP_ID = 'test_app'
process.env.LARK_APP_SECRET = 'test_secret'
process.env.LARK_ADMIN_OPEN_ID = 'ou_nudge_admin'
process.env.LARK_YAN_ONLY_PUSH = '0'
process.env.LARK_BOT_OPEN_ID = 'ou_nudge_bot'
process.env.LARK_ALERT_NUDGE = '1'

const realFetch = globalThis.fetch
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input)
  if (url.includes('tenant_access_token')) {
    return new Response(JSON.stringify({ code: 0, tenant_access_token: 't', expire: 7200 }), { status: 200 })
  }
  if (url.includes('/open-apis/im/v1/messages')) {
    if ((init?.method || 'GET').toUpperCase() === 'GET') {
      return new Response(JSON.stringify({ code: 0, data: { items: [] } }), { status: 200 })
    }
    return new Response(JSON.stringify({ code: 0, data: { message_id: 'om_mock' } }), { status: 200 })
  }
  return realFetch(input, init)
}) as typeof fetch

const { handleMessage } = await import('../api/lark/_lib/agent.ts')
const { looksLikeGroupAutoAlert, parseIncomingEvent, shouldRespond } = await import('../api/lark/_lib/parse.ts')
import type { IncomingMessage } from '../api/lark/_lib/types.ts'
const {
  loadNudgeState,
  saveNudgeState,
  applyGroupNudgeGate,
  buildAlertNudgeCard,
  stopAlertNudgeDurable,
} = await import('../api/lark/_lib/alertNudge.ts')

const fails: string[] = []
const check = (cond: boolean, msg: string) => {
  if (!cond) fails.push(msg)
  else console.log(`ok  ${msg}`)
}

const chat = 'oc_nudge_guard_group'
const cardText = '【价差预警监控】最新成交价与指数价格价差\n合约: XAU_USD\n触发时间: 2026-12-02 18:30'

function groupMsg(opts: {
  id: string
  openId?: string
  text: string
  type?: 'text' | 'interactive'
  mention?: boolean
  senderType?: 'user' | 'app'
}) {
  const mentions = opts.mention
    ? [{ key: '@_user_1', id: { open_id: 'ou_nudge_bot' }, name: 'VE AI风控助手 (UAT)' }]
    : []
  const body =
    opts.type === 'interactive'
      ? JSON.stringify({ title: '价差预警', elements: [[{ tag: 'text', text: cardText }]] })
      : JSON.stringify({ text: opts.text })
  return parseIncomingEvent({
    sender: {
      sender_id: { open_id: opts.openId || 'ou_kenny' },
      sender_type: opts.senderType || 'user',
    },
    message: {
      message_id: opts.id,
      chat_id: chat,
      chat_type: 'group',
      message_type: opts.type || 'text',
      content: body,
      mentions,
    },
  } as Record<string, unknown>)
}

async function resetNudge() {
  await saveNudgeState({
    dayKey: '2026-12-02',
    chatId: chat,
    openId: 'ou_nudge_admin',
    message: '',
    armed: false,
    active: false,
    acked: true,
    alertAt: 0,
    sendCount: 0,
  })
}

// Same path as event.ts: gate, then routing only if it should respond.
async function deliver(msg: NonNullable<ReturnType<typeof groupMsg>>) {
  const nudgeAck = await applyGroupNudgeGate(msg)
  if (nudgeAck || shouldRespond(msg)) {
    await handleMessage(msg)
  }
}

const kenny = groupMsg({
  id: 'om_kenny_q',
  text: 'Hi @Yan Haixiang 想問一下這個新告警是指什麼告警啊？之後會寫告警的名稱嗎？',
})
check(Boolean(kenny) && !kenny!.mentionedBot, 'Kenny asks Yan (not the bot)')

await resetNudge()
if (kenny) await deliver(kenny)
let st = await loadNudgeState()
check(!st?.armed && !st?.active, 'a question that says 告警 and @s someone else never arms the nudge')

const atBotQuestion = groupMsg({ id: 'om_bot_q', text: '@VE AI风控助手 (UAT) 新告警是什么', mention: true })
await resetNudge()
if (atBotQuestion) await deliver(atBotQuestion)
st = await loadNudgeState()
check(!st?.armed && !st?.active, '@bot asking what 新告警 is does not arm the nudge')

const atBotCommand = groupMsg({ id: 'om_bot_cmd', text: '@VE AI风控助手 (UAT) 告警优化', mention: true })
await resetNudge()
if (atBotCommand) await deliver(atBotCommand)
st = await loadNudgeState()
check(!st?.armed && !st?.active, '@bot 告警优化 command does not arm the nudge')

const card = groupMsg({ id: 'om_card', openId: 'ou_ops', text: '', type: 'interactive' })
await resetNudge()
if (card) await deliver(card)
st = await loadNudgeState()
check(Boolean(st?.armed), 'an unattended alert card arms the nudge')
check((st?.alertPreview || '').includes('价差预警监控'), 'the armed alert keeps its preview')

const human = groupMsg({ id: 'om_human', text: '今天行情怎么样' })
if (human) await applyGroupNudgeGate(human)
st = await loadNudgeState()
check(!st?.armed && Boolean(st?.humanRespondedAt), 'a person speaking in the group cancels a pending timer')

await resetNudge()
const ackNoState = groupMsg({ id: 'om_ack_idle', text: '知道了' })
check(ackNoState ? (await applyGroupNudgeGate(ackNoState)) === false : false, '知道了 with no nudge is not a special ack')

await saveNudgeState({
  dayKey: '2026-12-02',
  chatId: chat,
  openId: 'ou_nudge_admin',
  message: '',
  armed: false,
  active: true,
  acked: false,
  alertAt: Date.now() - 600_000,
  sendCount: 2,
  alertPreview: cardText,
})
const ackActive = groupMsg({ id: 'om_ack_active', text: '知道了' })
check(ackActive ? (await applyGroupNudgeGate(ackActive)) === true : false, '知道了 without an @ stops an active nudge')

// A person's reply that quotes Kenny's question (the 18:42 nudge in production).
await resetNudge()
const quotedReply: IncomingMessage = {
  messageId: 'om_quoted_reply',
  chatId: chat,
  chatType: 'group',
  openId: 'ou_yan_reply',
  messageType: 'text',
  text: '@Kenny Huang 这个是私信测试时候报出来的 也推到了群里。我把添加告警名称这个作优化项\n\n[replied_alert]\nHi @Yan Haixiang 想問一下這個新告警是指什麼告警啊？之後會寫告警的名稱嗎？',
  mentionedBot: true,
  rawContent: '',
  parentId: 'om_kenny_q',
}
check(looksLikeGroupAutoAlert(quotedReply), 'precondition: the reply matches the old 告警 text trigger')
await handleMessage(quotedReply)
st = await loadNudgeState()
check(!st?.armed && !st?.active, 'a person reply quoting an alert, sent with @bot, does not start the nudge')

const cardOut = buildAlertNudgeCard({
  openId: 'ou_nudge_admin',
  message: 'msg',
  sendCount: 1,
  alertAt: Date.now(),
  alertPreview: `[forwarded_card]\n${cardText}`,
})
const cardJson = JSON.stringify(cardOut)
check(cardJson.includes('告警名称：**价差预警监控**'), 'the nudge card names the alert')

const noPreview = JSON.stringify(buildAlertNudgeCard({ openId: 'ou_x', message: 'msg', sendCount: 1 }))
check(!noPreview.includes('告警名称'), 'no alert name line when there is no preview')

await resetNudge()

process.env.LARK_ALERT_NUDGE = ''
await resetNudge()
const cardWhileOff = groupMsg({ id: 'om_card_off', openId: 'ou_ops', text: '', type: 'interactive' })
if (cardWhileOff) await deliver(cardWhileOff)
st = await loadNudgeState()
check(!st?.armed && !st?.active, 'with LARK_ALERT_NUDGE off, even an alert card does not arm the nudge')

await saveNudgeState({
  dayKey: '2026-12-04',
  chatId: chat,
  openId: 'ou_nudge_admin',
  message: '',
  armed: false,
  active: true,
  acked: false,
  alertAt: Date.now() - 600_000,
  sendCount: 1,
})
await stopAlertNudgeDurable('system:disabled')
st = await loadNudgeState()
check(Boolean(st?.acked) && !st?.active, 'stopping a running nudge clears it without a 知道了 card')
process.env.LARK_ALERT_NUDGE = '1'

if (fails.length) {
  console.error('NUDGE_TRIGGER_GUARD_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('NUDGE_TRIGGER_GUARD_OK')
