/**
 * Cron health report must not include 周报 DEMO / weekly-demo.
 * Run: npx tsx scripts/check-cron-health-no-weekly-demo.ts
 */
import { buildCronHealthReport } from '../api/lark/_lib/cronHealth.ts'
import fs from 'node:fs/promises'

const fails: string[] = []
const src = await fs.readFile(new URL('../api/lark/_lib/cronHealth.ts', import.meta.url), 'utf8')
if (/WEEKLY_DEMO|weekly-demo|周报 DEMO/.test(src)) {
  fails.push('cronHealth.ts still references weekly demo')
}

const rep = await buildCronHealthReport({ now: Date.now() })
if (rep.jobs.some((j) => j.id === 'weekly-demo')) fails.push('jobs still has weekly-demo')
if (/周报 DEMO|weekly-demo/i.test(rep.markdown)) fails.push('markdown still mentions weekly demo')
if (JSON.stringify(rep.card).includes('周报 DEMO')) fails.push('card still has 周报 DEMO')

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok cron-health-no-weekly-demo', { jobs: rep.jobs.map((j) => j.id) })
