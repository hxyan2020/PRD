/**
 * Self-test: suffix variants share bare group key, canonical mid, and source config.
 * Run: node scripts/bare-group-selftest.mjs
 */
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bare-group-'))
const entry = path.join(tmp, 'run.mts')

fs.writeFileSync(
  entry,
  `
import {
  bareGroupKey,
  matchSymbol,
  normalizeSymbol,
  pickCanonicalRow,
} from '${root}/src/engine/priceAlarm/assetClass.ts'
import { syncBareGroupConfigs, canonicalRowsByBareGroup } from '${root}/src/engine/priceAlarm/bareGroup.ts'
import { configKeyForRow } from '${root}/src/engine/priceAlarm/crawlServers.ts'
import { midPrice } from '${root}/src/engine/priceAlarm/parseQuoteApi.ts'

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg)
}

const rows = [
  { symbol: 'AUDCAD.c', baseSymbol: 'AUDCAD', bid: 0.91, ask: 0.92, serverUno: 12, serverName: 'S12', priceTime: 100, priceTimeLabel: 'a' },
  { symbol: 'AUDCAD', baseSymbol: 'AUDCAD', bid: 0.911, ask: 0.912, serverUno: 12, serverName: 'S12', priceTime: 200, priceTimeLabel: 'b' },
  { symbol: 'AUDCAD+', baseSymbol: 'AUDCAD', bid: 0.9, ask: 0.0, serverUno: 12, serverName: 'S12', priceTime: 50, priceTimeLabel: 'c' },
  { symbol: 'AUDCAD', baseSymbol: 'AUDCAD', bid: 0.95, ask: 0.96, serverUno: 99, serverName: 'S99', priceTime: 300, priceTimeLabel: 'd' },
] as const

assert(normalizeSymbol('AUDCAD.c') === 'AUDCAD', 'normalize .c')
assert(normalizeSymbol('AUDCAD+') === 'AUDCAD', 'normalize +')
assert(matchSymbol(rows[0]) === 'AUDCAD', 'match .c')
assert(bareGroupKey(12, rows[0]) === bareGroupKey(12, rows[1]), 'same server bare key')
assert(bareGroupKey(12, rows[0]) === bareGroupKey(12, rows[2]), 'same server + key')
assert(bareGroupKey(12, rows[0]) !== bareGroupKey(99, rows[3]), 'different server')

const canonMap = canonicalRowsByBareGroup([...rows] as any)
const canon12 = canonMap.get(bareGroupKey(12, rows[0]))!
assert(canon12.symbol === 'AUDCAD', 'prefer unsuffixed priced row')
assert(midPrice(canon12.bid, canon12.ask) === midPrice(0.911, 0.912), 'canonical mid')

const synced = syncBareGroupConfigs([...rows] as any, {
  [configKeyForRow(rows[0] as any)]: {
    symbol: configKeyForRow(rows[0] as any),
    assetClass: 'forex',
    sourceId: 'fx-oanda',
    thresholdPct: null,
    notes: '',
    alarmDismissed: false,
    needsReview: false,
    serverUno: 12,
    serverName: 'S12',
  },
})

const k0 = configKeyForRow(rows[0] as any)
const k1 = configKeyForRow(rows[1] as any)
const k2 = configKeyForRow(rows[2] as any)
assert(synced[k0].sourceId === 'fx-oanda', 'source on .c')
assert(synced[k1].sourceId === 'fx-oanda', 'source on bare')
assert(synced[k2].sourceId === 'fx-oanda', 'source on +')
assert(synced[k0].assetClass === synced[k1].assetClass, 'class shared')

console.log(JSON.stringify({
  ok: true,
  bare: normalizeSymbol('AUDCAD.c'),
  canon: canon12.symbol,
  mid: midPrice(canon12.bid, canon12.ask),
  source: synced[k0].sourceId,
}, null, 2))
`,
)

const r = spawnSync(
  'npx',
  ['--yes', 'tsx', entry],
  { cwd: root, encoding: 'utf8', env: process.env },
)
if (r.status !== 0) {
  console.error(r.stdout)
  console.error(r.stderr)
  process.exit(r.status || 1)
}
console.log(r.stdout)
fs.rmSync(tmp, { recursive: true, force: true })
