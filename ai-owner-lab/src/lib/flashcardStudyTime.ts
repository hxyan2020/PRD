import type { FlashcardFieldId } from '../data/flashcards'

const STORAGE_KEY = 'ownlab-flashcard-study-ms'

type StudyEntry = {
  ms: number
  /** Epoch ms of last study session flush (0 = never). */
  lastAt: number
}

/** Legacy values were bare numbers (total ms only). */
type StoredStudyMap = Partial<Record<FlashcardFieldId, StudyEntry | number>>

export type StudyMap = Partial<Record<FlashcardFieldId, number>>
export type StudyLastAtMap = Partial<Record<FlashcardFieldId, number>>

function normalizeEntry(value: StudyEntry | number | undefined): StudyEntry {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return { ms: value, lastAt: 0 }
  }
  if (value && typeof value === 'object') {
    const ms = typeof value.ms === 'number' && value.ms > 0 ? value.ms : 0
    const lastAt =
      typeof value.lastAt === 'number' && value.lastAt > 0 ? value.lastAt : 0
    return { ms, lastAt }
  }
  return { ms: 0, lastAt: 0 }
}

function readStored(): StoredStudyMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as StoredStudyMap
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed
  } catch {
    return {}
  }
}

function writeStored(map: StoredStudyMap) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
  } catch {
    /* ignore quota */
  }
}

export function getFlashcardStudyMs(fieldId: FlashcardFieldId): number {
  return normalizeEntry(readStored()[fieldId]).ms
}

export function getAllFlashcardStudyMs(): StudyMap {
  const stored = readStored()
  const out: StudyMap = {}
  for (const [id, value] of Object.entries(stored)) {
    const ms = normalizeEntry(value as StudyEntry | number).ms
    if (ms > 0) out[id as FlashcardFieldId] = ms
  }
  return out
}

export function getAllFlashcardLastReviewedAt(): StudyLastAtMap {
  const stored = readStored()
  const out: StudyLastAtMap = {}
  for (const [id, value] of Object.entries(stored)) {
    const lastAt = normalizeEntry(value as StudyEntry | number).lastAt
    if (lastAt > 0) out[id as FlashcardFieldId] = lastAt
  }
  return out
}

/** Mark a deck as reviewed now (used when opening a review session). */
export function touchFlashcardLastReviewed(fieldId: FlashcardFieldId): void {
  const map = readStored()
  const current = normalizeEntry(map[fieldId])
  map[fieldId] = { ...current, lastAt: Date.now() }
  writeStored(map)
}

/** Add elapsed milliseconds and stamp last-reviewed time for a field. */
export function addFlashcardStudyMs(fieldId: FlashcardFieldId, deltaMs: number): number {
  if (!Number.isFinite(deltaMs) || deltaMs <= 0) return getFlashcardStudyMs(fieldId)
  const map = readStored()
  const current = normalizeEntry(map[fieldId])
  const next: StudyEntry = {
    ms: current.ms + Math.round(deltaMs),
    lastAt: Date.now(),
  }
  map[fieldId] = next
  writeStored(map)
  return next.ms
}

/** Compact human label: 45s / 12m 05s / 1h 03m */
export function formatStudyDuration(ms: number, lang: 'en' | 'zh' = 'en'): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSec / 3600)
  const minutes = Math.floor((totalSec % 3600) / 60)
  const seconds = totalSec % 60

  if (lang === 'zh') {
    if (hours > 0) return `${hours} 小时 ${minutes.toString().padStart(2, '0')} 分`
    if (minutes > 0) return `${minutes} 分 ${seconds.toString().padStart(2, '0')} 秒`
    return `${seconds} 秒`
  }

  if (hours > 0) {
    return `${hours}h ${minutes.toString().padStart(2, '0')}m`
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds.toString().padStart(2, '0')}s`
  }
  return `${seconds}s`
}
