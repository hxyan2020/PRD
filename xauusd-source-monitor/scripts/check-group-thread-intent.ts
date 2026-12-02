/**
 * In a group, a reply or thread message must not change what the text means:
 * commands stay commands, 你好 stays a greeting, bare @ still re-shows the case,
 * and an alert pasted as a reply is still collected.
 * Run: npx tsx scripts/check-group-thread-intent.ts
 */
process.env.LARK_BOT_OPEN_ID = 'ou_thread_bot'
process.env.LARK_ADMIN_OPEN_ID = 'ou_thread_admin'
process.env.LARK_YAN_ONLY_PUSH = '0'

const { handleMessage, handleCardAction } = await import('../api/lark/_lib/agent.ts')
const { clearSessionDurable, getSessionDurable } = await import('../api/lark/_lib/store.ts')
const { sessionOpenIdFor } = await import('../api/lark/_lib/parse.ts')

const fails: string[] = []
const check = (cond: boolean, msg: string) => {
  if (!cond) fails.push(msg)
}
const chat = 'oc_thread_intent'
const op = 'ou_thread_op'
const sessUser = sessionOpenIdFor('group', op)
const titleOf = (r: unknown) =>
  String((r as { card?: { header?: { title?: { content?: string } } } })?.card?.header?.title?.content || '')
const alertText =
  '【价差预警监控】最新成交价与指数价格价差\n合约: XAU_USD\n当前价差比例：0.10%\n告警时间：2026-11-20 22:00:52'

const msg = (text: string, id: string, reply: boolean): never =>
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
  }) as never

await clearSessionDurable(chat, sessUser)
await handleMessage(msg(alertText, 'thr_paste', false))
let s = await getSessionDurable(chat, sessUser)
check(s.mode === 'gather_alerts' && s.facts.length === 1, `setup needs an open alert collection, got ${s.mode} ${s.facts.length}`)

// Reply to the bot's card: the command still runs.
const opt = await handleMessage(msg('告警优化', 'thr_opt', true))
check(titleOf(opt) === '告警优化', `reply 告警优化 must open alert optimize, got ${titleOf(opt)}`)

// The command overwrote the collection; reopen it for the greeting and bare @ steps.
await handleMessage(msg(alertText, 'thr_paste2', false))
s = await getSessionDurable(chat, sessUser)
check(s.mode === 'gather_alerts' && s.facts.length === 1, `reopened collection needed, got ${s.mode} ${s.facts.length}`)

// Reply with a greeting during an open collection: greeting card, collection unchanged.
const greet = await handleMessage(msg('你好', 'thr_greet', true))
check(/Risk Copilot/.test(titleOf(greet)), `reply 你好 must get the greeting, got ${titleOf(greet)}`)
s = await getSessionDurable(chat, sessUser)
check(s.mode === 'gather_alerts' && s.facts.length === 1, `greeting must not change the collection, got ${s.mode} ${s.facts.length}`)

// Bare @ still re-shows the collection.
const bare = await handleMessage(msg('', 'thr_bare', false))
check(/收到告警/.test(titleOf(bare)), `bare @ must re-show the collection, got ${titleOf(bare)}`)

// An alert pasted as a reply is still collected.
await handleMessage(msg('【档位深度监控】深度告警\n合约: XAU_USD\n侧别: SELL\n当前深度: 73970.87 USD', 'thr_alert2', true))
s = await getSessionDurable(chat, sessUser)
check(s.facts.length === 2, `alert pasted as reply must be collected, facts=${s.facts.length}`)

// During an investigation a greeting keeps the steps where they are.
await handleCardAction({ openId: op, chatId: chat, messageId: 'thr_start', value: { action: 'start_analysis', chatId: chat, chatType: 'group', lang: 'zh-Hans' }, chatType: 'group' })
const before = await getSessionDurable(chat, sessUser)
check(before.mode === 'investigate', `setup needs investigate, got ${before.mode}`)
const hi = await handleMessage(msg('你好', 'thr_hi2', true))
check(/Risk Copilot/.test(titleOf(hi)), `greeting mid-investigation must get the greeting, got ${titleOf(hi)}`)
const after = await getSessionDurable(chat, sessUser)
check(after.mode === 'investigate' && after.pathStepIndex === before.pathStepIndex, 'greeting mid-investigation must not move the case')

await clearSessionDurable(chat, sessUser)

if (fails.length) {
  console.error('GROUP_THREAD_INTENT_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('GROUP_THREAD_INTENT_OK')
