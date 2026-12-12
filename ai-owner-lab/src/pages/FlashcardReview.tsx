import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { Link, Navigate, useParams } from 'react-router-dom'
import { FlashcardRichBody } from '../components/FlashcardRichBody'
import {
  RichTextEditor,
  type RichTextEditorHandle,
} from '../components/RichTextEditor'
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
  isBlankFlashcardContent,
  toFlashcardEditorHtml,
} from '../lib/flashcardRichText'
import {
  flashcardNoteTitle,
  looksLikeFlashcardNote,
} from '../lib/flashcardNoteFormat'
import {
  clampJotFabPos,
  loadJotFabPos,
  saveJotFabPos,
  type JotFabPos,
} from '../lib/flashcardJotFabPosition'
import {
  countFieldProgress,
  filterIdsForReview,
  getCardMark,
  isCardNoted,
  markCardNoted,
  setCardMark,
  unmarkCardNoted,
  type FlashcardCounts,
  type FlashcardMark,
  type FlashcardReviewFilter,
} from '../lib/flashcardProgress'
import { sanitizeHtml } from '../lib/sanitizeHtml'

const JOT_FAB_DRAG_THRESHOLD_PX = 8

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
  const [reviewFilter, setReviewFilter] = useState<FlashcardReviewFilter>('all')
  const [order, setOrder] = useState<string[]>(() =>
    field
      ? filterIdsForReview(
          field.id,
          field.cards.map((c) => c.id),
          'all',
        )
      : [],
  )
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draftQuestion, setDraftQuestion] = useState('')
  const [draftAnswer, setDraftAnswer] = useState('')
  const questionEditorRef = useRef<RichTextEditorHandle>(null)
  const answerEditorRef = useRef<RichTextEditorHandle>(null)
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
  const noteAddLock = useRef(false)
  const [jotOpen, setJotOpen] = useState(false)
  const [jotText, setJotText] = useState('')
  const [jotBusy, setJotBusy] = useState(false)
  const [jotMsg, setJotMsg] = useState<string | null>(null)
  const [jotToast, setJotToast] = useState<string | null>(null)
  const jotInputRef = useRef<HTMLTextAreaElement>(null)
  const jotToastTimer = useRef<number | null>(null)
  const jotFabRef = useRef<HTMLButtonElement>(null)
  const [jotFabPos, setJotFabPos] = useState<JotFabPos | null>(() => loadJotFabPos())
  const [jotFabDragging, setJotFabDragging] = useState(false)
  const jotFabDrag = useRef<{
    pointerId: number
    startX: number
    startY: number
    originLeft: number
    originTop: number
    moved: boolean
  } | null>(null)

  useEffect(() => {
    if (!field) {
      setOrder([])
      setIndex(0)
      setFlipped(false)
      setEditing(false)
      setNoteMsg(null)
      return
    }
    // Fresh session: due cards (Repeat + unreviewed) before Passed (still included).
    setReviewFilter('all')
    setOrder(
      filterIdsForReview(
        field.id,
        seedCards.map((c) => c.id),
        'all',
      ),
    )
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

  useEffect(() => {
    if (!jotOpen) return
    const id = window.setTimeout(() => jotInputRef.current?.focus(), 40)
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !jotBusy) {
        e.preventDefault()
        setJotOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(id)
      window.removeEventListener('keydown', onKey)
    }
  }, [jotOpen, jotBusy])

  useEffect(() => {
    return () => {
      if (jotToastTimer.current != null) window.clearTimeout(jotToastTimer.current)
    }
  }, [])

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

  function rebuildOrder(
    nextFilter: FlashcardReviewFilter,
    options?: { shuffle?: boolean; preferId?: string | null },
  ) {
    if (!field) return [] as string[]
    const ids = filterIdsForReview(
      field.id,
      seedCards.map((c) => c.id),
      nextFilter,
      { shuffle: options?.shuffle },
    )
    setOrder(ids)
    if (ids.length === 0) {
      setIndex(0)
      return ids
    }
    const prefer = options?.preferId
    const preferIdx = prefer ? ids.indexOf(prefer) : -1
    setIndex((prev) => {
      if (preferIdx >= 0) return preferIdx
      return Math.min(prev, ids.length - 1)
    })
    return ids
  }

  function selectFilter(next: FlashcardReviewFilter) {
    // Tap an active filter again (or choose Show all) to return to the full deck.
    const resolved =
      next === 'all' || reviewFilter === next ? 'all' : next
    setReviewFilter(resolved)
    setFlipped(false)
    setEditing(false)
    rebuildOrder(resolved)
  }

  function go(delta: number) {
    if (!field || total === 0) return
    setEditing(false)
    setFlipped(false)

    // Defensive: never land on Passed/In-notes while browsing the active deck.
    if (reviewFilter === 'all') {
      const fresh = filterIdsForReview(
        field.id,
        seedCards.map((c) => c.id),
        'all',
      )
      if (fresh.length === 0) {
        setOrder([])
        setIndex(0)
        return
      }
      if (fresh.length !== order.length || fresh.some((id, i) => id !== order[i])) {
        setOrder(fresh)
      }
      setIndex((prev) => {
        const currentId = order[prev]
        let from = currentId ? fresh.indexOf(currentId) : prev
        if (from < 0) from = Math.min(prev, fresh.length - 1)
        const next = (from + delta + fresh.length * 10) % fresh.length
        return next
      })
      return
    }

    setIndex((prev) => {
      const next = prev + delta
      if (next < 0) return total - 1
      if (next >= total) return 0
      return next
    })
  }

  function mark(next: FlashcardMark) {
    if (!field || !current || editing) return
    const cardId = current.id
    const fromIdx = index
    const nextId =
      order.length > 1 ? order[(fromIdx + 1) % order.length]! : null
    const nextMark = currentMark === next ? null : next
    setCardMark(field.id, cardId, nextMark)
    setCurrentMark(nextMark)
    refreshCounts()

    // Drop Passed (and other filter membership changes) from the queue immediately
    // so Next/Prev cannot cycle back onto a just-passed card.
    rebuildOrder(reviewFilter, {
      preferId:
        nextMark == null
          ? cardId
          : nextId && nextId !== cardId
            ? nextId
            : null,
    })
    setFlipped(false)
  }

  function startEdit() {
    if (!current) return
    setDraftQuestion(toFlashcardEditorHtml(current.question))
    setDraftAnswer(toFlashcardEditorHtml(current.answer))
    setEditing(true)
    setNoteMsg(null)
  }

  function cancelEdit() {
    setEditing(false)
  }

  function saveEdit() {
    if (!field || !current) return
    const question = sanitizeHtml(
      questionEditorRef.current?.getSanitizedHtml() ?? draftQuestion,
    )
    const answer = sanitizeHtml(
      answerEditorRef.current?.getSanitizedHtml() ?? draftAnswer,
    )
    if (isBlankFlashcardContent(question) || isBlankFlashcardContent(answer)) return
    setCardEdit(field.id, current.id, { question, answer })
    setEditsTick((n) => n + 1)
    setEditing(false)
  }

  function resetEdit() {
    if (!field || !current || !seedCurrent) return
    clearCardEdit(field.id, current.id)
    setDraftQuestion(toFlashcardEditorHtml(seedCurrent.question))
    setDraftAnswer(toFlashcardEditorHtml(seedCurrent.answer))
    setEditsTick((n) => n + 1)
  }

  async function addCurrentToNotes() {
    if (!field || !current || editing) return
    if (noteBusy || noteAddLock.current) {
      setNoteMsg(t('flashcardsAlreadyNoted'))
      return
    }
    const cardId = current.id
    const noteTitle = flashcardNoteTitle(current.question)
    if (currentNoted || isCardNoted(field.id, cardId)) {
      setCurrentNoted(true)
      setNoteMsg(t('flashcardsAlreadyNoted'))
      return
    }
    noteAddLock.current = true
    const fromIdx = index
    const nextId =
      order.length > 1 ? order[(fromIdx + 1) % order.length]! : null
    setNoteBusy(true)
    setNoteMsg(null)
    try {
      await notebookStore.ready()
      const alreadyInNotebook = notebookStore
        .get()
        .some(
          (entry) =>
            entry.type === 'note' &&
            looksLikeFlashcardNote(entry) &&
            (entry.title || '').trim() === noteTitle,
        )
      if (alreadyInNotebook) {
        markCardNoted(field.id, cardId)
        setCurrentNoted(true)
        refreshCounts()
        setNoteMsg(t('flashcardsAlreadyNoted'))
        rebuildOrder(reviewFilter, {
          preferId: nextId && nextId !== cardId ? nextId : null,
        })
        setFlipped(false)
        return
      }
      const qHtml = toFlashcardEditorHtml(current.question)
      const aHtml = toFlashcardEditorHtml(current.answer)
      const body = [
        `<p><strong>${t('flashcardsQuestion')}</strong></p>`,
        qHtml,
        `<p><strong>${t('flashcardsAnswer')}</strong></p>`,
        aHtml,
      ].join('')
      const deckName = lang === 'zh' ? field.titleZh : field.titleEn
      const deckCategory = await notebookStore.addCategory(deckName)
      await notebookStore.addNote({
        title: noteTitle,
        text: sanitizeHtml(body),
        categoryIds: deckCategory ? [deckCategory.id] : [],
      })
      markCardNoted(field.id, cardId)
      setCurrentNoted(true)
      refreshCounts()
      setNoteMsg(t('flashcardsNotedOk'))
      // Noted cards leave the active deck immediately, same as Passed.
      rebuildOrder(reviewFilter, {
        preferId: nextId && nextId !== cardId ? nextId : null,
      })
      setFlipped(false)
    } catch (err) {
      setNoteMsg(err instanceof Error ? err.message : t('flashcardsNotedFail'))
    } finally {
      noteAddLock.current = false
      setNoteBusy(false)
    }
  }

  function restoreFromNotes() {
    if (!field || !current || !currentNoted || editing) return
    const cardId = current.id
    unmarkCardNoted(field.id, cardId)
    setCurrentNoted(false)
    refreshCounts()
    rebuildOrder(reviewFilter, {
      preferId: reviewFilter === 'noted' ? null : cardId,
    })
    setFlipped(false)
  }

  function openJot() {
    setJotText('')
    setJotMsg(null)
    setJotOpen(true)
  }

  function closeJot() {
    if (jotBusy) return
    setJotOpen(false)
    setJotMsg(null)
  }

  useEffect(() => {
    function reclampFab() {
      setJotFabPos((prev) => {
        if (!prev) return prev
        const el = jotFabRef.current
        const w = el?.offsetWidth || 48
        const h = el?.offsetHeight || 48
        const next = clampJotFabPos(prev.left, prev.top, w, h)
        if (next.left === prev.left && next.top === prev.top) return prev
        saveJotFabPos(next)
        return next
      })
    }
    window.addEventListener('resize', reclampFab)
    window.addEventListener('orientationchange', reclampFab)
    return () => {
      window.removeEventListener('resize', reclampFab)
      window.removeEventListener('orientationchange', reclampFab)
    }
  }, [])

  function onJotFabPointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
    if (e.button !== 0) return
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    jotFabDrag.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originLeft: rect.left,
      originTop: rect.top,
      moved: false,
    }
    el.setPointerCapture(e.pointerId)
  }

  function onJotFabPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    const drag = jotFabDrag.current
    if (!drag || drag.pointerId !== e.pointerId) return
    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < JOT_FAB_DRAG_THRESHOLD_PX) return
      drag.moved = true
      setJotFabDragging(true)
    }
    e.preventDefault()
    const el = e.currentTarget
    const next = clampJotFabPos(
      drag.originLeft + dx,
      drag.originTop + dy,
      el.offsetWidth,
      el.offsetHeight,
    )
    setJotFabPos(next)
  }

  function onJotFabPointerUp(e: ReactPointerEvent<HTMLButtonElement>) {
    const drag = jotFabDrag.current
    if (!drag || drag.pointerId !== e.pointerId) return
    jotFabDrag.current = null
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* already released */
    }
    if (drag.moved) {
      setJotFabDragging(false)
      setJotFabPos((prev) => {
        if (prev) saveJotFabPos(prev)
        return prev
      })
      return
    }
    setJotFabDragging(false)
    openJot()
  }

  function onJotFabPointerCancel(e: ReactPointerEvent<HTMLButtonElement>) {
    const drag = jotFabDrag.current
    if (!drag || drag.pointerId !== e.pointerId) return
    jotFabDrag.current = null
    setJotFabDragging(false)
  }

  async function saveJotIdea() {
    const idea = jotText.trim()
    if (!idea) {
      setJotMsg(t('flashcardsJotIdeaEmpty'))
      jotInputRef.current?.focus()
      return
    }
    setJotBusy(true)
    setJotMsg(null)
    try {
      const deckName = title
      await notebookStore.ready()
      const [draftCat, deckCat] = await Promise.all([
        notebookStore.addCategory('draft'),
        notebookStore.addCategory(deckName),
      ])
      const categoryIds = [
        ...(draftCat ? [draftCat.id] : []),
        ...(deckCat ? [deckCat.id] : []),
      ]
      const created = await notebookStore.addNote({
        title: idea,
        // Empty body: store requires non-empty text or attachments.
        text: '<p></p>',
        categoryIds,
      })
      if (!created) {
        setJotMsg(t('flashcardsJotIdeaFail'))
        return
      }
      setJotText('')
      setJotOpen(false)
      setJotToast(t('flashcardsJotIdeaOk'))
      if (jotToastTimer.current != null) window.clearTimeout(jotToastTimer.current)
      jotToastTimer.current = window.setTimeout(() => setJotToast(null), 3200)
    } catch (err) {
      setJotMsg(err instanceof Error ? err.message : t('flashcardsJotIdeaFail'))
    } finally {
      setJotBusy(false)
    }
  }

  const canSave =
    !isBlankFlashcardContent(draftQuestion) && !isBlankFlashcardContent(draftAnswer)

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
        <button
          type="button"
          className={`flashcard-stat is-passed${reviewFilter === 'passed' ? ' is-active' : ''}`}
          aria-pressed={reviewFilter === 'passed'}
          onClick={() => selectFilter('passed')}
        >
          {t('flashcardsStatPassed', { n: counts.passed })}
        </button>
        <button
          type="button"
          className={`flashcard-stat is-repeat${reviewFilter === 'repeat' ? ' is-active' : ''}`}
          aria-pressed={reviewFilter === 'repeat'}
          onClick={() => selectFilter('repeat')}
        >
          {t('flashcardsStatRepeat', { n: counts.repeat })}
        </button>
        <button
          type="button"
          className={`flashcard-stat is-unreviewed${reviewFilter === 'unreviewed' ? ' is-active' : ''}`}
          aria-pressed={reviewFilter === 'unreviewed'}
          onClick={() => selectFilter('unreviewed')}
        >
          {t('flashcardsStatUnreviewed', { n: counts.unreviewed })}
        </button>
        <button
          type="button"
          className={`flashcard-stat is-noted${reviewFilter === 'noted' ? ' is-active' : ''}`}
          aria-pressed={reviewFilter === 'noted'}
          onClick={() => selectFilter('noted')}
        >
          {t('flashcardsStatNoted', { n: counts.noted })}
        </button>
      </div>
      <p className="flashcard-filter-hint">{t('flashcardsFilterHint')}</p>

      {seedCards.length === 0 ? (
        <div className="flashcard-empty">
          <p>{t('flashcardsEmptyBody')}</p>
          <Link className="btn ghost" to="/flashcards">
            {t('flashcardsBack')}
          </Link>
        </div>
      ) : total === 0 ? (
        <div className="flashcard-empty">
          <p>{t('flashcardsFilterEmpty')}</p>
          <button
            type="button"
            className="btn ghost"
            onClick={() => selectFilter('all')}
          >
            {t('flashcardsFilterShowAll')}
          </button>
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
                  rebuildOrder(reviewFilter, { shuffle: true })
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
              <p className="flashcard-edit-hint">{t('flashcardsEditHint')}</p>
              <div className="flashcard-edit-field">
                <span className="flashcard-face-label">{t('flashcardsQuestion')}</span>
                <RichTextEditor
                  ref={questionEditorRef}
                  value={draftQuestion}
                  onChange={setDraftQuestion}
                  minHeight="8rem"
                  autoFocus
                  ariaLabel={t('flashcardsQuestion')}
                  placeholder={t('flashcardsQuestion')}
                />
              </div>
              <div className="flashcard-edit-field">
                <span className="flashcard-face-label">{t('flashcardsAnswer')}</span>
                <RichTextEditor
                  ref={answerEditorRef}
                  value={draftAnswer}
                  onChange={setDraftAnswer}
                  minHeight="10rem"
                  ariaLabel={t('flashcardsAnswer')}
                  placeholder={t('flashcardsAnswer')}
                />
              </div>
              <div className="flashcard-edit-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={saveEdit}
                  disabled={!canSave}
                >
                  {t('flashcardsSaveEdit')}
                </button>
                <button type="button" className="btn ghost" onClick={cancelEdit}>
                  {t('flashcardsCancelEdit')}
                </button>
                {hasLocalEdit ? (
                  <button type="button" className="btn ghost" onClick={resetEdit}>
                    {t('flashcardsResetEdit')}
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <div
              role="button"
              tabIndex={0}
              className={`flashcard-scene${flipped ? ' is-flipped' : ''}`}
              onClick={() => setFlipped((v) => !v)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setFlipped((v) => !v)
                }
              }}
              aria-pressed={flipped}
              aria-label={
                flipped ? t('flashcardsShowQuestion') : t('flashcardsShowAnswer')
              }
            >
              <div className="flashcard-flipper">
                <div
                  className="flashcard-face flashcard-face-front"
                  aria-hidden={flipped}
                >
                  <div className="flashcard-face-inner">
                    <span className="flashcard-face-label">
                      {t('flashcardsQuestion')}
                    </span>
                    <FlashcardRichBody
                      content={current?.question ?? ''}
                      className="flashcard-face-body"
                    />
                    <span className="flashcard-face-hint">
                      {t('flashcardsTapFlip')}
                    </span>
                  </div>
                </div>
                <div
                  className="flashcard-face flashcard-face-back"
                  aria-hidden={!flipped}
                >
                  <div className="flashcard-face-inner">
                    <span className="flashcard-face-label">
                      {t('flashcardsAnswer')}
                    </span>
                    <FlashcardRichBody
                      content={current?.answer ?? ''}
                      className="flashcard-face-body"
                    />
                    <span className="flashcard-face-hint">
                      {t('flashcardsTapFlipBack')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flashcard-sticky-actions">
            <div className="flashcard-controls">
              {!editing && (flipped || currentMark === 'passed') ? (
                <button
                  type="button"
                  className={`btn flashcard-mark-btn is-passed${currentMark === 'passed' ? ' on' : ''}`}
                  onClick={() => mark('passed')}
                >
                  {currentMark === 'passed'
                    ? t('flashcardsRestoreToDeck')
                    : t('flashcardsMarkPassed')}
                </button>
              ) : null}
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

            {!editing && (flipped || currentNoted) ? (
              <>
                <div className="flashcard-actions-divider" role="separator" aria-hidden="true" />
                <div className="flashcard-mark-row">
                  {flipped ? (
                    <button
                      type="button"
                      className={`btn flashcard-mark-btn is-repeat${currentMark === 'repeat' ? ' on' : ''}`}
                      onClick={() => mark('repeat')}
                    >
                      {t('flashcardsMarkRepeat')}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={`btn flashcard-mark-btn is-noted${currentNoted ? ' on' : ''}`}
                    onClick={() =>
                      currentNoted
                        ? restoreFromNotes()
                        : void addCurrentToNotes()
                    }
                    disabled={noteBusy || (!currentNoted && !flipped)}
                  >
                    {currentNoted
                      ? t('flashcardsRestoreToDeck')
                      : noteBusy
                        ? t('flashcardsNoting')
                        : t('flashcardsAddToNotes')}
                  </button>
                </div>
                {noteMsg ? (
                  <p
                    className={`flashcard-note-msg${
                      noteMsg === t('flashcardsAlreadyNoted') ? ' is-warn' : ''
                    }`}
                  >
                    {noteMsg}
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
        </>
      )}

      {createPortal(
        <>
          <button
            ref={jotFabRef}
            type="button"
            className={`flashcard-jot-fab theme-${field.theme}${jotFabPos ? ' has-custom-pos' : ''}${jotFabDragging ? ' is-dragging' : ''}`}
            style={
              jotFabPos
                ? { left: jotFabPos.left, top: jotFabPos.top, right: 'auto', bottom: 'auto' }
                : undefined
            }
            onPointerDown={onJotFabPointerDown}
            onPointerMove={onJotFabPointerMove}
            onPointerUp={onJotFabPointerUp}
            onPointerCancel={onJotFabPointerCancel}
            aria-label={t('flashcardsJotIdea')}
            title={t('flashcardsJotIdea')}
          >
            <span className="flashcard-jot-fab-icon" aria-hidden="true">
              ✎
            </span>
            <span className="flashcard-jot-fab-label">{t('flashcardsJotIdea')}</span>
          </button>

          {jotToast ? (
            <div className="flashcard-jot-toast" role="status" aria-live="polite">
              {jotToast}
              <Link className="flashcard-jot-toast-link" to="/notebook">
                {t('navNotebook')}
              </Link>
            </div>
          ) : null}

          {jotOpen ? (
            <div
              className={`flashcard-jot-backdrop theme-${field.theme}`}
              role="presentation"
              onClick={closeJot}
            >
              <div
                className="flashcard-jot-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="flashcard-jot-title"
                onClick={(e) => e.stopPropagation()}
              >
                <h2 id="flashcard-jot-title" className="flashcard-jot-title">
                  {t('flashcardsJotIdeaTitle')}
                </h2>
                <p className="flashcard-jot-hint">{t('flashcardsJotIdeaHint')}</p>
                <textarea
                  ref={jotInputRef}
                  className="flashcard-jot-input"
                  value={jotText}
                  onChange={(e) => setJotText(e.target.value)}
                  placeholder={t('flashcardsJotIdeaPlaceholder')}
                  rows={4}
                  disabled={jotBusy}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      e.preventDefault()
                      void saveJotIdea()
                    }
                  }}
                />
                {jotMsg ? <p className="flashcard-jot-msg">{jotMsg}</p> : null}
                <div className="flashcard-jot-actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => void saveJotIdea()}
                    disabled={jotBusy}
                  >
                    {jotBusy ? t('flashcardsJotIdeaSaving') : t('flashcardsJotIdeaSave')}
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={closeJot}
                    disabled={jotBusy}
                  >
                    {t('flashcardsJotIdeaCancel')}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </>,
        document.body,
      )}
    </div>
  )
}
