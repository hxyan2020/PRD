/**
 * Weekly report optimisation accepts — durable append-only log.
 * Users multi-select recommendations on the weekly card; accepts are recorded
 * (weekKey, text, who, when) and idempotent per week+recId.
 */
import { createHash } from 'node:crypto'
import { readDurableJson, writeDurableJson } from './durableJson.js'
import type { Lang } from './types.js'

const LOG_NAME = 'weekly-opt-accept-log.json'
const STATE_NAME = 'weekly-opt-accept-state.json'
const SNAPSHOT_NAME = 'weekly-opt-card-snapshot.json'
const SELECT_NAME = 'weekly-opt-select-state.json'

export type WeeklyOptAcceptEntry = {
  id: string
  weekKey: string
  recId: string
  text: string
  acceptedAt: number
  acceptedBy: string
  acceptedByName?: string
  source: 'weekly_card' | 'demo' | 'command'
}

export type WeeklyOptCardItem = { id: string; text: string }

export type WeeklyOptCardSnapshot = {
  weekKey: string
  lang: Lang
  markdown: string
  empty: boolean
  items: WeeklyOptCardItem[]
  updatedAt: number
}

type LogStore = { entries: WeeklyOptAcceptEntry[] }
/** weekKey → recId → entry id (idempotent ticks). */
type StateStore = Record<string, Record<string, string>>
type SnapshotStore = Record<string, WeeklyOptCardSnapshot>
/** `${weekKey}:${openId}` → selected recIds */
type SelectStore = Record<string, { selected: string[]; updatedAt: number }>

function newId(): string {
  return `wopt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function selectKey(weekKey: string, openId: string): string {
  return `${weekKey}:${String(openId || '').trim() || 'anon'}`
}

/** Stable short id for a recommendation line (same text → same id). */
export function weeklyOptRecId(text: string): string {
  const t = text.replace(/\s+/g, ' ').trim().toLowerCase()
  return createHash('sha1').update(t).digest('hex').slice(0, 12)
}

export async function listAcceptedWeeklyOpts(opts?: {
  weekKey?: string
  limit?: number
}): Promise<WeeklyOptAcceptEntry[]> {
  const log = (await readDurableJson<LogStore>(LOG_NAME)) || { entries: [] }
  let entries = [...(log.entries || [])]
  const weekKey = (opts?.weekKey || '').trim()
  if (weekKey) entries = entries.filter((e) => e.weekKey === weekKey)
  const limit = Math.min(200, Math.max(1, opts?.limit ?? 50))
  return entries.slice(0, limit)
}

export async function acceptedRecIdsForWeek(weekKey: string): Promise<Set<string>> {
  const state = (await readDurableJson<StateStore>(STATE_NAME)) || {}
  const map = state[weekKey] || {}
  return new Set(Object.keys(map))
}

/** Persist the weekly card body so toggle/accept can refresh in place. */
export async function rememberWeeklyOptCard(args: {
  weekKey: string
  lang: Lang
  markdown: string
  empty?: boolean
  items: WeeklyOptCardItem[]
}): Promise<void> {
  const weekKey = String(args.weekKey || '').trim()
  if (!weekKey) return
  const store = (await readDurableJson<SnapshotStore>(SNAPSHOT_NAME)) || {}
  store[weekKey] = {
    weekKey,
    lang: args.lang,
    markdown: String(args.markdown || ''),
    empty: Boolean(args.empty),
    items: (args.items || [])
      .map((it) => ({
        id: String(it.id || '').trim() || weeklyOptRecId(it.text),
        text: String(it.text || '').replace(/\s+/g, ' ').trim().slice(0, 500),
      }))
      .filter((it) => it.text)
      .slice(0, 12),
    updatedAt: Date.now(),
  }
  // Keep a few recent weeks only.
  const keys = Object.keys(store).sort(
    (a, b) => (store[b]?.updatedAt || 0) - (store[a]?.updatedAt || 0),
  )
  for (const k of keys.slice(8)) delete store[k]
  await writeDurableJson(SNAPSHOT_NAME, store)
}

export async function loadWeeklyOptCardSnapshot(
  weekKey: string,
): Promise<WeeklyOptCardSnapshot | null> {
  const store = (await readDurableJson<SnapshotStore>(SNAPSHOT_NAME)) || {}
  return store[String(weekKey || '').trim()] || null
}

export async function getWeeklyOptSelection(
  weekKey: string,
  openId: string,
): Promise<Set<string>> {
  const store = (await readDurableJson<SelectStore>(SELECT_NAME)) || {}
  const row = store[selectKey(weekKey, openId)]
  return new Set((row?.selected || []).map((x) => String(x || '').trim()).filter(Boolean))
}

export async function setWeeklyOptSelection(
  weekKey: string,
  openId: string,
  selected: Iterable<string>,
): Promise<Set<string>> {
  const store = (await readDurableJson<SelectStore>(SELECT_NAME)) || {}
  const next = [
    ...new Set([...selected].map((x) => String(x || '').trim()).filter(Boolean)),
  ].slice(0, 24)
  const key = selectKey(weekKey, openId)
  if (next.length === 0) delete store[key]
  else store[key] = { selected: next, updatedAt: Date.now() }
  // Prune stale selection rows (~14d).
  const cutoff = Date.now() - 14 * 86_400_000
  for (const [k, v] of Object.entries(store)) {
    if ((v?.updatedAt || 0) < cutoff) delete store[k]
  }
  await writeDurableJson(SELECT_NAME, store)
  return new Set(next)
}

export async function toggleWeeklyOptSelection(args: {
  weekKey: string
  openId: string
  recId: string
}): Promise<{ selected: Set<string>; nowSelected: boolean }> {
  const recId = String(args.recId || '').trim()
  const cur = await getWeeklyOptSelection(args.weekKey, args.openId)
  if (!recId) return { selected: cur, nowSelected: false }
  if (cur.has(recId)) cur.delete(recId)
  else cur.add(recId)
  const selected = await setWeeklyOptSelection(args.weekKey, args.openId, cur)
  return { selected, nowSelected: selected.has(recId) }
}

export async function clearWeeklyOptSelection(
  weekKey: string,
  openId: string,
  recIds?: Iterable<string>,
): Promise<void> {
  if (!recIds) {
    await setWeeklyOptSelection(weekKey, openId, [])
    return
  }
  const drop = new Set([...recIds].map((x) => String(x || '').trim()).filter(Boolean))
  const cur = await getWeeklyOptSelection(weekKey, openId)
  await setWeeklyOptSelection(
    weekKey,
    openId,
    [...cur].filter((id) => !drop.has(id)),
  )
}

export async function acceptWeeklyOpt(input: {
  weekKey: string
  text: string
  recId?: string
  acceptedBy: string
  acceptedByName?: string
  source?: WeeklyOptAcceptEntry['source']
}): Promise<{ ok: true; entry: WeeklyOptAcceptEntry; already: boolean }> {
  const weekKey = String(input.weekKey || '').trim() || 'unknown'
  const text = String(input.text || '').replace(/\s+/g, ' ').trim()
  if (!text) {
    throw new Error('optimisation text required')
  }
  const recId = (input.recId || '').trim() || weeklyOptRecId(text)

  const state = (await readDurableJson<StateStore>(STATE_NAME)) || {}
  const weekMap = { ...(state[weekKey] || {}) }
  if (weekMap[recId]) {
    const log = (await readDurableJson<LogStore>(LOG_NAME)) || { entries: [] }
    const existing =
      (log.entries || []).find((e) => e.id === weekMap[recId]) ||
      (log.entries || []).find((e) => e.weekKey === weekKey && e.recId === recId)
    if (existing) {
      return { ok: true, entry: existing, already: true }
    }
  }

  const entry: WeeklyOptAcceptEntry = {
    id: newId(),
    weekKey,
    recId,
    text: text.slice(0, 500),
    acceptedAt: Date.now(),
    acceptedBy: String(input.acceptedBy || '').trim() || 'unknown',
    acceptedByName: input.acceptedByName?.trim() || undefined,
    source: input.source || 'weekly_card',
  }

  const log = (await readDurableJson<LogStore>(LOG_NAME)) || { entries: [] }
  log.entries = [entry, ...(log.entries || [])].slice(0, 1000)
  await writeDurableJson(LOG_NAME, log)

  weekMap[recId] = entry.id
  state[weekKey] = weekMap
  await writeDurableJson(STATE_NAME, state)

  return { ok: true, entry, already: false }
}

/** Accept many optimisation lines; each recId is idempotent. */
export async function acceptWeeklyOptsBatch(input: {
  weekKey: string
  items: Array<{ text: string; recId?: string }>
  acceptedBy: string
  acceptedByName?: string
  source?: WeeklyOptAcceptEntry['source']
}): Promise<{
  ok: true
  accepted: WeeklyOptAcceptEntry[]
  already: WeeklyOptAcceptEntry[]
}> {
  const accepted: WeeklyOptAcceptEntry[] = []
  const already: WeeklyOptAcceptEntry[] = []
  for (const item of input.items || []) {
    const text = String(item.text || '').replace(/\s+/g, ' ').trim()
    if (!text) continue
    const result = await acceptWeeklyOpt({
      weekKey: input.weekKey,
      text,
      recId: item.recId,
      acceptedBy: input.acceptedBy,
      acceptedByName: input.acceptedByName,
      source: input.source || 'weekly_card',
    })
    if (result.already) already.push(result.entry)
    else accepted.push(result.entry)
  }
  return { ok: true, accepted, already }
}
