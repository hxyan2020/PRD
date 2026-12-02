/**
 * Admin-only commands must wake in the group for the admin, and deny everyone else.
 * Group turns use a shared session key; the admin gate must still see the sender.
 * Run: npx tsx scripts/check-group-admin-wake.ts
 */
process.env.LARK_YAN_ONLY_PUSH = '0'
process.env.LARK_ADMIN_OPEN_ID = 'ou_group_admin'
process.env.LARK_BOT_OPEN_ID = 'ou_group_bot'

const { handleMessage } = await import('../api/lark/_lib/agent.ts')
const { clearSession } = await import('../api/lark/_lib/store.ts')

const fails: string[] = []
const chatId = 'oc_group_admin_wake'

async function ask(chatType: 'group' | 'p2p', openId: string, text: string) {
  clearSession(chatId, openId)
  const reply = await handleMessage({
    messageId: `wake_${chatType}_${openId}_${text}_${Date.now()}`,
    chatId,
    chatType,
    openId,
    messageType: 'text',
    text,
    mentionedBot: true,
    rawContent: JSON.stringify({ text }),
  } as never)
  const title = reply?.card ? String((reply.card as { header?: { title?: { content?: string } } }).header?.title?.content || '') : ''
  return { title, text: reply?.text || '', card: JSON.stringify(reply?.card || '') }
}

const adminOnly: [string, RegExp][] = [
  ['cron健康', /Cron/i],
  ['token用量', /Token/i],
]

for (const [cmd, want] of adminOnly) {
  for (const chatType of ['group', 'p2p'] as const) {
    const admin = await ask(chatType, 'ou_group_admin', cmd)
    // In a group the admin result goes to the admin's DM; the group sees the 管理员功能 notice.
    const expected = chatType === 'group' ? /管理员功能/ : want
    if (!expected.test(admin.title) || /权限不足/.test(admin.title)) {
      fails.push(`${chatType} admin ${cmd} denied: title=${admin.title}`)
    }
    const other = await ask(chatType, 'ou_group_member', cmd)
    if (!/权限不足/.test(other.title)) {
      fails.push(`${chatType} member ${cmd} not denied: title=${other.title}`)
    }
  }
}

if (fails.length) {
  console.error('GROUP_ADMIN_WAKE_FAIL', fails)
  process.exit(1)
}
console.log('GROUP_ADMIN_WAKE_OK')
