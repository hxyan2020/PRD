/**
 * Oscillation status/alert cards keep a blank line between sections.
 * Run: npx tsx scripts/check-osc-status-section-gap.ts
 */
import {
  buildOscillationAlertCard,
  buildOscillationStatusCard,
  type OscillationSnapshot,
} from '../api/lark/_lib/oscillationAlert.ts'

const fails: string[] = []

const snap: OscillationSnapshot = {
  at: Date.now(),
  last: 3611.35,
  oi: 112758,
  volRecentPct: 0.411,
  volMeanPct: 0.548,
  volRatio: 0.75,
  fundingPct: 0.0074,
  fundingMeanAbsPct: 0.0027,
  fundingRatio: 2.72,
  newsHeadline: 'India growth 7.9%',
  newsUrl: 'https://example.com/news',
  triggers: ['breaking_news'],
  venue: 'binance',
  symbol: 'XAUUSDT',
}

function md(card: Record<string, unknown>): string {
  const els = (card.elements || []) as Array<{ text?: { content?: string } }>
  return String(els[0]?.text?.content || '')
}

const status = md(buildOscillationStatusCard(snap, 'zh-Hans'))
for (const pair of [
  ['结论', '触发机制'],
  ['触发机制', '此刻读数'],
  ['此刻读数', '数据源'],
] as const) {
  const [a, b] = pair
  const ia = status.indexOf(a)
  const ib = status.indexOf(b)
  if (ia < 0 || ib < 0 || ib <= ia) {
    fails.push(`missing section order ${a}→${b}`)
    continue
  }
  const between = status.slice(ia, ib)
  if (!/\n\n📌|\n\n📊|\n\n🔗/.test(between + status.slice(ib, ib + 4))) {
    // Require blank line immediately before next section header
    const beforeHeader = status.slice(Math.max(0, ib - 4), ib + 2)
    if (!beforeHeader.includes('\n\n')) {
      fails.push(`no blank line before ${b}: ${JSON.stringify(beforeHeader)}`)
    }
  }
}

if (!status.includes('\n\n📌 **触发机制**')) {
  fails.push('status missing blank line before 触发机制')
}
if (!status.includes('\n\n📊 **此刻读数**')) {
  fails.push('status missing blank line before 此刻读数')
}
if (!status.includes('\n\n🔗 **数据源**')) {
  fails.push('status missing blank line before 数据源')
}

const alert = md(
  buildOscillationAlertCard(
    { ...snap, triggers: ['vol_spike', 'breaking_news'], demo: true },
    'ou_test',
    'zh-Hans',
  ),
)
if (!alert.includes('\n\n• **标的：**') && !alert.includes('\n\n• ')) {
  // title block then instrument block
  if (!/\n\n• /.test(alert)) fails.push('alert missing blank between sections')
}
if (!alert.includes('\n\n🔗 **数据源**')) {
  fails.push('alert missing blank line before 数据源')
}

// Guard regression: filter(Boolean) must not reappear on these builders
const src = await (await import('node:fs/promises')).readFile(
  new URL('../api/lark/_lib/oscillationAlert.ts', import.meta.url),
  'utf8',
)
const statusFn = src.slice(src.indexOf('export function buildOscillationStatusCard'))
const alertFn = src.slice(src.indexOf('export function buildOscillationAlertCard'))
if (statusFn.includes('.filter(Boolean)')) fails.push('status still uses filter(Boolean)')
if (alertFn.slice(0, 2500).includes('.filter(Boolean)')) {
  fails.push('alert still uses filter(Boolean)')
}

console.log({ statusGaps: (status.match(/\n\n/g) || []).length, alertGaps: (alert.match(/\n\n/g) || []).length })
console.log(fails.length ? `FAIL\n${fails.join('\n')}` : 'OSC_STATUS_SECTION_GAP_OK')
process.exit(fails.length ? 1 : 0)
