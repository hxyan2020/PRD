/**
 * ServerUno → brand / geography for Lark history + Summary Report.
 * Uses import attributes so Node ESM on Vercel can load the JSON maps.
 */
import brandRegionMap from '../../../src/engine/priceAlarm/serverBrandRegion.json' with {
  type: 'json',
}
import catalog from '../../../src/engine/priceAlarm/quoteServers.json' with { type: 'json' }

type BrandRegionRow = {
  serverName: string
  matchNames?: string[]
  brand: string
  region: string
}

type BrandRegionFile = { rows?: BrandRegionRow[] }
type ServerCatalog = {
  servers?: Array<{ serverUno: number; serverName: string }>
}

const BRAND_REGION = brandRegionMap as BrandRegionFile
const SERVERS = (catalog as ServerCatalog).servers || []

const byMatch = new Map<string, BrandRegionRow>()
for (const row of BRAND_REGION.rows || []) {
  const names = row.matchNames?.length ? row.matchNames : [row.serverName]
  for (const n of names) {
    const key = n.trim().toLowerCase()
    if (!key || byMatch.has(key)) continue
    byMatch.set(key, row)
  }
}

const byUno = new Map<number, string>()
for (const s of SERVERS) {
  byUno.set(s.serverUno, s.serverName)
}

function lookup(serverName?: string | null): BrandRegionRow | null {
  const key = (serverName || '').trim().toLowerCase()
  if (!key) return null
  return byMatch.get(key) || null
}

function nameHint(serverUno?: number | null, server?: string | null, brand?: string | null): string {
  if (serverUno != null && Number.isFinite(serverUno)) {
    const catalogName = byUno.get(Number(serverUno))
    if (catalogName) return catalogName
  }
  if (server?.trim()) {
    const parts = server.split('·').map((s) => s.trim()).filter(Boolean)
    return parts[parts.length - 1] || server
  }
  return (brand || '').trim()
}

export function apiServerBrandOf(
  serverUno?: number | null,
  server?: string | null,
  brand?: string | null,
): string {
  const hit = lookup(nameHint(serverUno, server, brand))
  return hit?.brand?.trim() || ''
}

export function apiServerRegionOf(
  serverUno?: number | null,
  server?: string | null,
  brand?: string | null,
): string {
  const hit = lookup(nameHint(serverUno, server, brand))
  return hit?.region?.trim() || ''
}

export function enrichHistoryEventDims<T extends {
  serverUno?: number
  server?: string
  brand?: string
  region?: string
}>(e: T): T {
  const brand = apiServerBrandOf(e.serverUno, e.server, e.brand) || e.brand
  const region = apiServerRegionOf(e.serverUno, e.server, e.brand) || e.region
  return { ...e, brand, region }
}
