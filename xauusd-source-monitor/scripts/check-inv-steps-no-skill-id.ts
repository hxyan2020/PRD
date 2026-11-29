/**
 * Investigation path / step cards show step numbers only — no 【L1-xx】 / [L1-xx].
 * Run: npx tsx scripts/check-inv-steps-no-skill-id.ts
 */
import { planInvestigationPath, retrieveRag } from '../api/lark/_lib/skills.ts'
import {
  formatPathWithDecisions,
  investigationPathOverviewCard,
  investigationStepGuideCard,
} from '../api/lark/_lib/cards.ts'
import type { GuideStep } from '../api/lark/_lib/types.ts'

const fails: string[] = []
const alert =
  '【档位深度监控】深度告警\n合约: XAU_USD\n侧别: BUY\n当前深度: 163951.37 USD\n告警阈值: <= 2500000 USD'

const { hits } = retrieveRag(alert)
const plan = planInvestigationPath({
  facts: [alert],
  hits,
  checkedSteps: [],
  lang: 'zh-Hans',
  max: 8,
  inferCoverage: false,
})

for (const s of plan.fullSteps) {
  if (/^[\[【]\s*L\d/i.test(s.label) || /【L\d|\[L\d/i.test(s.label)) {
    fails.push(`fullSteps label still has skill id: ${s.label}`)
  }
}
for (const n of plan.nextSteps) {
  if (/【L\d|\[L\d/i.test(n) && !/请补充|请确认|Please/.test(n)) {
    fails.push(`nextSteps still has skill id: ${n}`)
  }
}

const steps: GuideStep[] = plan.fullSteps.slice(0, 4).map((s) => ({
  id: s.id,
  skillId: s.skillId,
  label: s.label,
  raw: s.raw,
  status: 'pending',
  required: s.required,
}))

// Legacy session label still prefixed — render must strip it
if (steps[0]) {
  steps[0] = {
    ...steps[0],
    label: `【${steps[0].skillId || 'L1-02'}】 ${steps[0].raw || steps[0].label}`,
  }
}

const overview = investigationPathOverviewCard({
  lang: 'zh-Hans',
  title: '排查',
  severity: 'P1',
  summary: 'test',
  steps,
  actions: [],
  skills: ['L1-02 · 订单簿档位深度不足'],
  knowledge: [],
})
const overviewBlob = JSON.stringify(overview)
if (/⬜ 1\.\s*\*\*【L|⬜ 1\.\s*【L|1\.\s*\*\*【L/i.test(overviewBlob)) {
  fails.push('overview still bold/shows skill id on step 1')
}
if (!/⬜ 1\.\s+读取|⬜ 1\.\s+前端|⬜ 1\.\s+/u.test(overviewBlob) && !/1\.\s+/.test(overviewBlob)) {
  fails.push('overview missing numbered step without skill id')
}
// Skill may still appear in 命中 Skill header — that is OK; forbid in path lines only.
const pathOnly = formatPathWithDecisions({
  lang: 'zh-Hans',
  steps,
  decisionBranches: [],
})
if (/【L\d|\[L\d/i.test(pathOnly)) {
  fails.push(`path lines still contain skill id: ${pathOnly.slice(0, 200)}`)
}

const stepCard = investigationStepGuideCard({
  lang: 'zh-Hans',
  step: steps[0]!,
  stepIndex: 0,
  totalSteps: steps.length,
  incidentId: 'inc_x',
})
const stepBlob = JSON.stringify(stepCard)
if (/1\.\s*\*\*【L|1\.\s*【L/i.test(stepBlob)) {
  fails.push('step card still shows skill id')
}
if (!/1\.\s+/.test(stepBlob)) fails.push('step card missing step number')

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok inv-steps-no-skill-id', {
  labels: steps.map((s) => s.label.slice(0, 40)),
  pathSample: pathOnly.split('\n').slice(0, 4),
})
