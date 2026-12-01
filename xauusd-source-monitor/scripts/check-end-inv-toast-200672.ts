/**
 * end_investigation sync callback must not return a bare card (Feishu 200672).
 * Run: npx tsx scripts/check-end-inv-toast-200672.ts
 */
import fs from 'node:fs/promises'
import { wrapCallbackCard } from '../api/lark/event.ts'
import { investigationEndAskReportCard } from '../api/lark/_lib/cards.ts'

const fails: string[] = []
const eventSrc = await fs.readFile(new URL('../api/lark/event.ts', import.meta.url), 'utf8')

const endBlock = eventSrc.match(
  /if \(actionName === 'end_investigation'\) \{[\s\S]*?(?=\n  \/\/ Step option already used|\n  \/\/ Nudge|\n  if \(actionName === )/,
)
if (!endBlock) {
  fails.push('could not locate end_investigation block')
} else {
  const block = endBlock[0]
  if (/card:\s*askCard\b/.test(block) && !/wrapCallbackCard\(\s*askCard\s*\)/.test(block)) {
    fails.push('end_investigation still returns bare askCard (200672)')
  }
  if (!/wrapCallbackCard\(\s*askCard\s*\)/.test(block)) {
    fails.push('end_investigation must wrap ask-report card for callback response')
  }
  if (!/200672/.test(block)) {
    fails.push('end_investigation block should document 200672')
  }
}

if (!/wrapCallbackCard\(card\)/.test(eventSrc)) {
  fails.push('guide_step_option_locked should wrap callback card too')
}

const ask = investigationEndAskReportCard({
  lang: 'zh-Hans',
  incidentId: 'inc_x',
  stepId: 's1',
  chatId: 'oc_x',
  chatType: 'p2p',
})
const wrapped = wrapCallbackCard(ask)
if (wrapped.type !== 'raw') fails.push(`type=${wrapped.type}`)
if (!wrapped.data || typeof wrapped.data !== 'object') fails.push('missing data')
if (!JSON.stringify(wrapped.data).includes('end_and_report')) {
  fails.push('wrapped data missing end_and_report')
}
// Bare shape must NOT be what we return at top-level as `card`
if ('header' in wrapped && !('data' in wrapped)) fails.push('looks bare')

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('PASS end-inv-toast-200672')
