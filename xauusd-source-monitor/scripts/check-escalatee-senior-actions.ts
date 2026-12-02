/**
 * Focused verify: escalatee senior actions (evidence / next / close / revert).
 */
import { handleCardAction, handleMessage } from '../api/lark/_lib/agent.js'
import { investigationEscalateBriefingCard } from '../api/lark/_lib/cards.js'
import {
  clearEscalationPending,
  getEscalationPending,
  rememberEscalationPending,
} from '../api/lark/_lib/escalate.js'
import { clearSession, getSession, saveSession } from '../api/lark/_lib/store.js'

async function seedOperator(openId: string, chatId: string) {
  clearSession(chatId, openId)
  let reply = await handleMessage({
    messageId: `seed_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    chatId,
    chatType: 'p2p',
    openId,
    messageType: 'text',
    text: 'investigate Mark vs Index 48bps IDX-01 excluded depth alert',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: 'investigate Mark vs Index 48bps IDX-01 excluded' }),
  } as any)
  // Auto start if gather
  if (reply?.card && JSON.stringify(reply.card).includes('start_analysis')) {
    reply = await handleCardAction({
      openId,
      chatId,
      messageId: `start_${Date.now()}`,
      value: { action: 'start_analysis' },
      chatType: 'p2p',
    })
  }
  // Some paths only put steps after start_analysis follow-up cards.
  let sess = getSession(chatId, openId)
  if (!sess.pathSteps?.length && reply?.followUpCards?.length) {
    /* steps should already be on session */
  }
  sess = getSession(chatId, openId)
  if (!sess.pathSteps?.length) {
    // Force a minimal investigate path for action tests.
    sess.mode = 'investigate'
    sess.pathSteps = [
      {
        id: 'step_smoke_1',
        skillId: 'L1-07',
        label: '读取 Lark 告警：合约、BUY/SELL方向、深度金额、时间',
        raw: 'read alert',
        required: true,
        status: 'pending',
      },
      {
        id: 'step_smoke_2',
        skillId: 'L1-07',
        label: '核对友商盘口',
        raw: 'peer check',
        required: false,
        status: 'pending',
      },
    ]
    sess.pathStepIndex = 0
    sess.lastReportId = sess.lastReportId || `inc_smoke_${Date.now().toString(36)}`
    sess.facts = sess.facts?.length
      ? sess.facts
      : ['XAU_USD SELL depth 36663 USD threshold <=250000']
    saveSession(chatId, openId, sess)
  }
  const step = sess.pathSteps![0]!
  return { sess, step, incidentId: sess.lastReportId || '' }
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg)
}

async function main() {
  // rememberEscalationPending only accepts Feishu open_ids (ou_…).
  const op = 'ou_esc_op_user'
  const senior = 'ou_esc_senior_user'
  const chat = 'smoke_esc_chat'

  // --- Card has four actions ---
  const card = investigationEscalateBriefingCard({
    lang: 'zh-Hans',
    roles: ['Yan Haixiang'],
    stepId: 's1',
    stepLabel: '读取 Lark 告警',
    stepIndex: 0,
    totalSteps: 4,
    incidentId: 'inc_x',
    operatorName: 'Ops',
    factsMarkdown: '1. depth alert',
    timelineMarkdown: '1. start',
    targetOpenId: senior,
  })
  const blob = JSON.stringify(card)
  assert(blob.includes('escalatee_add_evidence'), 'missing add evidence')
  assert(blob.includes('escalatee_next_step'), 'missing next step')
  assert(blob.includes('escalatee_close'), 'missing close')
  assert(blob.includes('escalatee_revert'), 'missing revert')
  assert(blob.includes('"tag":"hr"'), 'missing divider')
  console.log('PASS briefing buttons')

  // --- Seed operator case + pending ---
  const { step, incidentId } = await seedOperator(op, chat)
  await rememberEscalationPending(senior, {
    operatorChatId: chat,
    operatorOpenId: op,
    operatorSessionUser: op,
    operatorChatType: 'p2p',
    incidentId: incidentId || undefined,
    stepId: step.id,
    stepLabel: step.label,
    stepIndex: 0,
    totalSteps: (getSession(chat, op).pathSteps || []).length || 1,
    roles: ['Yan Haixiang'],
    lang: 'zh-Hans',
    at: Date.now(),
    factsPreview: 'fact',
    timelinePreview: 'tl',
  })
  const opSess = getSession(chat, op)
  opSess.mode = 'investigate'
  opSess.stepAwaiting = 'escalate_feedback'
  opSess.pathStepIndex = 0
  saveSession(chat, op, opSess)

  // 1) Add evidence
  const add = await handleCardAction({
    openId: senior,
    chatId: 'oc_senior',
    messageId: 'ev1',
    value: { action: 'escalatee_add_evidence', stepId: step.id, incidentId },
  })
  assert(JSON.stringify(add?.card || '').includes('补充证据') || JSON.stringify(add?.card || '').includes('证据'), 'add prompt')
  assert((await getEscalationPending(senior))?.awaitingEvidence === true, 'awaitingEvidence flag')
  const evMsg = await handleMessage({
    messageId: 'ev_msg',
    chatId: 'oc_senior',
    chatType: 'p2p',
    openId: senior,
    messageType: 'text',
    text: '友商 OKX 同期深度正常',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: '友商 OKX 同期深度正常' }),
  } as any)
  const evBlob = JSON.stringify(evMsg?.card || evMsg || '')
  assert(
    evBlob.includes('证据已记入') ||
      evBlob.includes('Evidence logged') ||
      evBlob.includes('Evidence') ||
      evBlob.includes('已写入'),
    `evidence ack: ${evBlob.slice(0, 180)}`,
  )
  const afterEv = getSession(chat, op)
  assert(afterEv.facts.some((f) => f.includes('OKX')), 'fact on operator')
  assert(afterEv.stepAwaiting === 'escalate_feedback', 'still awaiting escalate')
  assert((await getEscalationPending(senior))?.awaitingEvidence !== true, 'flag cleared')
  console.log('PASS add evidence')

  // Re-seed pending for next/close/revert (evidence kept pending)
  await rememberEscalationPending(senior, {
    operatorChatId: chat,
    operatorOpenId: op,
    operatorSessionUser: op,
    operatorChatType: 'p2p',
    incidentId: incidentId || undefined,
    stepId: step.id,
    stepLabel: step.label,
    stepIndex: 0,
    totalSteps: (getSession(chat, op).pathSteps || []).length || 1,
    roles: ['Yan Haixiang'],
    lang: 'zh-Hans',
    at: Date.now(),
    factsPreview: 'fact',
    timelinePreview: 'tl',
  })
  const s2 = getSession(chat, op)
  s2.stepAwaiting = 'escalate_feedback'
  s2.pathSteps = s2.pathSteps?.map((st, i) =>
    i === 0 ? { ...st, status: 'pending' as const } : st,
  )
  s2.pathStepIndex = 0
  saveSession(chat, op, s2)

  // 2) Next step
  const next = await handleCardAction({
    openId: senior,
    chatId: 'oc_senior',
    messageId: 'nx1',
    value: { action: 'escalatee_next_step', stepId: step.id, incidentId },
  })
  const nextBlob = JSON.stringify(next?.card || '')
  assert(
    nextBlob.includes('反馈已回传') || nextBlob.includes('Feedback sent') || nextBlob.includes('进入下一步'),
    `next ack: ${nextBlob.slice(0, 120)}`,
  )
  const afterNext = await getEscalationPending(senior)
  assert(Boolean(afterNext), 'escalatee row stays while the case is open')
  assert(afterNext?.awaitingFeedback === false, 'after next, escalatee is not awaiting feedback')
  console.log('PASS next step')

  // 3) Close — reseed
  await rememberEscalationPending(senior, {
    operatorChatId: chat,
    operatorOpenId: op,
    operatorSessionUser: op,
    operatorChatType: 'p2p',
    incidentId: getSession(chat, op).lastReportId || incidentId || undefined,
    stepId: step.id,
    stepLabel: step.label,
    stepIndex: 0,
    totalSteps: 2,
    roles: ['Yan Haixiang'],
    lang: 'zh-Hans',
    at: Date.now(),
    factsPreview: 'f',
    timelinePreview: 't',
  })
  const s3 = getSession(chat, op)
  s3.mode = 'investigate'
  s3.stepAwaiting = 'escalate_feedback'
  saveSession(chat, op, s3)
  const close = await handleCardAction({
    openId: senior,
    chatId: 'oc_senior',
    messageId: 'cl1',
    value: { action: 'escalatee_close', stepId: step.id, incidentId },
  })
  assert(
    JSON.stringify(close?.card || '').includes('结束排查') ||
      JSON.stringify(close?.card || '').includes('Case closing') ||
      JSON.stringify(close?.card || '').includes('发起结束'),
    'close ack',
  )
  assert(!(await getEscalationPending(senior)), 'pending cleared after close')
  console.log('PASS close')

  // 4) Revert — fresh seed
  const seeded = await seedOperator(op, chat)
  await rememberEscalationPending(senior, {
    operatorChatId: chat,
    operatorOpenId: op,
    operatorSessionUser: op,
    operatorChatType: 'p2p',
    incidentId: seeded.incidentId || undefined,
    stepId: seeded.step.id,
    stepLabel: seeded.step.label,
    stepIndex: 0,
    totalSteps: (getSession(chat, op).pathSteps || []).length || 1,
    roles: ['Yan Haixiang'],
    lang: 'zh-Hans',
    at: Date.now(),
    factsPreview: 'f',
    timelinePreview: 't',
  })
  const s4 = getSession(chat, op)
  s4.stepAwaiting = 'escalate_feedback'
  s4.escalation = {
    stepId: seeded.step.id,
    stepLabel: seeded.step.label,
    stepIndex: 0,
    roles: ['Yan Haixiang'],
    openIds: [senior],
    at: Date.now(),
  }
  saveSession(chat, op, s4)
  const revert = await handleCardAction({
    openId: senior,
    chatId: 'oc_senior',
    messageId: 'rv1',
    value: { action: 'escalatee_revert', stepId: seeded.step.id, incidentId: seeded.incidentId },
  })
  assert(
    JSON.stringify(revert?.card || '').includes('交回') ||
      JSON.stringify(revert?.card || '').includes('Handed'),
    'revert ack',
  )
  assert(!(await getEscalationPending(senior)), 'pending cleared after revert')
  const afterRev = getSession(chat, op)
  assert(afterRev.stepAwaiting === 'none' || !afterRev.stepAwaiting, 'operator unlocked')
  assert(!afterRev.escalation, 'operator escalation cleared')
  console.log('PASS revert')

  await clearEscalationPending(senior)
  console.log('ALL_ESCALATEE_ACTIONS_OK')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
