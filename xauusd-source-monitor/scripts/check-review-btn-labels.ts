/**
 * Ensure review-board open buttons keep distinctive title text visible.
 * Run: npx tsx scripts/check-review-btn-labels.ts
 */
import { REVIEW_OPEN_BTN_MAX, truncateBtnLabel } from '../api/lark/_lib/cards.ts'

const fails: string[] = []

const samples = [
  '[chat-history] [user] pasted funding alert dump',
  '【档位深度监控】深度异常持续超阈',
  '【价差预警监控】买一卖一偏离扩大',
  'IDX-01 excluded, Mark vs Index gap',
  'Mark vs Index 55bps Funding spike',
]

for (let i = 0; i < samples.length; i++) {
  const label = truncateBtnLabel(`${i + 1}. 🟢`, samples[i]!, REVIEW_OPEN_BTN_MAX)
  const chars = [...label].length
  if (chars > REVIEW_OPEN_BTN_MAX) {
    fails.push(`over budget (${chars}>${REVIEW_OPEN_BTN_MAX}): ${label}`)
  }
  if (/查看完整|Open full/.test(label)) {
    fails.push(`legacy prefix leaked: ${label}`)
  }
  // Distinctive head of title must survive (not eaten by a long verb prefix)
  const head = samples[i]!.slice(0, 8)
  if (!label.includes(head.slice(0, 6))) {
    fails.push(`title head missing in "${label}" (want ~${head})`)
  }
  console.log(`OK ${chars}c  ${label}`)
}

// Long title still starts with the alert name
const long = truncateBtnLabel(
  '7. 🔴',
  'Mark vs Index 55bps Funding spike after weekend reopen and LP skew',
  REVIEW_OPEN_BTN_MAX,
)
if (!long.startsWith('7. 🔴 · Mark vs Index')) {
  fails.push(`long title shape: ${long}`)
}
if (![...long].length || [...long].length > REVIEW_OPEN_BTN_MAX) {
  fails.push(`long title length ${[...long].length}`)
}
console.log(`OK long  ${long}`)

console.log(fails.length ? `FAIL ${fails.length}\n${fails.join('\n')}` : 'REVIEW_BTN_LABELS_OK')
process.exit(fails.length ? 1 : 0)
