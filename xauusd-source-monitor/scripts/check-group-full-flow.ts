/**
 * The full case flow works in a group exactly as in a DM: alert → start → steps →
 * supplement → end → report → archive, plus escalate → Haixiang feedback → next step.
 * Run: npx tsx scripts/check-group-full-flow.ts
 */
process.env.LARK_APP_ID = 'test_app'
process.env.LARK_APP_SECRET = 'test_secret'
process.env.LARK_ADMIN_OPEN_ID = 'ou_flow_senior'
process.env.LARK_YAN_ONLY_PUSH = '0'
process.env.LARK_BOT_OPEN_ID = 'ou_flow_bot'

type Sent = { receiveId: string; text: string }
const sent: Sent[] = []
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
    const body = JSON.parse(String(init?.body || '{}')) as { receive_id?: string; content?: string }
    sent.push({ receiveId: body.receive_id || '', text: body.content || '' })
    return new Response(JSON.stringify({ code: 0, data: {} }), { status: 200 })
  }
  return realFetch(input, init)
}) as typeof fetch

const { handleCardAction, handleMessage } = await import('../api/lark/_lib/agent.ts')
const { clearSessionDurable, getSessionDurable } = await import('../api/lark/_lib/store.ts')
const { getEscalationPending } = await import('../api/lark/_lib/escalate.ts')
const { sessionOpenIdFor } = await import('../api/lark/_lib/parse.ts')
type Msg = Parameters<typeof handleMessage>[0]

const senior = 'ou_flow_senior'
const op = 'ou_flow_op'
const alertText =
  '【价差预警监控】最新成交价与指数价格价差\n合约: XAU_USD\n当前价差比例：0.10%\n告警时间：2026-11-20 22:00:52'

const fails: string[] = []
const check = (cond: boolean, msg: string) => {
  if (!cond) fails.push(msg)
}

async function runFlow(chatType: 'p2p' | 'group') {
  const chat = chatType === 'group' ? 'oc_flow_group' : 'flow_p2p_chat'
  const sessionUser = sessionOpenIdFor(chatType, op)
  const tag = `[${chatType}]`
  const fl = (name: string) => check(false, `${tag} ${name}`)

  const msg = (openId: string, text: string, id: string, c = chat): Msg =>
    ({
      messageId: id,
      chatId: c,
      chatType,
      openId,
      messageType: 'text',
      text,
      mentionedBot: true,
      rawContent: JSON.stringify({ text }),
    }) as Msg
  const act = (openId: string, value: Record<string, unknown>, id: string) =>
    handleCardAction({
      openId,
      chatId: chat,
      messageId: id,
      value: { chatId: chat, chatType, lang: 'zh-Hans', ...value },
      chatType,
    })

  await clearSessionDurable(chat, sessionUser)
  sent.length = 0
  const first = await handleMessage(msg(op, alertText, `${chatType}_m1`))
  check(Boolean(first), `${tag} alert paste must get a reply`)

  const started = await act(op, { action: 'start_analysis' }, `${chatType}_start`)
  check(Boolean(started?.card), `${tag} start_analysis must reply with a card`)
  let s = await getSessionDurable(chat, sessionUser)
  check(s.mode === 'investigate', `${tag} mode after start should be investigate, got ${s.mode}`)
  const steps = s.pathSteps || []
  check(steps.length >= 3, `${tag} needs 3+ path steps, got ${steps.length}`)
  if (steps.length < 3) return

  const done = await act(op, { action: 'guide_step_done', stepId: steps[0]!.id }, `${chatType}_done0`)
  check(Boolean(done), `${tag} step done must reply`)
  s = await getSessionDurable(chat, sessionUser)
  check((s.pathStepIndex ?? 0) >= 1, `${tag} step done must advance, index=${s.pathStepIndex}`)

  const supp = await act(op, { action: 'guide_step_supplement', stepId: steps[1]!.id }, `${chatType}_supp`)
  check(JSON.stringify(supp?.card || '').includes('guide_step_cancel_await') || JSON.stringify(supp?.card || '').includes('返回'), `${tag} supplement prompt must offer back/end`)
  const factsBefore = (await getSessionDurable(chat, sessionUser)).facts.length
  await handleMessage(msg(op, '补充：XAU 深度 73970 USD', `${chatType}_suppText`))
  const factsAfter = (await getSessionDurable(chat, sessionUser)).facts.length
  check(factsAfter === factsBefore + 1, `${tag} supplement text must be stored once (${factsBefore}→${factsAfter})`)

  const endAsk = await act(op, { action: 'end_investigation', stepId: steps[1]!.id }, `${chatType}_end`)
  check(JSON.stringify(endAsk?.card || '').includes('end_and_report'), `${tag} end must ask for a report`)

  const draft = await act(op, { action: 'end_and_report', stepId: steps[1]!.id }, `${chatType}_draft`)
  check(Boolean(draft?.card), `${tag} end_and_report must reply with the draft`)
  s = await getSessionDurable(chat, sessionUser)
  check(s.mode === 'report_draft', `${tag} mode should be report_draft, got ${s.mode}`)

  if (s.lastReportId) {
    await act(op, { action: 'set_risk_verdict', verdict: 'no_risk', incidentId: s.lastReportId }, `${chatType}_verdict`)
  }
  const arch = await act(op, { action: 'archive', incidentId: s.lastReportId || '' }, `${chatType}_arch`)
  check(Boolean(arch?.card), `${tag} archive must reply`)
  if (s.lastReportId) {
    const { getIncidentDurable } = await import('../api/lark/_lib/store.ts')
    const inc = await getIncidentDurable(s.lastReportId)
    check(inc?.status === 'archived', `${tag} incident should be archived`)
    check(Boolean(inc?.title?.includes('价差预警监控')), `${tag} report title should carry the alert name, got ${inc?.title}`)
  } else {
    fl('no incident id after the report draft')
  }
  await clearSessionDurable(chat, sessionUser)
  return chat
}

async function runEscalation(chatType: 'p2p' | 'group') {
  const chat = chatType === 'group' ? 'oc_flow_group_esc' : 'flow_p2p_esc'
  const sessionUser = sessionOpenIdFor(chatType, op)
  const tag = `[${chatType} escalate]`
  const msg = (openId: string, text: string, id: string, c = chat): Msg =>
    ({
      messageId: id,
      chatId: c,
      chatType,
      openId,
      messageType: 'text',
      text,
      mentionedBot: true,
      rawContent: JSON.stringify({ text }),
    }) as Msg
  const act = (openId: string, value: Record<string, unknown>, id: string) =>
    handleCardAction({
      openId,
      chatId: chat,
      messageId: id,
      value: { chatId: chat, chatType, lang: 'zh-Hans', ...value },
      chatType,
    })

  await clearSessionDurable(chat, sessionUser)
  await handleMessage(msg(op, alertText, `${chatType}_esc_m1`))
  await act(op, { action: 'start_analysis' }, `${chatType}_esc_start`)
  const steps = (await getSessionDurable(chat, sessionUser)).pathSteps || []
  check(steps.length >= 1, `${tag} needs a path step`)
  if (!steps.length) return

  sent.length = 0
  await act(op, { action: 'guide_step_escalate', stepId: steps[0]!.id }, `${chatType}_esc_1`)
  check(Boolean(await getEscalationPending(senior)), `${tag} escalation must create a row for Haixiang`)
  check(sent.some((x) => x.receiveId === senior), `${tag} Haixiang must get the briefing as a DM`)

  sent.length = 0
  // Haixiang answers the briefing by DM to the bot, whatever chat the operator uses.
  await handleMessage({
    messageId: `${chatType}_esc_fb`,
    chatId: `p2p_${senior}`,
    chatType: 'p2p',
    openId: senior,
    messageType: 'text',
    text: '步骤一核对完成，指数与成交价一致',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: '步骤一核对完成，指数与成交价一致' }),
  } as Msg)
  check(Boolean(await getEscalationPending(senior)), `${tag} Haixiang reply must not drop the row`)
  const idx = (await getSessionDurable(chat, sessionUser)).pathStepIndex ?? 0
  check(idx >= 1, `${tag} Haixiang feedback must advance the operator, index=${idx}`)
  check(sent.some((x) => x.receiveId === senior && x.text.includes('升级案件进展')), `${tag} Haixiang must get the next step update`)

  await clearSessionDurable(chat, sessionUser)
}

async function runAutoCapture() {
  const { shouldRespond } = await import('../api/lark/_lib/parse.ts')
  const chat = 'oc_flow_autocapture'
  const sessionUser = sessionOpenIdFor('group', op)
  await clearSessionDurable(chat, sessionUser)
  const m: Msg = {
    messageId: 'group_autocapture_1',
    chatId: chat,
    chatType: 'group',
    openId: op,
    messageType: 'text',
    text: alertText,
    mentionedBot: false,
    rawContent: JSON.stringify({ text: alertText }),
  } as Msg
  check(shouldRespond(m), '[group autocapture] an alert post without @ must be answered')
  const reply = await handleMessage(m)
  const body = JSON.stringify(reply?.card || reply?.text || '')
  check(Boolean(reply) && body.length > 0, '[group autocapture] alert post must get a card')
  const s = await getSessionDurable(chat, sessionUser)
  check(s.facts.some((f) => f.includes('价差预警监控')), '[group autocapture] alert must be collected into the shared group case')
  await clearSessionDurable(chat, sessionUser)
}

await runAutoCapture()
await runFlow('p2p')
await runFlow('group')
await runEscalation('p2p')
await runEscalation('group')

if (fails.length) {
  console.error('GROUP_FULL_FLOW_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('GROUP_FULL_FLOW_OK')
