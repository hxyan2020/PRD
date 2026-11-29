import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { setAuthFlash } from '../components/FlashToast'
import { useAuth } from '../data/AuthProvider'
import { useI18n } from '../i18n/I18nContext'
import './AuthPage.css'

type Mode = 'signin' | 'signup'

type AuthLocationState = {
  next?: string
  reason?: 'collect' | 'prefs'
}

function authErrorMessage(t: (k: string) => string, err: unknown): string {
  const code = err instanceof Error ? err.message : ''
  switch (code) {
    case 'invalid_email':
      return t('authErrorEmail')
    case 'weak_password':
      return t('authErrorPassword')
    case 'email_taken':
      return t('authErrorTaken')
    case 'invalid_credentials':
      return t('authErrorCredentials')
    default:
      return t('authErrorGeneric')
  }
}

function safeNextPath(next: unknown): string {
  if (typeof next !== 'string' || !next.startsWith('/') || next.startsWith('//')) {
    return '/collection'
  }
  return next
}

export function AuthPage() {
  const { t } = useI18n()
  const { user, ready, signIn, signUp, signOut, cloudEnabled, syncing } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo = safeNextPath((location.state as AuthLocationState | null)?.next)
  const promptReason = (location.state as AuthLocationState | null)?.reason
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmSignOut, setConfirmSignOut] = useState(false)

  if (!ready) {
    return (
      <main className="auth-page">
        <p className="auth-muted">{t('opening')}</p>
      </main>
    )
  }

  if (user) {
    return (
      <main className="auth-page">
        <header>
          <p className="eyebrow">{t('navAccount')}</p>
          <h1>{t('authSignedInTitle')}</h1>
          <p>{t('authSignedInLede')}</p>
        </header>
        <section className="auth-card">
          <p className="auth-email">{user.email}</p>
          {cloudEnabled ? <p className="auth-muted">{t('authCloudOn')}</p> : null}
          <div className="auth-actions">
            <button
              type="button"
              className="btn ghost"
              disabled={busy || syncing}
              onClick={() => setConfirmSignOut(true)}
            >
              {t('authSignOut')}
            </button>
            <Link to="/collection" className="btn primary">
              {t('navCollection')}
            </Link>
          </div>
        </section>

        {confirmSignOut ? (
          <div
            className="auth-confirm-backdrop"
            role="presentation"
            onClick={() => !busy && setConfirmSignOut(false)}
          >
            <div
              className="auth-confirm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="auth-signout-title"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="auth-confirm-eyebrow">{t('navAccount')}</p>
              <h2 id="auth-signout-title">{t('authSignOutConfirmTitle')}</h2>
              <p>{t('authSignOutConfirmBody')}</p>
              <div className="auth-confirm-actions">
                <button
                  type="button"
                  className="btn primary"
                  disabled={busy || syncing}
                  onClick={async () => {
                    setBusy(true)
                    try {
                      await signOut()
                      setConfirmSignOut(false)
                    } finally {
                      setBusy(false)
                    }
                  }}
                >
                  {busy || syncing ? t('authWorking') : t('authSignOutConfirm')}
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  disabled={busy || syncing}
                  onClick={() => setConfirmSignOut(false)}
                >
                  {t('authSignOutCancel')}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </main>
    )
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'signup') await signUp(email, password)
      else await signIn(email, password)
      setAuthFlash(mode === 'signup' ? 'signup' : 'signin')
      navigate(returnTo, { replace: true })
    } catch (err) {
      setError(authErrorMessage(t, err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <header>
        <p className="eyebrow">{t('navAccount')}</p>
        <h1>{mode === 'signup' ? t('authSignUpTitle') : t('authSignInTitle')}</h1>
        <p>
          {promptReason === 'collect'
            ? t('loginPromptCollect')
            : promptReason === 'prefs'
              ? t('loginPromptPrefs')
              : mode === 'signup'
                ? t('authSignUpLede')
                : t('authSignInLede')}
        </p>
      </header>

      <section className="auth-card">
        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            className={mode === 'signin' ? 'on' : ''}
            onClick={() => {
              setMode('signin')
              setError('')
            }}
          >
            {t('authSignIn')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={mode === 'signup' ? 'on' : ''}
            onClick={() => {
              setMode('signup')
              setError('')
            }}
          >
            {t('authSignUp')}
          </button>
        </div>

        <form className="auth-form" onSubmit={onSubmit}>
          <label>
            <span>{t('authEmail')}</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label>
            <span>{t('authPassword')}</span>
            <input
              type="password"
              name="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('authPasswordHint')}
            />
          </label>
          {error ? <p className="auth-error">{error}</p> : null}
          <button type="submit" className="btn primary" disabled={busy || syncing}>
            {busy || syncing
              ? t('authWorking')
              : mode === 'signup'
                ? t('authCreateAccount')
                : t('authSignIn')}
          </button>
        </form>
        {cloudEnabled ? <p className="auth-muted">{t('authCloudOn')}</p> : null}
      </section>
    </main>
  )
}

/** Guard helper if a route should require login later. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth()
  if (!ready) return null
  if (!user) return <Navigate to="/account" replace />
  return <>{children}</>
}
