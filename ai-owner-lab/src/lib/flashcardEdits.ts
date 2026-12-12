import type { Flashcard, FlashcardFieldId } from '../data/flashcards'

export type FlashcardEdit = {
  question?: string
  answer?: string
}

type FieldEdits = Record<string, FlashcardEdit>
type EditMap = Partial<Record<FlashcardFieldId, FieldEdits>>

const STORAGE_KEY = 'ownlab-flashcard-edits-v1'

function readMap(): EditMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as EditMap
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed
  } catch {
    return {}
  }
}

function writeMap(map: EditMap) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
  } catch {
    /* ignore quota */
  }
}

export function getCardEdit(
  fieldId: FlashcardFieldId,
  cardId: string,
): FlashcardEdit | null {
  const row = readMap()[fieldId]?.[cardId]
  if (!row || typeof row !== 'object') return null
  const question =
    typeof row.question === 'string' ? row.question : undefined
  const answer = typeof row.answer === 'string' ? row.answer : undefined
  if (question == null && answer == null) return null
  return { question, answer }
}

export function setCardEdit(
  fieldId: FlashcardFieldId,
  cardId: string,
  edit: { question: string; answer: string },
): void {
  const map = readMap()
  const field = { ...(map[fieldId] ?? {}) }
  const next: FlashcardEdit = {
    question: edit.question,
    answer: edit.answer,
  }
  field[cardId] = next
  map[fieldId] = field
  writeMap(map)
}

export function clearCardEdit(
  fieldId: FlashcardFieldId,
  cardId: string,
): void {
  const map = readMap()
  const field = { ...(map[fieldId] ?? {}) }
  if (!(cardId in field)) return
  delete field[cardId]
  if (Object.keys(field).length === 0) {
    delete map[fieldId]
  } else {
    map[fieldId] = field
  }
  writeMap(map)
}

/** Merge seed cards with any local Q/A overrides. */
export function resolveCards(
  fieldId: FlashcardFieldId,
  cards: Flashcard[],
): Flashcard[] {
  const field = readMap()[fieldId] ?? {}
  return cards.map((card) => {
    const edit = field[card.id]
    if (!edit) return card
    return {
      ...card,
      question:
        typeof edit.question === 'string' ? edit.question : card.question,
      answer: typeof edit.answer === 'string' ? edit.answer : card.answer,
    }
  })
}
