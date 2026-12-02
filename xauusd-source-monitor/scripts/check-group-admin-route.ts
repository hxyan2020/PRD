/**
 * Any group gets the public functions; admin-only results and actions stay with Haixiang.
 * Run: npx tsx scripts/check-group-admin-route.ts
 */
process.env.LARK_APP_ID = 'test_app'
process.env.LARK_APP_SECRET = 'test_secret'
process.env.LARK_ADMIN_OPEN_ID = 'ou_route_admin'
process.env.LARK_YAN_ONLY_PUSH = '0'
process.env.LARK_BOT_OPEN_ID = 'ou_route_bot'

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
const { clearSessionDurable } = await import('../api/lark/_lib/store.ts')
type Msg = Parameters<typeof handleMessage>[0]

const fails: string[] = []
const check = (cond: boolean, msg: string) => {
  if (!cond) fails.push(msg)
}
const titleOf = (card: unknown) =>
  String((card as { header?: { title?: { content?: string } } } | undefined)?.header?.title?.content || '')

const admin = 'ou_route_admin'
const member = 'ou_route_member'
const groupChat = 'oc_route_new_group'

const mention = (openId: string, text: string, chatType: 'group' | 'p2p' = 'group', chatId = groupChat): Msg =>
  ({
    messageId: `route_${Math.random().toString(36).slice(2, 8)}`,
    chatId,
    chatType,
    openId,
    messageType: 'text',
    text,
    mentionedBot: true,
    rawContent: JSON.stringify({ text }),
  }) as Msg

// A group the bot has never seen: a plain greeting still gets the greeting card.
await clearSessionDurable(groupChat, '__group__')
const greet = await handleMessage(mention(member, '你好'))
check(/Risk Copilot|风险|Copilot/.test(titleOf(greet?.card)), `new group greeting title=${titleOf(greet?.card)}`)

// Public function from a member in the group is answered in the group.
const memberSkills = await handleMessage(mention(member, '技能列表'))
check(Boolean(memberSkills?.card) && !/权限不足/.test(titleOf(memberSkills?.card)), 'member 技能列表 must work in group')

// Admin-only: member is denied, in group and DM.
const memberCron = await handleMessage(mention(member, 'cron健康'))
check(/权限不足/.test(titleOf(memberCron?.card)), `member cron in group must be denied, got ${titleOf(memberCron?.card)}`)

// Admin in the group: the result goes to the admin DM; the group sees only the notice.
sent.length = 0
const adminCron = await handleMessage(mention(admin, 'cron健康'))
check(/管理员功能/.test(titleOf(adminCron?.card)), `admin cron in group should show the notice, got ${titleOf(adminCron?.card)}`)
check(sent.some((x) => x.receiveId === admin && x.text.includes('Cron')), 'admin cron result must be DM-ed to Haixiang')

// Admin in DM: unchanged, the card comes back directly.
const adminDm = await handleMessage(mention(admin, 'token用量', 'p2p', 'p2p_route_admin'))
check(!/管理员功能/.test(titleOf(adminDm?.card)) && !/权限不足/.test(titleOf(adminDm?.card)), `admin DM token should return the card, got ${titleOf(adminDm?.card)}`)

// Weekly optimisation accept: admin only.
const acceptValue = { action: 'weekly_opt_accept_all', chatId: groupChat, chatType: 'group', lang: 'zh-Hans', weekKey: '2026-W49' }
const memberAccept = await handleCardAction({ openId: member, chatId: groupChat, messageId: 'acc_m', value: acceptValue, chatType: 'group' })
check(/权限不足/.test(titleOf(memberAccept?.card)), `member weekly accept must be denied, got ${titleOf(memberAccept?.card)}`)
const adminAccept = await handleCardAction({ openId: admin, chatId: groupChat, messageId: 'acc_a', value: acceptValue, chatType: 'group' })
check(!/权限不足/.test(titleOf(adminAccept?.card)), `admin weekly accept must not be denied, got ${titleOf(adminAccept?.card)}`)

if (fails.length) {
  console.error('GROUP_ADMIN_ROUTE_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('GROUP_ADMIN_ROUTE_OK')
