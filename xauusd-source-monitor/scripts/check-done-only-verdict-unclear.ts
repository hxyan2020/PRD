/**
 * Done-only click-through (no evidence) → recommend 尚不明确, not 有风险 —
 * even when severity is P0/P1.
 * Run: npx tsx scripts/check-done-only-verdict-unclear.ts
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import {
  hasOperatorStepEvidence,
  suggestRiskVerdict,
} from '../api/lark/_lib/riskVerdict.ts'
import { clearSession, getSession } from '../api/lark/_lib/store.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

const fails: string[] = []

if (suggestRiskVerdict('P1', { hasOperatorEvidence: false }) !== 'unclear') {
  fails.push('P1 without evidence should be unclear')
}
if (suggestRiskVerdict('P0', { hasOperatorEvidence: false }) !== 'unclear') {
  fails.push('P0 without evidence should be unclear')
}
if (suggestRiskVerdict('P1', { hasOperatorEvidence: true }) !== 'at_risk') {
  fails.push('P1 with evidence should stay at_risk')
}
if (suggestRiskVerdict('P1') !== 'at_risk') {
  fails.push('P1 default (no opts) should stay at_risk for back-compat')
}

const chatId = 'smoke_done_only_verdict'
const openId = 'smoke_done_only_user'
// High-severity-ish alert paste (Mark deviation) — often P1.
const paste = `investigate Alert: XAUUSD Mark vs Index deviation 55bps, Funding spike, Bid1 Ask1 Spread`

function msg(text: string, id: string): IncomingMessage {
  return {
    messageId: id,
    chatId,
    chatType: 'p2p',
    openId,
    messageType: 'text',
    text,
    mentionedBot: true,
    rawContent: JSON.stringify({ text }),
  }
}

clearSession(chatId, openId)
await handleMessage(msg(paste, 'm_paste'))
let sess = getSession(chatId, openId)
// If gather mode, start analysis
if (sess.mode === 'gather_alerts' || !(sess.pathSteps?.length)) {
  await handleCardAction({
    openId,
    chatId,
    messageId: 'm_start',
    value: { action: 'start_analysis', chatId, chatType: 'p2p', lang: 'zh-Hans' },
  })
}
sess = getSession(chatId, openId)
if (!(sess.pathSteps?.length)) {
  // Direct investigate may already have path
  fails.push(`no path steps mode=${sess.mode}`)
}

let lastBlob = ''
for (let n = 0; n < 30; n++) {
  sess = getSession(chatId, openId)
  const pending = (sess.pathSteps || []).find((s) => s.status === 'pending')
  if (!pending) break
  const r = await handleCardAction({
    openId,
    chatId,
    messageId: `m_done_${n}`,
    value: {
      action: 'guide_step_done',
      stepId: pending.id,
      incidentId: sess.lastReportId || '',
      lang: 'zh-Hans',
    },
  })
  lastBlob = JSON.stringify(r?.card || {})
}

sess = getSession(chatId, openId)
if (hasOperatorStepEvidence(sess)) {
  fails.push(
    `Done-only should not count as evidence; kinds=${(sess.interactions || []).map((i) => i.kind).join(',')}`,
  )
}

// Force severity P1 on session for the recommendation assertion if needed —
// the complete card already returned on last Done.
if (!/排查链路已走完|path complete/i.test(lastBlob)) {
  fails.push(`expected path-complete card, got ${lastBlob.slice(0, 200)}`)
} else {
  const recLine =
    lastBlob.match(/助手推荐判定[：:][^"\\]{0,120}/)?.[0] ||
    lastBlob.match(/Assistant recommends[：:][^"\\]{0,120}/)?.[0] ||
    ''
  if (!/尚不明确|Unclear|尚不明確/.test(recLine || lastBlob)) {
    fails.push(`complete should recommend unclear: ${recLine || lastBlob.slice(0, 280)}`)
  }
  if (/有风险|At risk|有風險/.test(recLine) && !/尚不明确|Unclear|尚不明確/.test(recLine)) {
    fails.push(`recommended at_risk on Done-only: ${recLine}`)
  }
  if (!/未补充证据|未補充證據|no evidence/i.test(lastBlob)) {
    fails.push('reason should mention no evidence')
  }
}

// With real supplement evidence + P1 → at_risk still allowed
clearSession(chatId, openId)
await handleMessage(msg(paste, 'm_paste2'))
sess = getSession(chatId, openId)
if (sess.mode === 'gather_alerts' || !(sess.pathSteps?.length)) {
  await handleCardAction({
    openId,
    chatId,
    messageId: 'm_start2',
    value: { action: 'start_analysis', chatId, chatType: 'p2p', lang: 'zh-Hans' },
  })
}
sess = getSession(chatId, openId)
const s0 = sess.pathSteps?.[0]
if (s0) {
  await handleCardAction({
    openId,
    chatId,
    messageId: 'm_supp',
    value: { action: 'guide_step_supplement', stepId: s0.id, lang: 'zh-Hans' },
  })
  await handleMessage(msg('前端核对 Index/Mark 与告警一致，偏差已回落', 'm_ev'))
  sess = getSession(chatId, openId)
  if (!hasOperatorStepEvidence(sess)) {
    fails.push('supplement paste should count as evidence')
  }
}

clearSession(chatId, openId)
if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok done-only-verdict-unclear', {
  sev: sess.lastSeverity,
})
