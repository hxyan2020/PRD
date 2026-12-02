/**
 * Advertised keywords reach their feature in group and DM alike.
 * Run: npx tsx scripts/check-group-keywords.ts
 */
import { classifyIntent } from '../api/lark/_lib/scope.ts'

const fails: string[] = []
const ctx = (chatType: string, mentionedBot: boolean) => ({
  inInvestigateSession: false,
  mentionedBot,
  chatType,
})

const want: [string, string][] = [
  ['技能列表', 'skills'],
  ['技能目录', 'skills'],
  ['技能清单', 'skills'],
  ['技能', 'skills'],
  ['记忆日志', 'memory_log'],
  ['記憶日誌', 'memory_log'],
  ['审批日志', 'memory_log'],
  ['审批记录', 'memory_log'],
  ['知识库', 'knowledge'],
]

for (const [text, intent] of want) {
  for (const chatType of ['group', 'p2p']) {
    const got = classifyIntent(text, ctx(chatType, true))
    if (got !== intent) fails.push(`${chatType} "${text}" -> ${got}, want ${intent}`)
  }
}

// Phrases that merely mention skills must still go to chat, not the list command.
for (const text of ['技能是什么意思', '我想学习技能']) {
  const got = classifyIntent(text, ctx('group', true))
  if (got === 'skills') fails.push(`"${text}" wrongly routed to skills`)
}

if (fails.length) {
  console.error('GROUP_KEYWORDS_FAIL', fails)
  process.exit(1)
}
console.log('GROUP_KEYWORDS_OK')
