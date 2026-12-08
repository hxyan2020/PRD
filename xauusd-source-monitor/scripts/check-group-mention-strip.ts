/**
 * In a group, the bot's own @mention must not reach intent matching.
 * The bot name contains "UAT", so a leftover mention used to route 「你好」 to the admin card.
 * Run: npx tsx scripts/check-group-mention-strip.ts
 */
process.env.LARK_BOT_OPEN_ID = 'ou_mention_bot'
process.env.LARK_ADMIN_OPEN_ID = 'ou_mention_admin'

const { parseIncomingEvent } = await import('../api/lark/_lib/parse.ts')
const { classifyIntent } = await import('../api/lark/_lib/scope.ts')

const fails: string[] = []
const bot = { open_id: 'ou_mention_bot' }
const groupEvent = (text: string) => ({
  sender: { sender_id: { open_id: 'ou_mention_op' }, sender_type: 'user' },
  message: {
    message_id: `om_${Math.random().toString(36).slice(2, 8)}`,
    chat_id: 'oc_mention_group',
    chat_type: 'group',
    message_type: 'text',
    content: JSON.stringify({ text: `@_user_1 ${text}` }),
    mentions: [{ key: '@_user_1', id: bot, name: 'VE AI风控助手 (UAT)' }],
  },
})

const cases: [string, string, string][] = [
  ['你好', '你好', 'greeting'],
  ['帮助', '帮助', 'help'],
  ['震荡行情', '震荡行情', 'oscillation'],
  ['每日早报', '每日早报', 'daily_market'],
  ['技能列表', '技能列表', 'skills'],
  ['黄金行情', '黄金行情', 'market'],
]

for (const [label, text, intent] of cases) {
  const msg = parseIncomingEvent(groupEvent(label) as Record<string, unknown>)
  if (!msg) {
    fails.push(`"${label}" did not parse`)
    continue
  }
  if (msg.text !== text) fails.push(`"${label}" text=${JSON.stringify(msg.text)}, want ${JSON.stringify(text)}`)
  const got = classifyIntent(msg.text, { inInvestigateSession: false, mentionedBot: true, chatType: 'group' })
  if (got !== intent) fails.push(`"${label}" intent=${got}, want ${intent}`)
}

const admin = parseIncomingEvent(groupEvent('你好') as Record<string, unknown>)
if (admin && /UAT|VE AI/.test(admin.text)) fails.push(`bot mention still in text: ${admin.text}`)

if (fails.length) {
  console.error('GROUP_MENTION_STRIP_FAIL', fails)
  process.exit(1)
}
console.log('GROUP_MENTION_STRIP_OK')
