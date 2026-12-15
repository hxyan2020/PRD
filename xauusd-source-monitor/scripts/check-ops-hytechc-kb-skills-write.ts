/**
 * Any signed-in Hytech desk user may direct-write Knowledge / Skills.
 * Run: npx tsx scripts/check-ops-hytechc-kb-skills-write.ts
 */
import {
  authenticate,
  canDirectWriteKnowledgeSkills,
  DEMO_USERS,
} from '../src/auth/users.ts'
import { deskFaqReply } from '../api/lark/_lib/scope.ts'

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg)
}

const opsC = DEMO_USERS.find((u) => u.email === 'ops@hytechc.com')
assert(Boolean(opsC), 'demo user missing')
assert(opsC!.role === 'risk_ops', `role=${opsC!.role}`)

const auth = authenticate('ops@hytechc.com', 'OpsDemo2026!')
assert(Boolean(auth), 'auth failed')

assert(canDirectWriteKnowledgeSkills('ops@hytechc.com', 'risk_ops'), 'ops@hytechc.com should write')
assert(canDirectWriteKnowledgeSkills('admin@hytech.com', 'admin'), 'admin should write')
assert(canDirectWriteKnowledgeSkills('ops@hytech.com', 'risk_ops'), 'ops@hytech.com should write')
assert(canDirectWriteKnowledgeSkills('analyst@hytech.com', 'analyst'), 'analyst should write')
assert(!canDirectWriteKnowledgeSkills('', 'risk_ops'), 'empty email blocked')
assert(!canDirectWriteKnowledgeSkills('ops@hytech.com', null), 'signed-out blocked')
assert(!canDirectWriteKnowledgeSkills('outsider@gmail.com', 'analyst'), 'non-hytech blocked')

const faq = deskFaqReply('zh-Hans', '一般用户可以编辑知识库吗') || ''
assert(/任何已登录|Hytech/.test(faq), `faq should say any signed-in Hytech can write: ${faq.slice(0, 160)}`)
assert(/同步/.test(faq), 'faq should mention Lark sync')

const applySrc = await import('node:fs').then((fs) =>
  fs.readFileSync(new URL('../api/lark/memory-submit.ts', import.meta.url), 'utf8'),
)
assert(/applyNow/.test(applySrc), 'memory-submit must support applyNow for desk sync')

const clientSrc = await import('node:fs').then((fs) =>
  fs.readFileSync(new URL('../src/copilot/memorySubmitClient.ts', import.meta.url), 'utf8'),
)
assert(/applyMemoryChange/.test(clientSrc), 'client must expose applyMemoryChange')
assert(/applyNow:\s*true/.test(clientSrc), 'applyMemoryChange must set applyNow')

console.log('PASS anyone-kb-skills-write')
