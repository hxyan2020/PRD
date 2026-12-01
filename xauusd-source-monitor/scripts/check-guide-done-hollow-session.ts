/**
 * guide_step_done must recover the real pathSteps session when the callback
 * hits a hollow mode=investigate session (no pathSteps) — e.g. Yan-only DM
 * open_chat_id while the case lives on another chat key.
 *
 * Run: npx tsx scripts/check-guide-done-hollow-session.ts
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import {
  clearSessionDurable,
  getSession,
  saveSession,
} from '../api/lark/_lib/store.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg)
}

const paste = `指数价格源告警：【指数源变更剔除告警】
指数：XAU_USD
触发时间：2026-11-26 00:54:45
原因：报价超时
指数价格源告警：【指数源变更恢复告警】
指数：XAU_USD
触发时间：2026-11-26 00:55:00`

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

async function main() {
  const suffix = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
  const openId = `ou_hollow_${suffix}`
  const caseChat = `oc_case_${suffix}`
  const yanDm = `oc_yan_dm_${suffix}`

  await clearSessionDurable(caseChat, openId)
  await clearSessionDurable(yanDm, openId)

  await handleMessage(msg(caseChat, openId, paste, `paste_${suffix}`))
  await handleCardAction({
    openId,
    chatId: caseChat,
    messageId: `start_${suffix}`,
    value: {
      action: 'start_analysis',
      chatId: caseChat,
      chatType: 'p2p',
      lang: 'zh-Hans',
    },
    chatType: 'p2p',
  })

  const sess = getSession(caseChat, openId)
  assert((sess.pathSteps?.length || 0) >= 2, `pathSteps=${sess.pathSteps?.length}`)
  assert((sess.pathStepIndex ?? -1) === 0, `idx=${sess.pathStepIndex}`)
  const step0 = sess.pathSteps![0]!

  // Hollow ghost on the Yan-only DM key (callback open_chat_id).
  const ghost = getSession(yanDm, openId)
  ghost.mode = 'investigate'
  ghost.pathSteps = undefined
  ghost.pathStepIndex = undefined
  ghost.facts = []
  ghost.updatedAt = Date.now() + 60_000
  saveSession(yanDm, openId, ghost)

  // A) callback chatId = Yan DM, button stash empty → must recover via findRecent
  const doneA = await handleCardAction({
    openId,
    chatId: yanDm,
    messageId: `done_a_${suffix}`,
    value: {
      action: 'guide_step_done',
      stepId: step0.id,
      incidentId: sess.lastReportId || '',
      lang: 'zh-Hans',
    },
    chatType: 'p2p',
  })
  const blobA = JSON.stringify(doneA?.card || {})
  assert(!/无当前步骤|No current step/.test(blobA), `A 无当前步骤: ${blobA.slice(0, 200)}`)
  assert(
    /排查步骤\s*2\/|Investigation step 2\//.test(blobA),
    `A expected step 2: ${blobA.slice(0, 220)}`,
  )
  assert((getSession(caseChat, openId).pathStepIndex ?? -1) === 1, 'A case idx→1')

  // Reset step 0 for B (mark pending again on a fresh case path).
  await clearSessionDurable(caseChat, openId)
  await clearSessionDurable(yanDm, openId)
  await handleMessage(msg(caseChat, openId, paste, `paste_b_${suffix}`))
  await handleCardAction({
    openId,
    chatId: caseChat,
    messageId: `start_b_${suffix}`,
    value: {
      action: 'start_analysis',
      chatId: caseChat,
      chatType: 'p2p',
      lang: 'zh-Hans',
    },
    chatType: 'p2p',
  })
  const sessB = getSession(caseChat, openId)
  const stepB = sessB.pathSteps![0]!
  const ghostB = getSession(yanDm, openId)
  ghostB.mode = 'investigate'
  ghostB.pathSteps = undefined
  ghostB.updatedAt = Date.now() + 60_000
  saveSession(yanDm, openId, ghostB)

  // B) callback = Yan DM but button stashes the real case chatId → prefer stash
  const doneB = await handleCardAction({
    openId,
    chatId: yanDm,
    messageId: `done_b_${suffix}`,
    value: {
      action: 'guide_step_done',
      stepId: stepB.id,
      incidentId: sessB.lastReportId || '',
      chatId: caseChat,
      chatType: 'p2p',
      lang: 'zh-Hans',
    },
    chatType: 'p2p',
  })
  const blobB = JSON.stringify(doneB?.card || {})
  assert(!/无当前步骤|No current step/.test(blobB), `B 无当前步骤: ${blobB.slice(0, 200)}`)
  assert(
    /排查步骤\s*2\/|Investigation step 2\//.test(blobB),
    `B expected step 2: ${blobB.slice(0, 220)}`,
  )
  assert((getSession(caseChat, openId).pathStepIndex ?? -1) === 1, 'B case idx→1')

  console.log('PASS guide-done-hollow-session')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
