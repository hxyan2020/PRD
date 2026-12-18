import { flashcardFields } from '../data/flashcards'
import { flashcardPlainTitle, toFlashcardDisplayHtml } from './flashcardRichText'
import { htmlToPlainText } from './sanitizeHtml'

const FLASHCARD_NOTE_MIGRATE_KEY = 'ownlab-flashcard-notes-category-v1'

/** Prefer a long plain title so the full question shows as the note name. */
export function flashcardNoteTitle(question: string): string {
  const title = flashcardPlainTitle(question, 240).trim()
  return title || 'Flashcard'
}

export function flashcardDeckNames(): string[] {
  const names = new Set<string>()
  for (const field of flashcardFields) {
    names.add(field.titleEn.trim())
    names.add(field.titleZh.trim())
  }
  return [...names].filter(Boolean).sort((a, b) => b.length - a.length)
}

export function matchFlashcardDeckPrefix(
  title: string | undefined,
): { deckName: string; questionHint: string } | null {
  const raw = (title || '').trim()
  if (!raw) return null
  for (const deckName of flashcardDeckNames()) {
    const prefixes = [`${deckName}: `, `${deckName}:`, `${deckName}：`, `${deckName}： `]
    for (const prefix of prefixes) {
      if (raw.startsWith(prefix)) {
        return { deckName, questionHint: raw.slice(prefix.length).trim() }
      }
    }
  }
  return null
}

/** Pull the question text from a flashcard note body (Question/Answer blocks). */
export function extractQuestionFromFlashcardNoteHtml(html: string): string | null {
  if (!html) return null
  const normalized = html.replace(/\u00a0/g, ' ')
  const match = normalized.match(
    /<strong[^>]*>\s*(?:Question|问题|問题)\s*<\/strong>\s*<\/p>\s*([\s\S]*?)(?:<p[^>]*>\s*<strong[^>]*>\s*(?:Answer|答案)\s*<\/strong>|$)/i,
  )
  if (!match?.[1]) {
    // Fallback: Question label may sit inline without a closing p before content.
    const loose = normalized.match(
      /<(?:strong|b)[^>]*>\s*(?:Question|问题|問题)\s*<\/(?:strong|b)>\s*([\s\S]*?)(?:<(?:strong|b)[^>]*>\s*(?:Answer|答案)\s*<\/(?:strong|b)>|$)/i,
    )
    if (!loose?.[1]) return null
    const plain = htmlToPlainText(toFlashcardDisplayHtml(loose[1])).trim()
    return plain || null
  }
  const plain = htmlToPlainText(toFlashcardDisplayHtml(match[1])).trim()
  return plain || null
}

export function looksLikeFlashcardNote(entry: {
  title?: string
  selectedText?: string
}): boolean {
  if (matchFlashcardDeckPrefix(entry.title)) return true
  const body = entry.selectedText || ''
  const hasQ = /<(?:strong|b)[^>]*>\s*(?:Question|问题|問题)\s*<\/(?:strong|b)>/i.test(body)
  const hasA = /<(?:strong|b)[^>]*>\s*(?:Answer|答案)\s*<\/(?:strong|b)>/i.test(body)
  return hasQ && hasA
}

export function flashcardNoteMigrateStorageKey(): string {
  return FLASHCARD_NOTE_MIGRATE_KEY
}
