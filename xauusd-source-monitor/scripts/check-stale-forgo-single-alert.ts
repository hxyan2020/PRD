/**
 * A 排查 forgo on one instance must not leave a stale gather copy on another.
 * Pasting one new alert afterwards must show 1 alert, not the old one + the new one.
 * Run: npx tsx scripts/check-stale-forgo-single-alert.ts
 */
import { handleMessage } from '../api/lark/_lib/agent.ts'
import { clearSessionDurable, getSession, sessionKey } from '../api/lark/_lib/store.ts'
import { readTmpJson } from '../api/lark/_lib/durableJson.ts'
import type { InvestigationState } from '../api/lark/_lib/types.ts'

const chat = 'stale_forgo_chat'
const user = 'stale_forgo_user'
const alertOld =
  '【无交易监控】超时未成交\n合约：XAU_USD\n告警类型：超时未成交\n无交易时长：30秒\n告警阈值：>=30秒\n最近成交时间：2026-11-20 09:41:00\n告警时间：2026-11-20 09:41:31'
const alertNew =
  '【无交易监控】超时未成交\n合约：XAU_USD\n告警类型：超时未成交\n无交易时长：45秒\n告警阈值：>=30秒\n最近成交时间：2026-11-20 09:42:00\n告警时间：2026-11-20 09:42:31'
const fails: string[] = []
let n = 0
const id = () => `sf${++n}_${Date.now()}`
const alertsOf = () => getSession(chat, user).facts.filter((f) => !f.startsWith('[chat-history]'))
const say = (text: string) =>
  handleMessage({ messageId: id(), chatId: chat, chatType: 'p2p', openId: user, messageType: 'text', text, mentionedBot: true, rawContent: JSON.stringify({ text }) } as any)

await clearSessionDurable(chat, user)
await say(alertOld)
const stale = JSON.parse(JSON.stringify(getSession(chat, user))) as InvestigationState
if (stale.mode !== 'gather_alerts') fails.push(`setup: expected gather, got ${stale.mode}`)

// Instance X forgoes the old case with 排查.
await say('排查')
const shared = (readTmpJson<Record<string, InvestigationState>>('sessions-store.json') || {}) as Record<string, InvestigationState>
if (shared[sessionKey(chat, user)]?.facts?.some((f) => !f.startsWith('[chat-history]'))) {
  fails.push('shared store still holds the forgone case facts')
}

// Instance Y still holds the pre-排查 copy in memory and gets the new alert immediately.
const live = getSession(chat, user) as unknown as Record<string, unknown>
for (const k of Object.keys(live)) delete live[k]
Object.assign(live, stale)

const reply = await say(alertNew)
const alerts = alertsOf()
if (alerts.length !== 1) fails.push(`new alert shows ${alerts.length} items (want 1): ${JSON.stringify(alerts.map((a) => a.slice(0, 24)))}`)
if (alerts.some((a) => a.includes('09:41:31'))) fails.push('forgone alert leaked into the new gather')
if (!/45秒/.test(alerts.join('\n'))) fails.push('new alert missing from gather')
void reply

await clearSessionDurable(chat, user)

if (fails.length) {
  console.error('STALE_FORGO_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('STALE_FORGO_OK', { alerts: alerts.length })
