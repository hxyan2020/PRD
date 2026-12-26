/**
 * Desk → server history ingest for the daily 18:00 SGT Lark summary.
 */
import { loadSettings } from '../../copilot/storage'
import { regionFromAssetType } from './logsExport'
import type { AlarmFeedback, SymbolConfig } from './types'
import type { ImmediateDeskBreach } from './larkImmediate'

export const PA_DAILY_SUMMARY_URL =
  'https://quote-ai-troubleshooting-bot.vercel.app/api/lark/price-alarm-daily-summary'

export type DeskHistoryEvent =
  | {
      kind: 'alarm'
      at: number
      id?: string
      symbol: string
      key?: string
      alarmType: string
      region?: string
      lp?: string
      server?: string
      serverUno?: number
      brand?: string
      assetType?: string
      assetClass?: string
      spreadPct?: number | null
      thresholdPct?: number | null
    }
  | {
      kind: 'feedback'
      at: number
      id?: string
      symbol: string
      key?: string
      alarmType?: string
      feedback: AlarmFeedback
      region?: string
      lp?: string
      server?: string
      brand?: string
      assetType?: string
    }

function deskHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const settings = loadSettings()
  if (settings.deskToken?.trim()) headers['X-Desk-Token'] = settings.deskToken.trim()
  return headers
}

export async function ingestPriceAlarmHistory(
  events: DeskHistoryEvent[],
): Promise<{ ok: boolean; added?: number; error?: string }> {
  if (!events.length) return { ok: true, added: 0 }
  try {
    const r = await fetch(PA_DAILY_SUMMARY_URL, {
      method: 'POST',
      headers: deskHeaders(),
      body: JSON.stringify({ ingest: true, events }),
    })
    const j = (await r.json().catch(() => ({}))) as Record<string, unknown>
    if (!r.ok) {
      return { ok: false, error: String(j.error || `HTTP ${r.status}`) }
    }
    return { ok: Boolean(j.ok), added: Number(j.added ?? 0) }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) }
  }
}

export function alarmEventsFromBreaches(
  breaches: ImmediateDeskBreach[],
  configs?: Record<string, SymbolConfig>,
): DeskHistoryEvent[] {
  return breaches.map((b, i) => {
    const cfg =
      (b.key && configs?.[b.key]) ||
      Object.values(configs || {}).find((c) => c.symbol === b.symbol)
    const assetType = cfg?.assetTypeName || undefined
    const assetClass = cfg?.assetClass || undefined
    const region = regionFromAssetType(assetType, assetClass)
    const brand = b.serverName || (b.serverUno != null ? String(b.serverUno) : undefined)
    const lp = b.marketSourceName || b.marketSourceId || undefined
    return {
      kind: 'alarm' as const,
      at: b.detectedAt || Date.now(),
      id: `desk-${b.key || b.symbol}-${b.alertReason || 'spread'}-${b.detectedAt || Date.now()}-${i}`,
      symbol: b.symbol,
      key: b.key,
      alarmType: b.alertReason || 'spread',
      region,
      lp,
      server:
        b.serverUno != null
          ? `${b.serverUno}${b.serverName ? ` · ${b.serverName}` : ''}`
          : b.serverName,
      serverUno: b.serverUno,
      brand,
      assetType,
      assetClass,
      spreadPct: b.spreadPct,
      thresholdPct: b.thresholdPct,
    }
  })
}

export function feedbackHistoryEvent(args: {
  key: string
  symbol?: string
  feedback: AlarmFeedback
  at?: number
  cfg?: SymbolConfig | null
}): DeskHistoryEvent {
  const assetType = args.cfg?.assetTypeName || undefined
  const assetClass = args.cfg?.assetClass || undefined
  return {
    kind: 'feedback',
    at: args.at || Date.now(),
    id: `fb-${args.key}-${args.feedback}-${args.at || Date.now()}`,
    symbol: args.symbol || args.key.split('::').pop() || args.key,
    key: args.key,
    feedback: args.feedback,
    region: regionFromAssetType(assetType, assetClass),
    brand: args.cfg?.serverName || (args.cfg?.serverUno != null ? String(args.cfg.serverUno) : undefined),
    assetType,
    server:
      args.cfg?.serverUno != null
        ? `${args.cfg.serverUno}${args.cfg.serverName ? ` · ${args.cfg.serverName}` : ''}`
        : args.cfg?.serverName,
  }
}

export async function previewPriceAlarmDailySummary(opts?: {
  sample?: boolean
}): Promise<{ ok: boolean; markdown?: string; summary?: unknown; error?: string; raw?: unknown }> {
  // Local sample never needs network (desk preview / offline).
  if (opts?.sample) {
    const {
      buildPriceAlarmDailySummary,
      formatPriceAlarmDailyMarkdown,
      samplePriceAlarmHistory,
    } = await import('./paDailySummary')
    const now = Date.now()
    const summary = buildPriceAlarmDailySummary(samplePriceAlarmHistory(now), now)
    return {
      ok: true,
      markdown: formatPriceAlarmDailyMarkdown(summary),
      summary,
      raw: { mode: 'local_sample', dayKey: summary.dayKey },
    }
  }

  try {
    const url = new URL(PA_DAILY_SUMMARY_URL)
    url.searchParams.set('dry', '1')
    const r = await fetch(url.toString(), {
      method: 'GET',
      headers: deskHeaders(),
    })
    const j = (await r.json().catch(() => ({}))) as Record<string, unknown>
    if (!r.ok) return { ok: false, error: String(j.error || `HTTP ${r.status}`), raw: j }
    return {
      ok: Boolean(j.ok),
      markdown: j.markdown != null ? String(j.markdown) : undefined,
      summary: j.summary,
      raw: j,
    }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) }
  }
}
