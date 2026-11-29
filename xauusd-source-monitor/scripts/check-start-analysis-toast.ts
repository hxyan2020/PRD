/**
 * Feishu card callback must toast-ack within 3s (error 200341 otherwise).
 * start_analysis must NOT await runInvestigation / card sends on the hot path.
 * Run: npx tsx scripts/check-start-analysis-toast.ts
 */
import fs from 'node:fs/promises'

const fails: string[] = []
const eventSrc = await fs.readFile(new URL('../api/lark/event.ts', import.meta.url), 'utf8')
const agentSrc = await fs.readFile(new URL('../api/lark/_lib/agent.ts', import.meta.url), 'utf8')

if (!eventSrc.includes('persistStartAnalysisStash')) {
  fails.push('event.ts missing persistStartAnalysisStash')
}
if (!eventSrc.includes('200341')) {
  fails.push('event.ts missing 200341 comment for start_analysis')
}

// Sync path must not await handleCardAction before toast for start_analysis.
const startBlock = eventSrc.match(
  /if \(actionName === 'start_analysis'\) \{[\s\S]*?(?=\n  \/\/ 「结束排查」|\n  if \(actionName === 'end_investigation'\))/,
)
if (!startBlock) {
  fails.push('could not locate start_analysis block')
} else {
  const block = startBlock[0]
  if (/await handleCardAction\(/.test(block)) {
    fails.push('start_analysis still awaits handleCardAction on hot path (200341 risk)')
  }
  if (!/persistStartAnalysisStash/.test(block)) {
    fails.push('start_analysis block missing persistStartAnalysisStash')
  }
  if (!/Fall through to toast/.test(block)) {
    fails.push('start_analysis should fall through to toast + waitUntil')
  }
}

// Generic path still toast-acks after waitUntil registration
if (!/return res\.status\(200\)\.json\(\{\s*toast: investigationActionToast\(actionName/.test(eventSrc)) {
  fails.push('missing shared toast ack return')
}

if (!agentSrc.includes('export async function persistStartAnalysisStash')) {
  fails.push('agent.ts missing export persistStartAnalysisStash')
}
if (!agentSrc.includes('hydrateStartAnalysisSession')) {
  fails.push('agent.ts missing hydrateStartAnalysisSession')
}

// Runtime: stash button alerts into durable session without investigating
const { persistStartAnalysisStash } = await import('../api/lark/_lib/agent.ts')
const { getSession, clearSession } = await import('../api/lark/_lib/store.ts')

const chatId = `oc_smoke_start_${Date.now()}`
const openId = 'ou_smoke_start_analysis'
const alert = '【档位深度监控】深度告警\n合约: XAU_USD\n告警阈值: <= 2500000'
try {
  clearSession(chatId, openId)
  const t0 = Date.now()
  const stashed = await persistStartAnalysisStash({
    openId,
    chatId,
    messageId: 'om_smoke',
    value: {
      action: 'start_analysis',
      lang: 'en',
      alerts: [alert],
      chatId,
      chatType: 'p2p',
    },
    chatType: 'p2p',
  })
  const elapsed = Date.now() - t0
  if (!stashed.hasAlerts) fails.push('persistStartAnalysisStash.hasAlerts=false')
  // Read in-memory session (avoid durable reload wiping local mem when Blob token missing)
  const session = getSession(stashed.chatId || chatId, openId)
  if (!session.facts.some((f) => f.includes('深度告警') || f.includes('XAU_USD'))) {
    fails.push('session missing stashed alert after persist')
  }
  if (elapsed > 2500) fails.push(`persist too slow for 3s window: ${elapsed}ms`)
  console.log('stash_ok', { elapsed, facts: session.facts.length, mode: session.mode })
} finally {
  clearSession(chatId, openId)
}

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok start-analysis-toast-under-3s')
