/**
 * Paste ServerUno resolution helpers.
 * Run: npx tsx scripts/paste-server-uno-selftest.mjs
 */
import assert from 'node:assert/strict'
import { extractPayloadServerUno } from '../src/engine/priceAlarm/parseQuoteApi.ts'
import {
  parseServerUnoFromUrl,
  withServerUnoInUrl,
} from '../src/engine/priceAlarm/quoteServers.ts'

assert.equal(extractPayloadServerUno({ ServerUno: 127, header: [], data: [] }), 127)
assert.equal(extractPayloadServerUno({ serverUno: '45', data: [] }), 45)
assert.equal(extractPayloadServerUno({ meta: { ServerUno: 99 } }), 99)
assert.equal(extractPayloadServerUno({ header: ['sym'], data: [['A', 1, 2, 3]] }), null)

const url = 'http://192.168.1.48:57021/Quote/getSummary?ServerUno=137'
assert.equal(parseServerUnoFromUrl(url), 137)
assert.equal(
  withServerUnoInUrl(url, 127),
  'http://192.168.1.48:57021/Quote/getSummary?ServerUno=127',
)
assert.equal(
  withServerUnoInUrl('http://x/Quote/getSummary?ServerUno={serverUno}', 127),
  'http://x/Quote/getSummary?ServerUno=127',
)

console.log('paste-server-uno-selftest: ok')
