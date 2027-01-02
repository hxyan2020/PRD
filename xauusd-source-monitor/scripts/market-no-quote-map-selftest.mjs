/**
 * Source matched but mid missing: truncated equity CFD + crypto venue aliases + JPY FX path.
 * Run: npx tsx scripts/market-no-quote-map-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  classifyAsset,
  equityPeerSymbol,
  normalizeSymbol,
} from '../src/engine/priceAlarm/assetClass.ts'
import { suggestSourceId } from '../src/engine/priceAlarm/quoteSources.ts'
import {
  convertUsdMidToQuote,
  cryptoBinanceSymbol,
  cryptoOkxInstId,
  cryptoVenueLegs,
  yahooSymbolHint,
} from '../src/engine/priceAlarm/liveQuotes.ts'

// —— Truncated equity CFDs mislabelled as Forex on the book ——
assert.equal(normalizeSymbol('AMZUSD.crp'), 'AMZNUSD')
assert.equal(classifyAsset('AMZUSD.crp'), 'equity')
assert.equal(equityPeerSymbol('AMZUSD.crp'), 'AMZN')
assert.equal(suggestSourceId('AMZUSD.crp', 'equity'), 'eq-nasdaq')
assert.equal(yahooSymbolHint('AMZUSD.crp'), 'AMZN')

assert.equal(classifyAsset('NVDUSD'), 'equity')
assert.equal(yahooSymbolHint('NVDUSD'), 'NVDA')
assert.equal(classifyAsset('TSLUSD'), 'equity')
assert.equal(yahooSymbolHint('TSLUSD'), 'TSLA')

// —— Crypto venue aliases (ALG book → ALGO on Binance/OKX) ——
assert.deepEqual(cryptoVenueLegs('ALGUSD'), {
  base: 'ALGO',
  quote: 'USDT',
  bookQuote: 'USD',
})
assert.equal(cryptoBinanceSymbol('ALGUSD'), 'ALGOUSDT')
assert.equal(cryptoOkxInstId('ALGUSD'), 'ALGO-USDT')
assert.equal(cryptoBinanceSymbol('ALGUSD.bc'), 'ALGOUSDT')
assert.equal(cryptoOkxInstId('ALGOUSD'), 'ALGO-USDT')

// —— JPY crypto: map to USDT spot (FX applied in fetch) ——
assert.deepEqual(cryptoVenueLegs('ADAJPY'), {
  base: 'ADA',
  quote: 'JPY',
  bookQuote: 'JPY',
})
assert.equal(cryptoBinanceSymbol('ADAJPY'), 'ADAUSDT')
assert.equal(cryptoOkxInstId('ADAJPY'), 'ADA-USDT')
assert.equal(cryptoBinanceSymbol('BTCJPY'), 'BTCUSDT')
assert.equal(cryptoOkxInstId('BTCJPY'), 'BTC-USDT')

// —— Catalog case + futures suffix (CHINA50ft / Nikkei225) ——
assert.equal(classifyAsset('CHINA50ft'), 'index')
assert.equal(normalizeSymbol('CHINA50ft'), 'CHINA50')
assert.equal(yahooSymbolHint('CHINA50ft'), 'XIN9.FGI')
assert.equal(classifyAsset('Nikkei225'), 'index')
assert.equal(yahooSymbolHint('Nikkei225'), '^N225')
assert.equal(normalizeSymbol('EURUSDft'), 'EURUSD')
assert.equal(classifyAsset('EURUSDft'), 'forex')

// —— Crypto fiat FX path (USDT + convert) ——
assert.equal(cryptoOkxInstId('BTCAED'), 'BTC-USDT')
assert.equal(cryptoBinanceSymbol('BTCTHB'), 'BTCUSDT')
assert.deepEqual(cryptoVenueLegs('BTCAED'), {
  base: 'BTC',
  quote: 'AED',
  bookQuote: 'AED',
})
// Synthetics stay unmapped on venues
assert.equal(cryptoOkxInstId('BTCXAU'), null)
assert.equal(cryptoOkxInstId('BTCDOW'), null)

// —— Mislabelled book rows remapped ——
assert.equal(classifyAsset('DKKNOK'), 'forex')
assert.equal(classifyAsset('HSIHS'), 'index')
assert.equal(classifyAsset('FORUSD'), 'equity')
assert.equal(equityPeerSymbol('FORUSD'), 'FORD')
assert.equal(yahooSymbolHint('ALIBABA'), 'BABA')
assert.equal(yahooSymbolHint('7203.JP'), '7203.T')
assert.equal(yahooSymbolHint('1COV'), '1COV.DE')
assert.equal(yahooSymbolHint('A2M'), 'A2M.AX')
assert.equal(yahooSymbolHint('ADSGn'), 'ADS.DE')

// Sanity: USDT mid / (USD per JPY) ≈ JPY mid (same helper as metal FX).
const adaUsdt = 0.13
const usdPerJpy = 1 / 150
const adaJpy = convertUsdMidToQuote(adaUsdt, 'JPY', usdPerJpy)
assert.ok(Math.abs(adaJpy - 19.5) < 1e-9, `ADAJPY convert got ${adaJpy}`)

console.log(
  JSON.stringify(
    {
      ok: true,
      amzusd: {
        ac: classifyAsset('AMZUSD.crp'),
        yahoo: yahooSymbolHint('AMZUSD.crp'),
        src: suggestSourceId('AMZUSD.crp', classifyAsset('AMZUSD.crp')),
      },
      algusd: {
        binance: cryptoBinanceSymbol('ALGUSD'),
        okx: cryptoOkxInstId('ALGUSD'),
      },
      adajpy: {
        binance: cryptoBinanceSymbol('ADAJPY'),
        okx: cryptoOkxInstId('ADAJPY'),
        approxJpy: adaJpy,
      },
      china50ft: {
        ac: classifyAsset('CHINA50ft'),
        yahoo: yahooSymbolHint('CHINA50ft'),
      },
      btcaed: { okx: cryptoOkxInstId('BTCAED') },
    },
    null,
    2,
  ),
)
