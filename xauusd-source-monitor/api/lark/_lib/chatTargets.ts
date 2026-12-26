/**
 * Lark chat targets — env only (Hytech eks-migration-dev-changes §3).
 * Hardcoded oc_* group/DM IDs were removed so staging/prod never mis-deliver
 * when LARK_*_CHAT_ID is unset.
 */

export type ChatTarget = { chatId: string; source: 'request' | 'env' | 'missing' }

function firstEnv(...names: string[]): { value: string; name: string } | null {
  for (const name of names) {
    const value = (process.env[name] || '').trim()
    if (value) return { value, name }
  }
  return null
}

/** Resolve chat id from request override, then env names (first hit wins). */
export function resolveEnvChatId(
  reqChatId: string | undefined,
  envNames: string[],
): ChatTarget {
  const fromReq = (reqChatId || '').trim()
  if (fromReq) return { chatId: fromReq, source: 'request' }
  const hit = firstEnv(...envNames)
  if (hit) return { chatId: hit.value, source: 'env' }
  return { chatId: '', source: 'missing' }
}

/** Half-hour market / cron-health style DM (Yan). */
export function marketChatEnvNames(): string[] {
  return ['LARK_MARKET_CHAT_ID', 'LARK_ADMIN_CHAT_ID']
}

/** Morning digest / group pushes. */
export function dailyMarketChatEnvNames(): string[] {
  return ['LARK_DAILY_MARKET_CHAT_ID']
}

export function alertNudgeChatEnvNames(): string[] {
  return ['LARK_ALERT_NUDGE_CHAT_ID', 'LARK_DAILY_MARKET_CHAT_ID']
}

export function oscGroupChatEnvNames(): string[] {
  return ['LARK_OSC_GROUP_CHAT_ID', 'LARK_DAILY_MARKET_CHAT_ID']
}

export function oscDmChatEnvNames(): string[] {
  return ['LARK_OSC_DM_CHAT_ID', 'LARK_MARKET_CHAT_ID', 'LARK_ADMIN_CHAT_ID']
}

export function weeklyDemoChatEnvNames(): string[] {
  return ['LARK_WEEKLY_DEMO_CHAT_ID', 'LARK_DAILY_MARKET_CHAT_ID']
}

export function cronHealthChatEnvNames(): string[] {
  return ['LARK_CRON_HEALTH_CHAT_ID', 'LARK_MARKET_CHAT_ID', 'LARK_ADMIN_CHAT_ID']
}

/**
 * Production startup: warn when common Lark chat env vars are missing.
 * Does not exit — open_id / admin resolution can still deliver Yan DMs.
 */
export function warnMissingLarkChatEnv(log: (msg: string) => void = console.warn): string[] {
  const missing: string[] = []
  const checks: Array<{ label: string; names: string[] }> = [
    { label: 'market/DM', names: marketChatEnvNames() },
    { label: 'daily group', names: dailyMarketChatEnvNames() },
  ]
  for (const c of checks) {
    if (!firstEnv(...c.names)) missing.push(c.label)
  }
  if (missing.length) {
    log(
      `[lark] missing chat env for ${missing.join(', ')} — set LARK_MARKET_CHAT_ID / LARK_DAILY_MARKET_CHAT_ID (no hardcoded oc_* fallback)`,
    )
  }
  return missing
}
