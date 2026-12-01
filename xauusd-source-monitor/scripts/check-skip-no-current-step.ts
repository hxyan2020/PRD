/**
 * guide_step_skip must not return「无当前步骤」when pathSteps exist but
 * pathStepIndex is -1 / stepId missing, or when a newer report_draft shadows recovery.
 *
 * Run: npx tsx scripts/check-skip-no-current-step.ts
 */
import { handleMessage, handleCardAction, resolveGuideStepIndex } from '../api/lark/_lib/agent.ts'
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

async function openCase(caseChat: string, openId: string, suffix: string) {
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
  assert((sess.pathSteps?.length || 0) >= 1, `pathSteps=${sess.pathSteps?.length}`)
  return sess
}

async function main() {
  const suffix = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
  const openId = `ou_skip_${suffix}`
  const caseChat = `oc_skip_case_${suffix}`
  const yanDm = `oc_skip_yan_${suffix}`

  await clearSessionDurable(caseChat, openId)
  await clearSessionDurable(yanDm, openId)

  // --- A) pathStepIndex=-1 + empty stepId must still resolve a pending step ---
  const sessA = await openCase(caseChat, openId, `a_${suffix}`)
  const pending = sessA.pathSteps!.find((s) => s.status === 'pending') || sessA.pathSteps![0]!
  sessA.pathStepIndex = -1
  saveSession(caseChat, openId, sessA)
  const idx = resolveGuideStepIndex(getSession(caseChat, openId), '')
  assert(idx >= 0, `resolveGuideStepIndex empty id → ${idx}`)
  assert(
    getSession(caseChat, openId).pathSteps![idx]!.status === 'pending' || idx === 0,
    'should land on a real step',
  )

  const skipA = await handleCardAction({
    openId,
    chatId: caseChat,
    messageId: `skip_a_${suffix}`,
    value: {
      action: 'guide_step_skip',
      stepId: '', // Feishu sometimes drops / empties
      incidentId: sessA.lastReportId || '',
      chatId: caseChat,
      chatType: 'p2p',
      lang: 'zh-Hans',
    },
    chatType: 'p2p',
  })
  const blobA = JSON.stringify(skipA?.card || {})
  assert(!/无当前步骤|No current step/.test(blobA), `A 无当前步骤: ${blobA.slice(0, 240)}`)
  assert(
    /必做|required|不能直接跳过|cannot skip|排查步骤|Investigation step|已跳过|skipped|Skip|说明|說明/i.test(
      blobA,
    ),
    `A unexpected skip reply: ${blobA.slice(0, 240)}`,
  )

  // --- B) hollow Yan DM + newer report_draft must not block Skip recovery ---
  await clearSessionDurable(caseChat, openId)
  await clearSessionDurable(yanDm, openId)
  const sessB = await openCase(caseChat, openId, `b_${suffix}`)
  const stepB = sessB.pathSteps!.find((s) => s.status === 'pending') || sessB.pathSteps![0]!

  const ghost = getSession(yanDm, openId)
  ghost.mode = 'investigate'
  ghost.pathSteps = undefined
  ghost.pathStepIndex = -1
  ghost.facts = []
  ghost.updatedAt = Date.now() + 30_000
  saveSession(yanDm, openId, ghost)

  // Newer draft without pathSteps — must not win over case pathSteps.
  const draft = getSession(`${caseChat}_draft`, openId)
  draft.mode = 'report_draft'
  draft.pathSteps = undefined
  draft.pathStepIndex = -1
  draft.facts = ['[chat-history] draft']
  draft.updatedAt = Date.now() + 90_000
  saveSession(`${caseChat}_draft`, openId, draft)

  const skipB = await handleCardAction({
    openId,
    chatId: yanDm,
    messageId: `skip_b_${suffix}`,
    value: {
      action: 'guide_step_skip',
      stepId: stepB.id,
      incidentId: sessB.lastReportId || '',
      lang: 'zh-Hans',
    },
    chatType: 'p2p',
  })
  const blobB = JSON.stringify(skipB?.card || {})
  assert(!/无当前步骤|No current step/.test(blobB), `B 无当前步骤: ${blobB.slice(0, 240)}`)
  assert(
    /必做|required|不能直接跳过|cannot skip|排查步骤|Investigation step|已跳过|skipped|Skip|说明|說明/i.test(
      blobB,
    ),
    `B unexpected skip reply: ${blobB.slice(0, 240)}`,
  )

  console.log('PASS skip-no-current-step')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
