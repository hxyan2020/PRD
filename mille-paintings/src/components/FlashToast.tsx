import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import './FlashToast.css'

const FLASH_KEY = 'mille.authFlash'

export type AuthFlash = 'signin' | 'signup'

export function setAuthFlash(kind: AuthFlash) {
  try {
    sessionStorage.setItem(FLASH_KEY, kind)
  } catch {
    /* private mode */
  }
}

export function FlashToast() {
  const { t } = useI18n()
  const location = useLocation()
  const [message, setMessage] = useState('')

  useEffect(() => {
    let kind: string | null = null
    try {
      kind = sessionStorage.getItem(FLASH_KEY)
      if (kind) sessionStorage.removeItem(FLASH_KEY)
    } catch {
      kind = null
    }
    if (kind !== 'signin' && kind !== 'signup') return

    setMessage(kind === 'signup' ? t('authSuccessSignUp') : t('authSuccessSignIn'))
    const hide = window.setTimeout(() => setMessage(''), 4200)
    return () => window.clearTimeout(hide)
  }, [location.key, t])

  if (!message) return null

  return (
    <div className="flash-toast" role="status" aria-live="polite">
      <p>{message}</p>
      <button type="button" className="flash-toast-close" aria-label={t('close')} onClick={() => setMessage('')}>
        ×
      </button>
    </div>
  )
}
