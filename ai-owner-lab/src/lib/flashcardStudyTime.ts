import type { FlashcardFieldId } from '../data/flashcards'

const STORAGE_KEY = 'ownlab-flashcard-study-ms'

type StudyMap = Partial<Record<FlashcardFieldId, number>>

function readMap(): StudyMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as StudyMap
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed
  } catch {
    return {}
  }
}

function writeMap(map: StudyMap) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
  } catch {
    /* ignore quota */
  }
}

export function getFlashcardStudyMs(fieldId: FlashcardFieldId): number {
  const value = readMap()[fieldId]
  return typeof value === 'number' && value > 0 ? value : 0
}

export function getAllFlashcardStudyMs(): StudyMap {
  return readMap()
}

/** Add elapsed milliseconds to the cumulative study time for a field. */
export function addFlashcardStudyMs(fieldId: FlashcardFieldId, deltaMs: number): number {
  if (!Number.isFinite(deltaMs) || deltaMs <= 0) return getFlashcardStudyMs(fieldId)
  const map = readMap()
  const next = (map[fieldId] ?? 0) + Math.round(deltaMs)
  map[fieldId] = next
  writeMap(map)
  return next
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
