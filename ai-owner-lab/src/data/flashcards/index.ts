import { flashcardFields } from './fields'
import type { FlashcardField, FlashcardFieldId } from './types'

export type { Flashcard, FlashcardField, FlashcardFieldId } from './types'
export { flashcardFields }

export function getFlashcardFields(): FlashcardField[] {
  return flashcardFields
}

export function getFlashcardField(id: string | undefined): FlashcardField | null {
  if (!id) return null
  return flashcardFields.find((field) => field.id === id) ?? null
}

export function isFlashcardFieldId(id: string): id is FlashcardFieldId {
  return flashcardFields.some((field) => field.id === id)
}
