import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import './FlashToast.css'

const FLASH_KEY = 'mille.authFlash'
const FLASH_EVENT = 'mille:auth-flash'

export type AuthFlash = 'signin' | 'signup'

export function setAuthFlash(kind: AuthFlash) {
  try {
    sessionStorage.setItem(FLASH_KEY, kind)
  } catch {
    /* private mode */
  }
  window.dispatchEvent(new CustomEvent(FLASH_EVENT, { detail: kind }))
}

function readFlash(): AuthFlash | null {
  try {
    const kind = sessionStorage.getItem(FLASH_KEY)
    if (kind === 'signin' || kind === 'signup') {
      sessionStorage.removeItem(FLASH_KEY)
      return kind
    }
  } catch {
    /* ignore */
  }
  return null
}

export function FlashToast() {
  const { t } = useI18n()
  const location = useLocation()
  const [message, setMessage] = useState('')

  useEffect(() => {
    const show = (kind: AuthFlash) => {
      setMessage(kind === 'signup' ? t('authSuccessSignUp') : t('authSuccessSignIn'))
    }

    const pending = readFlash()
    if (pending) show(pending)

    const onFlash = (e: Event) => {
      const kind = (e as CustomEvent<AuthFlash>).detail
      if (kind === 'signin' || kind === 'signup') {
        try {
          sessionStorage.removeItem(FLASH_KEY)
        } catch {
          /* ignore */
        }
        show(kind)
      }
    }
    window.addEventListener(FLASH_EVENT, onFlash)
    return () => window.removeEventListener(FLASH_EVENT, onFlash)
  }, [location.key, t])

  useEffect(() => {
    if (!message) return
    const hide = window.setTimeout(() => setMessage(''), 4200)
    return () => window.clearTimeout(hide)
  }, [message])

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
