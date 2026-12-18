import { useEffect, useRef } from 'react'
import type { FlashcardFieldId } from '../data/flashcards'
import {
  addFlashcardStudyMs,
  touchFlashcardLastReviewed,
} from '../lib/flashcardStudyTime'

/**
 * Accumulate study time for a flashcard field while this hook is mounted
 * and the document is visible. Leaving the page (unmount) or hiding the tab
 * stops the counter; returning resumes from the last persisted total.
 */
export function useFlashcardStudyTimer(fieldId: FlashcardFieldId | null | undefined) {
  const sessionStartRef = useRef<number | null>(null)

  useEffect(() => {
    if (!fieldId) return
    touchFlashcardLastReviewed(fieldId)

    function flush() {
      if (sessionStartRef.current == null || !fieldId) return
      const elapsed = Date.now() - sessionStartRef.current
      sessionStartRef.current = null
      if (elapsed > 0) addFlashcardStudyMs(fieldId, elapsed)
    }

    function start() {
      if (document.visibilityState !== 'visible') return
      if (sessionStartRef.current != null) return
      sessionStartRef.current = Date.now()
    }

    function onVisibility() {
      if (document.visibilityState === 'visible') {
        start()
      } else {
        flush()
      }
    }

    function onPageHide() {
      flush()
    }

    start()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onPageHide)

    return () => {
      flush()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onPageHide)
    }
  }, [fieldId])
}
