/**
 * Price-alarm daily summary aggregator + card.
 * Run: npx tsx scripts/lark-daily-alarm-summary-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  buildPriceAlarmDailySummary,
  buildPriceAlarmDailySummaryCard,
  formatPriceAlarmDailyMarkdown,
  priceAlarmPeakHoursChartElement,
  samplePriceAlarmHistory,
} from '../src/engine/priceAlarm/paDailySummary.ts'
import {
  normalizeAlarmType,
  regionFromAssetType,
} from '../api/lark/_lib/priceAlarmHistory.ts'
import {
  PA_DAILY_START_HM,
  isPriceAlarmDailySlot,
} from '../api/lark/price-alarm-daily-summary.ts'

assert.equal(normalizeAlarmType('spread'), 'spread')
assert.equal(normalizeAlarmType('stale_price'), 'stale_price')
assert.equal(regionFromAssetType('245 US Stock'), 'US')
assert.equal(regionFromAssetType('Gold Spot', 'commodity'), 'Commodity')

assert.equal(PA_DAILY_START_HM, '18:00')
const at1800 = Date.parse('2026-12-11T10:00:00.000Z') // 18:00 SGT
const at1759 = Date.parse('2026-12-11T09:59:00.000Z')
assert.equal(isPriceAlarmDailySlot(at1800), true)
assert.equal(isPriceAlarmDailySlot(at1759), false)

const now = Date.parse('2026-12-11T10:00:00.000Z')
const events = samplePriceAlarmHistory(now)
const summary = buildPriceAlarmDailySummary(events, now)

assert.equal(summary.totalAlarms, 6)
assert.ok(summary.byAlarmType.some((r) => r.key === 'spread' && r.count === 2))
assert.ok(summary.byAlarmType.some((r) => r.key === 'stale_price' && r.count === 3))
assert.ok(summary.bySymbol.some((r) => r.key === 'AAPLUSD' && r.count === 3))
assert.ok(summary.byRegion.some((r) => r.key === 'New York' || r.key === 'Hong Kong'))
assert.ok(summary.byLp.some((r) => r.key === 'Nasdaq'))
assert.ok(summary.byBrand.some((r) => r.key === 'Vantage' || r.key === 'Bybit' || r.key === 'AU'))
assert.ok(summary.byAssetType.some((r) => r.key === '245 US Stock'))

assert.equal(summary.feedback.total, 3)
assert.equal(summary.feedback.correct, 1)
assert.equal(summary.feedback.suspect, 1)
assert.equal(summary.feedback.wrong, 1)
assert.equal(summary.feedback.correctPct, 33.3)

const topCluster = summary.clusters[0]
assert.equal(topCluster.symbol, 'AAPLUSD')
assert.equal(topCluster.alarmType, 'stale_price')
assert.equal(topCluster.count, 3)
assert.equal(topCluster.server, '2 · AU')
assert.equal('brand' in topCluster, false)

const md = formatPriceAlarmDailyMarkdown(summary)
assert.ok(md.includes('告警类型'))
assert.ok(md.includes('反馈'))
assert.ok(md.includes('相同告警聚类'))
assert.ok(md.includes('AAPLUSD'))
const clusterSection = md.split('相同告警聚类')[1] || ''
assert.ok(clusterSection.includes('2 · AU'), 'cluster meta should show server')
assert.ok(!clusterSection.includes('Vantage'), 'cluster meta must not show Brand')
assert.ok(md.includes('📊') || md.includes('🚨') || md.includes('🧩'))
assert.ok(md.includes('✅') || md.includes('🧑‍💼'))
assert.ok(md.includes('🥇') || md.includes('🔗'))

const chart = priceAlarmPeakHoursChartElement(summary.byHour)
assert.equal(chart.tag, 'chart')
assert.ok(chart.chart_spec)
assert.equal(chart.chart_spec.type, 'bar')
assert.equal(chart.chart_spec.data.values.length, 24)

const card = buildPriceAlarmDailySummaryCard(summary)
assert.ok(card.header)
assert.ok(Array.isArray(card.elements))
assert.ok(card.elements.some((e) => e.tag === 'chart'))
assert.ok(
  JSON.stringify(card).includes('Summary Report') ||
    JSON.stringify(card).includes('价差告警日报'),
)
assert.ok(
  (card.elements || []).filter((e) => e.tag === 'div').length >= 5,
  'Summary Report card should split markdown into multiple divs',
)

console.log(
  JSON.stringify(
    {
      ok: true,
      totalAlarms: summary.totalAlarms,
      feedback: summary.feedback,
      topCluster,
      byAlarmType: summary.byAlarmType,
      peakHour: [...summary.byHour].sort((a, b) => b.count - a.count)[0],
    },
    null,
    2,
  ),
)
