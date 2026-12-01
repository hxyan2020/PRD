/**
 * Step card: primary actions, then hr, then 跳过 + 结束排查 together.
 * Run: npx tsx scripts/check-skip-end-divider.ts
 */
import { investigationStepGuideCard } from '../api/lark/_lib/cards.ts'
import type { GuideStep } from '../api/lark/_lib/types.ts'

const fails: string[] = []
const step: GuideStep = {
  id: 's1',
  label: '读取 Lark 告警',
  raw: '读取 Lark 告警',
  skillId: 'L1-02',
  status: 'pending',
  required: true,
}

const card = investigationStepGuideCard({
  lang: 'zh-Hans',
  step,
  stepIndex: 0,
  totalSteps: 4,
  incidentId: 'inc_x',
})
const els = (card.elements || []) as {
  tag?: string
  actions?: { value?: { action?: string }; text?: { content?: string }; type?: string }[]
}[]

const actionRows = els.filter((e) => e.tag === 'action')
const hrs = els.filter((e) => e.tag === 'hr')
if (hrs.length < 1) fails.push('missing hr divider')

const acts = actionRows.map((r) => (r.actions || []).map((a) => a.value?.action || ''))
// Expect: [supplement, escalate] · [done] · hr · [skip, end]
if (acts.length < 3) fails.push(`action rows=${acts.length} (want >=3)`)
const flatBeforeHr: string[] = []
const flatAfterHr: string[] = []
let seenHr = false
for (const e of els) {
  if (e.tag === 'hr') {
    // Only the divider that sits among the action block (last hr before exit row).
    const idx = els.indexOf(e)
    const next = els[idx + 1]
    if (next?.tag === 'action') seenHr = true
    continue
  }
  if (e.tag !== 'action') continue
  const row = (e.actions || []).map((a) => a.value?.action || '')
  if (!seenHr) flatBeforeHr.push(...row)
  else flatAfterHr.push(...row)
}

if (flatBeforeHr.join(',') !== 'guide_step_supplement,guide_step_escalate,guide_step_done') {
  fails.push(`before hr: ${flatBeforeHr.join('|')}`)
}
if (flatAfterHr.join(',') !== 'guide_step_skip,end_investigation') {
  fails.push(`after hr: ${flatAfterHr.join('|')}`)
}

const blob = JSON.stringify(card)
if (!blob.includes('跳过') || !blob.includes('结束排查')) {
  fails.push('missing skip/end labels')
}
if (!blob.includes('已完成此步')) fails.push('missing Done label')

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok skip-end-divider', { before: flatBeforeHr, after: flatAfterHr })
