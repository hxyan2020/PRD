/**
 * Opportunity / Risk must be trend / event / macro / quant driven —
 * never static venue/spot laundry alone.
 * Run: npx tsx scripts/check-opp-risk-drivers.ts
 */
import {
  alignBulletsToDollarStance,
  filterDriverBullets,
  isStaticPriceOnlyBullet,
  klineTrendPoint,
  scrubSoftDollarPolarity,
  type KlineBar,
} from '../src/engine/hourlyScan.ts'

const fails: string[] = []

const screenshotOpp = [
  '现货黄金价格目前为 3673.30，显示出市场的强烈兴趣。',
  'Binance 的 XAUUSDT 交易价格为 3651.81，暗示短期交易策略的潜力。',
  'Bitget 的 XAUUSDT 价格为 3651.72，可能吸引寻找入场点的交易者。',
]
for (const s of screenshotOpp) {
  if (!isStaticPriceOnlyBullet(s)) fails.push(`should reject static opp: ${s.slice(0, 40)}`)
}

const enFluff =
  'Spot gold price is currently 3673.30, showing strong market interest.'
if (!isStaticPriceOnlyBullet(enFluff)) fails.push('should reject EN static spot fluff')

const drivers = [
  'Yahoo 美元指数 DX-Y.NYB 报 104.287，美元偏强推高持有黄金的机会成本，通常会压抑 XAUUSD。',
  'Binance XAUUSDT 近 24 小时走势下行约 -1.20%，并连续 5 根收阴——修正／偏软的盘面动能。',
  'Kitco：债息明显下行与美元走软仍是无孳息黄金的经典利好组合，回撤至 3900 附近仍可视为长线买点。',
  'Binance XAUUSDT funding is 0.0620%, an elevated carry cost that signals crowded perp positioning.',
]
for (const s of drivers) {
  if (isStaticPriceOnlyBullet(s)) fails.push(`should keep driver: ${s.slice(0, 40)}`)
}

const filtered = filterDriverBullets([
  { en: enFluff, zh: screenshotOpp[0] },
  { en: drivers[0], zh: drivers[0] },
  { en: drivers[3], zh: drivers[3] },
])
if (filtered.length !== 2) fails.push(`filterDriverBullets expected 2, got ${filtered.length}`)

const bars: KlineBar[] = []
let px = 3700
const t0 = Date.UTC(2026, 11, 1, 0)
for (let i = 0; i < 30; i++) {
  px = px * (1 - 0.002) // grind lower
  bars.push({ t: t0 + i * 3600_000, o: px * 1.001, h: px * 1.002, l: px * 0.998, c: px })
}
const trend = klineTrendPoint(bars, 'binance-candles', 'Binance XAUUSDT')
console.log('trend', trend?.zh || trend?.en)
if (!trend) fails.push('klineTrendPoint should emit on sustained downtrend')
else if (isStaticPriceOnlyBullet(`${trend.en} ${trend.zh}`)) {
  fails.push('trend point must count as a driver narrative')
} else if (!/下行|lower|soft|谨慎|cautious|修正/i.test(`${trend.en} ${trend.zh}`)) {
  fails.push('downtrend should land as soft/cautious risk narrative')
}

const kitco =
  'Kitco 建设性观点：债息明显下行与美元走软仍是无孳息黄金的经典利好组合，回撤至 3900 附近仍可视为长线买点。'
const scrubbed = scrubSoftDollarPolarity(kitco)
console.log('scrubbed', scrubbed)
if (/美元走软/.test(scrubbed)) fails.push('scrub should drop 美元走软')
if (!/债息明显下行/.test(scrubbed)) fails.push('scrub should keep 债息下行 driver')
const aligned = alignBulletsToDollarStance(
  [{ en: 'Lower yields and a softer dollar support gold.', zh: kitco, rank: 1, sourceIds: ['kitco'] }],
  104.3,
  'opportunity',
)
if (!aligned.length) fails.push('align should keep yield-support opportunity after scrub')
if (aligned.some((p) => /美元走软|softer dollar/i.test(`${p.en} ${p.zh}`))) {
  fails.push('aligned opportunity still has soft dollar under firm DXY')
}

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('PASS opp-risk-drivers')
