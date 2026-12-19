/**
 * Review modal: every equity catalog source must embed the symbol in its API URL.
 * Run: node scripts/review-api-url-selftest.mjs
 */
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { spawnSync } from 'node:child_process'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'review-api-'))
const entry = path.join(tmp, 'run.mts')

fs.writeFileSync(
  entry,
  `
import { resolveSourceApiForSymbol } from '${root}/src/engine/priceAlarm/liveQuotes.ts'
import { sourcesForClass } from '${root}/src/engine/priceAlarm/quoteSources.ts'
import type { QuoteSourceMeta } from '${root}/src/engine/priceAlarm/types.ts'

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg)
}

const sym = 'A'
const list = sourcesForClass('equity')
assert(list.length >= 10, 'equity catalog size')

const rows: Array<{ id: string; url: string }> = []
for (const s of list) {
  const r = resolveSourceApiForSymbol(sym, s)
  assert(r.url, 'missing url: ' + s.id)
  assert(!/iexcloud\\.io\\/docs/i.test(r.url!), 'IEX must not be docs root: ' + s.id)
  assert(
    r.url!.includes(sym) || r.url!.includes(encodeURIComponent(sym)),
    'URL must embed symbol for ' + s.id + ': ' + r.url,
  )
  rows.push({ id: s.id, url: r.url! })
}

const iex = resolveSourceApiForSymbol(sym, list.find((s) => s.id === 'eq-iex')!)
assert(iex.url === 'https://api.iex.cloud/v1/data/core/quote/A', 'iex url ' + iex.url)

const ibkr = resolveSourceApiForSymbol(sym, list.find((s) => s.id === 'eq-ibkr')!)
assert(ibkr.url!.includes('symbols=A'), 'ibkr url ' + ibkr.url)

const yahooMeta: QuoteSourceMeta = {
  id: 'cm-kitco-yahoo',
  name: 'y',
  nameZh: 'y',
  kind: 'aggregator',
  popularity: 1,
  introEn: '',
  introZh: '',
  publicApi: '',
  sessionHours: '',
  closedWhen: '',
  weekendHoliday: '',
  feeTier: '',
  quoteFrequency: '',
  liveFetch: 'yahoo',
}
const xae = resolveSourceApiForSymbol('XAUEUR', yahooMeta)
assert(xae.url!.includes('GC%3DF') || xae.url!.includes('GC=F'), 'metal url')

console.log(JSON.stringify({ ok: true, count: rows.length, iex: iex.url, ibkr: ibkr.url }, null, 2))
`,
)

const r = spawnSync('npx', ['--yes', 'tsx', entry], {
  cwd: root,
  encoding: 'utf8',
  env: process.env,
})
if (r.status !== 0) {
  console.error(r.stdout)
  console.error(r.stderr)
  process.exit(r.status || 1)
}
console.log(r.stdout)
fs.rmSync(tmp, { recursive: true, force: true })
