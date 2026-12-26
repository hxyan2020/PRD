/**
 * usedSourceId / via must stay aligned — no silent Binance→OKX mid under cr-binance.
 * Run: node scripts/via-source-align-selftest.mjs
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = readFileSync(join(root, 'src/engine/priceAlarm/liveQuotes.ts'), 'utf8')

// fetchSourceMid must not cross-call venues inside a single catalog source.
const binanceBlock = src.match(
  /if \(meta\.liveFetch === 'binance'\) \{([\s\S]*?)\n\s*if \(meta\.liveFetch === 'okx'\)/,
)
assert.ok(binanceBlock, 'binance liveFetch block present')
assert.equal(
  /fetchOkxMid|fetchYahooMid/.test(binanceBlock[1]),
  false,
  'binance block must not silently call OKX/Yahoo (failover owns cross-venue)',
)

const okxBlock = src.match(
  /if \(meta\.liveFetch === 'okx'\) \{([\s\S]*?)\n\s*if \(meta\.liveFetch === 'frankfurter'\)/,
)
assert.ok(okxBlock, 'okx liveFetch block present')
assert.equal(
  /fetchBinanceMid/.test(okxBlock[1]),
  false,
  'okx block must not silently call Binance',
)

assert.match(src, /export function viaMatchesSource/)
assert.match(src, /via_mismatch/)

function viaMatchesSource(liveFetch, via) {
  const v = (via || '').trim().toLowerCase()
  if (!v) return true
  switch (liveFetch) {
    case 'binance':
      return v.startsWith('binance')
    case 'okx':
      return v.startsWith('okx')
    case 'yahoo':
      return v.includes('yahoo')
    default:
      return true
  }
}

assert.equal(viaMatchesSource('binance', 'Binance ADAUSDT'), true)
assert.equal(viaMatchesSource('binance', 'OKX ADA-USDT'), false)
assert.equal(viaMatchesSource('okx', 'OKX ADA-USDT'), true)
assert.equal(viaMatchesSource('okx', 'Binance ADAUSDT'), false)

console.log('via-source-align-selftest: ok')
