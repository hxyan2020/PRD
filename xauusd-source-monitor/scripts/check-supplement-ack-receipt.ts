/**
 * After the operator sends a supplement note, reply with 收到补充信息 — not 收到告警.
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import { clearSession, getSession, saveSession } from '../api/lark/_lib/store.ts'

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg)
}

function titleOf(card: unknown): string {
  const b = JSON.stringify(card || '')
  return (b.match(/"content":"([^"]*)"/) || [])[1] || ''
}

async function main() {
  const chat = 'smoke_supp_ack'
  const user = 'supp_ack_user'
  const alert = `【价差预警监控】
合约：XAU_USD
最新成交价：3579.47
指数价格：3575.70
价差比例：0.11%
阈值：>=0.1%
触发时间：2026-11-20 18:20:51`

  // 1) Gather phase + free-text note → 收到补充信息 (repro of UAT screenshot)
  clearSession(chat, user)
  await handleMessage({
    messageId: 'g1',
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: alert,
    mentionedBot: true,
    rawContent: JSON.stringify({ text: alert }),
  } as any)
  assert(getSession(chat, user).mode === 'gather_alerts', 'expect gather')
  const gNote = await handleMessage({
    messageId: 'g2',
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: '这是一条补充信息',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: '这是一条补充信息' }),
  } as any)
  const gBlob = JSON.stringify(gNote?.card || '')
  assert(/收到补充信息|收到補充資訊|Supplement received/.test(gBlob), `gather note title: ${titleOf(gNote?.card)}`)
  assert(!/收到告警/.test(gBlob), 'must not re-show 收到告警')
  assert(gBlob.includes('这是一条补充信息'), 'echo note')
  assert(gBlob.includes('开始分析') || gBlob.includes('Start analysis'), 'keep start analysis')
  assert(
    getSession(chat, user).facts.some((f) => f.includes('[补充]') && f.includes('这是一条补充信息')),
    'note stashed',
  )
  console.log('PASS gather note → 收到补充信息')

  // 2) After 补充信息 button + paste → receipt (title 收到补充信息)
  clearSession(chat, user)
  await handleMessage({
    messageId: 'i1',
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: alert,
    mentionedBot: true,
    rawContent: JSON.stringify({ text: alert }),
  } as any)
  await handleCardAction({
    openId: user,
    chatId: chat,
    messageId: 'i2',
    value: { action: 'start_analysis', chatId: chat, chatType: 'p2p', lang: 'zh-Hans' },
  })
  let sess = getSession(chat, user)
  const step = sess.pathSteps?.[0]
  assert(Boolean(step), 'need step')
  await handleCardAction({
    openId: user,
    chatId: chat,
    messageId: 'i3',
    value: {
      action: 'guide_step_supplement',
      stepId: step!.id,
      incidentId: sess.lastReportId || '',
      chatId: chat,
      chatType: 'p2p',
    },
  })
  const ack = await handleMessage({
    messageId: 'i4',
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: '前端核对 Index/Mark 已对齐',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: '前端核对 Index/Mark 已对齐' }),
  } as any)
  const aBlob = JSON.stringify(ack?.card || '')
  assert(/收到补充信息|收到補充資訊|Supplement received/.test(aBlob), `step ack: ${titleOf(ack?.card)}`)
  assert(getSession(chat, user).stepAwaiting === 'supplement', 'stay in collect loop')
  console.log('PASS step supplement → 收到补充信息')

  // 3) Awaiting wiped but round still open → still receipt (not 收到告警 / 开始排查)
  sess = getSession(chat, user)
  sess.stepAwaiting = 'none'
  saveSession(chat, user, sess)
  const recovered = await handleMessage({
    messageId: 'i5',
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: '友商同期无同类告警',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: '友商同期无同类告警' }),
  } as any)
  const rBlob = JSON.stringify(recovered?.card || '')
  assert(/收到补充信息|收到補充資訊|Supplement received/.test(rBlob), `recover: ${titleOf(recovered?.card)}`)
  assert(!/收到告警/.test(rBlob), 'no gather after wipe')
  console.log('PASS open-round recover → 收到补充信息')

  console.log('ALL_SUPPLEMENT_ACK_RECEIPT_OK')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
