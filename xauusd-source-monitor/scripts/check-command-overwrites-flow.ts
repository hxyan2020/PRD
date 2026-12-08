/**
 * A keyword command typed by the user overwrites the open flow in every state:
 * gather, investigation, report draft, supplement round, and an escalated case.
 * Greetings and archive/report requests keep their state.
 * Run: npx tsx scripts/check-command-overwrites-flow.ts
 */
process.env.LARK_BOT_OPEN_ID = 'ou_overwrite_bot'
process.env.LARK_ADMIN_OPEN_ID = 'ou_overwrite_admin'
process.env.LARK_YAN_ONLY_PUSH = '0'
process.env.LARK_APP_ID = 'test_app'
process.env.LARK_APP_SECRET = 'test_secret'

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

const { handleMessage, handleCardAction } = await import('../api/lark/_lib/agent.ts')
const { clearSessionDurable, getSessionDurable } = await import('../api/lark/_lib/store.ts')
const { sessionOpenIdFor } = await import('../api/lark/_lib/parse.ts')
const { getEscalationPending } = await import('../api/lark/_lib/escalate.ts')
type Msg = Parameters<typeof handleMessage>[0]

const fails: string[] = []
const check = (cond: boolean, msg: string) => {
  if (!cond) fails.push(msg)
}
const chat = 'oc_overwrite_group'
const op = 'ou_overwrite_op'
const senior = 'ou_overwrite_admin'
const sessUser = sessionOpenIdFor('group', op)
const alertText =
  '【价差预警监控】最新成交价与指数价格价差\n合约: XAU_USD\n当前价差比例：0.10%\n告警时间：2026-11-20 22:00:52'

const msg = (text: string, id: string, reply = false): Msg =>
  ({
    messageId: id,
    chatId: chat,
    chatType: 'group',
    openId: op,
    messageType: 'text',
    text,
    mentionedBot: true,
    rawContent: JSON.stringify({ text }),
    ...(reply ? { parentId: 'om_bot_card', rootId: 'om_bot_card' } : {}),
  }) as Msg
const act = (value: Record<string, unknown>, id: string) =>
  handleCardAction({
    openId: op,
    chatId: chat,
    messageId: id,
    value: { chatId: chat, chatType: 'group', lang: 'zh-Hans', ...value },
    chatType: 'group',
  })
const state = () => getSessionDurable(chat, sessUser)

// 1. Gather open → a market command overwrites the collected alerts.
await clearSessionDurable(chat, sessUser)
await handleMessage(msg(alertText, 'g1'))
check((await state()).mode === 'gather_alerts', 'setup: gather must be open')
await handleMessage(msg('行情', 'g2'))
let s = await state()
check(s.mode === 'idle' && s.facts.length === 0, `gather + 行情 must overwrite, got ${s.mode} ${s.facts.length}`)

// 2. Gather open → a greeting does not overwrite.
await handleMessage(msg(alertText, 'g3'))
await handleMessage(msg('你好', 'g4'))
s = await state()
check(s.mode === 'gather_alerts' && s.facts.length === 1, `greeting must keep gather, got ${s.mode} ${s.facts.length}`)

// 3. Investigation open → 告警优化 overwrites the case.
await handleMessage(msg(alertText, 'i1'))
await act({ action: 'start_analysis' }, 'i2')
check((await state()).mode === 'investigate', 'setup: investigate must be open')
await handleMessage(msg('告警优化', 'i3'))
s = await state()
check(s.mode === 'idle' && s.facts.length === 0 && !s.pathSteps?.length, `investigate + 告警优化 must overwrite, got ${s.mode}`)

// 4. Report draft open → 复盘 overwrites the draft.
await handleMessage(msg(alertText, 'd1'))
await act({ action: 'start_analysis' }, 'd2')
await act({ action: 'end_investigation' }, 'd3')
await act({ action: 'end_and_report' }, 'd4')
check((await state()).mode === 'report_draft', 'setup: report_draft must be open')
await handleMessage(msg('复盘', 'd5'))
s = await state()
check(s.mode === 'idle' && !s.lastReportMarkdown, `report draft + 复盘 must overwrite, got ${s.mode}`)

// 5. Supplement round open → 帮助 overwrites the round.
await handleMessage(msg(alertText, 'p1'))
await act({ action: 'start_analysis' }, 'p2')
const steps = (await state()).pathSteps || []
await act({ action: 'guide_step_supplement', stepId: steps[0]?.id || '' }, 'p3')
check((await state()).stepAwaiting === 'supplement', 'setup: supplement must be awaited')
await handleMessage(msg('帮助', 'p4'))
s = await state()
check(s.mode === 'idle' && s.stepAwaiting !== 'supplement', `supplement + 帮助 must overwrite, got ${s.mode}/${s.stepAwaiting}`)

// 6. Escalated case → overwriting clears the escalation row for that chat.
await handleMessage(msg(alertText, 'e1'))
await act({ action: 'start_analysis' }, 'e2')
const esteps = (await state()).pathSteps || []
sent.length = 0
await act({ action: 'guide_step_escalate', stepId: esteps[0]?.id || '' }, 'e3')
check(Boolean(await getEscalationPending(senior)), 'setup: escalation row must exist')
await handleMessage(msg('行情', 'e4'))
check(!(await getEscalationPending(senior)), 'overwrite must clear the escalation row')

await clearSessionDurable(chat, sessUser)

if (fails.length) {
  console.error('COMMAND_OVERWRITES_FLOW_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('COMMAND_OVERWRITES_FLOW_OK')
