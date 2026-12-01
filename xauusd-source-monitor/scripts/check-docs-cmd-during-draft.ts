/**
 * 「文档」/ wiki must open Feishu Wiki/Docs even while a report draft is open.
 * Run: npx tsx scripts/check-docs-cmd-during-draft.ts
 */
import { handleMessage } from '../api/lark/_lib/agent.ts'
import { classifyIntent, isLarkWikiQuestion } from '../api/lark/_lib/scope.ts'
import { clearSession, getSession, saveSession } from '../api/lark/_lib/store.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

const fails: string[] = []
const chatId = 'smoke_docs_cmd_draft_chat'
const openId = 'smoke_docs_cmd_draft_user'

function msg(text: string, id: string): IncomingMessage {
  return {
    messageId: id,
    chatId,
    chatType: 'p2p',
    openId,
    messageType: 'text',
    text,
    mentionedBot: true,
    rawContent: JSON.stringify({ text }),
  }
}

function blobOf(reply: Awaited<ReturnType<typeof handleMessage>>): string {
  return reply?.text || (reply?.card ? JSON.stringify(reply.card) : '')
}

const invOpts = { inInvestigateSession: true, mentionedBot: true, chatType: 'p2p' }
for (const t of ['文档', '文檔', 'wiki', '飞书文档']) {
  if (!isLarkWikiQuestion(t)) fails.push(`${t} should be wiki question`)
  const intent = classifyIntent(t, invOpts)
  if (intent === 'followup') fails.push(`${t} must not be followup mid-case (got ${intent})`)
}

clearSession(chatId, openId)
const sess = getSession(chatId, openId)
sess.mode = 'report_draft'
sess.lastReportMarkdown = '# Draft\n\nPlaceholder polluted by prior bad edit.'
sess.lastReportId = 'inc_docs_cmd_draft'
sess.preferredLang = 'zh-Hans'
saveSession(chatId, openId, sess)

const reply = await handleMessage(msg('文档', 'm1'))
const blob = blobOf(reply)
if (!reply?.card) fails.push('no card for 文档')
if (/Investigation report \(updated\)|排查过程报告（已按你的意见更新）|Still on an \*\*investigation report draft\*\*|打招呼不会改写报告/i.test(blob)) {
  fails.push(`文档 still stuck in report draft: ${blob.slice(0, 220)}`)
}
if (!/飞书 Wiki|Wiki \/ Docs|文档|Wiki|知识空间|授權|授权|搜索|检索/i.test(blob)) {
  fails.push(`wiki/docs UI missing: ${blob.slice(0, 280)}`)
}

const wikiEn = await handleMessage(msg('wiki', 'm2'))
const wikiBlob = blobOf(wikiEn)
if (/Investigation report \(updated\)|Still on an \*\*investigation report draft\*\*/i.test(wikiBlob)) {
  fails.push('wiki stuck in report draft')
}

clearSession(chatId, openId)

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok docs-cmd-during-draft', { preview: blob.slice(0, 160) })
