import type { UserRole } from './users'

export const CONFIG_AREAS = [
  'market',
  'skills',
  'knowledge',
  'analysis',
  'investigate',
  'reports',
  'lark',
] as const

export type ConfigArea = (typeof CONFIG_AREAS)[number]

export type DeskRole = {
  id: string
  name: string
  builtin: boolean
  rights: Record<ConfigArea, boolean>
}

export type RoleAssignment = {
  email: string
  roleId: string
}

export type AccessStore = {
  roles: DeskRole[]
  assignments: RoleAssignment[]
}

const STORAGE_KEY = 'vex_desk_access_v1'
export const ACCESS_CHANGED = 'vex-access-changed'
export const PROTECTED_ADMIN_EMAIL = 'admin@hytech.com'

function rights(flags: Partial<Record<ConfigArea, boolean>>): Record<ConfigArea, boolean> {
  const out = {} as Record<ConfigArea, boolean>
  for (const area of CONFIG_AREAS) out[area] = Boolean(flags[area])
  return out
}

export function builtinRoles(): DeskRole[] {
  return [
    { id: 'admin', name: 'Admin', builtin: true, rights: rights(Object.fromEntries(CONFIG_AREAS.map((a) => [a, true]))) },
    { id: 'risk_ops', name: 'Ops', builtin: true, rights: rights(Object.fromEntries(CONFIG_AREAS.map((a) => [a, true]))) },
    {
      id: 'analyst',
      name: 'Analyst',
      builtin: true,
      rights: rights({ analysis: true, investigate: true, reports: true }),
    },
  ]
}

function normalizeCustom(role: DeskRole): DeskRole {
  return {
    id: role.id,
    name: role.name.trim() || 'Role',
    builtin: false,
    rights: rights(role.rights || {}),
  }
}

export function loadAccess(): AccessStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as Partial<AccessStore>) : {}
    const custom = (parsed.roles || []).filter((r) => r && !r.builtin && r.id && r.name).map(normalizeCustom)
    const assignments = (parsed.assignments || [])
      .filter((a) => a?.email && a?.roleId)
      .map((a) => ({ email: a.email.trim().toLowerCase(), roleId: a.roleId }))
    return { roles: [...builtinRoles(), ...custom], assignments }
  } catch {
    return { roles: builtinRoles(), assignments: [] }
  }
}

export function saveAccess(store: AccessStore) {
  const next: AccessStore = {
    roles: [...builtinRoles(), ...store.roles.filter((r) => !r.builtin).map(normalizeCustom)],
    assignments: store.assignments
      .map((a) => ({ email: a.email.trim().toLowerCase(), roleId: a.roleId }))
      .filter((a) => a.email && a.roleId && a.email !== PROTECTED_ADMIN_EMAIL),
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  window.dispatchEvent(new Event(ACCESS_CHANGED))
}

export function effectiveRole(email: string, seeded: UserRole | string): DeskRole {
  const store = loadAccess()
  const e = email.trim().toLowerCase()
  if (e === PROTECTED_ADMIN_EMAIL) return store.roles.find((r) => r.id === 'admin')!
  const assigned = store.assignments.find((a) => a.email === e)
  const assignedRole = assigned && store.roles.find((r) => r.id === assigned.roleId)
  if (assignedRole) return assignedRole
  const id = seeded === 'admin' ? 'admin' : seeded === 'analyst' ? 'analyst' : 'risk_ops'
  return store.roles.find((r) => r.id === id) || store.roles[1]!
}

export function canManageRoles(email: string | null | undefined): boolean {
  return String(email || '').trim().toLowerCase() === PROTECTED_ADMIN_EMAIL
}
