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
  let passed = 0
  let repeat = 0
  for (const id of cardIds) {
    const mark = progress.marks[id]
    if (mark === 'passed') passed += 1
    else if (mark === 'repeat') repeat += 1
  }
  const noted = progress.noted.filter((id) => idSet.has(id)).length
  const total = cardIds.length
  return {
    total,
    passed,
    repeat,
    unreviewed: Math.max(0, total - passed - repeat),
    noted,
  }
}

export function getCardMark(
  fieldId: FlashcardFieldId,
  cardId: string,
): FlashcardMark | null {
  return getFieldProgress(fieldId).marks[cardId] ?? null
}

/**
 * Session order: Repeat ("reappear") first, then unreviewed, then Passed last.
 * Optional shuffle keeps those buckets (shuffle within each group only).
 */
export type FlashcardReviewFilter = 'all' | 'passed' | 'repeat' | 'unreviewed'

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
  const repeat: string[] = []
  const unreviewed: string[] = []
  const passed: string[] = []
  for (const id of cardIds) {
    const mark = progress.marks[id]
    if (mark === 'repeat') repeat.push(id)
    else if (mark === 'passed') passed.push(id)
    else unreviewed.push(id)
  }

  const arrange = (ids: string[]) => (options?.shuffle ? shuffleIds(ids) : ids)

  // Passed stay in the deck — last — so they remain reachable and restorable.
  return [...arrange(repeat), ...arrange(unreviewed), ...arrange(passed)]
}

/** Review subset: Passed / Repeat / Not reviewed, or full bucketed deck. */
export function filterIdsForReview(
  fieldId: FlashcardFieldId,
  cardIds: string[],
  filter: FlashcardReviewFilter,
  options?: { shuffle?: boolean },
): string[] {
  if (filter === 'all') return orderIdsForReview(fieldId, cardIds, options)

  const progress = getFieldProgress(fieldId)
  const filtered = cardIds.filter((id) => {
    const mark = progress.marks[id]
    if (filter === 'passed') return mark === 'passed'
    if (filter === 'repeat') return mark === 'repeat'
    return mark !== 'passed' && mark !== 'repeat'
  })
  return options?.shuffle ? shuffleIds(filtered) : filtered
}

export function isCardNoted(fieldId: FlashcardFieldId, cardId: string): boolean {
  return getFieldProgress(fieldId).noted.includes(cardId)
}
