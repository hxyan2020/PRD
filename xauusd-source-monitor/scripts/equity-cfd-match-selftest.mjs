/**
 * Equity CFD symbols (AAPLUSD / AAOIUSD / A2M …) must classify + suggest an exchange peer.
 * Run: npx tsx scripts/equity-cfd-match-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  classifyAsset,
  equityPeerSymbol,
  normalizeSymbol,
} from '../src/engine/priceAlarm/assetClass.ts'
import { suggestSourceId } from '../src/engine/priceAlarm/quoteSources.ts'
import { yahooSymbolHint } from '../src/engine/priceAlarm/liveQuotes.ts'

function check(sym, expect) {
  const n = normalizeSymbol(sym)
  const ac = classifyAsset(sym)
  const peer = equityPeerSymbol(sym)
  const sid = suggestSourceId(n, ac)
  const y = yahooSymbolHint(sym)
  assert.equal(ac, expect.ac, `${sym} class`)
  if (expect.peer != null) assert.equal(peer, expect.peer, `${sym} peer`)
  if (expect.sid != null) assert.equal(sid, expect.sid, `${sym} source`)
  if (expect.yahoo != null) assert.equal(y, expect.yahoo, `${sym} yahoo`)
}

check('AAPLUSD', { ac: 'equity', peer: 'AAPL', sid: 'eq-nasdaq', yahoo: 'AAPL' })
check('AAOIUSD', { ac: 'equity', peer: 'AAOI', sid: 'eq-nasdaq', yahoo: 'AAOI' })
check('ADBEUSD', { ac: 'equity', peer: 'ADBE', sid: 'eq-nasdaq', yahoo: 'ADBE' })
check('ALABUSD', { ac: 'equity', peer: 'ALAB', sid: 'eq-nasdaq', yahoo: 'ALAB' })
check('TSLAUSD', { ac: 'equity', peer: 'TSLA', sid: 'eq-nasdaq', yahoo: 'TSLA' })
check('AAPL', { ac: 'equity', peer: 'AAPL', sid: 'eq-nasdaq', yahoo: 'AAPL' })
check('A2M', { ac: 'equity', peer: 'A2M', sid: 'eq-nasdaq', yahoo: 'A2M.AX' })
check('AMDUSD', { ac: 'equity', peer: 'AMD', sid: 'eq-nasdaq', yahoo: 'AMD' })
check('7203.JP', { ac: 'equity', peer: '7203.JP', yahoo: '7203.T' })
check('ABBVIE', { ac: 'equity', peer: 'ABBV', sid: 'eq-nasdaq', yahoo: 'ABBV' })

// Truncated equity CFD roots (book typos) → real listing ticker
check('AMZUSD', { ac: 'equity', peer: 'AMZN', sid: 'eq-nasdaq', yahoo: 'AMZN' })
check('AMZUSD.crp', { ac: 'equity', peer: 'AMZN', sid: 'eq-nasdaq', yahoo: 'AMZN' })
check('NVDUSD', { ac: 'equity', peer: 'NVDA', sid: 'eq-nasdaq', yahoo: 'NVDA' })

// Still crypto / FX — must not become equity via USD strip
check('ADAJPY', { ac: 'crypto', sid: 'cr-okx' })
check('ALGUSD', { ac: 'crypto', sid: 'cr-binance' })
check('TRUMPUSD', { ac: 'crypto', sid: 'cr-binance' })
check('EURUSD', { ac: 'forex' })
check('XAUUSD', { ac: 'commodity' })

console.log(
  JSON.stringify(
    {
      ok: true,
      samples: ['AAPLUSD', 'AAOIUSD', 'A2M', 'ABBVIE'].map((s) => ({
        s,
        ac: classifyAsset(s),
        peer: equityPeerSymbol(s),
        sid: suggestSourceId(normalizeSymbol(s), classifyAsset(s)),
        yahoo: yahooSymbolHint(s),
      })),
    },
    null,
    2,
  ),
)
