/**
 * After the operator sends a supplement note, reply with 收到补充信息 — not 收到告警.
 * Bare @bot must not become a supplement receipt.
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import { clearSessionDurable, getSession, saveSession } from '../api/lark/_lib/store.ts'

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg)
}

function titleOf(card: unknown): string {
  const b = JSON.stringify(card || '')
  return (b.match(/"content":"([^"]*)"/) || [])[1] || ''
}

async function main() {
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  const chat = `smoke_supp_ack_${suffix}`
  const user = `supp_ack_user_${suffix}`
  const alert = `【价差预警监控】
合约：XAU_USD
最新成交价：3579.47
指数价格：3575.70
价差比例：0.11%
阈值：>=0.1%
触发时间：2026-11-20 18:20:51`

  // 1) Gather phase + free-text note → 收到补充信息
  await clearSessionDurable(chat, user)
  await handleMessage({
    messageId: `g1_${suffix}`,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: alert,
    mentionedBot: true,
    rawContent: JSON.stringify({ text: alert }),
  } as any)
  assert(getSession(chat, user).mode === 'gather_alerts', `expect gather got ${getSession(chat, user).mode}`)
  const gNote = await handleMessage({
    messageId: `g2_${suffix}`,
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

  // 1b) Bare @bot during gather must NOT become 收到补充信息
  const chat2 = `smoke_supp_bare_${suffix}`
  const user2 = `supp_bare_${suffix}`
  await clearSessionDurable(chat2, user2)
  await handleMessage({
    messageId: `m1_${suffix}`,
    chatId: chat2,
    chatType: 'p2p',
    openId: user2,
    messageType: 'text',
    text: alert,
    mentionedBot: true,
    rawContent: JSON.stringify({ text: alert }),
  } as any)
  const bare = await handleMessage({
    messageId: `m2_${suffix}`,
    chatId: chat2,
    chatType: 'p2p',
    openId: user2,
    messageType: 'text',
    text: '@VE AI 风控助手 (UAT)',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: '@VE AI 风控助手 (UAT)' }),
  } as any)
  const bareBlob = JSON.stringify(bare?.card || '')
  assert(/收到告警/.test(bareBlob), `bare @ should refresh gather: ${titleOf(bare?.card)}`)
  assert(
    !/收到补充信息|收到補充資訊|Supplement received/.test(bareBlob),
    'bare @ must not be supplement receipt',
  )
  assert(
    !getSession(chat2, user2).facts.some((f) => f.includes('[补充]') && f.includes('风控助手')),
    'bare @ not stashed as note',
  )
  console.log('PASS bare @mention → refresh 收到告警')

  // 2) After 补充信息 button + paste → receipt
  const chat3 = `smoke_supp_step_${suffix}`
  const user3 = `supp_step_${suffix}`
  await clearSessionDurable(chat3, user3)
  await handleMessage({
    messageId: `i1_${suffix}`,
    chatId: chat3,
    chatType: 'p2p',
    openId: user3,
    messageType: 'text',
    text: alert,
    mentionedBot: true,
    rawContent: JSON.stringify({ text: alert }),
  } as any)
  await handleCardAction({
    openId: user3,
    chatId: chat3,
    messageId: `i2_${suffix}`,
    value: { action: 'start_analysis', chatId: chat3, chatType: 'p2p', lang: 'zh-Hans' },
  })
  let sess = getSession(chat3, user3)
  const step = sess.pathSteps?.[0]
  assert(Boolean(step), 'need step')
  await handleCardAction({
    openId: user3,
    chatId: chat3,
    messageId: `i3_${suffix}`,
    value: {
      action: 'guide_step_supplement',
      stepId: step!.id,
      incidentId: sess.lastReportId || '',
      chatId: chat3,
      chatType: 'p2p',
    },
  })
  const ack = await handleMessage({
    messageId: `i4_${suffix}`,
    chatId: chat3,
    chatType: 'p2p',
    openId: user3,
    messageType: 'text',
    text: '前端核对 Index/Mark 已对齐',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: '前端核对 Index/Mark 已对齐' }),
  } as any)
  const aBlob = JSON.stringify(ack?.card || '')
  assert(/收到补充信息|收到補充資訊|Supplement received/.test(aBlob), `step ack: ${titleOf(ack?.card)}`)
  assert(getSession(chat3, user3).stepAwaiting === 'supplement', 'stay in collect loop')
  console.log('PASS step supplement → 收到补充信息')

  // 3) Awaiting wiped but round still open → still receipt
  sess = getSession(chat3, user3)
  sess.stepAwaiting = 'none'
  saveSession(chat3, user3, sess)
  const recovered = await handleMessage({
    messageId: `i5_${suffix}`,
    chatId: chat3,
    chatType: 'p2p',
    openId: user3,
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
