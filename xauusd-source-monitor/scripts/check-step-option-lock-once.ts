/**
 * After picking one option on a step, further options on that step are forbidden.
 * Run: npx tsx scripts/check-step-option-lock-once.ts
 */
import {
  handleMessage,
  handleCardAction,
  guideStepOptionLock,
  peekGuideStepOptionLock,
} from '../api/lark/_lib/agent.ts'
import { clearSession, getSession } from '../api/lark/_lib/store.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

const fails: string[] = []
const chatId = 'smoke_step_lock_chat'
const openId = 'smoke_step_lock_user'

const paste = `指数价格源告警：【指数源变更剔除告警】
指数：XAU_USD
触发时间：2026-11-26 00:54:45
原因：报价超时`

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
await handleCardAction({
  openId,
  chatId,
  messageId: 'm_start',
  value: { action: 'start_analysis', chatId, chatType: 'p2p', lang: 'zh-Hans' },
})
let sess = getSession(chatId, openId)
const step0 = sess.pathSteps?.[0]
if (!step0) {
  console.error('FAIL no step0')
  process.exit(1)
}
if (guideStepOptionLock(sess, step0.id).locked) {
  fails.push('fresh step should not be locked')
}

const done = await handleCardAction({
  openId,
  chatId,
  messageId: 'm_done',
  value: {
    action: 'guide_step_done',
    stepId: step0.id,
    incidentId: sess.lastReportId || '',
    chatId,
    chatType: 'p2p',
    lang: 'zh-Hans',
  },
})
const doneBlob = JSON.stringify(done?.card || {})
if (/本步已选过|already used/i.test(doneBlob)) {
  fails.push('first Done should succeed')
}
sess = getSession(chatId, openId)
if (!guideStepOptionLock(sess, step0.id).locked) {
  fails.push('step0 should lock after Done')
}

const redoDone = await handleCardAction({
  openId,
  chatId,
  messageId: 'm_done2',
  value: {
    action: 'guide_step_done',
    stepId: step0.id,
    incidentId: sess.lastReportId || '',
    lang: 'zh-Hans',
  },
})
const redoBlob = JSON.stringify(redoDone?.card || {})
if (!/本步已选过操作|Step option already used/i.test(redoBlob)) {
  fails.push(`second Done should forbid: ${redoBlob.slice(0, 200)}`)
}

const redoSkip = await handleCardAction({
  openId,
  chatId,
  messageId: 'm_skip',
  value: {
    action: 'guide_step_skip',
    stepId: step0.id,
    incidentId: sess.lastReportId || '',
    lang: 'zh-Hans',
  },
})
const skipBlob = JSON.stringify(redoSkip?.card || {})
if (!/本步已选过操作|Step option already used/i.test(skipBlob)) {
  fails.push(`Skip after Done should forbid: ${skipBlob.slice(0, 200)}`)
}

// Fresh case: supplement then try Done on same step
clearSession(chatId, openId)
await handleMessage(msg(paste, 'm_paste2'))
await handleCardAction({
  openId,
  chatId,
  messageId: 'm_start2',
  value: { action: 'start_analysis', chatId, chatType: 'p2p', lang: 'zh-Hans' },
})
sess = getSession(chatId, openId)
const s0 = sess.pathSteps?.[0]
if (!s0) fails.push('no step for supplement case')
else {
  await handleCardAction({
    openId,
    chatId,
    messageId: 'm_supp',
    value: {
      action: 'guide_step_supplement',
      stepId: s0.id,
      incidentId: sess.lastReportId || '',
      lang: 'zh-Hans',
    },
  })
  sess = getSession(chatId, openId)
  const lock = guideStepOptionLock(sess, s0.id)
  if (!lock.locked || lock.reason !== 'awaiting') {
    fails.push(`after supplement expect awaiting lock, got ${JSON.stringify(lock)}`)
  }
  const peek = await peekGuideStepOptionLock({
    openId,
    chatId,
    value: {
      action: 'guide_step_done',
      stepId: s0.id,
      lang: 'zh-Hans',
      chatType: 'p2p',
    },
  })
  if (!peek.locked) fails.push('peek should lock after supplement')
  const reSupp = await handleCardAction({
    openId,
    chatId,
    messageId: 'm_supp_again',
    value: {
      action: 'guide_step_supplement',
      stepId: s0.id,
      incidentId: sess.lastReportId || '',
      lang: 'zh-Hans',
    },
  })
  const reSuppBlob = JSON.stringify(reSupp?.card || {})
  if (/本步已选过操作|already used/i.test(reSuppBlob) || !/请补充信息|补充/.test(reSuppBlob)) {
    fails.push(`re-tap 补充 while supplement open should re-show prompt: ${reSuppBlob.slice(0, 160)}`)
  }
  const blockedDone = await handleCardAction({
    openId,
    chatId,
    messageId: 'm_done_while_supp',
    value: {
      action: 'guide_step_done',
      stepId: s0.id,
      lang: 'zh-Hans',
    },
  })
  const bBlob = JSON.stringify(blockedDone?.card || {})
  if (!/本步已选过操作|already used|等待你的回复|in progress/i.test(bBlob)) {
    fails.push(`Done while supplement awaiting should forbid: ${bBlob.slice(0, 220)}`)
  }
  // cancel_await unlocks
  await handleCardAction({
    openId,
    chatId,
    messageId: 'm_cancel',
    value: {
      action: 'guide_step_cancel_await',
      stepId: s0.id,
      lang: 'zh-Hans',
    },
  })
  sess = getSession(chatId, openId)
  if (guideStepOptionLock(sess, s0.id).locked) {
    fails.push('cancel_await should unlock step options')
  }
}

clearSession(chatId, openId)

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok step-option-lock-once')
