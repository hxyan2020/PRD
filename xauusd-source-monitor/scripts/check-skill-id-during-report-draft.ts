/**
 * Bare skill IDs (e.g. L1-21) must open the Skills node even while a
 * report draft is open — not the "still on investigation report draft" tip.
 * Run: npx tsx scripts/check-skill-id-during-report-draft.ts
 */
import { handleMessage } from '../api/lark/_lib/agent.ts'
import { clearSession, getSession, saveSession } from '../api/lark/_lib/store.ts'
import { resolveNodeById } from '../api/lark/_lib/skills.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

const fails: string[] = []
const chatId = 'smoke_skill_id_draft_chat'
const openId = 'smoke_skill_id_draft_user'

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

clearSession(chatId, openId)
const sess = getSession(chatId, openId)
sess.mode = 'report_draft'
sess.lastReportMarkdown = '# Draft\n\nPlaceholder report body.'
sess.lastReportId = 'inc_skill_id_draft'
sess.preferredLang = 'en'
saveSession(chatId, openId, sess)

const node = resolveNodeById('L1-21')
if (!node || node.kind !== 'skill') fails.push('L1-21 missing from skills catalogue')

const reply = await handleMessage(msg('L1-21', 'm1'))
const blob = reply?.text || (reply?.card ? JSON.stringify(reply.card) : '')
if (!reply?.card) fails.push('no card reply')
if (/Still on an \*\*investigation report draft\*\*|排查报告草稿|Investigation report draft/i.test(blob) &&
    !blob.includes(node?.title || '___')) {
  fails.push('still stuck on report-draft tip')
}
if (!blob.includes('L1-21') && !blob.includes(node?.id || '')) {
  fails.push(`skill id missing in reply: ${blob.slice(0, 200)}`)
}
if (node?.title && !blob.includes(node.title) && !blob.includes('检查') && !blob.includes('Check')) {
  // nodeDetailCard usually includes title / skill body markers
  if (!/检查|决策|severity|严重度|Check|Decision/i.test(blob)) {
    fails.push(`skill detail missing: ${blob.slice(0, 280)}`)
  }
}

// skills command still opens catalogue during draft
const cat = await handleMessage(msg('skills', 'm2'))
const catBlob = cat?.text || (cat?.card ? JSON.stringify(cat.card) : '')
if (!/Skills|技能|打开节点|Open a node/i.test(catBlob)) {
  fails.push(`skills catalogue blocked: ${catBlob.slice(0, 200)}`)
}
if (!catBlob.includes('#/skills')) {
  fails.push('skills desk link missing')
}

clearSession(chatId, openId)

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok skill-id-during-report-draft', {
  title: node?.title,
  hasDeskLink: catBlob.includes('#/skills'),
})
