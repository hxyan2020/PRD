/**
 * Cron health report includes a live LLM probe job pushed with the 30-min card.
 * Run: npx tsx scripts/check-llm-health-cron.ts
 */
import { buildCronHealthReport } from '../api/lark/_lib/cronHealth.ts'
import { probeLlmHealth } from '../api/lark/_lib/llm.ts'

const fails: string[] = []

const probe = await probeLlmHealth()
console.log('probe', probe)

const report = await buildCronHealthReport({
  now: Date.now(),
  adminOpenId: 'ou_test_yan',
})

const llmJob = report.jobs.find((j) => j.id === 'llm')
if (!llmJob) fails.push('missing llm job')
if (!llmJob?.expected) fails.push('llm job should be expected')
if (!report.llm) fails.push('report.llm missing')
if (report.llm && report.llm.ok !== llmJob?.ok) {
  fails.push(`llm job ok mismatch probe=${report.llm.ok} job=${llmJob?.ok}`)
}
if (!/LLM 可用性/.test(report.markdown)) {
  fails.push('markdown missing LLM 可用性')
}
if (report.llm?.ok && !report.markdown.includes(report.llm.model)) {
  fails.push('healthy markdown should cite model')
}
if (!report.llm?.ok && report.allOk) {
  fails.push('allOk must be false when LLM probe fails')
}
if (report.llm?.ok === false && !report.misses.some((m) => m.id === 'llm')) {
  fails.push('failed LLM must appear in misses')
}

// Source: handler still DMs Yan via open_id
const handlerSrc = await (await import('node:fs/promises')).readFile(
  new URL('../api/lark/cron-health.ts', import.meta.url),
  'utf8',
)
if (!handlerSrc.includes('sendCardToOpenId(admin.openId, report.card)')) {
  fails.push('cron-health must DM Yan open_id')
}
if (!handlerSrc.includes('llm: report.llm')) {
  fails.push('dry JSON should expose llm probe')
}

console.log({
  allOk: report.allOk,
  llmOk: report.llm?.ok,
  misses: report.misses.map((m) => m.id),
  detail: llmJob?.detail,
})
console.log(fails.length ? `FAIL\n${fails.join('\n')}` : 'LLM_HEALTH_CRON_OK')
process.exit(fails.length ? 1 : 0)
