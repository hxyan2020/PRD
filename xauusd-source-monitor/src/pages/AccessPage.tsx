import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import {
  CONFIG_AREAS,
  canManageRoles,
  loadAccess,
  saveAccess,
  type ConfigArea,
  type DeskRole,
} from '../auth/access'
import { useAuth } from '../auth/AuthContext'
import { isHytechEmail } from '../auth/users'
import { useLocale } from '../i18n/locale'

const AREA_LABEL = {
  market: 'accessAreaMarket',
  skills: 'accessAreaSkills',
  knowledge: 'accessAreaKnowledge',
  analysis: 'accessAreaAnalysis',
  investigate: 'accessAreaInvestigate',
  reports: 'accessAreaReports',
  lark: 'accessAreaLark',
} as const

function emptyRights(): Record<ConfigArea, boolean> {
  return {
    market: false,
    skills: false,
    knowledge: false,
    analysis: false,
    investigate: false,
    reports: false,
    lark: false,
  }
}

export function AccessPage() {
  const { t } = useLocale()
  const { user } = useAuth()
  const [store, setStore] = useState(() => loadAccess())
  const [name, setName] = useState('')
  const [rights, setRights] = useState<Record<ConfigArea, boolean>>(emptyRights)
  const [email, setEmail] = useState('')
  const [roleId, setRoleId] = useState('analyst')
  const [error, setError] = useState('')

  if (!user || !canManageRoles(user.email)) return <Navigate to="/investigate" replace />

  const persist = (next: typeof store) => {
    saveAccess(next)
    setStore(loadAccess())
  }

  const createRole = () => {
    const label = name.trim()
    if (!label) return
    persist({
      ...store,
      roles: [
        ...store.roles,
        {
          id: `role_${Date.now().toString(36)}`,
          name: label,
          builtin: false,
          rights: { ...rights },
        },
      ],
    })
    setName('')
    setRights(emptyRights())
    setError('')
  }

  const updateRole = (id: string, patch: Partial<DeskRole>) => {
    persist({
      ...store,
      roles: store.roles.map((r) => (r.id === id && !r.builtin ? { ...r, ...patch } : r)),
    })
  }

  const deleteRole = (id: string) => {
    persist({
      roles: store.roles.filter((r) => r.id !== id || r.builtin),
      assignments: store.assignments.filter((a) => a.roleId !== id),
    })
  }

  const assign = () => {
    const e = email.trim().toLowerCase()
    if (!isHytechEmail(e)) {
      setError(t('authHytechOnly'))
      return
    }
    if (e === 'admin@hytech.com') {
      setError(t('accessProtected'))
      return
    }
    const rest = store.assignments.filter((a) => a.email !== e)
    persist({ ...store, assignments: [...rest, { email: e, roleId }] })
    setEmail('')
    setError('')
  }

  return (
    <div className="access-page">
      <section className="panel">
        <h2>{t('accessTitle')}</h2>
        <p className="sub">{t('accessSub')}</p>
        <p className="ao-muted">{t('accessProtected')}</p>
        <label className="field-label" htmlFor="role-name">
          {t('accessNamePh')}
        </label>
        <input id="role-name" value={name} placeholder={t('accessNamePh')} onChange={(e) => setName(e.target.value)} />
        <div className="access-rights">
          {CONFIG_AREAS.map((area) => (
            <label key={area} className="access-right">
              <input
                type="checkbox"
                checked={rights[area]}
                onChange={(e) => setRights((prev) => ({ ...prev, [area]: e.target.checked }))}
              />
              <span>{t(AREA_LABEL[area])}</span>
            </label>
          ))}
        </div>
        <button type="button" className="archive-btn primary-archive" disabled={!name.trim()} onClick={createRole}>
          {t('accessCreate')}
        </button>
      </section>

      <section className="panel">
        {store.roles.map((role) => (
          <article key={role.id} className="access-role">
            <header>
              {role.builtin ? (
                <h3>
                  {role.name} <span className="ao-muted">{t('accessBuiltin')}</span>
                </h3>
              ) : (
                <input
                  value={role.name}
                  aria-label={t('accessNamePh')}
                  onChange={(e) => updateRole(role.id, { name: e.target.value })}
                />
              )}
              {!role.builtin ? (
                <button type="button" className="archive-btn" onClick={() => deleteRole(role.id)}>
                  {t('accessDelete')}
                </button>
              ) : null}
            </header>
            <div className="access-rights">
              {CONFIG_AREAS.map((area) => (
                <label key={area} className="access-right">
                  <input
                    type="checkbox"
                    checked={role.rights[area]}
                    disabled={role.builtin}
                    onChange={(e) =>
                      updateRole(role.id, { rights: { ...role.rights, [area]: e.target.checked } })
                    }
                  />
                  <span>{t(AREA_LABEL[area])}</span>
                </label>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="panel">
        <h2>{t('accessAssign')}</h2>
        <div className="access-assign">
          <input
            type="email"
            value={email}
            placeholder={t('accessEmailPh')}
            onChange={(e) => setEmail(e.target.value)}
          />
          <select value={roleId} onChange={(e) => setRoleId(e.target.value)}>
            {store.roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <button type="button" className="archive-btn primary-archive" onClick={assign}>
            {t('accessSaveAssign')}
          </button>
        </div>
        {error ? <p className="feed-error">{error}</p> : null}
        {store.assignments.length ? (
          <ul className="access-assignments">
            {store.assignments.map((a) => (
              <li key={a.email}>
                <span>{a.email}</span>
                <strong>{store.roles.find((r) => r.id === a.roleId)?.name || a.roleId}</strong>
                <button
                  type="button"
                  className="archive-btn"
                  onClick={() =>
                    persist({ ...store, assignments: store.assignments.filter((x) => x.email !== a.email) })
                  }
                >
                  {t('accessRemoveAssign')}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ao-muted">{t('accessNoAssign')}</p>
        )}
      </section>
    </div>
  )
}
