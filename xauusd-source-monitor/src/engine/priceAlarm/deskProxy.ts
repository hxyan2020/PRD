import { applyManagedLlmConfig, loadSettings } from '../../copilot/storage'

let tokenWarm: Promise<string> | null = null

/** Ensure llm-config deskToken is loaded (needed for /api/price-alarm auth). */
export async function ensureDeskToken(): Promise<string> {
  const cur = loadSettings().deskToken?.trim() || ''
  if (cur) return cur
  if (!tokenWarm) {
    tokenWarm = applyManagedLlmConfig(loadSettings())
      .then((s) => s.deskToken?.trim() || '')
      .catch(() => '')
      .finally(() => {
        tokenWarm = null
      })
  }
  return tokenWarm
}

/**
 * Same-origin desk proxy for public HTTPS quote APIs.
 * Always attaches X-Desk-Token when configured — otherwise Vercel returns 401 Unauthorized.
 */
export async function deskProxyJson(targetUrl: string): Promise<{
  ok: boolean
  status: number
  json: unknown
}> {
  const token = await ensureDeskToken()
  const proxy = `/api/price-alarm?action=proxy&url=${encodeURIComponent(targetUrl)}`
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (token) headers['X-Desk-Token'] = token
  const res = await fetch(proxy, { headers })
  const json = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, json }
}
