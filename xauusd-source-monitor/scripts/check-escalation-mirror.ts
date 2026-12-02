/**
 * After 升级, the escalatee keeps receiving the operator's later steps and
 * their replies keep advancing the case until the case ends.
 * Run: npx tsx scripts/check-escalation-mirror.ts
 */
process.env.LARK_APP_ID = 'test_app'
process.env.LARK_APP_SECRET = 'test_secret'
process.env.LARK_ADMIN_OPEN_ID = 'ou_mirror_senior'

type Sent = { receiveId: string; text: string }
const sent: Sent[] = []
const realFetch = globalThis.fetch
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input)
  if (url.includes('tenant_access_token')) {
    return new Response(JSON.stringify({ code: 0, tenant_access_token: 't', expire: 7200 }), { status: 200 })
  }
  if (url.includes('/open-apis/im/v1/messages')) {
    const body = JSON.parse(String(init?.body || '{}')) as { receive_id?: string; content?: string }
    sent.push({ receiveId: body.receive_id || '', text: body.content || '' })
    return new Response(JSON.stringify({ code: 0, data: {} }), { status: 200 })
  }
  return realFetch(input, init)
}) as typeof fetch

const { handleCardAction, handleMessage } = await import('../api/lark/_lib/agent.ts')
const { clearSessionDurable, getSessionDurable, saveSessionDurable } = await import(
  '../api/lark/_lib/store.ts'
)
const { getEscalationPending } = await import('../api/lark/_lib/escalate.ts')
type Msg = Parameters<typeof handleMessage>[0]

const fails: string[] = []
const check = (cond: boolean, msg: string) => {
  if (!cond) fails.push(msg)
}

const op = 'ou_mirror_op'
const senior = 'ou_mirror_senior'
const chat = 'tmp_mirror_chat'

const msg = (openId: string, text: string, id: string, chatId = chat): Msg =>
  ({
    messageId: id,
    chatId,
    chatType: 'p2p',
    openId,
    messageType: 'text',
    text,
    mentionedBot: true,
    rawContent: JSON.stringify({ text }),
  }) as Msg

const sentTo = (openId: string, needle: string) =>
  sent.filter((s) => s.receiveId === openId && s.text.includes(needle))

await clearSessionDurable(chat, op)
await handleMessage(msg(op, '【价差预警监控】最新成交价与指数价格价差\n合约: XAU_USD\n当前价差比例：0.10%\n告警时间：2026-11-20 22:00:52', 'm1'))
await handleCardAction({ openId: op, chatId: chat, messageId: 'st', value: { action: 'start_analysis' }, chatType: 'p2p' })
let s = await getSessionDurable(chat, op)
check(s.mode === 'investigate' && (s.pathSteps?.length || 0) >= 3, `setup needs an investigate path with 3+ steps, got ${s.mode} ${s.pathSteps?.length}`)
const steps = s.pathSteps || []
const step0 = steps[0]!
const step1 = steps[1]!
const step2 = steps[2]!

// 1. Operator escalates step 0 → Haixiang gets the briefing and a pending row.
sent.length = 0
await handleCardAction({
  openId: op,
  chatId: chat,
  messageId: 'esc1',
  value: { action: 'guide_step_escalate', stepId: step0.id, chatId: chat, chatType: 'p2p', lang: 'zh-Hans' },
  chatType: 'p2p',
})
let pend = await getEscalationPending(senior)
check(Boolean(pend), 'escalation should create a pending row for Haixiang')
check(pend?.awaitingFeedback === true, 'pending should await feedback after escalation')
check(sentTo(senior, '升级').length > 0 || sent.some((x) => x.receiveId === senior), 'Haixiang should get the briefing')

// 2. Haixiang replies → operator advances, Haixiang row survives, next step is mirrored to him.
sent.length = 0
await handleMessage(msg(senior, '步骤一核对完成，指数与成交价一致', 'fb1', senior))
pend = await getEscalationPending(senior)
check(Boolean(pend), 'row must survive Haixiang feedback (case still open)')
check(pend?.awaitingFeedback === false, 'after feedback, row should stop awaiting until next step')
s = await getSessionDurable(chat, op)
check((s.pathStepIndex ?? -1) >= 1, `operator should advance past step 0, index=${s.pathStepIndex}`)
const mirrored2 = sentTo(senior, step1.label)
check(mirrored2.length > 0, `Haixiang should be sent the next step "${step1.label}"`)

// 3. Haixiang's plain DM after feedback is chat, not step feedback.
const factsBefore = (await getSessionDurable(chat, op)).facts.length
await handleMessage(msg(senior, '晚上好，你那边还在吗', 'chat1', senior))
const factsAfter = (await getSessionDurable(chat, op)).facts.length
check(factsAfter === factsBefore, 'plain DM must not be folded into the operator case')
check(Boolean(await getEscalationPending(senior)), 'plain DM must not drop the row')

// 4. Operator finishes step 1 → step 2 mirrored again.
sent.length = 0
s = await getSessionDurable(chat, op)
const idx = s.pathStepIndex ?? 1
await handleCardAction({
  openId: op,
  chatId: chat,
  messageId: 'done2',
  value: { action: 'guide_step_done', stepId: steps[idx]!.id, chatId: chat, chatType: 'p2p', lang: 'zh-Hans' },
  chatType: 'p2p',
})
pend = await getEscalationPending(senior)
check(Boolean(pend), 'row must survive operator step done')
const s2 = await getSessionDurable(chat, op)
const nextLabel = s2.pathSteps?.[s2.pathStepIndex ?? 0]?.label || ''
check(nextLabel !== '' && sentTo(senior, nextLabel).length > 0, `Haixiang should be sent the step after done: "${nextLabel}"`)
check(pend?.awaitingFeedback === true, 'new step should ask Haixiang for feedback again')

// 5. Operator backs out to step options → escalation must not drop.
await handleCardAction({
  openId: op,
  chatId: chat,
  messageId: 'back1',
  value: { action: 'guide_step_cancel_await', stepId: s2.pathSteps?.[s2.pathStepIndex ?? 0]?.id || '', chatId: chat, chatType: 'p2p' },
  chatType: 'p2p',
})
check(Boolean(await getEscalationPending(senior)), '返回步骤选项 must not drop the Haixiang row')

// 6. Operator archives → case over, row cleared.
s = await getSessionDurable(chat, op)
await handleCardAction({
  openId: op,
  chatId: chat,
  messageId: 'arch1',
  value: { action: 'archive', incidentId: s.lastReportId || '', chatId: chat, chatType: 'p2p' },
  chatType: 'p2p',
})
check(!(await getEscalationPending(senior)), 'archive should end the escalation row')

await clearSessionDurable(chat, op)

if (fails.length) {
  console.error('ESCALATION_MIRROR_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('ESCALATION_MIRROR_OK', { mirroredSends: sent.length })
