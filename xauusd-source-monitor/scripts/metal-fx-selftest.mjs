/**
 * Self-test: metal/fiat Yahoo mapping + USD→quote conversion.
 * Run: node scripts/metal-fx-selftest.mjs
 */
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { spawnSync } from 'node:child_process'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'metal-fx-'))
const entry = path.join(tmp, 'run.mts')

fs.writeFileSync(
  entry,
  `
import {
  convertUsdMidToQuote,
  parseMetalFiat,
  yahooSymbolHint,
} from '${root}/src/engine/priceAlarm/liveQuotes.ts'

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg)
}

assert(parseMetalFiat('XAUUSD')?.quote === 'USD', 'XAUUSD quote')
assert(parseMetalFiat('XAUEUR')?.metal === 'XAU' && parseMetalFiat('XAUEUR')?.quote === 'EUR', 'XAUEUR')
assert(parseMetalFiat('XAUGBP')?.quote === 'GBP', 'XAUGBP')
assert(parseMetalFiat('XAU')?.quote === 'USD', 'bare XAU')
assert(parseMetalFiat('GOLD')?.metal === 'XAU', 'GOLD alias via normalize in parse?')
// parseMetalFiat uses normalizeSymbol which aliases GOLD→XAUUSD
assert(parseMetalFiat('GOLD')?.quote === 'USD', 'GOLD→XAUUSD')

assert(yahooSymbolHint('XAUUSD') === 'GC=F', 'hint XAUUSD')
assert(yahooSymbolHint('XAUEUR') === 'GC=F', 'hint XAUEUR still futures root')
assert(yahooSymbolHint('XAGJPY') === 'SI=F', 'hint XAGJPY')

const eur = convertUsdMidToQuote(3807.3, 'EUR', 1.0868)
assert(Math.abs(eur - 3807.3 / 1.0868) < 1e-9, 'XAUEUR convert')
const buggySpread = Math.abs(3500 - 3807.3) / 3807.3
const fixedSpread = Math.abs(3500 - eur) / eur
assert(buggySpread > 0.05, 'buggy was large')
assert(fixedSpread < 0.01, 'fixed is tight')

console.log(JSON.stringify({
  ok: true,
  xaeuer: parseMetalFiat('XAUEUR'),
  eurMid: eur,
  buggySpreadPct: +(buggySpread * 100).toFixed(3),
  fixedSpreadPct: +(fixedSpread * 100).toFixed(3),
}, null, 2))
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
