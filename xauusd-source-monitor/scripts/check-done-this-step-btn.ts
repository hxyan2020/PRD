/**
 * Step Done button label is 已完成此步 / Done this step.
 * Run: npx tsx scripts/check-done-this-step-btn.ts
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

for (const lang of ['zh-Hans', 'zh-Hant', 'en'] as const) {
  const card = investigationStepGuideCard({
    lang,
    step,
    stepIndex: 0,
    totalSteps: 4,
    incidentId: 'inc_x',
  })
  const blob = JSON.stringify(card)
  if (lang === 'en') {
    if (!blob.includes('Done this step')) fails.push('EN missing Done this step')
    if (/"content":"Done"/.test(blob)) fails.push('EN still has bare Done button')
  } else {
    if (!blob.includes('已完成此步')) fails.push(`${lang} missing 已完成此步`)
    if (/"content":"已完成"/.test(blob)) fails.push(`${lang} still has bare 已完成 button`)
  }
  if (!blob.includes('guide_step_done')) fails.push(`${lang} missing guide_step_done action`)
}

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok done-this-step-btn')
