import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../data/AuthProvider'
import { usePaintingsStore } from '../data/PaintingsProvider'
import { useI18n } from '../i18n/I18nContext'
import { LanguagePicker } from './LanguagePicker'
import { StatsCounter } from './StatsCounter'
import './SiteHeader.css'

export function SiteHeader() {
  const { t } = useI18n()
  const { user } = useAuth()
  const store = usePaintingsStore()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const galleryCount = store.status === 'ready' ? store.totalCount : 1000
  const brandSub =
    store.status === 'ready' ? t('brandSubCount', { n: galleryCount }) : t('brandSub')

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 860) setOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('nav-open', open)
    return () => document.body.classList.remove('nav-open')
  }, [open])

  useEffect(() => {
    document.title = t('documentTitle', { n: galleryCount })
  }, [galleryCount, t])

  const close = () => setOpen(false)

  return (
    <header className={`site-header ${open ? 'menu-open' : ''}`}>
      <Link to="/" className="brand" onClick={close}>
        <span className="brand-mark">{t('brand')}</span>
        <span className="brand-sub">{brandSub}</span>
      </Link>

      <div className="header-stats-slot">
        <StatsCounter />
      </div>

      <button
        type="button"
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? t('close') : t('menu')}
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
        <span />
      </button>

      {open ? (
        <button type="button" className="nav-backdrop" aria-label={t('close')} onClick={close} />
      ) : null}

      <div id="mobile-nav-panel" className={`header-panel ${open ? 'open' : ''}`}>
        <nav className="nav" onClick={close}>
          <NavLink to="/" end>
            {t('navHome')}
          </NavLink>
          <NavLink to="/today">{t('navToday')}</NavLink>
          <NavLink to="/gallery">{t('navGallery')}</NavLink>
          <NavLink to="/collection">{t('navCollection')}</NavLink>
          <NavLink to="/preferences">{t('navPrefs')}</NavLink>
          <NavLink to="/account" className="nav-account">
            {user ? t('navAccount') : t('authSignIn')}
          </NavLink>
        </nav>
        <LanguagePicker />
      </div>
    </header>
  )
}
