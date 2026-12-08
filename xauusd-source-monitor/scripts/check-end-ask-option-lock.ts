/**
 * 「结束排查」ask card: 生成报告 / 不生成报告 — only one choice; cannot re-pick the other.
 * Run: npx tsx scripts/check-end-ask-option-lock.ts
 */
import {
  handleMessage,
  handleCardAction,
  endAskOptionLock,
  peekEndAskOptionLock,
} from '../api/lark/_lib/agent.ts'
import { clearSession, getSession } from '../api/lark/_lib/store.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

const fails: string[] = []
const openId = 'smoke_end_ask_lock_user'

const paste = `指数价格源告警：【指数源变更剔除告警】
指数：XAU_USD
触发时间：2026-11-26 00:54:45
原因：报价超时`

function msg(chatId: string, text: string, id: string): IncomingMessage {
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

async function startCase(suffix: string) {
  const chatId = `smoke_end_ask_lock_${suffix}`
  clearSession(chatId, openId)
  await handleMessage(msg(chatId, paste, `m_paste_${suffix}`))
  await handleCardAction({
    openId,
    chatId,
    messageId: `m_start_${suffix}`,
    value: { action: 'start_analysis', chatId, chatType: 'p2p', lang: 'zh-Hans' },
  })
  const sess = getSession(chatId, openId)
  const step0 = sess.pathSteps?.[0]
  if (!step0) throw new Error(`no step0 (${suffix}) mode=${sess.mode}`)
  await handleCardAction({
    openId,
    chatId,
    messageId: `m_end_${suffix}`,
    value: {
      action: 'end_investigation',
      stepId: step0.id,
      incidentId: sess.lastReportId || '',
      chatId,
      chatType: 'p2p',
      lang: 'zh-Hans',
    },
  })
  return { chatId, sess: getSession(chatId, openId) }
}

// --- Case A: 生成报告 first → 不生成报告 / repeat 生成报告 forbidden ---
{
  const started = await startCase('a')
  const chatId = started.chatId
  let sess = started.sess
  if (endAskOptionLock(sess).locked) fails.push('A: pending should not lock')
  if (sess.endAskChoice !== 'pending') fails.push(`A: expect pending, got ${sess.endAskChoice}`)

  const first = await handleCardAction({
    openId,
    chatId,
    messageId: 'm_a_report',
    value: {
      action: 'end_and_report',
      incidentId: sess.lastReportId || '',
      chatId,
      chatType: 'p2p',
      lang: 'zh-Hans',
    },
  })
  const firstBlob = JSON.stringify(first?.card || {})
  if (/结束选项已选过|already used/i.test(firstBlob)) {
    fails.push(`A: first 生成报告 should succeed: ${firstBlob.slice(0, 180)}`)
  }
  sess = getSession(chatId, openId)
  if (!endAskOptionLock(sess).locked || sess.endAskChoice !== 'end_and_report') {
    fails.push(`A: after 生成报告 expect lock end_and_report, got ${sess.endAskChoice}`)
  }

  const peek = await peekEndAskOptionLock({
    openId,
    chatId,
    value: { action: 'end_without_report', lang: 'zh-Hans', chatType: 'p2p' },
  })
  if (!peek.locked) fails.push('A: peek should lock after 生成报告')

  const other = await handleCardAction({
    openId,
    chatId,
    messageId: 'm_a_no',
    value: {
      action: 'end_without_report',
      incidentId: sess.lastReportId || '',
      lang: 'zh-Hans',
    },
  })
  const otherBlob = JSON.stringify(other?.card || {})
  if (!/结束选项已选过|End option already used/i.test(otherBlob)) {
    fails.push(`A: 不生成报告 after 生成报告 should forbid: ${otherBlob.slice(0, 220)}`)
  }

  const redo = await handleCardAction({
    openId,
    chatId,
    messageId: 'm_a_report2',
    value: { action: 'end_and_report', lang: 'zh-Hans' },
  })
  const redoBlob = JSON.stringify(redo?.card || {})
  if (!/结束选项已选过|End option already used/i.test(redoBlob)) {
    fails.push(`A: repeat 生成报告 should forbid: ${redoBlob.slice(0, 220)}`)
  }

  // Re-tapping 结束排查 must not unlock
  const reEnd = await handleCardAction({
    openId,
    chatId,
    messageId: 'm_a_end2',
    value: { action: 'end_investigation', lang: 'zh-Hans' },
  })
  const reEndBlob = JSON.stringify(reEnd?.card || {})
  if (!/结束选项已选过|End option already used/i.test(reEndBlob)) {
    fails.push(`A: end_investigation after choice should forbid: ${reEndBlob.slice(0, 220)}`)
  }
  sess = getSession(chatId, openId)
  if (sess.endAskChoice !== 'end_and_report') {
    fails.push(`A: end_investigation must not reset choice, got ${sess.endAskChoice}`)
  }
  clearSession(chatId, openId)
}

// --- Case B: 不生成报告 first → 生成报告 forbidden; lock survives clearCaseEvidence ---
{
  const started = await startCase('b')
  const chatId = started.chatId
  let sess = started.sess
  const first = await handleCardAction({
    openId,
    chatId,
    messageId: 'm_b_no',
    value: {
      action: 'end_without_report',
      incidentId: sess.lastReportId || '',
      chatId,
      chatType: 'p2p',
      lang: 'zh-Hans',
    },
  })
  const firstBlob = JSON.stringify(first?.card || {})
  if (/结束选项已选过|already used/i.test(firstBlob)) {
    fails.push(`B: first 不生成报告 should succeed: ${firstBlob.slice(0, 180)}`)
  }
  if (!/排查已结束|Investigation ended/i.test(firstBlob)) {
    fails.push(`B: first 不生成报告 should end case: ${firstBlob.slice(0, 180)}`)
  }
  sess = getSession(chatId, openId)
  if (!endAskOptionLock(sess).locked || sess.endAskChoice !== 'end_without_report') {
    fails.push(
      `B: lock must survive clearCaseEvidence, got ${sess.endAskChoice} locked=${endAskOptionLock(sess).locked}`,
    )
  }

  const other = await handleCardAction({
    openId,
    chatId,
    messageId: 'm_b_report',
    value: { action: 'end_and_report', lang: 'zh-Hans' },
  })
  const otherBlob = JSON.stringify(other?.card || {})
  if (!/结束选项已选过|End option already used/i.test(otherBlob)) {
    fails.push(`B: 生成报告 after 不生成报告 should forbid: ${otherBlob.slice(0, 220)}`)
  }

  const peek = await peekEndAskOptionLock({
    openId,
    chatId,
    value: { action: 'end_and_report', lang: 'zh-Hans', chatType: 'p2p' },
  })
  if (!peek.locked) fails.push('B: peek should lock after 不生成报告')
  clearSession(chatId, openId)
}

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok end-ask-option-lock')
