/**
 * Report names are the alert name, never a reading inside the alert (【10】, 【-1 USD】).
 * Run: npx tsx scripts/check-report-name-not-value.ts
 */
import {
  alertReportTitle,
  extractAlertNameFromText,
  isValueLikeAlertName,
  reportDisplayTitle,
} from '../api/lark/_lib/parse.ts'
import { sgtDateKey } from '../api/lark/_lib/parse.ts'

const fails: string[] = []
const ms = Date.parse('2026-12-02T12:00:00+08:00')
const date = sgtDateKey(ms)

const cases: { text: string; want: string }[] = [
  {
    text: 'DB账户长时间持仓预警 当前持仓时间已超过【10】分钟',
    want: 'DB账户长时间持仓预警',
  },
  {
    text: 'DB账户权益预警：净值低于【-1 USD】，当前净值 -5462.89 USD。时间：2026-11-30 10:40:02',
    want: 'DB账户权益预警',
  },
  {
    text: '【10】\n【档位深度监控】深度告警\n合约: XAU_USD',
    want: '档位深度监控',
  },
  {
    text: '指数价格源告警：【指数源变更剔除告警】\n指数：XAU_USD',
    want: '指数源变更剔除告警',
  },
]

for (const c of cases) {
  const got = extractAlertNameFromText(c.text)
  if (got !== c.want) fails.push(`name(${c.text.slice(0, 20)}…)=${got} want=${c.want}`)
}

for (const v of ['10', '-1 USD', '3607.5', '+12bps', '-5462.89 USD']) {
  if (!isValueLikeAlertName(v)) fails.push(`value not rejected: ${v}`)
}
for (const n of ['档位深度监控', '价差预警监控', 'Mark vs Index 55bps']) {
  if (isValueLikeAlertName(n)) fails.push(`name wrongly rejected: ${n}`)
}

const titleFromValueOnly = alertReportTitle(['【-1 USD】'], { fallbackMs: ms, lang: 'zh-Hans' })
if (titleFromValueOnly !== `【未命名告警】· ${date}`) {
  fails.push(`value-only title=${titleFromValueOnly}`)
}

const titleWithFacts = alertReportTitle(
  ['DB账户长时间持仓预警 当前持仓时间已超过【10】分钟'],
  { fallbackMs: ms, lang: 'zh-Hans' },
)
if (titleWithFacts !== `【DB账户长时间持仓预警】· ${date}`) {
  fails.push(`facts title=${titleWithFacts}`)
}

const legacyStored = reportDisplayTitle({
  title: '【10】· 2026-12-02',
  facts: ['DB账户长时间持仓预警 当前持仓时间已超过【10】分钟'],
  createdAt: ms,
  lang: 'zh-Hans',
})
if (legacyStored !== `【DB账户长时间持仓预警】· ${date}`) {
  fails.push(`legacy stored title with facts=${legacyStored}`)
}

const legacyValueOnly = reportDisplayTitle({
  title: '【-1 USD】· 2026-12-02',
  createdAt: ms,
  lang: 'zh-Hans',
})
if (/-1 USD|【10】/.test(legacyValueOnly)) {
  fails.push(`legacy value-only title leaked=${legacyValueOnly}`)
}

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok report-name-not-value', { titleWithFacts, legacyStored, legacyValueOnly })
