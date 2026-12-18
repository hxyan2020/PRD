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
    },
    null,
    2,
  ),
)
