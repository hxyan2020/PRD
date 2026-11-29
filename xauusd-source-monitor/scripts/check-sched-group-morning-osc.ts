/**
 * Morning 早报 + 震荡预警: scheduled group push (allowGroup), not yan-only DM.
 * Chat commands stay preview-only. Do not fire a live send in this smoke.
 * Run: npx tsx scripts/check-sched-group-morning-osc.ts
 */
import fs from 'node:fs/promises'

const fails: string[] = []

const clientSrc = await fs.readFile(
  new URL('../api/lark/_lib/client.ts', import.meta.url),
  'utf8',
)
const dailySrc = await fs.readFile(
  new URL('../api/lark/daily-market-report.ts', import.meta.url),
  'utf8',
)
const oscSrc = await fs.readFile(
  new URL('../api/lark/oscillation-alert.ts', import.meta.url),
  'utf8',
)
const agentSrc = await fs.readFile(
  new URL('../api/lark/_lib/agent.ts', import.meta.url),
  'utf8',
)
const vercel = JSON.parse(
  await fs.readFile(new URL('../vercel.json', import.meta.url), 'utf8'),
) as {
  schedules?: Record<string, { path?: string; schedule?: string }>
}

if (!/allowGroup\?: boolean/.test(clientSrc)) {
  fails.push('client missing allowGroup option')
}
if (!/isYanOnlyPushMode\(\) && !opts\?\.allowGroup/.test(clientSrc)) {
  fails.push('sendCardToChat must skip yan-only redirect when allowGroup')
}

if (!/sendCardToChat\([^)]*allowGroup:\s*true/.test(dailySrc)) {
  fails.push('daily-market-report must sendCardToChat(..., { allowGroup: true })')
}
if (!/isDailyMarketSlot/.test(dailySrc)) {
  fails.push('daily-market must gate cron before 09:00 CST')
}
if (!/before_daily_slot/.test(dailySrc)) {
  fails.push('daily-market missing before_daily_slot skip')
}

if (!/sendCardToChat\([^)]*allowGroup:\s*true/.test(oscSrc)) {
  fails.push('oscillation-alert must sendCardToChat(..., { allowGroup: true })')
}
if (/isYanOnlyPushMode\(\)/.test(oscSrc)) {
  fails.push('oscillation-alert should not divert to Yan DM under yan-only')
}
if (!/pushToGroup/.test(oscSrc)) {
  fails.push('oscillation missing pushToGroup')
}

// Chat intents = preview only (no sendCardToChat / force push)
const dailyIntent = agentSrc.match(
  /if \(intent === 'daily_market'\) \{[\s\S]*?(?=\n  if \(intent === )/,
)
const oscIntent = agentSrc.match(
  /if \(intent === 'oscillation'\) \{[\s\S]*?(?=\n  if \(intent === )/,
)
if (!dailyIntent) fails.push('missing daily_market intent block')
else if (/sendCardToChat|force:\s*true/.test(dailyIntent[0])) {
  fails.push('daily_market chat command must not push group')
}
if (!oscIntent) fails.push('missing oscillation intent block')
else if (/sendCardToChat|pushToGroup|force:\s*true/.test(oscIntent[0])) {
  fails.push('oscillation chat command must not push group')
}

const schedules = vercel.schedules || {}
const daily = schedules['daily-market-report']
const osc = schedules['oscillation-alert']
if (daily?.path !== '/api/lark/daily-market-report' || daily?.schedule !== '0 1 * * *') {
  fails.push(`daily schedule wrong: ${JSON.stringify(daily)}`)
}
if (osc?.path !== '/api/lark/oscillation-alert' || osc?.schedule !== '*/10 * * * *') {
  fails.push(`osc schedule wrong: ${JSON.stringify(osc)}`)
}

// Runtime: slot gate + title helpers (no live Lark send)
const { isDailyMarketSlot, DAILY_MARKET_START_HM } = await import(
  '../api/lark/daily-market-report.ts'
)
const { shanghaiHm } = await import('../api/lark/_lib/oscillationAlert.ts')
const hm = shanghaiHm(Date.now())
const inSlot = isDailyMarketSlot(Date.now())
if (hm >= DAILY_MARKET_START_HM && !inSlot) {
  fails.push(`slot gate inconsistent: hm=${hm} start=${DAILY_MARKET_START_HM}`)
}
if (hm < DAILY_MARKET_START_HM && inSlot) {
  fails.push(`slot gate opened too early: hm=${hm}`)
}

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok sched-group-morning-osc', {
  hm,
  inSlot,
  dailyCron: daily?.schedule,
  oscCron: osc?.schedule,
  note: 'no live push — schedule + allowGroup only',
})
