/**
 * Logs flatten / filter / CSV export.
 * Run: npx tsx scripts/logs-export-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  DEFAULT_LOGS_EXPORT_FILTERS,
  filterFlatLogs,
  flatLogFieldCount,
  flatLogsToCsv,
  flattenLogs,
  regionFromAssetType,
  uniqueAssetTypes,
  uniqueBrands,
  uniqueRegions,
} from '../src/engine/priceAlarm/logsExport.ts'

assert.equal(regionFromAssetType('245 US Stock'), 'US')
assert.equal(regionFromAssetType('HK Stock'), 'HK')
assert.equal(regionFromAssetType('Forex', 'forex'), 'FX')
assert.equal(regionFromAssetType('Gold Spot', 'commodity'), 'Commodity')

const configs = {
  '1::XAUUSD': {
    key: '1::XAUUSD',
    symbol: 'XAUUSD',
    serverUno: 1,
    serverName: 'AU',
    assetClass: 'commodity',
    assetTypeName: 'Gold Spot',
    enabled: true,
    thresholdPct: 0.5,
  },
  '1::AAPLUSD': {
    key: '1::AAPLUSD',
    symbol: 'AAPLUSD',
    serverUno: 1,
    serverName: 'AU',
    assetClass: 'equity',
    assetTypeName: '245 US Stock',
    enabled: true,
    thresholdPct: 5,
    alarmFeedback: 'suspect',
  },
  '2::BTCUSD': {
    key: '2::BTCUSD',
    symbol: 'BTCUSD',
    serverUno: 2,
    serverName: 'VT',
    assetClass: 'crypto',
    assetTypeName: 'Crypto',
    enabled: true,
    thresholdPct: 5,
  },
}

const sgtNoon = Date.parse('2026-12-11T04:00:00.000Z') // 12:00 SGT
const sgtEvening = Date.parse('2026-12-11T10:30:00.000Z') // 18:30 SGT
const otherDay = Date.parse('2026-12-10T04:00:00.000Z')

const flat = flattenLogs({
  opLogs: [
    {
      id: 'op-alert',
      at: sgtNoon,
      stream: 'alert',
      action: 'spread_breach',
      symbol: 'XAUUSD',
      key: '1::XAUUSD',
      detail: 'mid vs market',
      meta: { spreadPct: 1.2, thresholdPct: 0.5, trigger: 'spread' },
    },
    {
      id: 'op-pull',
      at: sgtEvening,
      stream: 'pull',
      action: 'batch_ok',
      symbol: 'AAPLUSD',
      key: '1::AAPLUSD',
      detail: 'ok',
    },
    {
      id: 'op-old',
      at: otherDay,
      stream: 'alert',
      action: 'spread_breach',
      symbol: 'XAUUSD',
      key: '1::XAUUSD',
      detail: 'old',
      meta: { spreadPct: 9 },
    },
    {
      id: 'op-vt',
      at: sgtNoon,
      stream: 'alert',
      action: 'spread_breach',
      symbol: 'BTCUSD',
      key: '2::BTCUSD',
      serverUno: 2,
      serverName: 'VT',
      detail: 'vt alert',
      meta: { spreadPct: 3 },
    },
  ],
  spreadLogs: [
    {
      id: 'sp-breach',
      at: sgtNoon,
      kind: 'breach',
      symbol: 'XAUUSD',
      key: '1::XAUUSD',
      trigger: 'mid',
      vsSourceSpreadPct: 1.25,
      thresholdPct: 0.5,
      note: 'breach note',
    },
    {
      id: 'sp-run',
      at: sgtEvening,
      kind: 'run',
      checked: 10,
      breachCount: 1,
    },
  ],
  scanLogs: [
    {
      id: 'scan-1',
      at: sgtNoon,
      source: 'paste',
      accepted: true,
      summary: { symbolCount: 3, maxPriceTime: '2026-12-11 12:00:00' },
    },
  ],
  configs,
})

assert.equal(flat.length, 7)
assert.ok(flat.some((r) => r.id === 'op-alert' && r.region === 'Commodity'))
assert.ok(flat.some((r) => r.id === 'op-pull' && r.region === 'US'))
assert.ok(flat.some((r) => r.id === 'op-vt' && r.brand === 'VT'))
assert.ok(uniqueRegions(flat).includes('US'))
assert.ok(uniqueAssetTypes(flat).includes('245 US Stock'))
assert.ok(uniqueBrands(flat).includes('AU'))
assert.ok(uniqueBrands(flat).includes('VT'))

const byDate = filterFlatLogs(flat, {
  ...DEFAULT_LOGS_EXPORT_FILTERS,
  dateFrom: '2026-12-11',
  dateTo: '2026-12-11',
})
assert.equal(byDate.length, 6)
assert.ok(!byDate.some((r) => r.id === 'op-old'))

const byTime = filterFlatLogs(flat, {
  ...DEFAULT_LOGS_EXPORT_FILTERS,
  dateFrom: '2026-12-11',
  dateTo: '2026-12-11',
  timeFrom: '17:00',
  timeTo: '19:00',
})
assert.ok(byTime.every((r) => r.id === 'op-pull' || r.id === 'sp-run'))
assert.equal(byTime.length, 2)

const bySymbol = filterFlatLogs(flat, {
  ...DEFAULT_LOGS_EXPORT_FILTERS,
  symbol: 'aapl',
})
assert.equal(bySymbol.length, 1)
assert.equal(bySymbol[0].id, 'op-pull')

const bySpread = filterFlatLogs(flat, {
  ...DEFAULT_LOGS_EXPORT_FILTERS,
  spreadMin: '1',
  spreadMax: '2',
})
assert.ok(bySpread.every((r) => r.spreadPct != null && r.spreadPct >= 1 && r.spreadPct <= 2))
assert.ok(bySpread.some((r) => r.id === 'op-alert'))
assert.ok(bySpread.some((r) => r.id === 'sp-breach'))

const byAlarm = filterFlatLogs(flat, {
  ...DEFAULT_LOGS_EXPORT_FILTERS,
  alarmType: 'spread_breach',
})
assert.equal(byAlarm.length, 1)
assert.equal(byAlarm[0].id, 'sp-breach')

const byRegion = filterFlatLogs(flat, {
  ...DEFAULT_LOGS_EXPORT_FILTERS,
  region: 'US',
})
assert.ok(byRegion.every((r) => r.region === 'US'))

const byAsset = filterFlatLogs(flat, {
  ...DEFAULT_LOGS_EXPORT_FILTERS,
  assetType: 'gold',
})
assert.ok(byAsset.every((r) => /gold/i.test(r.assetType)))

const byBrand = filterFlatLogs(flat, {
  ...DEFAULT_LOGS_EXPORT_FILTERS,
  brand: 'VT',
})
assert.ok(byBrand.length >= 1)
assert.ok(byBrand.every((r) => r.brand === 'VT' || /VT/i.test(r.server)))

const csv = flatLogsToCsv(byDate)
assert.ok(csv.startsWith('\uFEFF'), 'UTF-8 BOM')
assert.ok(csv.includes('at_sgt'))
assert.ok(csv.includes('brand'))
assert.ok(csv.includes('XAUUSD'))
assert.ok(csv.includes('SGT'))
assert.equal(flatLogFieldCount(), 19)

console.log(
  JSON.stringify(
    {
      ok: true,
      flat: flat.length,
      byDate: byDate.length,
      byTime: byTime.length,
      bySymbol: bySymbol.length,
      bySpread: bySpread.length,
      byAlarm: byAlarm.length,
      byBrand: byBrand.length,
      csvLines: csv.trim().split(/\r?\n/).length,
      regions: uniqueRegions(flat),
      brands: uniqueBrands(flat),
    },
    null,
    2,
  ),
)
