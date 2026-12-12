import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getFlashcardFields } from '../data/flashcards'
import { useLanguage } from '../i18n/LanguageContext'
import { countFieldProgress } from '../lib/flashcardProgress'
import {
  formatStudyDuration,
  getAllFlashcardStudyMs,
} from '../lib/flashcardStudyTime'

export function Flashcards() {
  const { lang, t } = useLanguage()
  const location = useLocation()
  const fields = getFlashcardFields()
  const [studyMs, setStudyMs] = useState(() => getAllFlashcardStudyMs())
  const [tick, setTick] = useState(0)

  // Refresh totals whenever we land back on this page (after leaving a deck).
  useEffect(() => {
    setStudyMs(getAllFlashcardStudyMs())
    setTick((n) => n + 1)
  }, [location.key])

  return (
    <div className="page flashcards-page">
      <header className="page-header">
        <p className="eyebrow">{t('flashcardsEyebrow')}</p>
        <h1 className="page-title">{t('flashcardsTitle')}</h1>
        <p className="section-lede">{t('flashcardsLede')}</p>
      </header>

      <section className="flashcard-field-grid" aria-label={t('flashcardsTitle')}>
        {fields.map((field) => {
          const title = lang === 'zh' ? field.titleZh : field.titleEn
          const blurb = lang === 'zh' ? field.blurbZh : field.blurbEn
          const ready = field.cards.length
          const countLabel = t('flashcardsCount', {
            ready,
            total: field.targetCount,
          })
          const themeClass = `theme-${field.theme}`
          const spentMs = studyMs[field.id] ?? 0
          const timeLabel =
            spentMs > 0
              ? t('flashcardsStudyTime', {
                  time: formatStudyDuration(spentMs, lang),
                })
              : t('flashcardsStudyTimeNone')
          const progress = countFieldProgress(
            field.id,
            field.cards.map((c) => c.id),
          )
          // tick forces re-read after navigation
          void tick

          const stats = (
            <div className="flashcard-field-stats">
              <span>{t('flashcardsStatPassed', { n: progress.passed })}</span>
              <span>{t('flashcardsStatRepeat', { n: progress.repeat })}</span>
              <span>{t('flashcardsStatUnreviewed', { n: progress.unreviewed })}</span>
              <span>{t('flashcardsStatNoted', { n: progress.noted })}</span>
            </div>
          )

          if (!field.available) {
            return (
              <div
                key={field.id}
                className={`flashcard-field-card is-locked ${themeClass}`}
                aria-disabled="true"
              >
                <p className="flashcard-field-kicker">{t('flashcardsComingSoon')}</p>
                <h2>{title}</h2>
                <p>{blurb}</p>
                <span className="flashcard-field-meta">{countLabel}</span>
                <span className="flashcard-field-time">{timeLabel}</span>
                {stats}
              </div>
            )
          }

          return (
            <Link
              key={field.id}
              to={`/flashcards/${field.id}`}
              className={`flashcard-field-card is-available ${themeClass}`}
            >
              <p className="flashcard-field-kicker">{t('flashcardsReady')}</p>
              <h2>{title}</h2>
              <p>{blurb}</p>
              <span className="flashcard-field-meta">{countLabel}</span>
              <span className="flashcard-field-time">{timeLabel}</span>
              {stats}
              <span className="flashcard-field-cta">{t('flashcardsOpenDeck')}</span>
            </Link>
          )
        })}
      </section>
    </div>
  )
}
