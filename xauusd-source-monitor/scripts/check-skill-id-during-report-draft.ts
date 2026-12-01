/**
 * Bare Skills / knowledge IDs must open the node even while a report draft
 * is open — never revise the draft or show the soft tip.
 * Run: npx tsx scripts/check-skill-id-during-report-draft.ts
 */
import { handleMessage } from '../api/lark/_lib/agent.ts'
import { looksLikeReportEditInstruction } from '../api/lark/_lib/scope.ts'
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

function blobOf(reply: Awaited<ReturnType<typeof handleMessage>>): string {
  return reply?.text || (reply?.card ? JSON.stringify(reply.card) : '')
}

if (looksLikeReportEditInstruction('ve-doc-checklist')) {
  fails.push('ve-doc-checklist must not count as report edit')
}
if (looksLikeReportEditInstruction('L1-21')) {
  fails.push('L1-21 must not count as report edit')
}

clearSession(chatId, openId)
const sess = getSession(chatId, openId)
sess.mode = 'report_draft'
sess.lastReportMarkdown = '# Draft\n\nPlaceholder report body.'
sess.lastReportId = 'inc_skill_id_draft'
sess.preferredLang = 'en'
saveSession(chatId, openId, sess)

const skill = resolveNodeById('L1-21')
if (!skill || skill.kind !== 'skill') fails.push('L1-21 missing from skills catalogue')

const skillReply = await handleMessage(msg('L1-21', 'm1'))
const skillBlob = blobOf(skillReply)
if (!skillReply?.card) fails.push('no skill card reply')
if (/Investigation report \(updated\)|排查过程报告（已按你的意见更新）/i.test(skillBlob)) {
  fails.push('L1-21 revised report draft')
}
if (/Still on an \*\*investigation report draft\*\*/i.test(skillBlob)) {
  fails.push('L1-21 stuck on report-draft tip')
}
if (!skillBlob.includes('L1-21')) fails.push(`skill id missing: ${skillBlob.slice(0, 200)}`)

const kb = resolveNodeById('ve-doc-checklist')
if (!kb || kb.kind !== 'knowledge') fails.push('ve-doc-checklist missing from knowledge')

const kbReply = await handleMessage(msg('ve-doc-checklist', 'm2'))
const kbBlob = blobOf(kbReply)
if (!kbReply?.card) fails.push('no knowledge card reply')
if (/Investigation report \(updated\)|排查过程报告（已按你的意见更新）/i.test(kbBlob)) {
  fails.push('ve-doc-checklist revised report draft')
}
if (/Still on an \*\*investigation report draft\*\*/i.test(kbBlob)) {
  fails.push('ve-doc-checklist stuck on report-draft tip')
}
if (!kbBlob.includes('ve-doc-checklist') && !(kb?.title && kbBlob.includes(kb.title.slice(0, 12)))) {
  fails.push(`knowledge detail missing: ${kbBlob.slice(0, 280)}`)
}
if (/#\/knowledge|知识库|Knowledge|清单|checklist|Go-live/i.test(kbBlob) === false &&
    !(kb?.body && kbBlob.includes(kb.body.slice(0, 20)))) {
  // node detail should include body snippet
  if (!/清单|checklist|上线|Go-live|参考|reference/i.test(kbBlob)) {
    fails.push(`knowledge body missing: ${kbBlob.slice(0, 280)}`)
  }
}

// skills / knowledge commands still open catalogues during draft
const cat = await handleMessage(msg('skills', 'm3'))
const catBlob = blobOf(cat)
if (!/Skills|技能|打开节点|Open a node/i.test(catBlob)) {
  fails.push(`skills catalogue blocked: ${catBlob.slice(0, 200)}`)
}
if (!catBlob.includes('#/skills')) fails.push('skills desk link missing')

const kbCat = await handleMessage(msg('knowledge', 'm4'))
const kbCatBlob = blobOf(kbCat)
if (!/#\/knowledge|知识库|Knowledge/i.test(kbCatBlob)) {
  fails.push(`knowledge catalogue blocked: ${kbCatBlob.slice(0, 200)}`)
}

clearSession(chatId, openId)

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok skill-kb-id-during-report-draft', {
  skill: skill?.title,
  knowledge: kb?.title,
  hasSkillsLink: catBlob.includes('#/skills'),
  hasKnowledgeLink: kbCatBlob.includes('#/knowledge'),
})
