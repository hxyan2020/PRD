/**
 * Public and in-cluster origins for the long-running Node server.
 * PUBLIC_BASE_URL is the browser-facing origin (Lark card links, CORS).
 * INTERNAL_BASE_URL is how this process calls its own cron routes.
 */

export function publicBaseUrl(): string {
  return (process.env.PUBLIC_BASE_URL || '').trim().replace(/\/$/, '')
}

export function internalBaseUrl(): string {
  const explicit = (process.env.INTERNAL_BASE_URL || '').trim().replace(/\/$/, '')
  if (explicit) return explicit
  const port = (process.env.PORT || '3000').trim() || '3000'
  return `http://127.0.0.1:${port}`
}

/** Absolute URL when PUBLIC_BASE_URL is set; otherwise a same-origin path. */
export function publicPath(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`
  const base = publicBaseUrl()
  return base ? `${base}${p}` : p
}

const LOCAL_ORIGINS = new Set([
  'https://hxyan2020.github.io',
  'http://127.0.0.1:3000',
  'http://localhost:3000',
  'http://127.0.0.1:4173',
  'http://127.0.0.1:4180',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5180',
  'http://localhost:4173',
  'http://localhost:4180',
  'http://localhost:5173',
  'http://localhost:5180',
])

export function isAllowedBrowserOrigin(origin: string): boolean {
  if (!origin) return false
  if (LOCAL_ORIGINS.has(origin)) return true
  const pub = publicBaseUrl()
  return Boolean(pub && origin === pub)
}
