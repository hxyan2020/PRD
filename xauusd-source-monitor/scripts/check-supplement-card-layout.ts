/**
 * First 补充信息 prompt has no 补充完成. That button appears on the ack
 * after the user sends a supplement, alone above a divider. 结束排查 stays default.
 * Run: npx tsx scripts/check-supplement-card-layout.ts
 */
import {
  investigationSupplementPromptCard,
  investigationSupplementAckCard,
  investigationEvidencePromptCard,
} from '../api/lark/_lib/cards.ts'
import type { GuideStep, Lang } from '../api/lark/_lib/types.ts'

type Btn = { tag: string; type?: string; text?: { content?: string }; value?: { action?: string } }
type El = { tag: string; actions?: Btn[] }

const step: GuideStep = {
  id: 's1',
  skillId: 'L1-01',
  label: '读取 Lark 告警',
  raw: '',
  required: true,
  status: 'pending',
}

const fails: string[] = []
const WANT: Record<Lang, string> = { 'zh-Hans': '补充完成', 'zh-Hant': '補充完成', en: 'Supplement done' }

function checkLayout(name: string, lang: Lang, card: Record<string, unknown>) {
  const elements = (card.elements || []) as El[]
  const blob = JSON.stringify(card)
  if (/没有更多了|沒有更多了|No more/.test(blob.replace(/没有更多了请点|沒有更多了請點/g, ''))) {
    fails.push(`${name}/${lang}: old「没有更多了 / No more」label still present`)
  }
  const doneIdx = elements.findIndex((e) => e.tag === 'action' && e.actions?.some((b) => b.value?.action === 'guide_step_supplement_done'))
  if (doneIdx < 0) {
    fails.push(`${name}/${lang}: no supplement_done button`)
    return
  }
  const doneRow = elements[doneIdx]!
  const done = doneRow.actions!.find((b) => b.value?.action === 'guide_step_supplement_done')!
  if (done.text?.content !== WANT[lang]) fails.push(`${name}/${lang}: label=${done.text?.content}, want ${WANT[lang]}`)
  if (done.type !== 'primary') fails.push(`${name}/${lang}: 补充完成 should stay primary, got ${done.type}`)
  if (doneRow.actions!.length !== 1) fails.push(`${name}/${lang}: 补充完成 must sit alone above the divider (${doneRow.actions!.length} buttons)`)
  if (elements[doneIdx + 1]?.tag !== 'hr') fails.push(`${name}/${lang}: expected a divider right after 补充完成`)
  const exitRow = elements[doneIdx + 2]
  const actions = exitRow?.actions?.map((b) => b.value?.action) || []
  if (!actions.includes('guide_step_cancel_await') || !actions.includes('end_investigation')) {
    fails.push(`${name}/${lang}: other two options should follow the divider, got ${JSON.stringify(actions)}`)
  }
  const end = exitRow?.actions?.find((b) => b.value?.action === 'end_investigation')
  if (end?.type !== 'default') fails.push(`${name}/${lang}: 结束排查 should be default style, got ${end?.type}`)
  const back = exitRow?.actions?.find((b) => b.value?.action === 'guide_step_cancel_await')
  if (back?.type !== 'default') fails.push(`${name}/${lang}: 返回步骤选项 should be default style, got ${back?.type}`)
}

for (const lang of ['zh-Hans', 'zh-Hant', 'en'] as Lang[]) {
  const prompt = investigationSupplementPromptCard({
    lang,
    step,
    stepIndex: 0,
    totalSteps: 4,
    incidentId: 'inc1',
    chatId: 'c',
    chatType: 'p2p',
  })
  const promptActions = ((prompt.elements || []) as El[]).flatMap((e) => e.actions || [])
  const promptActs = promptActions.map((b) => b.value?.action)
  if (promptActs.includes('guide_step_supplement_done')) {
    fails.push(`${lang}: prompt still has supplement_done`)
  }
  if (!promptActs.includes('guide_step_cancel_await') || !promptActs.includes('end_investigation')) {
    fails.push(`${lang}: prompt should keep 返回 / 结束排查, got ${JSON.stringify(promptActs)}`)
  }
  checkLayout(
    'ack',
    lang,
    investigationSupplementAckCard({
      lang,
      step,
      stepIndex: 0,
      totalSteps: 4,
      submittedSummary: 'x',
      collectedItems: ['x'],
      incidentId: 'inc1',
      chatId: 'c',
      chatType: 'p2p',
    }),
  )
}

// Shared escape row: 结束排查 is default on the other waiting cards too.
const evidence = investigationEvidencePromptCard({ lang: 'zh-Hans', step, stepIndex: 0, totalSteps: 4, incidentId: 'inc1' })
const endBtn = ((evidence.elements || []) as El[])
  .flatMap((e) => e.actions || [])
  .find((b) => b.value?.action === 'end_investigation')
if (!endBtn) fails.push('evidence prompt: no end_investigation button')
else if (endBtn.type !== 'default') fails.push(`evidence prompt: 结束排查 should be default, got ${endBtn.type}`)

if (fails.length) {
  console.error('SUPPLEMENT_CARD_LAYOUT_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('SUPPLEMENT_CARD_LAYOUT_OK')
