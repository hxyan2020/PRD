/**
 * Report draft body must not include tip UI / LLM preamble fluff.
 * Run: npx tsx scripts/check-report-draft-scrub.ts
 */
import { scrubReportMarkdown, syncReportBodyWithVerdict } from '../api/lark/_lib/riskVerdict.ts'
import { investigationReportDraftCard } from '../api/lark/_lib/cards.ts'

const fails: string[] = []

const dirty = [
  '当前仍在 **排查报告草稿**。若要改报告，请直接说修改意见；确认后点 **归档并完成复盘**。打招呼不会改写报告。',
  '',
  '---',
  '',
  "Sure! Here's the revised investigation report based on the provided context:",
  '',
  '📋 **Investigation Report (Based on Conversation Interaction Records)**',
  '⚖️ **最终判定：** 尚不明确',
  '🕒 **互动时间线**',
  '• step 1',
].join('\n')

const clean = scrubReportMarkdown(dirty)
if (/当前仍在|Sure!|Here's the revised|打招呼不会/i.test(clean)) {
  fails.push(`scrub left fluff: ${clean.slice(0, 200)}`)
}
if (!clean.includes('📋 **Investigation Report')) {
  fails.push('scrub removed real report header')
}
if (!/\n\n🕒 \*\*/.test(clean) && !clean.includes('\n\n🕒')) {
  // section gap before timeline
  if (!clean.includes('🕒 **互动时间线**')) fails.push('timeline missing')
}

const synced = syncReportBodyWithVerdict(dirty, 'no_risk', 'zh-Hans')
if (/尚不明确|Sure!|当前仍在/.test(synced)) {
  fails.push(`sync left bad text: ${synced.slice(0, 220)}`)
}
if (!/🟢|无风险/.test(synced)) {
  fails.push(`sync missing no_risk verdict: ${synced.slice(0, 220)}`)
}

const card = investigationReportDraftCard({
  lang: 'zh-Hans',
  title: '排查过程报告',
  body: dirty,
  riskVerdict: 'no_risk',
})
const blob = JSON.stringify(card)
// Tip section may mention 草稿; the body element after hr must not re-embed soft tip + Sure!
const els = (card.elements || []) as Array<Record<string, unknown>>
const bodyEl = els.find(
  (e) =>
    e.tag === 'div' &&
    String((e.text as { content?: string } | undefined)?.content || '').includes('Investigation Report'),
)
const bodyContent = String((bodyEl?.text as { content?: string } | undefined)?.content || '')
if (/当前仍在 \*\*排查报告草稿\*\*|Sure! Here's the revised/i.test(bodyContent)) {
  fails.push(`card body still has tip/preamble: ${bodyContent.slice(0, 240)}`)
}
if (blob.includes('归档并完成复盘') && !blob.includes('investigationReportDraftCard')) {
  /* tip is expected in tip div */
}

console.log({ cleanHead: clean.slice(0, 160), syncedHead: synced.slice(0, 120) })
console.log(fails.length ? `FAIL\n${fails.join('\n')}` : 'REPORT_DRAFT_SCRUB_OK')
process.exit(fails.length ? 1 : 0)
