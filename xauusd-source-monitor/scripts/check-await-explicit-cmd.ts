/**
 * Bare「investigate」/「排查」while stepAwaiting must start the investigate
 * command — not be swallowed as evidence / escalate feedback (which jumped to step 2/N).
 */
import { handleMessage } from '../api/lark/_lib/agent.js'
import { clearSession, getSession, saveSession } from '../api/lark/_lib/store.js'

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg)
}

async function main() {
  const chat = 'smoke_await_cmd'
  const user = 'await_cmd_user'
  clearSession(chat, user)

  // Seed mid-case investigate with escalate_feedback awaiting (the screenshot bug path).
  const s = getSession(chat, user)
  s.mode = 'investigate'
  s.preferredLang = 'en'
  s.stepAwaiting = 'escalate_feedback'
  s.pathSteps = [
    {
      id: 's1',
      skillId: 'L1-23',
      label: 'step1',
      raw: '',
      required: true,
      status: 'pending',
    },
    {
      id: 's2',
      skillId: 'L1-23',
      label: '前端查看逐档挂单、Bid1、Ask1、Spread、双边深度',
      raw: '',
      required: true,
      status: 'pending',
    },
  ]
  s.pathStepIndex = 0
  s.lastReportId = 'inc_await_cmd'
  s.facts = ['depth alert']
  s.escalation = {
    stepId: 's1',
    stepLabel: 'step1',
    stepIndex: 0,
    roles: ['Yan Haixiang'],
    openIds: ['ou_yan'],
    at: Date.now(),
  }
  saveSession(chat, user, s)

  const reply = await handleMessage({
    messageId: `m_${Date.now()}`,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: 'investigate',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: 'investigate' }),
  } as any)

  const blob = JSON.stringify(reply?.card || '')
  const sess = getSession(chat, user)
  assert(
    !/Investigation step\s*2\s*\/|排查步骤\s*2\s*\//i.test(blob),
    `must not resume at step 2: ${blob.slice(0, 200)}`,
  )
  assert(
    blob.includes('Start investigation') ||
      blob.includes('开始排查') ||
      blob.includes('開始排查') ||
      blob.includes('start_analysis') ||
      blob.includes('Paste') ||
      blob.includes('粘贴') ||
      blob.includes('貼上'),
    `expected start-investigate prompt: ${blob.slice(0, 240)}`,
  )
  assert(sess.stepAwaiting === 'none' || !sess.stepAwaiting, 'awaiting cleared')
  assert(
    sess.mode === 'idle' || sess.mode === 'gather_alerts',
    `mode=${sess.mode}`,
  )
  console.log('PASS await-explicit-cmd', {
    title: (reply as any)?.card?.header?.title?.content,
    mode: sess.mode,
  })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
