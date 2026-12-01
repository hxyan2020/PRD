export type UserRole = 'admin' | 'risk_ops' | 'analyst'

export interface DemoUser {
  email: string
  password: string
  name: string
  role: UserRole
}

/**
 * Non-admin emails allowed to direct-write Knowledge / Skills on the web desk.
 * Admin role always can; keep this list tight.
 */
export const KNOWLEDGE_SKILLS_WRITE_EMAILS = ['ops@hytechc.com'] as const

/** Seeded demo accounts for GitHub Pages (no backend). */
export const DEMO_USERS: DemoUser[] = [
  {
    email: 'ops@hytech.com',
    password: 'OpsDemo2026!',
    name: 'Risk Ops',
    role: 'risk_ops',
  },
  {
    email: 'ops@hytechc.com',
    password: 'OpsDemo2026!',
    name: 'Risk Ops (hytechc)',
    role: 'risk_ops',
  },
  {
    email: 'risk.ops@hytech.com',
    password: 'RiskDemo2026!',
    name: 'Risk Ops',
    role: 'risk_ops',
  },
  {
    email: 'analyst@hytech.com',
    password: 'RiskDemo2026!',
    name: 'Risk Analyst',
    role: 'analyst',
  },
  {
    email: 'admin@hytech.com',
    password: 'AdminDemo2026!',
    name: 'Risk Admin',
    role: 'admin',
  },
]

/** Hytech org emails used across V Exchange tooling. */
export function isHytechEmail(email: string): boolean {
  const e = email.trim().toLowerCase()
  return /@(hytech\.com|hytechc\.com|hytechpro\.com)$/i.test(e)
}

/** Direct write to Knowledge / Skills on the web desk. */
export function canDirectWriteKnowledgeSkills(
  email: string | null | undefined,
  role: UserRole | string | null | undefined,
): boolean {
  if (role === 'admin') return true
  const e = String(email || '')
    .trim()
    .toLowerCase()
  if (!e) return false
  return (KNOWLEDGE_SKILLS_WRITE_EMAILS as readonly string[]).includes(e)
}

export function authenticate(email: string, password: string): DemoUser | null {
  const e = email.trim().toLowerCase()
  if (!isHytechEmail(e)) return null
  const user = DEMO_USERS.find((u) => u.email.toLowerCase() === e)
  if (!user || user.password !== password) return null
  return user
}
