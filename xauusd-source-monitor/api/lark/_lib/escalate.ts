/**
 * Investigation escalate → role handoff.
 * Operator taps 升级 → waiting card; escalatee gets step + full timeline DM.
 *
 * Delivery target is always Yan Haixiang by unique Feishu open_id
 * (LARK_ADMIN_OPEN_ID / LARK_YAN_OPEN_ID / resolveAdminOpenId). Role labels
 * from SOP (RC/BIT/…) only decide whether a step is escalatable — they never
 * route to another person.
 */
import { readDurableJson, writeDurableJson } from './durableJson.js'
import { resolveAdminOpenId } from './client.js'
import type { GuideStep, Lang } from './types.js'

export const ESCALATE_ROLES = ['RC', 'BIT', 'Pricing', 'Finance', 'Owner'] as const
export type EscalateRole = (typeof ESCALATE_ROLES)[number]

/** Canonical escalatee display name — always Yan, resolved by open_id. */
export const ESCALATE_TARGET_NAME = 'Yan Haixiang'

const PENDING_NAME = 'escalation-pending.json'

export type EscalationPending = {
  /** Operator who pressed 升级 */
  operatorChatId: string
  operatorOpenId: string
  /** Session key user: `__group__` for shared group cases, else operator open_id. */
  operatorSessionUser?: string
  /** Original chat type so feedback advances the right session. */
  operatorChatType?: string
  incidentId?: string
  stepId: string
  stepLabel: string
  stepIndex: number
  totalSteps: number
  roles: string[]
  lang: Lang
  at: number
  /** Briefing snapshot so escalatee DMs still work if operator session races. */
  factsPreview: string
  timelinePreview: string
  /**
   * Senior tapped「补充证据」— next DM is evidence only (do not auto-advance).
   * Cleared after the evidence is logged, or on next/close/revert.
   */
  awaitingEvidence?: boolean
  /**
   * Escalatee should reply to the step we last sent them. Stays on the row while
   * the case is open; false after a reply until the operator's next step is mirrored.
   * Rows written before this field existed are treated as awaiting.
   */
  awaitingFeedback?: boolean
  /** Operator step last mirrored to the escalatee (`idx:total:stepId`). */
  mirroredStepKey?: string
}

type PendingStore = Record<string, EscalationPending>

/** Parse roles mentioned in SOP / step text. */
export function parseEscalateRoles(...texts: string[]): EscalateRole[] {
  const blob = texts.filter(Boolean).join('\n')
  if (!blob.trim()) return []
  const found: EscalateRole[] = []
  const push = (r: EscalateRole) => {
    if (!found.includes(r)) found.push(r)
  }
  if (/\bRC\b|风控负责人|风险值班|通知\s*RC/i.test(blob)) push('RC')
  if (/\bBIT\b|通知\s*BIT/i.test(blob)) push('BIT')
  if (/\bPricing\b|定价|报价组/i.test(blob)) push('Pricing')
  if (/\bFinance\b|财务|资金保护/i.test(blob)) push('Finance')
  if (/\bOwner\b|升级\s*Owner|业务\s*Owner/i.test(blob)) push('Owner')
  // Generic escalate / notify without a named role → default RC
  if (
    !found.length &&
    /升级|escalate|通知|上报|会商|拉群|人工\s*ACK/i.test(blob)
  ) {
    push('RC')
  }
  return found
}

/** Show 升级 when this step's skill/action (or the step text) names roles / escalate. */
export function escalateRolesForStep(
  step: GuideStep,
  skillAction = '',
): EscalateRole[] {
  return parseEscalateRoles(step.label, step.raw, skillAction)
}

/**
 * Resolve Feishu open_ids for escalate delivery.
 * Always Yan Haixiang’s unique open_id — ignore per-role env maps so every
 * 排查升级 goes to the same person.
 */
export async function resolveEscalateOpenIds(
  roles: string[] = [],
): Promise<{
  openIds: string[]
  roleMap: Record<string, string>
  fallbackAdmin: boolean
  targetName: string
  targetOpenId: string
}> {
  const admin = await resolveAdminOpenId()
  const yanId = admin.openId.startsWith('ou_') ? admin.openId : ''
  const openIds = yanId ? [yanId] : []
  const roleMap: Record<string, string> = {}
  const requested = roles.length ? roles : ['RC']
  for (const role of requested) {
    if (yanId) roleMap[role] = yanId
  }
  if (yanId) roleMap[ESCALATE_TARGET_NAME] = yanId
  return {
    openIds,
    roleMap,
    fallbackAdmin: true,
    targetName: ESCALATE_TARGET_NAME,
    targetOpenId: yanId,
  }
}

async function readPending(): Promise<PendingStore> {
  return (await readDurableJson<PendingStore>(PENDING_NAME)) || {}
}

export async function rememberEscalationPending(
  escalateeOpenId: string,
  pending: EscalationPending,
): Promise<boolean> {
  const id = escalateeOpenId.trim()
  if (!id.startsWith('ou_')) return false
  const map = await readPending()
  // Drop stale (>48h)
  const cutoff = Date.now() - 48 * 3600_000
  for (const [k, v] of Object.entries(map)) {
    if (!v?.at || v.at < cutoff) delete map[k]
  }
  map[id] = pending
  return writeDurableJson(PENDING_NAME, map)
}

export async function getEscalationPending(
  escalateeOpenId: string,
): Promise<EscalationPending | null> {
  const map = await readPending()
  return map[escalateeOpenId.trim()] || null
}

export async function clearEscalationPending(escalateeOpenId: string): Promise<void> {
  const map = await readPending()
  delete map[escalateeOpenId.trim()]
  await writeDurableJson(PENDING_NAME, map)
}

/** Merge fields into an existing escalatee pending row. */
export async function patchEscalationPending(
  escalateeOpenId: string,
  patch: Partial<EscalationPending>,
): Promise<EscalationPending | null> {
  const id = escalateeOpenId.trim()
  const map = await readPending()
  const cur = map[id]
  if (!cur) return null
  const next = { ...cur, ...patch, at: Date.now() }
  map[id] = next
  await writeDurableJson(PENDING_NAME, map)
  return next
}

/** Escalatee row for an operator's open case (group cases match any presser). */
export async function findEscalationForOperatorCase(
  operatorChatId: string,
  operatorOpenId: string,
): Promise<{ escalateeOpenId: string; pending: EscalationPending } | null> {
  const map = await readPending()
  for (const [escalateeOpenId, pending] of Object.entries(map)) {
    if (!pending || pending.operatorChatId !== operatorChatId) continue
    if (pending.operatorOpenId !== operatorOpenId && pending.operatorSessionUser !== '__group__') {
      continue
    }
    return { escalateeOpenId, pending }
  }
  return null
}

/** Case ended (archive / no-report exit): stop mirroring to the escalatee. */
export async function clearEscalationsForCase(operatorChatId: string): Promise<void> {
  const map = await readPending()
  let changed = false
  for (const [k, v] of Object.entries(map)) {
    if (v?.operatorChatId === operatorChatId) {
      delete map[k]
      changed = true
    }
  }
  if (changed) await writeDurableJson(PENDING_NAME, map)
}

/** Clear all pending rows pointing at this operator case (after feedback). */
export async function clearEscalationsForOperator(
  operatorChatId: string,
  operatorOpenId: string,
): Promise<void> {
  const map = await readPending()
  let changed = false
  for (const [k, v] of Object.entries(map)) {
    if (v?.operatorChatId === operatorChatId && v?.operatorOpenId === operatorOpenId) {
      delete map[k]
      changed = true
    }
  }
  if (changed) await writeDurableJson(PENDING_NAME, map)
}
