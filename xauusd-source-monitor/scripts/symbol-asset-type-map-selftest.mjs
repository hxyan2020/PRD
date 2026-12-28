/**
 * Official 无后缀商品 type catalog drives classify + ensureConfigs after load.
 * Run: npx tsx scripts/symbol-asset-type-map-selftest.mjs
 */
import assert from 'node:assert/strict'
import { classifyAsset } from '../src/engine/priceAlarm/assetClass.ts'
import { ensureConfigs } from '../src/engine/priceAlarm/store.ts'
import {
  assetTypeToClass,
  catalogSize,
  lookupSymbolAssetType,
} from '../src/engine/priceAlarm/symbolAssetTypes.ts'

assert.ok(catalogSize() > 2000, 'catalog loaded')

const aapl = lookupSymbolAssetType('AAPL')
assert.equal(aapl?.typeName, 'US Stock')
assert.equal(aapl?.assetClass, 'equity')

const aapl24 = lookupSymbolAssetType('AAPL.24H')
assert.equal(aapl24?.typeName, '245 US Stock')
assert.equal(aapl24?.assetClass, 'equity')

const aoiUsd = lookupSymbolAssetType('AAOIUSD')
assert.equal(aoiUsd?.typeName, '247 Product')
assert.equal(aoiUsd?.assetClass, 'equity')

assert.equal(classifyAsset('AAOIUSD'), 'equity')
assert.equal(classifyAsset('EURUSD'), 'forex')
assert.equal(classifyAsset('BTCUSD'), 'crypto')
assert.equal(classifyAsset('XAUUSD'), 'commodity')
assert.equal(classifyAsset('1605.JP'), 'equity')
assert.equal(assetTypeToClass('HK stock'), 'equity')

const rows = [
  {
    symbol: 'AAOIUSD',
    baseSymbol: 'AAOIUSD',
    bid: 40,
    ask: 41,
    priceTime: 1,
    priceTimeLabel: 'a',
    serverUno: 1,
    serverName: 'S1',
  },
  {
    symbol: 'AAPL.24H',
    baseSymbol: 'AAPL',
    bid: 100,
    ask: 101,
    priceTime: 1,
    priceTimeLabel: 'a',
    serverUno: 1,
    serverName: 'S1',
  },
  {
    symbol: 'A2M',
    baseSymbol: 'A2M',
    bid: 5,
    ask: 5.1,
    priceTime: 1,
    priceTimeLabel: 'a',
    serverUno: 1,
    serverName: 'S1',
  },
]

const configs = ensureConfigs(/** @type {any} */ (rows), {
  '1::AAOIUSD': {
    symbol: '1::AAOIUSD',
    assetClass: 'unmatched',
    sourceId: null,
    thresholdPct: null,
    notes: '',
    alarmDismissed: false,
    needsReview: false,
    serverUno: 1,
  },
})

assert.equal(configs['1::AAOIUSD'].assetTypeName, '247 Product')
assert.equal(configs['1::AAOIUSD'].assetClass, 'equity')
assert.equal(configs['1::AAOIUSD'].sourceId, 'eq-nasdaq')
assert.equal(configs['1::AAPL.24H'].assetTypeName, '245 US Stock')
assert.equal(configs['1::A2M'].assetTypeName, 'AU Stock')

console.log(
  JSON.stringify(
    {
      ok: true,
      catalogSize: catalogSize(),
      samples: {
        AAOIUSD: configs['1::AAOIUSD'],
        'AAPL.24H': {
          type: configs['1::AAPL.24H'].assetTypeName,
          class: configs['1::AAPL.24H'].assetClass,
        },
        A2M: configs['1::A2M'].assetTypeName,
      },
    },
    null,
    2,
  ),
)
