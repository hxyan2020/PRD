/**
 * Warm serverless instance must not serve a stale cached session.
 * Another instance advanced gather → investigate → 补充 round; this instance's
 * in-memory copy is still gather_alerts. Supplement text must be evidence, not
 * the「收到告警」gather card.
 * Run: npx tsx scripts/check-session-cross-instance-fresh.ts
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import { clearSessionDurable, getSession, sessionKey } from '../api/lark/_lib/store.ts'
import { readTmpJson, writeTmpJson } from '../api/lark/_lib/durableJson.ts'
import type { InvestigationState } from '../api/lark/_lib/types.ts'

const chat = 'xinst_chat'
const user = 'xinst_user'
const alert =
  '【档位深度监控】深度告警\n合约: XAU_USD\n侧别: SELL\n当前深度: 157945.20 USD\n告警阈值: <= 2500000 USD\n时间: 2026-11-25 08:27:44'
const fails: string[] = []
const title = (r: any) => (JSON.stringify(r?.card || {}).match(/"content":"([^"]*)"/) || [])[1] || ''
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
let n = 0
const id = () => `xi${++n}_${Date.now()}`

await clearSessionDurable(chat, user)
await handleMessage({
  messageId: id(),
  chatId: chat,
  chatType: 'p2p',
  openId: user,
  messageType: 'text',
  text: alert,
  mentionedBot: true,
  rawContent: JSON.stringify({ text: alert }),
} as any)
const staleGather = JSON.parse(JSON.stringify(getSession(chat, user))) as InvestigationState
if (staleGather.mode !== 'gather_alerts') fails.push(`setup: expected gather, got ${staleGather.mode}`)

await handleCardAction({
  openId: user,
  chatId: chat,
  messageId: id(),
  value: { action: 'start_analysis', chatId: chat, chatType: 'p2p', lang: 'zh-Hans' },
  chatType: 'p2p',
})
const stepId = getSession(chat, user).pathSteps![0]!.id
await handleCardAction({
  openId: user,
  chatId: chat,
  messageId: id(),
  value: { action: 'guide_step_supplement', stepId, chatId: chat, chatType: 'p2p', lang: 'zh-Hans' },
  chatType: 'p2p',
})
const fresh = JSON.parse(JSON.stringify(getSession(chat, user))) as InvestigationState
if (fresh.stepAwaiting !== 'supplement') fails.push(`setup: expected supplement, got ${fresh.stepAwaiting}`)

// "Other instance" owns the newest state in the shared store...
const key = sessionKey(chat, user)
const remote = (readTmpJson<Record<string, InvestigationState>>('sessions-store.json') || {}) as Record<
  string,
  InvestigationState
>
remote[key] = { ...fresh, updatedAt: Date.now() + 50 }
writeTmpJson('sessions-store.json', remote)

// ...while this warm instance still holds the old gather copy in memory.
const live = getSession(chat, user) as unknown as Record<string, unknown>
for (const k of Object.keys(live)) delete live[k]
Object.assign(live, staleGather, { updatedAt: staleGather.updatedAt })

await sleep(1800)

const reply = await handleMessage({
  messageId: id(),
  chatId: chat,
  chatType: 'p2p',
  openId: user,
  messageType: 'text',
  text: '这是一条补充信息',
  mentionedBot: true,
  rawContent: JSON.stringify({ text: '这是一条补充信息' }),
} as any)
const t = title(reply)
if (/收到告警|Alert received/.test(t)) fails.push(`stale gather served: ${t}`)
if (!/收到补充信息|Supplement received/.test(t)) fails.push(`expected 收到补充信息, got ${t}`)

await clearSessionDurable(chat, user)
const afterClear = (readTmpJson<Record<string, InvestigationState>>('sessions-store.json') || {})[key]
if (afterClear && (afterClear.mode !== 'idle' || afterClear.facts.length || afterClear.pathSteps?.length)) {
  fails.push(`clearSessionDurable must not leave the old session in the shared store: mode=${afterClear.mode}`)
}

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok session-cross-instance-fresh', t)
