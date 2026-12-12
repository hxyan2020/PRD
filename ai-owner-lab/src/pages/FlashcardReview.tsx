import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getFlashcardField } from '../data/flashcards'
import { useFlashcardStudyTimer } from '../hooks/useFlashcardStudyTimer'
import { notebookStore } from '../hooks/notebookStore'
import { useLanguage } from '../i18n/LanguageContext'
import {
  clearCardEdit,
  getCardEdit,
  resolveCards,
  setCardEdit,
} from '../lib/flashcardEdits'
import {
  countFieldProgress,
  getCardMark,
  isCardNoted,
  markCardNoted,
  orderIdsForReview,
  setCardMark,
  type FlashcardCounts,
  type FlashcardMark,
} from '../lib/flashcardProgress'

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function FlashcardReview() {
  const { fieldId } = useParams()
  const { lang, t } = useLanguage()
  const field = getFlashcardField(fieldId)
  useFlashcardStudyTimer(field?.available ? field.id : null)

  const seedCards = field?.cards ?? []
  const [editsTick, setEditsTick] = useState(0)
  const cards = useMemo(
    () => (field ? resolveCards(field.id, seedCards) : []),
    [field, seedCards, editsTick],
  )
  const [order, setOrder] = useState<string[]>(() =>
    field
      ? orderIdsForReview(
          field.id,
          field.cards.map((c) => c.id),
        )
      : [],
  )
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draftQuestion, setDraftQuestion] = useState('')
  const [draftAnswer, setDraftAnswer] = useState('')
  const [counts, setCounts] = useState<FlashcardCounts>(() =>
    field
      ? countFieldProgress(
          field.id,
          field.cards.map((c) => c.id),
        )
      : { total: 0, passed: 0, repeat: 0, unreviewed: 0, noted: 0 },
  )
  const [currentMark, setCurrentMark] = useState<FlashcardMark | null>(null)
  const [currentNoted, setCurrentNoted] = useState(false)
  const [noteBusy, setNoteBusy] = useState(false)
  const [noteMsg, setNoteMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!field) {
      setOrder([])
      setIndex(0)
      setFlipped(false)
      setEditing(false)
      setNoteMsg(null)
      return
    }
    // Fresh session: due cards (Repeat + unreviewed) before Passed.
    setOrder(orderIdsForReview(field.id, seedCards.map((c) => c.id)))
    setIndex(0)
    setFlipped(false)
    setEditing(false)
    setNoteMsg(null)
  }, [fieldId, field, seedCards])

  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards])
  const current = byId.get(order[index] ?? '')
  const seedCurrent = seedCards.find((c) => c.id === current?.id)
  const hasLocalEdit = Boolean(
    field && current && getCardEdit(field.id, current.id),
  )

  useEffect(() => {
    if (!field) return
    const ids = seedCards.map((c) => c.id)
    setCounts(countFieldProgress(field.id, ids))
  }, [field, seedCards])

  useEffect(() => {
    if (!field || !current) {
      setCurrentMark(null)
      setCurrentNoted(false)
      return
    }
    setCurrentMark(getCardMark(field.id, current.id))
    setCurrentNoted(isCardNoted(field.id, current.id))
    setNoteMsg(null)
    setEditing(false)
  }, [field, current?.id])

  if (!field || !field.available) {
    return <Navigate to="/flashcards" replace />
  }

  const title = lang === 'zh' ? field.titleZh : field.titleEn
  const total = order.length
  const position = total === 0 ? 0 : index + 1

  function refreshCounts() {
    if (!field) return
    setCounts(
      countFieldProgress(
        field.id,
        seedCards.map((c) => c.id),
      ),
    )
  }

  function go(delta: number) {
    if (total === 0) return
    setEditing(false)
    setFlipped(false)
    setIndex((prev) => {
      const next = prev + delta
      if (next < 0) return total - 1
      if (next >= total) return 0
      return next
    })
  }

  function mark(mark: FlashcardMark) {
    if (!field || !current || editing) return
    const nextMark = currentMark === mark ? null : mark
    setCardMark(field.id, current.id, nextMark)
    setCurrentMark(nextMark)
    refreshCounts()
    if (nextMark === 'passed' || nextMark === 'repeat') {
      // Advance after a decision so review stays snappy.
      window.setTimeout(() => go(1), 180)
    }
  }

  function startEdit() {
    if (!current) return
    setDraftQuestion(current.question)
    setDraftAnswer(current.answer)
    setEditing(true)
    setNoteMsg(null)
  }

  function cancelEdit() {
    setEditing(false)
  }

  function saveEdit() {
    if (!field || !current) return
    const question = draftQuestion.trim()
    const answer = draftAnswer.trim()
    if (!question || !answer) return
    const baseQ = seedCurrent?.question ?? ''
    const baseA = seedCurrent?.answer ?? ''
    if (question === baseQ && answer === baseA) {
      clearCardEdit(field.id, current.id)
    } else {
      setCardEdit(field.id, current.id, { question, answer })
    }
    setEditsTick((n) => n + 1)
    setEditing(false)
  }

  function resetEdit() {
    if (!field || !current || !seedCurrent) return
    clearCardEdit(field.id, current.id)
    setDraftQuestion(seedCurrent.question)
    setDraftAnswer(seedCurrent.answer)
    setEditsTick((n) => n + 1)
  }

  async function addCurrentToNotes() {
    if (!field || !current || noteBusy || editing) return
    setNoteBusy(true)
    setNoteMsg(null)
    try {
      const body = [
        `<p><strong>${escapeHtml(t('flashcardsQuestion'))}</strong></p>`,
        `<p>${escapeHtml(current.question).replace(/\n/g, '<br/>')}</p>`,
        `<p><strong>${escapeHtml(t('flashcardsAnswer'))}</strong></p>`,
        `<p>${escapeHtml(current.answer).replace(/\n/g, '<br/>')}</p>`,
      ].join('')
      const noteTitle = `${lang === 'zh' ? field.titleZh : field.titleEn}: ${current.question.slice(0, 72)}`
      await notebookStore.addNote({
        title: noteTitle,
        text: body,
      })
      markCardNoted(field.id, current.id)
      setCurrentNoted(true)
      refreshCounts()
      setNoteMsg(t('flashcardsNotedOk'))
    } catch (err) {
      setNoteMsg(err instanceof Error ? err.message : t('flashcardsNotedFail'))
    } finally {
      setNoteBusy(false)
    }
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

      <div className="flashcard-stats" aria-live="polite">
        <span className="flashcard-stat is-passed">
          {t('flashcardsStatPassed', { n: counts.passed })}
        </span>
        <span className="flashcard-stat is-repeat">
          {t('flashcardsStatRepeat', { n: counts.repeat })}
        </span>
        <span className="flashcard-stat is-unreviewed">
          {t('flashcardsStatUnreviewed', { n: counts.unreviewed })}
        </span>
        <span className="flashcard-stat is-noted">
          {t('flashcardsStatNoted', { n: counts.noted })}
        </span>
      </div>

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
              {currentMark === 'passed'
                ? ` · ${t('flashcardsMarkPassed')}`
                : currentMark === 'repeat'
                  ? ` · ${t('flashcardsMarkRepeat')}`
                  : ''}
              {currentNoted ? ` · ${t('flashcardsInNotes')}` : ''}
              {hasLocalEdit ? ` · ${t('flashcardsEdited')}` : ''}
            </span>
            <div className="flashcard-progress-actions">
              {!editing ? (
                <button
                  type="button"
                  className="btn ghost flashcard-edit-btn"
                  onClick={startEdit}
                >
                  {t('flashcardsEdit')}
                </button>
              ) : null}
              <button
                type="button"
                className="btn ghost flashcard-shuffle"
                onClick={() => {
                  if (!field || editing) return
                  setOrder(
                    orderIdsForReview(
                      field.id,
                      seedCards.map((c) => c.id),
                      { shuffle: true },
                    ),
                  )
                  setIndex(0)
                  setFlipped(false)
                }}
                disabled={editing}
              >
                {t('flashcardsShuffle')}
              </button>
            </div>
          </div>

          {editing ? (
            <div className="flashcard-edit-panel">
              <label className="flashcard-edit-field">
                <span className="flashcard-face-label">
                  {t('flashcardsQuestion')}
                </span>
                <textarea
                  className="flashcard-edit-input"
                  value={draftQuestion}
                  onChange={(e) => setDraftQuestion(e.target.value)}
                  rows={4}
                  autoFocus
                />
              </label>
              <label className="flashcard-edit-field">
                <span className="flashcard-face-label">
                  {t('flashcardsAnswer')}
                </span>
                <textarea
                  className="flashcard-edit-input"
                  value={draftAnswer}
                  onChange={(e) => setDraftAnswer(e.target.value)}
                  rows={5}
                />
              </label>
              <div className="flashcard-edit-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={saveEdit}
                  disabled={!draftQuestion.trim() || !draftAnswer.trim()}
                >
                  {t('flashcardsSaveEdit')}
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={cancelEdit}
                >
                  {t('flashcardsCancelEdit')}
                </button>
                {hasLocalEdit ||
                draftQuestion !== (seedCurrent?.question ?? '') ||
                draftAnswer !== (seedCurrent?.answer ?? '') ? (
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={resetEdit}
                  >
                    {t('flashcardsResetEdit')}
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <button
              type="button"
              className={`flashcard-face${flipped ? ' is-flipped' : ''}`}
              onClick={() => setFlipped((v) => !v)}
              aria-pressed={flipped}
              aria-label={
                flipped ? t('flashcardsShowQuestion') : t('flashcardsShowAnswer')
              }
            >
              <span className="flashcard-face-label">
                {flipped ? t('flashcardsAnswer') : t('flashcardsQuestion')}
              </span>
              <span className="flashcard-face-body">
                {flipped ? current?.answer : current?.question}
              </span>
              <span className="flashcard-face-hint">
                {flipped ? t('flashcardsTapFlipBack') : t('flashcardsTapFlip')}
              </span>
            </button>
          )}

          {!editing && flipped ? (
            <>
              <div className="flashcard-mark-row">
                <button
                  type="button"
                  className={`btn flashcard-mark-btn is-passed${currentMark === 'passed' ? ' on' : ''}`}
                  onClick={() => mark('passed')}
                >
                  {t('flashcardsMarkPassed')}
                </button>
                <button
                  type="button"
                  className={`btn flashcard-mark-btn is-repeat${currentMark === 'repeat' ? ' on' : ''}`}
                  onClick={() => mark('repeat')}
                >
                  {t('flashcardsMarkRepeat')}
                </button>
                <button
                  type="button"
                  className={`btn flashcard-mark-btn is-noted${currentNoted ? ' on' : ''}`}
                  onClick={() => void addCurrentToNotes()}
                  disabled={noteBusy || currentNoted}
                >
                  {currentNoted
                    ? t('flashcardsInNotes')
                    : noteBusy
                      ? t('flashcardsNoting')
                      : t('flashcardsAddToNotes')}
                </button>
              </div>
              {noteMsg ? <p className="flashcard-note-msg">{noteMsg}</p> : null}
            </>
          ) : null}

          <div className="flashcard-controls">
            <button
              type="button"
              className="btn ghost"
              onClick={() => go(-1)}
              disabled={editing}
            >
              {t('flashcardsPrev')}
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => go(1)}
              disabled={editing}
            >
              {t('flashcardsNext')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
