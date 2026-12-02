/**
 * One alert → one investigation skill. Skill 价差预警监控 (formerly 盘口价差预警)
 * must match by its new title.
 * Run: npx tsx scripts/check-one-skill-per-alert.ts
 */
import { retrieveRag, loadSkills } from '../api/lark/_lib/skills.ts'

const fails: string[] = []

const priceSpread = `【价差预警监控】最新成交价与指数价格价差
合约：XAU_USD
告警类型：最新成交价与指数价格价差
监控价格1：最新成交价=3570.25
监控价格2：指数价格=3566.71
当前价差比例：0.10%
告警阈值：>=0.1%
监控周期：5分钟
告警时间：2026-11-20 21:55:52`

const cases: Array<{ name: string; text: string; want?: string }> = [
  { name: 'price spread (screenshot)', text: priceSpread, want: 'L1-03' },
  { name: 'old title still hits via hints', text: '盘口价差预警 Bid1 Ask1 Spread 超阈值', want: 'L1-03' },
  { name: 'index source removal', text: '指数价格源告警：【指数源变更剔除告警】IDX-01 被剔除' },
  { name: 'mark deviation', text: 'Mark vs Index 48bps 偏离 XAU_USD' },
  { name: 'funding deviation', text: '外部资金费率偏差监控 Funding 超阈' },
  { name: 'no skill match', text: '今天天气不错' },
]

for (const c of cases) {
  const { hits } = retrieveRag(c.text)
  if (hits.length > 1) {
    fails.push(`${c.name}: ${hits.length} skills hit (want ≤1): ${hits.map((h) => h.id).join(', ')}`)
  }
  if (c.want && hits[0]?.id !== c.want) {
    fails.push(`${c.name}: hit ${hits[0]?.id ?? 'none'}, want ${c.want}`)
  }
}

const renamed = loadSkills().find((s) => s.id === 'L1-03')
if (renamed?.name !== '价差预警监控') fails.push(`L1-03 title is "${renamed?.name}", want 价差预警监控`)

if (fails.length) {
  console.error('ONE_SKILL_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('ONE_SKILL_OK', { price: retrieveRag(priceSpread).hits.map((h) => h.id) })
