/**
 * All investigation escalate targets must resolve to Yan Haixiang by open_id.
 * Run: npx tsx scripts/check-escalate-yan-only.ts
 */
import {
  ESCALATE_TARGET_NAME,
  resolveEscalateOpenIds,
} from '../api/lark/_lib/escalate.ts'
import {
  investigationEscalateBriefingCard,
  investigationEscalatedWaitingCard,
} from '../api/lark/_lib/cards.ts'
import type { GuideStep } from '../api/lark/_lib/types.ts'

const fails: string[] = []

process.env.LARK_ADMIN_OPEN_ID = 'ou_yan_unique_test'
process.env.LARK_ESCALATE_ROLE_OPEN_IDS = JSON.stringify({
  RC: 'ou_someone_rc',
  BIT: 'ou_someone_bit',
})
process.env.LARK_ESCALATE_RC_OPEN_ID = 'ou_env_rc'
process.env.LARK_ESCALATE_BIT_OPEN_ID = 'ou_env_bit'

const resolved = await resolveEscalateOpenIds(['RC', 'BIT', 'Pricing'])
if (resolved.openIds.length !== 1 || resolved.openIds[0] !== 'ou_yan_unique_test') {
  fails.push(`openIds=${JSON.stringify(resolved.openIds)} (want only Yan)`)
}
if (resolved.targetName !== ESCALATE_TARGET_NAME) {
  fails.push(`targetName=${resolved.targetName}`)
}
if (resolved.targetOpenId !== 'ou_yan_unique_test') {
  fails.push(`targetOpenId=${resolved.targetOpenId}`)
}
for (const role of ['RC', 'BIT', 'Pricing', ESCALATE_TARGET_NAME]) {
  if (resolved.roleMap[role] !== 'ou_yan_unique_test') {
    fails.push(`roleMap[${role}]=${resolved.roleMap[role]}`)
  }
}
console.log('resolve', resolved)

const step: GuideStep = {
  id: 's1',
  label: '核对 Index',
  raw: '通知 RC',
  skillId: 'L1-01',
  status: 'pending',
  required: true,
}

const wait = investigationEscalatedWaitingCard({
  lang: 'zh-Hans',
  step,
  stepIndex: 0,
  totalSteps: 4,
  roles: [ESCALATE_TARGET_NAME],
  notifiedCount: 1,
  targetOpenId: 'ou_yan_unique_test',
})
const waitBlob = JSON.stringify(wait)
if (!waitBlob.includes('Yan Haixiang')) fails.push('waiting card missing Yan Haixiang')
if (!waitBlob.includes('<at id=') || !waitBlob.includes('ou_yan_unique_test')) {
  fails.push('waiting card missing Yan open_id at-tag')
}
if (/升级给 \*\*RC\*\*|升级给 \*\*BIT\*\*/.test(waitBlob)) {
  fails.push('waiting card still names RC/BIT as target')
}

const brief = investigationEscalateBriefingCard({
  lang: 'zh-Hans',
  roles: [ESCALATE_TARGET_NAME],
  stepLabel: step.label,
  stepIndex: 0,
  totalSteps: 4,
  operatorName: 'Ops',
  factsMarkdown: '1. alert',
  timelineMarkdown: '• start',
  targetOpenId: 'ou_yan_unique_test',
})
const briefBlob = JSON.stringify(brief)
if (!briefBlob.includes('Yan Haixiang')) fails.push('briefing missing Yan Haixiang')
if (!briefBlob.includes('<at id=') || !briefBlob.includes('ou_yan_unique_test')) {
  fails.push('briefing missing Yan open_id at-tag')
}
if (/角色：\*\*RC\*\*/.test(briefBlob)) fails.push('briefing still says 角色 RC')

// Step card button must name Yan (not bare 升级 / RC).
const { investigationStepGuideCard } = await import('../api/lark/_lib/cards.ts')
const stepCard = investigationStepGuideCard({
  lang: 'zh-Hans',
  step,
  stepIndex: 0,
  totalSteps: 4,
  escalateRoles: ['RC', 'BIT'],
})
const stepBlob = JSON.stringify(stepCard)
if (!stepBlob.includes(`升级 · ${ESCALATE_TARGET_NAME}`)) {
  fails.push('step card escalate button must label Yan Haixiang')
}
if (!stepBlob.includes('"targetName":"Yan Haixiang"')) {
  fails.push('step card escalate value missing targetName Yan Haixiang')
}
if (/"roles":\s*"RC\/BIT"/.test(stepBlob) || /"roles":\s*\["RC"/.test(stepBlob)) {
  fails.push('step card must not ship RC/BIT peer role lists as escalate targets')
}

// Handler source: always resolveEscalateOpenIds([]) and ignore button roles.
const agentSrc = await (await import('node:fs/promises')).readFile(
  new URL('../api/lark/_lib/agent.ts', import.meta.url),
  'utf8',
)
if (!agentSrc.includes('resolveEscalateOpenIds([])')) {
  fails.push('handler must call resolveEscalateOpenIds([])')
}
if (!agentSrc.includes('rolesFinal = [ESCALATE_TARGET_NAME]')) {
  fails.push('handler must force rolesFinal to Yan Haixiang')
}

console.log(fails.length ? `FAIL ${fails.length}\n${fails.join('\n')}` : 'ESCALATE_YAN_ONLY_OK')
process.exit(fails.length ? 1 : 0)
