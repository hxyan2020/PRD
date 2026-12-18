/**
 * Quote API Pull must cycle every catalog ServerUno (uno↔name map), ascending.
 * Run: npx tsx scripts/quote-api-poll-all-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  QUOTE_SERVERS,
  buildServerUrl,
  normalizeQuoteApiUrl,
  serversForQuotePull,
} from '../src/engine/priceAlarm/quoteServers.ts'

assert.ok(QUOTE_SERVERS.length >= 200, `catalog too small: ${QUOTE_SERVERS.length}`)

// Concrete URL → template so Pull does not stick on one ServerUno
const concrete = 'http://192.168.1.48:57021/Quote/getSummary?ServerUno=137'
const tpl = normalizeQuoteApiUrl(concrete)
assert.equal(tpl, 'http://192.168.1.48:57021/Quote/getSummary?ServerUno={serverUno}')
assert.equal(
  normalizeQuoteApiUrl('http://host/Quote/getSummary?ServerUno={serverUno}'),
  'http://host/Quote/getSummary?ServerUno={serverUno}',
)

// Empty candidates → full catalog, ascending by ServerUno
const all = serversForQuotePull([])
assert.equal(all.length, QUOTE_SERVERS.length)
for (let i = 1; i < all.length; i++) {
  assert.ok(all[i].serverUno >= all[i - 1].serverUno, 'must be ascending ServerUno')
}
assert.equal(all[0].serverUno, QUOTE_SERVERS[0].serverUno)
assert.ok(all.every((s) => s.serverName && s.serverName.length > 0))

// buildServerUrl substitutes every uno from a concrete paste (not stuck on 137)
for (const uno of [2, 45, 137, 950]) {
  const url = buildServerUrl(concrete, uno)
  assert.equal(url, `http://192.168.1.48:57021/Quote/getSummary?ServerUno=${uno}`)
}

// Candidate subset still works
const subset = serversForQuotePull(['IV', 'MT5-AU5'])
assert.ok(subset.length >= 1)
assert.ok(subset.every((s) => /IV|MT5-AU5/i.test(s.serverName)))

// Live crawl path: concrete ServerUno=137 URL must still hit every selected uno
import { crawlQuoteServers } from '../src/engine/priceAlarm/crawlServers.ts'

const seen = []
const origFetch = globalThis.fetch
globalThis.fetch = async (input) => {
  const url = String(typeof input === 'string' ? input : input.url)
  const m = url.match(/ServerUno=(\d+)/i)
  if (m) seen.push(Number(m[1]))
  return new Response(
    JSON.stringify({
      header: ['sym', 'bid', 'ask', 'priceTime'],
      data: [['XAUUSD', 2600.1, 2600.3, 20261218090000]],
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  )
}
try {
  const sample = all.slice(0, 12)
  const { results } = await crawlQuoteServers({
    baseUrl: concrete,
    crawlAll: true,
    servers: sample,
    concurrency: 4,
  })
  assert.equal(results.length, sample.length)
  assert.ok(results.every((r) => r.ok && r.rowCount === 1))
  assert.deepEqual(
    [...new Set(seen)].sort((a, b) => a - b),
    sample.map((s) => s.serverUno).sort((a, b) => a - b),
  )
  assert.ok(seen.some((u) => u !== 137), 'must cycle beyond pasted 137')
} finally {
  globalThis.fetch = origFetch
}

console.log(
  JSON.stringify(
    {
      ok: true,
      catalog: all.length,
      first: { uno: all[0].serverUno, name: all[0].serverName },
      last: {
        uno: all[all.length - 1].serverUno,
        name: all[all.length - 1].serverName,
      },
      sampleUrl: buildServerUrl(concrete, 45),
      normalized: tpl,
      crawlCycled: [...new Set(seen)].sort((a, b) => a - b),
    },
    null,
    2,
  ),
)
