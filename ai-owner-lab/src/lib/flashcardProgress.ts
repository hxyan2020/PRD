import type { FlashcardFieldId } from '../data/flashcards'

export type FlashcardMark = 'passed' | 'repeat'

type FieldProgress = {
  /** cardId → mark */
  marks: Record<string, FlashcardMark>
  /** cardIds saved to notebook for long-term keep */
  noted: string[]
}

type ProgressMap = Partial<Record<FlashcardFieldId, FieldProgress>>

const STORAGE_KEY = 'ownlab-flashcard-progress-v1'

function emptyProgress(): FieldProgress {
  return { marks: {}, noted: [] }
}

function readMap(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as ProgressMap
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed
  } catch {
    return {}
  }
}

function writeMap(map: ProgressMap) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
  } catch {
    /* ignore quota */
  }
}

export function getFieldProgress(fieldId: FlashcardFieldId): FieldProgress {
  const row = readMap()[fieldId]
  if (!row || typeof row !== 'object') return emptyProgress()
  const marks =
    row.marks && typeof row.marks === 'object' ? { ...row.marks } : {}
  const noted = Array.isArray(row.noted)
    ? row.noted.filter((id) => typeof id === 'string')
    : []
  return { marks, noted }
}

export function setCardMark(
  fieldId: FlashcardFieldId,
  cardId: string,
  mark: FlashcardMark | null,
): FieldProgress {
  const map = readMap()
  const current = getFieldProgress(fieldId)
  if (mark == null) {
    delete current.marks[cardId]
  } else {
    current.marks[cardId] = mark
  }
  map[fieldId] = current
  writeMap(map)
  return current
}

export function markCardNoted(fieldId: FlashcardFieldId, cardId: string): FieldProgress {
  const map = readMap()
  const current = getFieldProgress(fieldId)
  if (!current.noted.includes(cardId)) {
    current.noted = [...current.noted, cardId]
  }
  map[fieldId] = current
  writeMap(map)
  return current
}

/** Drop the noted flag so the card can re-enter the active review queue. */
export function unmarkCardNoted(
  fieldId: FlashcardFieldId,
  cardId: string,
): FieldProgress {
  const map = readMap()
  const current = getFieldProgress(fieldId)
  current.noted = current.noted.filter((id) => id !== cardId)
  map[fieldId] = current
  writeMap(map)
  return current
}

export type FlashcardCounts = {
  total: number
  passed: number
  repeat: number
  unreviewed: number
  noted: number
}

export function countFieldProgress(
  fieldId: FlashcardFieldId,
  cardIds: string[],
): FlashcardCounts {
  const progress = getFieldProgress(fieldId)
  const idSet = new Set(cardIds)
  const notedSet = new Set(progress.noted.filter((id) => idSet.has(id)))
  let passed = 0
  let repeat = 0
  let unreviewed = 0
  for (const id of cardIds) {
    const noted = notedSet.has(id)
    const mark = progress.marks[id]
    if (mark === 'passed') passed += 1
    else if (mark === 'repeat') {
      if (!noted) repeat += 1
    } else if (!noted) {
      unreviewed += 1
    }
  }
  return {
    total: cardIds.length,
    passed,
    repeat,
    unreviewed,
    noted: notedSet.size,
  }
}

export function getCardMark(
  fieldId: FlashcardFieldId,
  cardId: string,
): FlashcardMark | null {
  return getFieldProgress(fieldId).marks[cardId] ?? null
}

/**
 * Active session order: Repeat first, then unreviewed.
 * Passed and noted cards leave this queue (browse/restore via their filters).
 * Optional shuffle keeps those buckets (shuffle within each group only).
 */
export type FlashcardReviewFilter =
  | 'all'
  | 'passed'
  | 'repeat'
  | 'unreviewed'
  | 'noted'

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

export function orderIdsForReview(
  fieldId: FlashcardFieldId,
  cardIds: string[],
  options?: { shuffle?: boolean },
): string[] {
  const progress = getFieldProgress(fieldId)
  const noted = new Set(progress.noted)
  const repeat: string[] = []
  const unreviewed: string[] = []
  for (const id of cardIds) {
    if (noted.has(id)) continue
    const mark = progress.marks[id]
    if (mark === 'passed') continue
    if (mark === 'repeat') repeat.push(id)
    else unreviewed.push(id)
  }

  const arrange = (ids: string[]) => (options?.shuffle ? shuffleIds(ids) : ids)

  return [...arrange(repeat), ...arrange(unreviewed)]
}

/** Review subset: Passed / Repeat / Not reviewed / In notes, or active deck. */
export function filterIdsForReview(
  fieldId: FlashcardFieldId,
  cardIds: string[],
  filter: FlashcardReviewFilter,
  options?: { shuffle?: boolean },
): string[] {
  if (filter === 'all') return orderIdsForReview(fieldId, cardIds, options)

  const progress = getFieldProgress(fieldId)
  const noted = new Set(progress.noted)
  const filtered = cardIds.filter((id) => {
    const mark = progress.marks[id]
    const isNoted = noted.has(id)
    if (filter === 'noted') return isNoted
    if (filter === 'passed') return mark === 'passed'
    if (filter === 'repeat') return mark === 'repeat' && !isNoted
    return mark !== 'passed' && mark !== 'repeat' && !isNoted
  })
  return options?.shuffle ? shuffleIds(filtered) : filtered
}

export function isCardNoted(fieldId: FlashcardFieldId, cardId: string): boolean {
  return getFieldProgress(fieldId).noted.includes(cardId)
}

/** Cards still in the active review queue (excludes Passed + In notes). */
export function countActiveCardsLeft(
  fieldId: FlashcardFieldId,
  cardIds: string[],
): number {
  return orderIdsForReview(fieldId, cardIds).length
}
