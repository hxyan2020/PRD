/**
 * Mid-case replan must not inflate 排查步骤 N/M (e.g. 4→8→15) when extra
 * skills start matching after Done / evidence. Path length freezes at case open.
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import { clearSession, getSession, saveSession } from '../api/lark/_lib/store.ts'

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg)
}

async function main() {
  const chat = 'smoke_freeze_steps'
  const user = 'freeze_user'
  clearSession(chat, user)

  const a1 =
    '指数价格源告警：【指数源变更剔除告警】指数：XAU_USD 触发时间：2026-11-26 00:54:45'
  await handleMessage({
    messageId: `m_paste_${Date.now()}`,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: a1,
    mentionedBot: true,
    rawContent: JSON.stringify({ text: a1 }),
  } as any)

  await handleCardAction({
    openId: user,
    chatId: chat,
    messageId: `m_start_${Date.now()}`,
    value: {
      action: 'start_analysis',
      chatId: chat,
      chatType: 'p2p',
      lang: 'zh-Hans',
    },
  })

  let sess = getSession(chat, user)
  const openTotal = sess.pathSteps?.length || 0
  assert(openTotal >= 2, `open pathSteps=${openTotal}`)
  assert((sess.pathStepIndex ?? -1) === 0, `open idx=${sess.pathStepIndex}`)
  const step0 = sess.pathSteps![0]!

  // Inject a second alert type that would pull another L1 and grow fullSteps.
  sess.facts.push(
    '指数价格源告警：【盘口价差预警】Bid1 Ask1 Spread 扩大 双边深度',
  )
  saveSession(chat, user, sess)

  const done = await handleCardAction({
    openId: user,
    chatId: chat,
    messageId: `m_done_${Date.now()}`,
    value: {
      action: 'guide_step_done',
      stepId: step0.id,
      incidentId: sess.lastReportId || '',
      chatId: chat,
      chatType: 'p2p',
    },
  })
  const blob = JSON.stringify(done?.card || '')
  sess = getSession(chat, user)
  const afterTotal = sess.pathSteps?.length || 0
  const m = /排查步骤\s*(\d+)\/(\d+)/.exec(blob)

  assert(
    afterTotal === openTotal,
    `path grew ${openTotal} → ${afterTotal} (hits=${sess.lastHits?.map((h) => h.id).join(',')})`,
  )
  assert(m, `no step card: ${blob.slice(0, 180)}`)
  assert(
    Number(m![2]) === openTotal,
    `card total ${m![2]} ≠ frozen ${openTotal}: ${m![0]}`,
  )
  assert(Number(m![1]) === 2, `expected step 2/${openTotal}, got ${m![0]}`)
  assert((sess.pathStepIndex ?? -1) === 1, `idx=${sess.pathStepIndex}`)

  console.log('PASS freeze-inv-step-total', { openTotal, card: m![0] })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
