import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { readDurableJson, writeDurableJson } from './durableJson.js'
import type { IncidentRecord, InvestigationState } from './types.js'

const STORE_DIR = join(tmpdir(), 've-lark-store')
const INCIDENTS_FILE = join(STORE_DIR, 'incidents.json')
const SESSIONS_FILE = join(STORE_DIR, 'sessions.json')
/** Cross-instance durable map so Lark ops appear on the web desk. */
const INCIDENTS_DURABLE = 'incidents-store.json'
const SESSIONS_DURABLE = 'sessions-store.json'

type SessionMap = Record<string, InvestigationState>
type IncidentMap = Record<string, IncidentRecord>

const memSessions: SessionMap = {}
const memIncidents: IncidentMap = {}
let hydrated = false
let incidentsDurableReady: Promise<void> | null = null
let sessionsDurableReady: Promise<void> | null = null

function ensureDir() {
  if (!existsSync(STORE_DIR)) mkdirSync(STORE_DIR, { recursive: true })
}

function hydrate() {
  if (hydrated) return
  hydrated = true
  try {
    ensureDir()
    if (existsSync(SESSIONS_FILE)) {
      Object.assign(memSessions, JSON.parse(readFileSync(SESSIONS_FILE, 'utf8')) as SessionMap)
    }
    if (existsSync(INCIDENTS_FILE)) {
      Object.assign(memIncidents, JSON.parse(readFileSync(INCIDENTS_FILE, 'utf8')) as IncidentMap)
    }
  } catch {
    // cold start / ephemeral fs — keep memory maps
  }
}

function persistSessions() {
  try {
    ensureDir()
    writeFileSync(SESSIONS_FILE, JSON.stringify(memSessions))
  } catch {
    /* ignore */
  }
}

function persistIncidents() {
  try {
    ensureDir()
    writeFileSync(INCIDENTS_FILE, JSON.stringify(memIncidents))
  } catch {
    /* ignore */
  }
}

function mergeIncidentMaps(local: IncidentMap, remote: IncidentMap | null | undefined) {
  if (!remote || typeof remote !== 'object') return
  for (const [id, rec] of Object.entries(remote)) {
    if (!rec || typeof rec !== 'object') continue
    const cur = local[id]
    if (!cur || (rec.updatedAt || 0) >= (cur.updatedAt || 0)) {
      local[id] = rec
    }
  }
}

function mergeSessionMaps(
  local: SessionMap,
  remote: SessionMap | null | undefined,
  /** Refresh path: only a strictly newer remote copy may replace a live local one. */
  strictNewer = false,
) {
  if (!remote || typeof remote !== 'object') return
  for (const [key, state] of Object.entries(remote)) {
    if (!state || typeof state !== 'object') continue
    const cur = local[key]
    const remoteAt = state.updatedAt || 0
    const localAt = cur?.updatedAt || 0
    if (!cur || (strictNewer ? remoteAt > localAt : remoteAt >= localAt)) {
      local[key] = state
    }
  }
}

async function ensureIncidentsDurable(): Promise<void> {
  hydrate()
  if (!incidentsDurableReady) {
    incidentsDurableReady = (async () => {
      try {
        const remote = await readDurableJson<IncidentMap>(INCIDENTS_DURABLE)
        mergeIncidentMaps(memIncidents, remote)
        persistIncidents()
      } catch {
        /* keep mem/tmp */
      }
    })()
  }
  await incidentsDurableReady
}

/**
 * Warm serverless instances live for minutes; a one-shot remote read left them
 * serving stale sessions (e.g. gather_alerts after another instance had moved
 * the case to a 补充 round, or a 排查 forgo that cleared the case), so a new alert
 * was appended to the old gather ("I pasted 1, it shows 2").
 * Every session read re-reads the shared store; a remote copy only replaces a
 * local one when strictly newer, so in-flight local edits are not overwritten.
 */
let sessionsRefreshedAt = 0
let sessionsRefreshing: Promise<void> | null = null

async function refreshSessionsFromRemote(): Promise<void> {
  if (!sessionsRefreshing) {
    sessionsRefreshing = (async () => {
      try {
        const remote = await readDurableJson<SessionMap>(SESSIONS_DURABLE)
        mergeSessionMaps(memSessions, remote, true)
        persistSessions()
      } catch {
        /* keep mem/tmp */
      } finally {
        sessionsRefreshedAt = Date.now()
        sessionsRefreshing = null
      }
    })()
  }
  await sessionsRefreshing
}

async function ensureSessionsDurable(): Promise<void> {
  hydrate()
  if (!sessionsDurableReady) {
    sessionsDurableReady = (async () => {
      try {
        const remote = await readDurableJson<SessionMap>(SESSIONS_DURABLE)
        mergeSessionMaps(memSessions, remote)
        persistSessions()
      } catch {
        /* keep mem/tmp */
      } finally {
        sessionsRefreshedAt = Date.now()
      }
    })()
  }
  await sessionsDurableReady
  await refreshSessionsFromRemote()
}

async function flushIncidentsDurable(): Promise<void> {
  try {
    const remote = await readDurableJson<IncidentMap>(INCIDENTS_DURABLE)
    mergeIncidentMaps(memIncidents, remote)
  } catch {
    /* keep local */
  }
  persistIncidents()
  await writeDurableJson(INCIDENTS_DURABLE, { ...memIncidents })
}

async function flushSessionsDurable(): Promise<void> {
  try {
    const remote = await readDurableJson<SessionMap>(SESSIONS_DURABLE)
    mergeSessionMaps(memSessions, remote)
  } catch {
    /* keep local */
  }
  persistSessions()
  await writeDurableJson(SESSIONS_DURABLE, { ...memSessions })
}

export function sessionKey(chatId: string, openId: string) {
  return `${chatId}:${openId}`
}

export function getSession(chatId: string, openId: string): InvestigationState {
  hydrate()
  const key = sessionKey(chatId, openId)
  const existing = memSessions[key]
  if (existing) return existing
  const fresh = blankSession()
  memSessions[key] = fresh
  return fresh
}

function blankSession(): InvestigationState {
  return {
    mode: 'idle',
    facts: [],
    checkedSteps: [],
    interactions: [],
    lastSeverity: '待判定',
    lastHits: [],
    lastKb: [],
    // Desk default ZH — bare @ / soft-ack sticky must not treat unset as EN.
    preferredLang: 'zh-Hans',
    updatedAt: Date.now(),
  }
}

/** Prefer durable session when present (cross-instance). */
export async function getSessionDurable(
  chatId: string,
  openId: string,
): Promise<InvestigationState> {
  await ensureSessionsDurable()
  return getSession(chatId, openId)
}

/**
 * Card callbacks sometimes omit open_chat_id → empty chatId → wrong session key.
 * Find the newest gather_alerts session for this user (or group shared key).
 */
export async function findRecentGatherSession(openId: string): Promise<{
  chatId: string
  sessionUser: string
  state: InvestigationState
} | null> {
  await ensureSessionsDurable()
  hydrate()
  const candidates = [openId, '__group__'].filter(Boolean)
  let best: { chatId: string; sessionUser: string; state: InvestigationState } | null = null
  for (const [key, state] of Object.entries(memSessions)) {
    if (!state || state.mode !== 'gather_alerts') continue
    if (!state.facts?.some((f) => !f.startsWith('[chat-history]'))) continue
    const idx = key.lastIndexOf(':')
    if (idx <= 0) continue
    const chatId = key.slice(0, idx)
    const sessionUser = key.slice(idx + 1)
    if (!candidates.includes(sessionUser)) continue
    if (!best || (state.updatedAt || 0) >= (best.state.updatedAt || 0)) {
      best = { chatId, sessionUser, state }
    }
  }
  return best
}

/**
 * Recover an in-flight investigation when a card callback loses chatId
 * (e.g. Yan-only redirect: group session under __group__, tap arrives as p2p).
 *
 * `preferPathSteps`: guide buttons (Done/Skip/补充) must recover a session that
 * still has pathSteps — a newer report_draft without steps must not win and
 * cause「无当前步骤」.
 */
export async function findRecentInvestigateSession(
  openId: string,
  opts?: { preferPathSteps?: boolean },
): Promise<{
  chatId: string
  sessionUser: string
  state: InvestigationState
} | null> {
  await ensureSessionsDurable()
  hydrate()
  const candidates = [openId, '__group__'].filter(Boolean)
  const preferPath = opts?.preferPathSteps === true
  let best: { chatId: string; sessionUser: string; state: InvestigationState } | null = null
  for (const [key, state] of Object.entries(memSessions)) {
    if (!state) continue
    const hasPath = Array.isArray(state.pathSteps) && state.pathSteps.length > 0
    // Hollow mode=investigate with no pathSteps must not count as live — it
    // blocks recovery and makes Done/Skip return「无当前步骤」.
    const live = preferPath
      ? hasPath
      : state.mode === 'report_draft' || hasPath
    if (!live) continue
    const idx = key.lastIndexOf(':')
    if (idx <= 0) continue
    const chatId = key.slice(0, idx)
    const sessionUser = key.slice(idx + 1)
    if (!candidates.includes(sessionUser)) continue
    if (!best || (state.updatedAt || 0) >= (best.state.updatedAt || 0)) {
      best = { chatId, sessionUser, state }
    }
  }
  // Guide recovery: if nothing with pathSteps, fall back to any live investigate/draft.
  if (!best && preferPath) {
    return findRecentInvestigateSession(openId, { preferPathSteps: false })
  }
  return best
}

/** Ensure older persisted sessions have an interactions array. */
export function ensureSessionInteractions(state: InvestigationState): InvestigationState {
  if (!Array.isArray(state.interactions)) state.interactions = []
  return state
}

export function saveSession(chatId: string, openId: string, state: InvestigationState) {
  hydrate()
  state.updatedAt = Date.now()
  memSessions[sessionKey(chatId, openId)] = state
  persistSessions()
  void flushSessionsDurable()
}

export async function saveSessionDurable(
  chatId: string,
  openId: string,
  state: InvestigationState,
): Promise<void> {
  await ensureSessionsDurable()
  state.updatedAt = Date.now()
  memSessions[sessionKey(chatId, openId)] = state
  await flushSessionsDurable()
}

/**
 * Clearing writes a blank idle session with a fresh timestamp instead of deleting
 * the key. A deleted key was merged straight back from the shared store (and a
 * warm instance kept its stale copy), so ended cases came back as ghost
 * gather / 补充 sessions. The newer blank copy wins the merge everywhere.
 */
export function clearSession(chatId: string, openId: string) {
  hydrate()
  memSessions[sessionKey(chatId, openId)] = blankSession()
  persistSessions()
  void flushSessionsDurable()
}

/**
 * Overwrite the live flow of a session in place (gather / investigate / report draft /
 * supplement round). Language preference survives; everything else starts blank.
 */
export async function overwriteSessionFlow(
  state: InvestigationState,
  chatId: string,
  openId: string,
): Promise<void> {
  const fresh = blankSession()
  fresh.preferredLang = state.preferredLang || fresh.preferredLang
  for (const key of Object.keys(state) as (keyof InvestigationState)[]) {
    delete state[key]
  }
  Object.assign(state, fresh)
  await saveSessionDurable(chatId, openId, state)
}

export async function clearSessionDurable(chatId: string, openId: string): Promise<void> {
  await ensureSessionsDurable()
  memSessions[sessionKey(chatId, openId)] = blankSession()
  await flushSessionsDurable()
}

export function upsertIncident(rec: IncidentRecord) {
  hydrate()
  memIncidents[rec.id] = rec
  persistIncidents()
  void flushIncidentsDurable()
}

export async function upsertIncidentDurable(rec: IncidentRecord): Promise<void> {
  await ensureIncidentsDurable()
  memIncidents[rec.id] = rec
  await flushIncidentsDurable()
}

function filterIncidents(opts?: {
  chatId?: string
  status?: 'open' | 'archived' | 'all'
  limit?: number
  sinceMs?: number
}): IncidentRecord[] {
  const status = opts?.status ?? 'all'
  const limit = opts?.limit ?? 50
  const since = opts?.sinceMs ?? 0
  return Object.values(memIncidents)
    .filter((r) => (opts?.chatId ? r.chatId === opts.chatId : true))
    .filter((r) => (status === 'all' ? true : r.status === status))
    .filter((r) => (since ? Math.max(r.createdAt, r.updatedAt) >= since : true))
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, limit)
}

export function listIncidents(opts?: {
  chatId?: string
  status?: 'open' | 'archived' | 'all'
  limit?: number
  /** Inclusive lower bound on createdAt or updatedAt (ms). */
  sinceMs?: number
}): IncidentRecord[] {
  hydrate()
  return filterIncidents(opts)
}

export async function listIncidentsDurable(opts?: {
  chatId?: string
  status?: 'open' | 'archived' | 'all'
  limit?: number
  sinceMs?: number
}): Promise<IncidentRecord[]> {
  await ensureIncidentsDurable()
  return filterIncidents(opts)
}

export function getIncident(id: string): IncidentRecord | undefined {
  hydrate()
  return memIncidents[id]
}

export async function getIncidentDurable(id: string): Promise<IncidentRecord | undefined> {
  await ensureIncidentsDurable()
  return memIncidents[id]
}

/**
 * Wipe all Lark 复盘 case records (open + archived) from durable store.
 * Admin-only caller must gate this — does not touch sessions or desk localStorage.
 */
export async function clearAllIncidentsDurable(): Promise<{ cleared: number }> {
  await ensureIncidentsDurable()
  const cleared = Object.keys(memIncidents).length
  for (const id of Object.keys(memIncidents)) delete memIncidents[id]
  persistIncidents()
  // Write empty map directly — do not merge remote (would restore wiped rows).
  await writeDurableJson(INCIDENTS_DURABLE, {})
  return { cleared }
}

export function newIncidentId() {
  return `inc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}
