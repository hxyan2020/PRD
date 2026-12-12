import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getFlashcardField } from '../data/flashcards'
import { useFlashcardStudyTimer } from '../hooks/useFlashcardStudyTimer'
import { useLanguage } from '../i18n/LanguageContext'

function shuffleIds(ids: string[]): string[] {
  const next = [...ids]
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = next[i]!
    next[i] = next[j]!
    next[j] = tmp
  }
  return next
}

export function FlashcardReview() {
  const { fieldId } = useParams()
  const { lang, t } = useLanguage()
  const field = getFlashcardField(fieldId)
  useFlashcardStudyTimer(field?.available ? field.id : null)

  const cards = field?.cards ?? []
  const [order, setOrder] = useState<string[]>(() => cards.map((c) => c.id))
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)

  useEffect(() => {
    setOrder(cards.map((c) => c.id))
    setIndex(0)
    setFlipped(false)
  }, [fieldId, cards])

  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards])
  const current = byId.get(order[index] ?? '')

  if (!field || !field.available) {
    return <Navigate to="/flashcards" replace />
  }

  const title = lang === 'zh' ? field.titleZh : field.titleEn
  const total = order.length
  const position = total === 0 ? 0 : index + 1

  function go(delta: number) {
    if (total === 0) return
    setFlipped(false)
    setIndex((prev) => {
      const next = prev + delta
      if (next < 0) return total - 1
      if (next >= total) return 0
      return next
    })
  }

  return (
    <div className={`page flashcard-review-page theme-${field.theme}`}>
      <header className="page-header">
        <p className="eyebrow">
          <Link to="/flashcards" className="flashcard-back-link">
            {t('flashcardsBack')}
          </Link>
        </p>
        <h1 className="page-title">{title}</h1>
        <p className="section-lede">
          {total === 0
            ? t('flashcardsEmptyLede')
            : t('flashcardsReviewLede', { n: field.targetCount })}
        </p>
      </header>

      {total === 0 ? (
        <div className="flashcard-empty">
          <p>{t('flashcardsEmptyBody')}</p>
          <Link className="btn ghost" to="/flashcards">
            {t('flashcardsBack')}
          </Link>
        </div>
      ) : (
        <>
          <div className="flashcard-progress" aria-live="polite">
            <span>
              {t('flashcardsProgress', { current: position, total })}
            </span>
            <button
              type="button"
              className="btn ghost flashcard-shuffle"
              onClick={() => {
                setOrder((ids) => shuffleIds(ids))
                setIndex(0)
                setFlipped(false)
              }}
            >
              {t('flashcardsShuffle')}
            </button>
          </div>

          <button
            type="button"
            className={`flashcard-face${flipped ? ' is-flipped' : ''}`}
            onClick={() => setFlipped((v) => !v)}
            aria-pressed={flipped}
          >
            <span className="flashcard-face-label">
              {flipped ? t('flashcardsAnswer') : t('flashcardsQuestion')}
            </span>
            <span className="flashcard-face-body">
              {flipped ? current?.answer : current?.question}
            </span>
            <span className="flashcard-face-hint">{t('flashcardsTapFlip')}</span>
          </button>

          <div className="flashcard-controls">
            <button type="button" className="btn ghost" onClick={() => go(-1)}>
              {t('flashcardsPrev')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setFlipped((v) => !v)}
            >
              {flipped ? t('flashcardsShowQuestion') : t('flashcardsShowAnswer')}
            </button>
            <button type="button" className="btn ghost" onClick={() => go(1)}>
              {t('flashcardsNext')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
