/**
 * ops@hytechc.com may direct-write Knowledge / Skills on the web desk.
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
assert(!canDirectWriteKnowledgeSkills('ops@hytech.com', 'risk_ops'), 'ops@hytech.com must stay read/propose')
assert(!canDirectWriteKnowledgeSkills('analyst@hytech.com', 'analyst'), 'analyst read-only')

const faq = deskFaqReply('zh-Hans', '一般用户可以编辑知识库吗') || ''
assert(faq.includes('ops@hytechc.com'), `faq missing ops@hytechc.com: ${faq.slice(0, 120)}`)
assert(faq.includes('Yan Haixiang'), 'faq missing admin')

console.log('PASS ops-hytechc-kb-skills-write')
