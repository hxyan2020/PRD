/**
 * Feishu card callback must toast-ack within 3s (error 200341 otherwise).
 * end_investigation must NOT await handleCardAction / sendCard on the hot path.
 * Run: npx tsx scripts/check-end-investigation-toast.ts
 */
import fs from 'node:fs/promises'
import { investigationEndAskReportCard } from '../api/lark/_lib/cards.ts'

const fails: string[] = []
const eventSrc = await fs.readFile(new URL('../api/lark/event.ts', import.meta.url), 'utf8')

if (!eventSrc.includes('200341')) {
  fails.push('event.ts missing 200341 mention')
}

const endBlock = eventSrc.match(
  /if \(actionName === 'end_investigation'\) \{[\s\S]*?(?=\n  \/\/ Step option already used|\n  \/\/ Nudge|\n  if \(actionName === )/,
)
if (!endBlock) {
  fails.push('could not locate end_investigation block')
} else {
  const block = endBlock[0]
  // Hot path before waitUntil must not await handleCardAction / sendCard*
  const beforeWait = block.split(/waitUntil\s*\(/)[0] || block
  if (/await handleCardAction\(/.test(beforeWait)) {
    fails.push('end_investigation awaits handleCardAction before waitUntil (200341 risk)')
  }
  if (/await sendCardToChat\(/.test(beforeWait) || /await sendCardToOpenId\(/.test(beforeWait)) {
    fails.push('end_investigation awaits sendCard on hot path (200341 risk)')
  }
  if (!/waitUntil\s*\(/.test(block)) {
    fails.push('end_investigation missing waitUntil for durable work')
  }
  if (!/toast_ack|investigationActionToast\('end_investigation'/.test(block)) {
    fails.push('end_investigation missing toast ack return')
  }
  if (!/investigationEndAskReportCard/.test(block)) {
    fails.push('end_investigation should build ask-report card sync')
  }
  if (!/wrapCallbackCard\(\s*askCard\s*\)/.test(block)) {
    fails.push('end_investigation must wrap askCard (avoid Feishu 200672)')
  }
  if (/sendCardToChat|sendCardToOpenId|updateCardByCallbackToken|dispatchReply/.test(block)) {
    fails.push('end_investigation posts a second card after the response (duplicate prompt)')
  }
  if (/card:\s*askCard\b/.test(block) && !/wrapCallbackCard\(\s*askCard\s*\)/.test(block)) {
    fails.push('end_investigation returns bare askCard (200672)')
  }
}
if (/deferDedupe/.test(eventSrc)) {
  fails.push('end_investigation still defers the claim, so a retry returns another card')
}
if (!/action \|\| ''\) === 'end_investigation'/.test(eventSrc)) {
  fails.push('end_investigation is not claimed before the response')
}

// Card build itself must be sync + fast
const t0 = Date.now()
const card = investigationEndAskReportCard({
  lang: 'zh-Hans',
  incidentId: 'inc_x',
  stepId: 's1',
  chatId: 'oc_x',
  chatType: 'p2p',
})
const elapsed = Date.now() - t0
const blob = JSON.stringify(card)
if (!blob.includes('end_and_report') || !blob.includes('end_without_report')) {
  fails.push('ask-report card missing generate / no-report actions')
}
if (!blob.includes('生成报告')) fails.push('missing 生成报告 label')
if (elapsed > 50) fails.push(`ask-report card build too slow: ${elapsed}ms`)

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok end-investigation-toast-under-3s', { elapsed })
