/**
 * Multi-alert gather must keep every alert through overview (no slice(0,3) drop)
 * and button stash must pack more than 8 when titles are short.
 * Run: npx tsx scripts/check-unlimited-gather-alerts.ts
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import { clearSession, getSession } from '../api/lark/_lib/store.ts'
import {
  alertGatherCard,
  packAlertsForButtonStash,
} from '../api/lark/_lib/cards.ts'
import { splitGatherAlerts } from '../api/lark/_lib/scope.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

const fails: string[] = []

const titles = [
  '指数源变更剔除告警',
  '指数价格线性过渡开始',
  '指数源变更恢复告警',
  '指数价格线性过渡结束',
]

const paste = `Group chat history
${titles
  .map(
    (t, i) => `指数价格源告警：【${t}】
指数：XAU_USD
触发时间：2026-11-26 00:54:${String(45 + i * 15).padStart(2, '0')}`,
  )
  .join('\n')}`

const parts = splitGatherAlerts(paste)
if (parts.length !== 4) fails.push(`split got ${parts.length} want 4`)

const chatId = 'smoke_unlimited_alerts'
const openId = 'smoke_unlimited_user'
clearSession(chatId, openId)

const msg: IncomingMessage = {
  messageId: 'm_paste4',
  chatId,
  chatType: 'p2p',
  openId,
  messageType: 'text',
  text: paste,
  mentionedBot: true,
  rawContent: JSON.stringify({ text: paste }),
}
const gather = await handleMessage(msg)
const sess1 = getSession(chatId, openId)
const alerts = sess1.facts.filter((f) => !f.startsWith('[chat-history]'))
if (alerts.length !== 4) fails.push(`facts=${alerts.length} want 4`)

const gatherBlob = JSON.stringify(gather?.card || {})
if (!/已收集 4 条|Collected 4/i.test(gatherBlob)) {
  fails.push(`gather count: ${gatherBlob.slice(0, 160)}`)
}
for (const t of titles) {
  if (!gatherBlob.includes(t) && !alerts.some((a) => a.includes(t))) {
    fails.push(`gather missing ${t}`)
  }
}

const card = alertGatherCard({
  lang: 'zh-Hans',
  alerts,
  chatId,
  chatType: 'p2p',
})
const stashed = (card.elements as { actions?: { value?: { alerts?: string[] } }[] }[])
  ?.flatMap((e) => e.actions || [])
  .map((a) => a.value?.alerts)
  .find(Boolean)
if (!stashed || stashed.length < 4) {
  fails.push(`button stash=${stashed?.length || 0} want >=4`)
}

const start = await handleCardAction({
  openId,
  chatId,
  messageId: 'm_start4',
  value: {
    action: 'start_analysis',
    chatId,
    chatType: 'p2p',
    lang: 'zh-Hans',
    alerts: stashed,
  },
})
function walkMd(o: unknown, out: string[] = []): string[] {
  if (!o || typeof o !== 'object') return out
  if (Array.isArray(o)) {
    for (const x of o) walkMd(x, out)
    return out
  }
  const rec = o as Record<string, unknown>
  if (rec.tag === 'lark_md' && typeof rec.content === 'string') out.push(rec.content)
  for (const v of Object.values(rec)) walkMd(v, out)
  return out
}
const overview = walkMd(start).join('\n')
if (!/已摄入事实／证据[：:].{0,8}\*\*4\*\*|Facts ingested[.:].{0,8}\*\*4\*\*/.test(overview)) {
  fails.push(`overview count missing 4: ${overview.slice(0, 280)}`)
}
for (const t of titles) {
  if (!overview.includes(t)) {
    fails.push(`overview missing alert title ${t} (slice(0,3) regression?)`)
  }
}
if (!/1\.\s*.*指数源变更剔除告警[\s\S]*2\.\s*.*指数价格线性过渡开始[\s\S]*3\.\s*.*指数源变更恢复告警[\s\S]*4\.\s*.*指数价格线性过渡结束/.test(overview)) {
  fails.push('overview evidence block must list all 4 alerts in order')
}

// Pack many short titles — must not hard-cap at 8.
const many = Array.from({ length: 12 }, (_, i) => `指数价格源告警：【批量告警${i + 1}】指数：XAU_USD`)
const packed = packAlertsForButtonStash(many)
if (packed.length < 12) {
  fails.push(`packAlertsForButtonStash got ${packed.length} for 12 short alerts (want 12)`)
}
if (JSON.stringify(packed).length > 800) {
  fails.push(`packed JSON too large ${JSON.stringify(packed).length}`)
}

const manyCard = alertGatherCard({ lang: 'zh-Hans', alerts: many, chatId, chatType: 'p2p' })
const manyBlob = JSON.stringify(manyCard)
if (!/已收集 12 条|Collected 12/i.test(manyBlob)) {
  fails.push('gather card should list all 12')
}
for (let i = 1; i <= 12; i++) {
  if (!manyBlob.includes(`批量告警${i}`)) fails.push(`gather card missing 批量告警${i}`)
}

clearSession(chatId, openId)

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok unlimited-gather-alerts', {
  parts: parts.length,
  facts: alerts.length,
  packed: packed.length,
})
