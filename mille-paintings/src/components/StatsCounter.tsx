import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { usePaintingsStore } from '../data/PaintingsProvider'
import './StatsCounter.css'

export function StatsCounter({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n()
  const { stats } = usePaintingsStore()
  const rootRef = useRef<HTMLDivElement>(null)
  const tipId = useId()
  const [hover, setHover] = useState(false)
  const [pinned, setPinned] = useState(false)
  const open = hover || pinned

  useEffect(() => {
    if (!pinned) return
    const onDoc = (e: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setPinned(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPinned(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('touchstart', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('touchstart', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [pinned])

  return (
    <div
      className={`stats-counter ${compact ? 'compact' : ''} ${open ? 'open' : ''}`}
      ref={rootRef}
      aria-live="polite"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <button
        type="button"
        className="stats-trigger"
        aria-expanded={open}
        aria-controls={tipId}
        aria-describedby={open ? tipId : undefined}
        onClick={() => setPinned((v) => !v)}
      >
        <span className="stat" title={t('viewed')}>
          <span className="stat-label">{t('viewed')}</span>
          <strong className="stat-value">{stats.viewed}</strong>
        </span>
        <span className="stat-sep" aria-hidden="true">
          ·
        </span>
        <span className="stat" title={t('collectedCount')}>
          <span className="stat-label">{t('collectedCount')}</span>
          <strong className="stat-value">{stats.collected}</strong>
        </span>
      </button>

      {open ? (
        <div id={tipId} className="stats-popover" role="tooltip">
          <p className="stats-popover-row">
            <strong className="stats-popover-n">{stats.viewed}</strong>
            <span>{t('statsViewedHint')}</span>
          </p>
          <p className="stats-popover-row">
            <strong className="stats-popover-n">{stats.collected}</strong>
            <span>{t('statsCollectedHint')}</span>
          </p>
          <Link to="/collection" className="stats-popover-link" onClick={() => setPinned(false)}>
            {t('statsOpenCollection')}
          </Link>
        </div>
      ) : null}
    </div>
  )
}
