/**
 * After 排查已结束, pasting one new alert must show 已收集 1 条 — never keep the
 * previous case's alerts.
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import { clearSessionDurable, getSession, saveSession } from '../api/lark/_lib/store.ts'

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg)
}

async function main() {
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  const chat = `end_clear_${suffix}`
  const user = `ou_end_clear_${suffix}`
  await clearSessionDurable(chat, user)

  const depth = `【档位深度监控】深度告警
合约：XAU_USD
侧别：SELL
当前深度：52969.23USD
告警阈值：<=250000USD
时间：2026-12-01 14:12:45`
  const db = `DB账户权益预警：净值低于 -1 USD，当前净值 -5462.89 USD。时间：2026-11-30 10:40:02`

  await handleMessage({
    messageId: `p1_${suffix}`,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: depth,
    mentionedBot: true,
    rawContent: JSON.stringify({ text: depth }),
  } as any)
  await handleCardAction({
    openId: user,
    chatId: chat,
    messageId: `p2_${suffix}`,
    value: { action: 'start_analysis', chatId: chat, chatType: 'p2p', lang: 'zh-Hans' },
  })
  let sess = getSession(chat, user)
  assert(sess.mode === 'investigate', `mode=${sess.mode}`)
  await handleCardAction({
    openId: user,
    chatId: chat,
    messageId: `p3_${suffix}`,
    value: {
      action: 'end_without_report',
      incidentId: sess.lastReportId || '',
      chatId: chat,
      chatType: 'p2p',
    },
  })
  sess = getSession(chat, user)
  assert(sess.mode === 'idle', `after end mode=${sess.mode}`)
  assert(
    !sess.facts.some((f) => !f.startsWith('[chat-history]')),
    `facts should be cleared on end: ${JSON.stringify(sess.facts)}`,
  )

  const pasted = await handleMessage({
    messageId: `p4_${suffix}`,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text: db,
    mentionedBot: true,
    rawContent: JSON.stringify({ text: db }),
  } as any)
  const blob = JSON.stringify(pasted?.card || '')
  sess = getSession(chat, user)
  assert(/已收集\s*1\s*条告警|Collected 1 alert/.test(blob), `card count: ${blob.slice(0, 240)}`)
  assert(!/档位深度|深度告警/.test(blob), 'old depth alert must not appear')
  assert(/DB|权益|净值/.test(blob), 'new DB alert listed')
  assert(sess.facts.filter((f) => !f.startsWith('[chat-history]')).length === 1, 'one fact')

  // Durable race: gather_alerts + old fact + end marker still forces fresh wipe.
  const chat2 = `end_race_${suffix}`
  const user2 = `ou_end_race_${suffix}`
  await clearSessionDurable(chat2, user2)
  const race = getSession(chat2, user2)
  race.mode = 'gather_alerts'
  race.preferredLang = 'zh-Hans'
  race.facts = [depth]
  race.interactions = [
    { role: 'user', kind: 'evidence', text: depth.slice(0, 200), at: Date.now() - 1000 },
    { role: 'user', kind: 'command', text: 'end_without_report', at: Date.now() },
  ]
  saveSession(chat2, user2, race)
  const raced = await handleMessage({
    messageId: `r1_${suffix}`,
    chatId: chat2,
    chatType: 'p2p',
    openId: user2,
    messageType: 'text',
    text: db,
    mentionedBot: true,
    rawContent: JSON.stringify({ text: db }),
  } as any)
  const rBlob = JSON.stringify(raced?.card || '')
  assert(/已收集\s*1\s*条告警|Collected 1 alert/.test(rBlob), `race card: ${rBlob.slice(0, 240)}`)
  assert(!/档位深度|深度告警/.test(rBlob), 'race: old depth gone')
  console.log('PASS end-clear-gather-facts')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
