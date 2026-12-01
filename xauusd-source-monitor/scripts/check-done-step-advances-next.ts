/**
 * Clicking 已完成此步 on step 1/N must show step 2 — not 排查链路已走完 / skip-ahead.
 * Repro: multi index-source alerts → start analysis → guide_step_done.
 * Run: npx tsx scripts/check-done-step-advances-next.ts
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import { clearSession, getSession } from '../api/lark/_lib/store.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

const fails: string[] = []

function msg(chatId: string, openId: string, text: string, id: string): IncomingMessage {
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

async function runCase(args: {
  name: string
  chatId: string
  openId: string
  paste: string
}) {
  clearSession(args.chatId, args.openId)
  await handleMessage(msg(args.chatId, args.openId, args.paste, `m_paste_${args.name}`))

  await handleCardAction({
    openId: args.openId,
    chatId: args.chatId,
    messageId: `m_start_${args.name}`,
    value: {
      action: 'start_analysis',
      chatId: args.chatId,
      chatType: 'p2p',
      lang: 'zh-Hans',
    },
  })
  let sess = getSession(args.chatId, args.openId)
  const steps = sess.pathSteps || []
  if (steps.length < 2) {
    fails.push(`${args.name}: pathSteps=${steps.length} (want >=2)`)
    clearSession(args.chatId, args.openId)
    return
  }
  if ((sess.pathStepIndex ?? -1) !== 0) {
    fails.push(`${args.name}: pathStepIndex=${sess.pathStepIndex} after start (want 0)`)
  }
  const step0 = steps[0]!

  const done = await handleCardAction({
    openId: args.openId,
    chatId: args.chatId,
    messageId: `m_done_${args.name}`,
    value: {
      action: 'guide_step_done',
      stepId: step0.id,
      incidentId: sess.lastReportId || '',
      chatId: args.chatId,
      chatType: 'p2p',
    },
  })
  const doneBlob = JSON.stringify(done?.card || done || {})
  sess = getSession(args.chatId, args.openId)
  const afterIdx = sess.pathStepIndex ?? -1
  const statuses = (sess.pathSteps || []).map((s) => s.status)

  if (/排查链路已走完|排查鏈路已走完|path complete|Investigation path complete/i.test(doneBlob)) {
    fails.push(`${args.name}: path-complete after step1 done: ${doneBlob.slice(0, 200)}`)
  }
  if (!/排查步骤\s*2\/|Investigation step 2\//i.test(doneBlob)) {
    fails.push(`${args.name}: expected step 2 card, got: ${doneBlob.slice(0, 220)}`)
  }
  if (afterIdx !== 1) {
    fails.push(
      `${args.name}: pathStepIndex=${afterIdx} (want 1); statuses=${statuses.join(',')}; labels=${(sess.pathSteps || []).map((s) => s.label.slice(0, 24)).join(' | ')}`,
    )
  }
  if (sess.pathSteps?.find((s) => s.id === step0.id)?.status !== 'done') {
    fails.push(`${args.name}: step 0 not marked done`)
  }
  // Only the clicked step should flip to done — no silent coverage of the rest.
  const unexpectedlyDone = (sess.pathSteps || [])
    .slice(1)
    .filter((s) => s.status === 'done')
  if (unexpectedlyDone.length) {
    fails.push(
      `${args.name}: extra steps auto-done: ${unexpectedlyDone.map((s) => s.label.slice(0, 40)).join(' | ')}`,
    )
  }

  clearSession(args.chatId, args.openId)
  console.log(`ok ${args.name}`, {
    total: steps.length,
    afterIdx,
    step1: steps[1]?.label.slice(0, 40),
  })
}

const fourAlerts = `Group chat history
指数价格源告警：【指数源变更剔除告警】
指数：XAU_USD
触发时间：2026-11-26 00:54:45
指数价格源告警：【指数价格线性过渡开始】
指数：XAU_USD
触发时间：2026-11-26 00:54:45
窗口：15秒
指数价格源告警：【指数源变更恢复告警】
指数：XAU_USD
触发时间：2026-11-26 00:55:00
指数价格源告警：【指数价格线性过渡结束】
指数：XAU_USD
触发时间：2026-11-26 00:55:15`

const sourceChangeOnly = `指数价格源告警：【指数源变更剔除告警】
指数：XAU_USD
触发时间：2026-11-26 00:54:45
原因：报价超时
指数价格源告警：【指数源变更恢复告警】
指数：XAU_USD
触发时间：2026-11-26 00:55:00`

await runCase({
  name: 'four-linear',
  chatId: 'smoke_done_advance_chat',
  openId: 'smoke_done_advance_user',
  paste: fourAlerts,
})
await runCase({
  name: 'source-change',
  chatId: 'smoke_done_advance_src',
  openId: 'smoke_done_advance_src_user',
  paste: sourceChangeOnly,
})

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok done-step-advances-next')
