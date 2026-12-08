import { stripSymbolSuffix } from './assetClass'
import { findSource } from './quoteSources'
import type { QuoteSourceMeta } from './types'

export type LiveQuoteResult = {
  mid: number | null
  bid?: number
  ask?: number
  error?: string
  via?: string
}

function cryptoBinanceSymbol(symbol: string): string | null {
  const base = stripSymbolSuffix(symbol)
  // ADAJPY → not on Binance spot typically; ADAUSD → ADAUSDT
  const mapQuote = (q: string) => (q === 'USD' ? 'USDT' : q)
  for (const q of ['USDT', 'USDC', 'BTC', 'ETH', 'EUR', 'JPY', 'USD']) {
    if (base.endsWith(q) && base.length > q.length) {
      const left = base.slice(0, base.length - q.length)
      const quote = mapQuote(q)
      if (q === 'JPY') return null // don't pretend Binance has *-JPY
      return `${left}${quote}`
    }
  }
  return null
}

async function fetchBinanceMid(symbol: string): Promise<LiveQuoteResult> {
  const pair = cryptoBinanceSymbol(symbol)
  if (!pair) {
    return { mid: null, error: 'No Binance spot mapping for this symbol' }
  }
  const url = `/api/price-alarm?action=proxy&url=${encodeURIComponent(
    `https://api.binance.com/api/v3/ticker/bookTicker?symbol=${pair}`,
  )}`
  const res = await fetch(url)
  if (!res.ok) return { mid: null, error: `Binance HTTP ${res.status}` }
  const j = (await res.json()) as { bidPrice?: string; askPrice?: string; error?: string }
  if (j.error) return { mid: null, error: j.error }
  const bid = Number(j.bidPrice)
  const ask = Number(j.askPrice)
  if (!Number.isFinite(bid) || !Number.isFinite(ask)) {
    return { mid: null, error: 'Invalid Binance payload' }
  }
  return { mid: (bid + ask) / 2, bid, ask, via: `Binance ${pair}` }
}

async function fetchOkxMid(symbol: string): Promise<LiveQuoteResult> {
  const base = stripSymbolSuffix(symbol)
  let inst: string | null = null
  for (const q of ['USDT', 'USD', 'BTC', 'ETH']) {
    if (base.endsWith(q) && base.length > q.length) {
      const left = base.slice(0, base.length - q.length)
      const quote = q === 'USD' ? 'USDT' : q
      inst = `${left}-${quote}`
      break
    }
  }
  if (!inst) return { mid: null, error: 'No OKX mapping' }
  const url = `/api/price-alarm?action=proxy&url=${encodeURIComponent(
    `https://www.okx.com/api/v5/market/ticker?instId=${inst}`,
  )}`
  const res = await fetch(url)
  if (!res.ok) return { mid: null, error: `OKX HTTP ${res.status}` }
  const j = (await res.json()) as { data?: Array<{ bidPx?: string; askPx?: string }>; error?: string }
  if (j.error) return { mid: null, error: j.error }
  const row = j.data?.[0]
  const bid = Number(row?.bidPx)
  const ask = Number(row?.askPx)
  if (!Number.isFinite(bid) || !Number.isFinite(ask)) {
    return { mid: null, error: 'Invalid OKX payload' }
  }
  return { mid: (bid + ask) / 2, bid, ask, via: `OKX ${inst}` }
}

function fxPair(symbol: string): { base: string; quote: string } | null {
  const base = stripSymbolSuffix(symbol)
  if (base.length !== 6) return null
  return { base: base.slice(0, 3), quote: base.slice(3, 6) }
}

async function fetchFrankfurterMid(symbol: string): Promise<LiveQuoteResult> {
  const pair = fxPair(symbol)
  if (!pair) return { mid: null, error: 'Not a 6-letter FX pair' }
  // Frankfurter uses ECB currencies; CNH→try CNY
  const from = pair.base === 'CNH' ? 'CNY' : pair.base
  const to = pair.quote === 'CNH' ? 'CNY' : pair.quote
  const url = `/api/price-alarm?action=proxy&url=${encodeURIComponent(
    `https://api.frankfurter.app/latest?from=${from}&to=${to}`,
  )}`
  const res = await fetch(url)
  if (!res.ok) return { mid: null, error: `Frankfurter HTTP ${res.status}` }
  const j = (await res.json()) as { rates?: Record<string, number>; error?: string }
  if (j.error) return { mid: null, error: j.error }
  const rate = j.rates?.[to]
  if (!Number.isFinite(rate)) return { mid: null, error: `No rate ${from}/${to}` }
  return { mid: rate as number, via: `ECB ${from}/${to}` }
}

async function fetchYahooMid(hint: string): Promise<LiveQuoteResult> {
  const url = `/api/price-alarm?action=proxy&url=${encodeURIComponent(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(hint)}?interval=1m&range=1d`,
  )}`
  const res = await fetch(url)
  if (!res.ok) return { mid: null, error: `Yahoo HTTP ${res.status}` }
  const j = (await res.json()) as {
    chart?: { result?: Array<{ meta?: { regularMarketPrice?: number } }> }
    error?: string
  }
  if (j.error) return { mid: null, error: j.error }
  const px = j.chart?.result?.[0]?.meta?.regularMarketPrice
  if (!Number.isFinite(px)) return { mid: null, error: 'No Yahoo price' }
  return { mid: px as number, via: `Yahoo ${hint}` }
}

export async function fetchSourceMid(
  symbol: string,
  sourceId: string | null,
): Promise<LiveQuoteResult> {
  const meta: QuoteSourceMeta | null = findSource(sourceId)
  if (!meta) return { mid: null, error: 'No quote source matched' }
  if (!meta.liveFetch || meta.liveFetch === 'none') {
    return {
      mid: null,
      error: 'No public live API for this source (catalog only)',
      via: meta.name,
    }
  }
  try {
    if (meta.liveFetch === 'binance') return await fetchBinanceMid(symbol)
    if (meta.liveFetch === 'okx') return await fetchOkxMid(symbol)
    if (meta.liveFetch === 'frankfurter') return await fetchFrankfurterMid(symbol)
    if (meta.liveFetch === 'yahoo') {
      const hint =
        meta.symbolHint ||
        (stripSymbolSuffix(symbol).startsWith('XAU')
          ? 'GC=F'
          : stripSymbolSuffix(symbol).startsWith('XAG')
            ? 'SI=F'
            : stripSymbolSuffix(symbol))
      return await fetchYahooMid(hint)
    }
  } catch (e) {
    return { mid: null, error: e instanceof Error ? e.message : String(e) }
  }
  return { mid: null, error: 'Unsupported liveFetch' }
}
