/**
 * Offline + optional live audit of every catalog symbol's peer-quote path.
 * LIVE=1 hits OKX/Yahoo through desk proxy (PORT 3210).
 */
import raw from '../src/engine/priceAlarm/data/symbolAssetTypeMap.json' with { type: 'json' }
import {
  classifyAsset,
  equityPeerSymbol,
  normalizeSymbol,
} from '../src/engine/priceAlarm/assetClass.ts'
import { suggestSourceId, findSource } from '../src/engine/priceAlarm/quoteSources.ts'
import {
  cryptoBinanceSymbol,
  cryptoOkxInstId,
  cryptoVenueLegs,
  yahooSymbolHint,
} from '../src/engine/priceAlarm/liveQuotes.ts'
import { writeFileSync, mkdirSync } from 'node:fs'

const LIVE = process.env.LIVE === '1'
const BASE = process.env.PROBE_BASE || 'http://127.0.0.1:3210'
const DESK = process.env.DESK || 'test-desk-token'

const FIAT = new Set([
  'USD','EUR','GBP','JPY','AUD','NZD','CAD','CHF','CNH','CNY','HKD','SGD','SEK','NOK','DKK',
  'ZAR','MXN','TRY','PLN','HUF','CZK','THB','INR','KRW','TWD','AED','SAR','ILS','RUB','BRL',
  'CLP','COP','PHP','IDR','MYR','RON','BGN','ISK','VND','NGN','MNT','USC','CAC','DDK',
  'GBX',
])

function reasonFor(sym) {
  const catalogType = raw[sym]
  const ac = classifyAsset(sym)
  const n = normalizeSymbol(sym)
  const src = suggestSourceId(sym, ac)
  const meta = src ? findSource(src) : null
  const live = Boolean(meta?.liveFetch && meta.liveFetch !== 'none')
  const peer = equityPeerSymbol(sym)
  const binance = cryptoBinanceSymbol(sym)
  const okx = cryptoOkxInstId(sym)
  const yahoo = yahooSymbolHint(sym)
  const legs = cryptoVenueLegs(sym)

  let bucket = 'ok_mappable'
  let detail = ''

  if (ac === 'unmatched' || !src) {
    bucket = 'no_source'
    detail = catalogType || 'unmatched'
  } else if (!live) {
    bucket = 'catalog_only_source'
    detail = src
  } else if (ac === 'crypto') {
    if (!okx && !binance) {
      bucket = 'crypto_unmapped'
      detail = 'no venue ticker'
    } else {
      bucket = 'ok_mappable'
      detail = okx || binance
    }
  } else if (ac === 'forex') {
    // 6-letter both fiat?
    if (n.length === 6 && FIAT.has(n.slice(0, 3)) && FIAT.has(n.slice(3))) {
      bucket = 'ok_mappable'
      detail = yahoo
    } else if (/ft$/i.test(n) || n.endsWith('FT')) {
      bucket = 'forex_variant'
      detail = n
    } else {
      bucket = 'forex_suspicious'
      detail = `${catalogType} → ${yahoo}`
    }
  } else if (ac === 'equity') {
    if (!peer) {
      bucket = 'equity_no_peer'
      detail = yahoo
    } else if (peer.length <= 2) {
      bucket = 'equity_weak_peer'
      detail = peer
    } else {
      bucket = 'ok_mappable'
      detail = peer
    }
  } else if (ac === 'commodity' || ac === 'index') {
    bucket = 'ok_mappable'
    detail = yahoo
  }

  return {
    sym,
    catalogType,
    ac,
    normalized: n,
    src,
    liveFetch: meta?.liveFetch || null,
    peer,
    binance,
    okx,
    yahoo,
    legs,
    bucket,
    detail,
  }
}

const symbols = Object.keys(raw).sort()
const rows = symbols.map(reasonFor)

const byBucket = {}
const byClass = {}
for (const r of rows) {
  byBucket[r.bucket] = (byBucket[r.bucket] || 0) + 1
  byClass[r.ac] = (byClass[r.ac] || 0) + 1
}

const suspiciousForex = rows.filter((r) => r.bucket === 'forex_suspicious')
const noSource = rows.filter((r) => r.bucket === 'no_source')
const cryptoUnmapped = rows.filter((r) => r.bucket === 'crypto_unmapped')
const equityWeak = rows.filter((r) => r.bucket === 'equity_weak_peer' || r.bucket === 'equity_no_peer')

const EXPECTED_NO_PEER = new Set([
  'Synthetic',
  'Synthetic Pairs',
  'Synthetic Indices',
  'Bond',
  'Future',
  'Future Exchange',
  'Exchange',
])
const expectedNoPeer = noSource.filter((r) => EXPECTED_NO_PEER.has(r.catalogType))
const unexpectedNoPeer = noSource.filter((r) => !EXPECTED_NO_PEER.has(r.catalogType))

// Suggest equity truncations: Forex catalog but looks like TICKER+USD with non-fiat left
const stillWrongForex = Object.entries(raw)
  .filter(([, t]) => t === 'Forex')
  .map(([k]) => k)
  .filter((k) => {
    const b = normalizeSymbol(k)
    if (b.length === 6 && FIAT.has(b.slice(0, 3)) && FIAT.has(b.slice(3))) return false
    return true
  })

mkdirSync('/opt/cursor/artifacts', { recursive: true })
const summary = {
  total: rows.length,
  byBucket,
  byClass,
  stillWrongForex,
  expectedNoPeer: expectedNoPeer.length,
  unexpectedNoPeer: unexpectedNoPeer.map((r) => ({
    sym: r.sym,
    type: r.catalogType,
  })),
  suspiciousForexSample: suspiciousForex.slice(0, 80).map((r) => ({
    sym: r.sym,
    type: r.catalogType,
    yahoo: r.yahoo,
    n: r.normalized,
  })),
  noSourceByType: Object.entries(
    noSource.reduce((m, r) => {
      m[r.catalogType || 'unknown'] = (m[r.catalogType || 'unknown'] || 0) + 1
      return m
    }, {}),
  ).sort((a, b) => b[1] - a[1]),
  cryptoUnmapped: cryptoUnmapped.map((r) => r.sym),
  equityWeakCount: equityWeak.length,
  equityNoPeerSample: equityWeak
    .filter((r) => r.bucket === 'equity_no_peer')
    .slice(0, 80)
    .map((r) => ({ sym: r.sym, peer: r.peer, yahoo: r.yahoo })),
}

writeFileSync('/opt/cursor/artifacts/catalog-audit-offline.json', JSON.stringify(summary, null, 2))
writeFileSync(
  '/opt/cursor/artifacts/catalog-audit-rows.json',
  JSON.stringify(rows, null, 2),
)
console.log(JSON.stringify(summary, null, 2))

if (!LIVE) process.exit(0)

// Live probe mappable subset via desk proxy
const orig = globalThis.fetch
globalThis.fetch = (input, init = {}) => {
  const url = typeof input === 'string' ? input : input.url
  if (url.startsWith('/api/')) {
    const headers = new Headers(init.headers || {})
    headers.set('x-desk-token', DESK)
    return orig(BASE + url, { ...init, headers })
  }
  return orig(input, init)
}
globalThis.localStorage = {
  getItem: () =>
    JSON.stringify({
      deskToken: DESK,
      provider: 'openai',
      model: 'gpt-4o-mini',
      openaiKey: '',
      anthropicKey: '',
      geminiKey: '',
      openrouterKey: '',
      proxyBase: '',
    }),
  setItem() {},
  removeItem() {},
  clear() {},
  key() {
    return null
  },
  length: 0,
}

const { fetchSourceMid } = await import('../src/engine/priceAlarm/liveQuotes.ts')

const mappable = rows.filter((r) => r.bucket === 'ok_mappable' && r.src && r.liveFetch)
const CONCURRENCY = 8
let i = 0
const liveResults = []
async function worker() {
  while (i < mappable.length) {
    const idx = i++
    const r = mappable[idx]
    // Prefer OKX for crypto (Binance often 451 here); else suggested
    const src =
      r.ac === 'crypto'
        ? r.okx
          ? 'cr-okx'
          : r.src
        : r.ac === 'equity'
          ? 'eq-yahoo'
          : r.src
    try {
      const res = await fetchSourceMid(r.sym, src)
      const closed = res.error === 'market_closed'
      liveResults.push({
        sym: r.sym,
        ac: r.ac,
        src,
        ok: res.mid != null && res.mid > 0,
        closed,
        mid: res.mid,
        via: res.via,
        error: res.error,
      })
    } catch (e) {
      liveResults.push({
        sym: r.sym,
        ac: r.ac,
        src,
        ok: false,
        error: e instanceof Error ? e.message : String(e),
      })
    }
    if (liveResults.length % 100 === 0) {
      console.error(`live ${liveResults.length}/${mappable.length}`)
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()))

const liveOk = liveResults.filter((r) => r.ok)
const liveClosed = liveResults.filter((r) => !r.ok && r.closed)
const liveFail = liveResults.filter((r) => !r.ok && !r.closed)
/** Mapping cannot produce a peer ticker / venue id */
const mappingBlockedHard =
  unexpectedNoPeer.length +
  cryptoUnmapped.length +
  (byBucket.forex_suspicious || 0) +
  (byBucket.equity_no_peer || 0)
/** Includes expected synthetics/bonds/futures with no peer by design */
const mappingBlockedAll = noSource.length + cryptoUnmapped.length + (byBucket.forex_suspicious || 0) + (byBucket.equity_no_peer || 0)
/** Hard residual: cannot find a compare quote (ignore temporary market_closed) */
const stillNoCompareHard = mappingBlockedHard + liveFail.length
const stillNoCompareAll = mappingBlockedAll + liveFail.length + liveClosed.length

const liveSummary = {
  probed: liveResults.length,
  ok: liveOk.length,
  closed: liveClosed.length,
  fail: liveFail.length,
  okPct: +(100 * liveOk.length / Math.max(1, liveResults.length)).toFixed(2),
  failByAc: liveFail.reduce((m, r) => {
    m[r.ac] = (m[r.ac] || 0) + 1
    return m
  }, {}),
  failSample: liveFail.slice(0, 80),
  residualEstimate: {
    totalCatalog: rows.length,
    expectedNoPeerSyntheticBondEtc: expectedNoPeer.length,
    unexpectedNoPeer: unexpectedNoPeer.length,
    cryptoUnmapped: cryptoUnmapped.length,
    forexSuspicious: byBucket.forex_suspicious || 0,
    equityNoPeer: byBucket.equity_no_peer || 0,
    liveOk: liveOk.length,
    liveClosedSession: liveClosed.length,
    liveHardFail: liveFail.length,
    /**
     * 确实仍然找不到报价比对 (excludes synthetic/bond/future + session-closed).
     * Denominator = full catalog.
     */
    stillNoCompareHard,
    stillNoCompareHardPct: +((100 * stillNoCompareHard) / rows.length).toFixed(2),
    /** Same but includes expected unmatched book types + closed sessions */
    stillNoCompareAll,
    stillNoCompareAllPct: +((100 * stillNoCompareAll) / rows.length).toFixed(2),
    liveOkOfCatalogPct: +((100 * liveOk.length) / rows.length).toFixed(2),
  },
}
writeFileSync('/opt/cursor/artifacts/catalog-audit-live.json', JSON.stringify(liveSummary, null, 2))
writeFileSync('/opt/cursor/artifacts/catalog-audit-live-rows.json', JSON.stringify(liveResults, null, 2))
console.log(JSON.stringify(liveSummary, null, 2))
