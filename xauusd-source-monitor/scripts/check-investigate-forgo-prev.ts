/**
 * Typing investigate / 排查 with an unfinished case must forgo it and start new.
 */
import { handleMessage } from '../api/lark/_lib/agent.js'
import { clearSession, getSession, saveSession } from '../api/lark/_lib/store.js'

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg)
}

async function seedMidCase(chat: string, user: string) {
  clearSession(chat, user)
  const s = getSession(chat, user)
  s.mode = 'investigate'
  s.preferredLang = 'zh-Hans'
  s.pathSteps = [
    {
      id: 's1',
      skillId: 'L1-07',
      label: 'step1',
      raw: '',
      required: true,
      status: 'done',
    },
    {
      id: 's2',
      skillId: 'L1-07',
      label: '前端查看逐档挂单',
      raw: '',
      required: true,
      status: 'pending',
    },
  ]
  s.pathStepIndex = 1
  s.lastReportId = 'inc_forgo_prev'
  s.facts = ['old alert depth']
  s.stepAwaiting = 'none'
  saveSession(chat, user, s)
}

async function seedGather(chat: string, user: string) {
  clearSession(chat, user)
  const s = getSession(chat, user)
  s.mode = 'gather_alerts'
  s.preferredLang = 'en'
  s.facts = ['gathered alert A', 'gathered alert B']
  saveSession(chat, user, s)
}

async function main() {
  const chat = 'smoke_forgo'
  const user = 'forgo_user'

  // 1) Mid-case + bare 排查
  await seedMidCase(chat, user)
  const r1 = await handleMessage({
    messageId: `m1_${Date.now()}`,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: '排查',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: '排查' }),
  } as any)
  const b1 = JSON.stringify(r1?.card || '')
  const s1 = getSession(chat, user)
  assert(!/排查步骤\s*2\s*\/|Investigation step\s*2\s*\//i.test(b1), 'must not resume step 2')
  assert(
    b1.includes('开始排查') || b1.includes('新排查') || b1.includes('未完成'),
    `start prompt: ${b1.slice(0, 200)}`,
  )
  assert(!s1.pathSteps?.length, 'path cleared')
  assert(s1.mode === 'idle', `mode=${s1.mode}`)
  assert(!s1.facts.some((f) => f.includes('old alert')), 'old facts cleared')
  console.log('PASS mid-case + 排查')

  // 2) Gather-in-progress + investigate → forgo gathered alerts
  await seedGather(chat, user)
  const r2 = await handleMessage({
    messageId: `m2_${Date.now()}`,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: 'investigate',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: 'investigate' }),
  } as any)
  const b2 = JSON.stringify(r2?.card || '')
  const s2 = getSession(chat, user)
  assert(!b2.includes('gathered alert'), 'must not refresh old gather list')
  assert(
    b2.includes('Start investigation') ||
      b2.includes('New case') ||
      b2.includes('Closed the unfinished'),
    `new start: ${b2.slice(0, 220)}`,
  )
  assert(s2.mode === 'idle', `gather mode after=${s2.mode}`)
  assert(!s2.facts.some((f) => f.includes('gathered')), 'gather facts cleared')
  console.log('PASS gather + investigate')

  // 3) Mid-case + investigate + new alert → gather only the new alert
  await seedMidCase(chat, user)
  const r3 = await handleMessage({
    messageId: `m3_${Date.now()}`,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: '排查 告警：XAU_USD Mark 偏离 99bps，IDX-99 被剔除',
    mentionedBot: true,
    rawContent: JSON.stringify({
      text: '排查 告警：XAU_USD Mark 偏离 99bps，IDX-99 被剔除',
    }),
  } as any)
  const b3 = JSON.stringify(r3?.card || '')
  const s3 = getSession(chat, user)
  assert(b3.includes('start_analysis') || s3.mode === 'gather_alerts', 'enter gather')
  assert(
    s3.facts.some((f) => f.includes('99bps') || f.includes('IDX-99')),
    'new alert kept',
  )
  assert(!s3.facts.some((f) => f.includes('old alert')), 'old alert gone')
  assert(!/排查步骤\s*[12]\s*\//.test(b3), 'not step card')
  console.log('PASS mid-case + 排查 + alert')

  console.log('ALL_INVESTIGATE_FORGO_PREV_OK')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
