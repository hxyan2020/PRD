import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getFlashcardFields, type FlashcardField } from '../data/flashcards'
import { useLanguage } from '../i18n/LanguageContext'
import {
  countActiveCardsLeft,
  countFieldProgress,
} from '../lib/flashcardProgress'
import {
  formatStudyDuration,
  getAllFlashcardLastReviewedAt,
  getAllFlashcardStudyMs,
} from '../lib/flashcardStudyTime'

type DeckSort = 'recent' | 'alpha' | 'remaining'

const SORT_STORAGE_KEY = 'ownlab-flashcards-deck-sort'

function readSort(): DeckSort {
  try {
    const raw = localStorage.getItem(SORT_STORAGE_KEY)
    if (raw === 'alpha' || raw === 'remaining' || raw === 'recent') return raw
  } catch {
    /* ignore */
  }
  return 'recent'
}

function titleOf(field: FlashcardField, lang: 'en' | 'zh') {
  return lang === 'zh' ? field.titleZh : field.titleEn
}

export function Flashcards() {
  const { lang, t } = useLanguage()
  const location = useLocation()
  const fields = getFlashcardFields()
  const [studyMs, setStudyMs] = useState(() => getAllFlashcardStudyMs())
  const [lastAt, setLastAt] = useState(() => getAllFlashcardLastReviewedAt())
  const [sort, setSort] = useState<DeckSort>(() => readSort())
  const [tick, setTick] = useState(0)

  // Refresh totals whenever we land back on this page (after leaving a deck).
  useEffect(() => {
    setStudyMs(getAllFlashcardStudyMs())
    setLastAt(getAllFlashcardLastReviewedAt())
    setTick((n) => n + 1)
  }, [location.key])

  function onSortChange(next: DeckSort) {
    setSort(next)
    try {
      localStorage.setItem(SORT_STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
  }

  const ordered = useMemo(() => {
    void tick
    const rows = fields.map((field) => {
      const cardIds = field.cards.map((c) => c.id)
      const progress = countFieldProgress(field.id, cardIds)
      const remaining = countActiveCardsLeft(field.id, cardIds)
      return {
        field,
        progress,
        remaining,
        lastAt: lastAt[field.id] ?? 0,
        title: titleOf(field, lang),
      }
    })

    rows.sort((a, b) => {
      // Available decks first, locked last — within each group apply sort.
      if (a.field.available !== b.field.available) {
        return a.field.available ? -1 : 1
      }
      if (sort === 'alpha') {
        return a.title.localeCompare(b.title, lang === 'zh' ? 'zh' : 'en', {
          sensitivity: 'base',
        })
      }
      if (sort === 'remaining') {
        if (a.remaining !== b.remaining) return a.remaining - b.remaining
        return a.title.localeCompare(b.title, lang === 'zh' ? 'zh' : 'en', {
          sensitivity: 'base',
        })
      }
      // recent
      if (a.lastAt !== b.lastAt) return b.lastAt - a.lastAt
      return a.title.localeCompare(b.title, lang === 'zh' ? 'zh' : 'en', {
        sensitivity: 'base',
      })
    })
    return rows
  }, [fields, lang, lastAt, sort, tick])

  return (
    <div className="page flashcards-page">
      <header className="page-header">
        <p className="eyebrow">{t('flashcardsEyebrow')}</p>
        <h1 className="page-title">{t('flashcardsTitle')}</h1>
        <p className="section-lede">{t('flashcardsLede')}</p>
      </header>

      <div className="flashcards-sort notebook-sort">
        <label htmlFor="flashcards-sort">{t('flashcardsSortLabel')}</label>
        <select
          id="flashcards-sort"
          value={sort}
          onChange={(e) => onSortChange(e.target.value as DeckSort)}
        >
          <option value="recent">{t('flashcardsSortRecent')}</option>
          <option value="alpha">{t('flashcardsSortAlpha')}</option>
          <option value="remaining">{t('flashcardsSortRemaining')}</option>
        </select>
      </div>

      <section className="flashcard-field-grid" aria-label={t('flashcardsTitle')}>
        {ordered.map(({ field, progress, remaining, title }) => {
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

          const stats = (
            <div className="flashcard-field-stats">
              <span>{t('flashcardsStatPassed', { n: progress.passed })}</span>
              <span>{t('flashcardsStatRepeat', { n: progress.repeat })}</span>
              <span>
                {t('flashcardsStatUnreviewed', { n: progress.unreviewed })}
              </span>
              <span>{t('flashcardsStatNoted', { n: progress.noted })}</span>
              {field.available ? (
                <span className="flashcard-field-left">
                  {t('flashcardsCardsLeft', { n: remaining })}
                </span>
              ) : null}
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
