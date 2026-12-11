import type { AlarmFeedback, SymbolConfig } from './types'

export const ALARM_FEEDBACK_VALUES: AlarmFeedback[] = ['correct', 'suspect', 'wrong']

export function isAlarmFeedback(v: unknown): v is AlarmFeedback {
  return v === 'correct' || v === 'suspect' || v === 'wrong'
}

/**
 * Latest feedback wins. `wrong` dismisses the active alarm paint/filter;
 * other labels clear dismiss so the row can stay in「仅告警」.
 * Optional `note` is the free-text reason under the three buttons.
 */
export function alarmFeedbackPatch(
  feedback: AlarmFeedback | null,
  at = Date.now(),
  note?: string | null,
): Pick<
  SymbolConfig,
  'alarmFeedback' | 'alarmFeedbackAt' | 'alarmFeedbackNote' | 'alarmDismissed' | 'needsReview'
> {
  const trimmed =
    note == null ? undefined : String(note).trim() ? String(note).trim().slice(0, 500) : null
  if (!feedback) {
    return {
      alarmFeedback: null,
      alarmFeedbackAt: null,
      alarmFeedbackNote: null,
      alarmDismissed: false,
      needsReview: false,
    }
  }
  return {
    alarmFeedback: feedback,
    alarmFeedbackAt: at,
    ...(trimmed !== undefined ? { alarmFeedbackNote: trimmed } : {}),
    alarmDismissed: feedback === 'wrong',
    // True-positive / suspect: drop sticky needsReview once labeled
    needsReview: false,
  }
}

/** Update only the remark text (keeps current feedback label). */
export function alarmFeedbackNotePatch(
  note: string | null | undefined,
  at = Date.now(),
): Pick<SymbolConfig, 'alarmFeedbackNote' | 'alarmFeedbackAt'> {
  const trimmed = note == null || !String(note).trim() ? null : String(note).trim().slice(0, 500)
  return {
    alarmFeedbackNote: trimmed,
    alarmFeedbackAt: at,
  }
}

export function feedbackLogLabel(feedback: AlarmFeedback | null): string {
  if (feedback === 'correct') return '正确'
  if (feedback === 'suspect') return '疑似'
  if (feedback === 'wrong') return '错误'
  return '清除'
}
