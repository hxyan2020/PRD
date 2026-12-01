/**
 * After 排查 closes the prior case, pasting one new alert must show 已收集 1 条 —
 * not keep stale 价差 / [补充] rows from the previous gather.
 */
import { handleMessage } from '../api/lark/_lib/agent.ts'
import { clearSessionDurable, getSession, saveSession } from '../api/lark/_lib/store.ts'

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg)
}

async function main() {
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  const chat = `gather_fresh_${suffix}`
  const user = `gf_user_${suffix}`
  await clearSessionDurable(chat, user)

  const depth = `【档位深度监控】深度告警
合约：XAU_USD
侧别：SELL
当前深度：52969.23USD
告警阈值：<=250000USD
时间：2026-12-01 14:07:45`

  // Seed stale gather leftovers (simulates durable race after 排查).
  const seed = getSession(chat, user)
  seed.mode = 'gather_alerts'
  seed.preferredLang = 'zh-Hans'
  seed.facts = [
    '【价差预警监控】最新成交价与指数价格价差 合约:XAU_USD 告警类型:最新成交价与指数价',
    '[补充] 这是一条补充信息',
    '旧告警：指数源变更剔除告警 XAU_USD',
  ]
  seed.lastReportId = 'inc_stale_gather'
  saveSession(chat, user, seed)

  const forgo = await handleMessage({
    messageId: `f1_${suffix}`,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: '排查',
    mentionedBot: true,
    rawContent: JSON.stringify({ text: '排查' }),
  } as any)
  assert(/开始排查|Start investigation/.test(JSON.stringify(forgo?.card || '')), 'forgo prompt')
  assert(getSession(chat, user).mode === 'idle', 'idle after forgo')
  assert(
    !getSession(chat, user).facts.some((f) => !f.startsWith('[chat-history]')),
    'facts cleared on forgo',
  )

  // Re-inject stale facts as if another instance merged old durable state.
  const stale = getSession(chat, user)
  stale.mode = 'idle'
  stale.facts = [
    '【价差预警监控】最新成交价与指数价格价差 合约:XAU_USD 告警类型:最新成交价与指数价',
    '[补充] 这是一条补充信息',
    '旧告警：指数源变更剔除告警 XAU_USD',
  ]
  stale.lastReportId = undefined
  saveSession(chat, user, stale)

  const pasted = await handleMessage({
    messageId: `f2_${suffix}`,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: depth,
    mentionedBot: true,
    rawContent: JSON.stringify({ text: depth }),
  } as any)
  const blob = JSON.stringify(pasted?.card || '')
  const sess = getSession(chat, user)
  const alerts = sess.facts.filter(
    (f) => !f.startsWith('[chat-history]') && !/^\[补充\]/.test(f.trim()),
  )

  assert(/已收集\s*1\s*条告警|Collected 1 alert/.test(blob), `count in card: ${blob.slice(0, 220)}`)
  assert(!/价差预警/.test(blob), 'stale 价差 must not appear')
  assert(/档位深度监控/.test(blob), 'new depth alert listed')
  assert(alerts.length === 1, `session alerts=${alerts.length}`)
  assert(alerts[0]!.includes('档位深度监控'), 'only depth kept')
  console.log('PASS gather-fresh-clear-stale')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
