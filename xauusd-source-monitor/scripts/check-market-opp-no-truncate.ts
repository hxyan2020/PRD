/**
 * Opportunity / Risk bullets must never ship mid-clause truncations like “跌破.”
 * Run: npx tsx scripts/check-market-opp-no-truncate.ts
 */
import { clampSummary, ensureCompleteBullet } from '../src/engine/hourlyScan.ts'

const fails: string[] = []

const truncated =
  'Kitco 建设性观点：债息明显下行与美元走软仍是无孳息黄金的经典利好组合，长期基本面未破；即便联准会按兵不动且短线有所回吐，跌破'
const fixed = clampSummary(truncated)
console.log('repaired', fixed)
if (/跌破\s*[.。]?$/.test(fixed)) fails.push('still ends with 跌破')
if (!/[.。!！?？]$/.test(fixed)) fails.push('missing terminal punct')
if (fixed.length < 20) fails.push('repaired too short')

const withLevel =
  'Kitco 建设性观点：债息明显下行与美元走软仍是无孳息黄金的经典利好组合，长期基本面未破；即便联准会按兵不动且短线有所回吐，跌破3900美元仍可逢低布局。'
const kept = clampSummary(withLevel)
console.log('complete', kept)
if (!kept.includes('3900') && !/未破|回吐|布局/.test(kept)) {
  fails.push('complete sentence lost both level and salvageable clauses')
}
if (/跌破\s*[.。]$/.test(kept)) fails.push('complete sentence still ends at bare 跌破')

const bare = ensureCompleteBullet('短线有所回吐，跌破.')
console.log('ensure', bare)
if (!bare || /跌破/.test(bare)) fails.push('ensureCompleteBullet left 跌破 or empty')
if (!/回吐/.test(bare)) fails.push('ensureCompleteBullet should keep 回吐 clause')

const bareLevel = ensureCompleteBullet(
  'Kitco 建设性观点：债息明显下行仍是无孳息黄金的经典利好组合，长期基本面未破；即便联准会按兵不动且短线有所回吐，跌破 3,900.',
)
console.log('bareLevel', bareLevel)
if (/跌破\s*3,?900/.test(bareLevel)) fails.push('bare 跌破 3,900. should be dropped as incomplete')
if (!/基本面未破|债息明显下行/.test(bareLevel)) fails.push('should keep prior complete clauses')

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('PASS market-opp-no-truncate')
