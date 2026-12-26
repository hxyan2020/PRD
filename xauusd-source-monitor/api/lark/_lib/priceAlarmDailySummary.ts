/**
 * Re-export desk-shared daily summary builders for the Lark API route.
 */
export {
  buildPriceAlarmDailySummary,
  buildPriceAlarmDailySummaryCard,
  formatPriceAlarmDailyMarkdown,
  priceAlarmPeakHoursChartElement,
  samplePriceAlarmHistory,
  type DimCount,
  type PaClusterRow,
  type PaDailySummary,
} from '../../../src/engine/priceAlarm/paDailySummary.js'
