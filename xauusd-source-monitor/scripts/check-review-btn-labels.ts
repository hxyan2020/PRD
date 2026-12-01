/**
 * Review-board open buttons must show the full report name (告警名 · 排查日期).
 * Run: npx tsx scripts/check-review-btn-labels.ts
 */
import {
  REVIEW_OPEN_BTN_MAX,
  reviewOpenButtonLabel,
  truncateBtnLabel,
} from '../api/lark/_lib/cards.ts'
import { reportDisplayTitle, sgtDateKey } from '../api/lark/_lib/parse.ts'

const fails: string[] = []

const invMs = Date.parse('2025-11-25T14:04:00+08:00')
const invDate = sgtDateKey(invMs)

const samples = [
  reportDisplayTitle({
    title: '【指数源变更剔除告警】',
    facts: ['指数价格源告警：【指数源变更剔除告警】\n触发时间：2025-11-25 00:54:45'],
    createdAt: invMs,
    lang: 'zh-Hans',
  }),
  reportDisplayTitle({
    title: '【档位深度监控】深度异常持续超阈',
    facts: ['【档位深度监控】深度告警'],
    createdAt: invMs,
    lang: 'zh-Hans',
  }),
  reportDisplayTitle({
    title: '【价差预警监控】买一卖一偏离扩大',
    facts: ['【价差预警监控】买一与卖一价差'],
    createdAt: invMs,
    lang: 'zh-Hans',
  }),
  reportDisplayTitle({
    title: 'IDX-01 excluded, Mark vs Index gap',
    facts: ['IDX-01 excluded, Mark vs Index gap'],
    createdAt: invMs,
    lang: 'en',
  }),
  reportDisplayTitle({
    title: 'Mark vs Index 55bps Funding spike',
    facts: ['Mark vs Index 55bps Funding spike'],
    createdAt: invMs,
    lang: 'zh-Hans',
  }),
]

for (let i = 0; i < samples.length; i++) {
  const title = samples[i]!
  const label = reviewOpenButtonLabel(`${i + 1}. 🟢`, title)
  const chars = [...label].length
  if (chars > REVIEW_OPEN_BTN_MAX) {
    fails.push(`over budget (${chars}>${REVIEW_OPEN_BTN_MAX}): ${label}`)
  }
  if (/查看完整|Open full/.test(label)) {
    fails.push(`legacy prefix leaked: ${label}`)
  }
  // Full report name (including · YYYY-MM-DD) must appear on the button.
  if (!label.includes(title)) {
    fails.push(`full title missing in "${label}" (want ${title})`)
  }
  if (!label.includes(`· ${invDate}`)) {
    fails.push(`investigation date missing in "${label}"`)
  }
  console.log(`OK ${chars}c  ${label}`)
}

// Extremely long name: still keep the date suffix visible
const longName = `【${'超长告警名称持续监控异常'.repeat(8)}】· ${invDate}`
const long = reviewOpenButtonLabel('8. 🔴', longName)
if (![...long].length || [...long].length > REVIEW_OPEN_BTN_MAX) {
  fails.push(`long title length ${[...long].length}`)
}
if (!long.includes(`· ${invDate}`)) {
  fails.push(`long title dropped date: ${long}`)
}
if (!long.startsWith('8. 🔴 · 【')) {
  fails.push(`long title shape: ${long}`)
}
console.log(`OK long  ${long}`)

// Legacy helper still works
const legacy = truncateBtnLabel('1. 🟢', 'short', REVIEW_OPEN_BTN_MAX)
if (legacy !== '1. 🟢 · short') fails.push(`legacy helper: ${legacy}`)

console.log(fails.length ? `FAIL ${fails.length}\n${fails.join('\n')}` : 'REVIEW_BTN_LABELS_OK')
process.exit(fails.length ? 1 : 0)
