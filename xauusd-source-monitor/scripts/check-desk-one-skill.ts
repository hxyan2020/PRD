/**
 * Web desk rules engine: one alert → one skill, same as the Lark matcher.
 * Run: npx tsx scripts/check-desk-one-skill.ts
 */
import { SKILLS_34 } from '../src/copilot/data/catalog.ts'
import { analyzeWithRules } from '../src/copilot/engine/rules.ts'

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
  const rules = analyzeWithRules({
    text: c.text,
    severity: '自动建议',
    skills: SKILLS_34,
    knowledge: [],
    lang: 'zh-Hans',
  })
  const used = rules.skillsUsed
  if (used.length > 1) {
    fails.push(`${c.name}: ${used.length} skills (want ≤1): ${used.map((s) => s.id).join(', ')}`)
  }
  if (c.want && used[0]?.id !== c.want) {
    fails.push(`${c.name}: hit ${used[0]?.id ?? 'none'}, want ${c.want}`)
  }
  if (used.length === 1 && rules.hits.length + rules.l2.length !== 1) {
    fails.push(`${c.name}: hits+l2 = ${rules.hits.length + rules.l2.length}, want 1`)
  }
}

const spread = analyzeWithRules({
  text: priceSpread,
  severity: '自动建议',
  skills: SKILLS_34,
  knowledge: [],
  lang: 'zh-Hans',
})
if (spread.skillsUsed[0]?.name !== '价差预警监控') {
  fails.push(`L1-03 desk title is "${spread.skillsUsed[0]?.name}", want 价差预警监控`)
}
if (!spread.body.includes('一次告警只命中一个 Skill')) {
  fails.push('desk report still describes multi-skill matching')
}
const usedSection = spread.body.split('使用的 Skills')[1]?.split('使用的知识')[0] ?? ''
const listed = usedSection.match(/L\d-\d{2}|L2-[A-F]/g) ?? []
if (listed.length !== 1 || listed[0] !== 'L1-03') {
  fails.push(`skills section lists ${listed.join(', ') || 'none'}, want only L1-03`)
}

const renamed = SKILLS_34.find((s) => s.id === 'L1-03')
if (renamed?.name !== '价差预警监控') fails.push(`catalog L1-03 title is "${renamed?.name}"`)

if (fails.length) {
  console.error('DESK_ONE_SKILL_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('DESK_ONE_SKILL_OK', {
  price: spread.skillsUsed.map((s) => `${s.level}:${s.id}`),
})
