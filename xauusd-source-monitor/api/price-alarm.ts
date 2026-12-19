/**
 * GET/POST /api/price-alarm
 * - action=proxy&url=… : server-side GET of a public quote API (CORS bypass)
 * - action=fetch body { url } : same via POST
 * Private / RFC1918 hosts are blocked on the server (use browser fetch or paste JSON).
 */
import { timingSafeEqual } from 'node:crypto'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { isAllowedBrowserOrigin } from './lark/_lib/runtimeConfig.js'

function safeEqual(a: string, b: string) {
  const aa = Buffer.from(a, 'utf8')
  const bb = Buffer.from(b, 'utf8')
  if (aa.length === 0 || aa.length !== bb.length) return false
  return timingSafeEqual(aa, bb)
}

function applyCors(req: VercelRequest, res: VercelResponse) {
  const origin = String(req.headers.origin || '')
  const allowed = isAllowedBrowserOrigin(origin)
  if (allowed) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Desk-Token')
}

function authorizeDesk(req: VercelRequest): boolean {
  const expected = process.env.DESK_GATEWAY_TOKEN || ''
  if (!expected) return true
  const provided = String(req.headers['x-desk-token'] || '')
  return safeEqual(expected, provided)
}

function allowPrivateQuoteUrl(): boolean {
  const v = (
    process.env.PRICE_ALARM_ALLOW_PRIVATE_URL ||
    process.env.PRICE_ALARM_ALLOW_PRIVATE ||
    ''
  )
    .trim()
    .toLowerCase()
  return v === '1' || v === 'true' || v === 'yes'
}

function isSafePublicUrl(raw: string): boolean {
  try {
    const u = new URL(raw)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false
    // EKS / same-LAN Node desk may proxy Quote API when explicitly opted in.
    if (allowPrivateQuoteUrl()) return true
    const host = u.hostname.toLowerCase()
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.startsWith('169.254.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false
    }
    return true
  } catch {
    return false
  }
}

async function proxyGet(url: string): Promise<{ status: number; body: unknown }> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 20_000)
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        Accept: 'application/json,text/plain,*/*',
        'User-Agent': 'CFD-Desk-PriceAlarm/1.0',
      },
    })
    const text = await r.text()
    let body: unknown = text
    try {
      body = JSON.parse(text)
    } catch {
      /* keep text */
    }
    return { status: r.status, body }
  } finally {
    clearTimeout(timer)
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applyCors(req, res)
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (!authorizeDesk(req)) return res.status(401).json({ error: 'Unauthorized' })

  const q = req.query || {}
  const body = (req.body || {}) as { action?: string; url?: string }
  const action = String(body.action || q.action || 'proxy')
  const url = String(body.url || q.url || '').trim()

  if (action === 'proxy' || action === 'fetch') {
    if (!url) return res.status(400).json({ error: 'url required' })
    if (!isSafePublicUrl(url)) {
      return res.status(400).json({
        error:
          'URL blocked (private/LAN hosts cannot be proxied). Use browser fetch on the same network, or paste JSON.',
      })
    }
    try {
      const { status, body: payload } = await proxyGet(url)
      if (status >= 400) {
        return res.status(502).json({ error: `Upstream HTTP ${status}`, body: payload })
      }
      return res.status(200).json(payload)
    } catch (e) {
      return res.status(502).json({
        error: e instanceof Error ? e.message : String(e),
      })
    }
  }

  return res.status(400).json({ error: 'Unknown action' })
}
