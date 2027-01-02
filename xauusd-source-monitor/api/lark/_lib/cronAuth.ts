/**
 * Shared auth for Lark cron / desk force endpoints.
 *
 * Scheduled callers send Authorization: Bearer $CRON_SECRET.
 * Browser callers send X-Desk-Token. Both are required to match when set.
 * A missing DESK_GATEWAY_TOKEN does not allow the request.
 * Platform cron headers are not accepted.
 */
import { timingSafeEqual } from 'node:crypto'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { publicBaseUrl } from './runtimeConfig.js'

function safeEqual(a: string, b: string) {
  const aa = Buffer.from(a, 'utf8')
  const bb = Buffer.from(b, 'utf8')
  if (aa.length === 0 || aa.length !== bb.length) return false
  return timingSafeEqual(aa, bb)
}

function bearerToken(req: VercelRequest): string {
  const auth = String(req.headers.authorization || '')
  const match = /^Bearer\s+(\S+)\s*$/i.exec(auth)
  return match?.[1] || ''
}

/** True when Authorization matches CRON_SECRET (constant-time). */
export function isCronBearer(req: VercelRequest): boolean {
  const cronSecret = (process.env.CRON_SECRET || '').trim()
  if (!cronSecret) return false
  return safeEqual(bearerToken(req), cronSecret)
}

/**
 * Desk token and/or CRON_SECRET bearer.
 * Rejects when DESK_GATEWAY_TOKEN is unset and the bearer does not match.
 */
export function authorizeDeskOrCronSecret(req: VercelRequest): boolean {
  if (isCronBearer(req)) return true
  const expected = (process.env.DESK_GATEWAY_TOKEN || '').trim()
  if (!expected) return false
  const provided = String(req.headers['x-desk-token'] || '')
  return safeEqual(expected, provided)
}

/** Desk token or CRON_SECRET. The Vercel cron header is ignored. */
export function allowCronOrDesk(req: VercelRequest): boolean {
  return authorizeDeskOrCronSecret(req)
}

/** CORS + no-store so cron GETs are never served from a cache. */
export function setCronRouteHeaders(res: VercelResponse) {
  const origin = publicBaseUrl()
  if (origin) res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Desk-Token, Authorization')
  res.setHeader('Cache-Control', 'no-store, max-age=0, must-revalidate')
  res.setHeader('CDN-Cache-Control', 'no-store')
}
