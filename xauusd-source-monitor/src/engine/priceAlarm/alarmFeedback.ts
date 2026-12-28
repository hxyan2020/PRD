import type { AlarmFeedback, SymbolConfig } from './types'

export const ALARM_FEEDBACK_VALUES: AlarmFeedback[] = ['correct', 'suspect', 'wrong']

export function isAlarmFeedback(v: unknown): v is AlarmFeedback {
  return v === 'correct' || v === 'suspect' || v === 'wrong'
}

/**
 * Latest feedback wins. `wrong` dismisses the active alarm paint/filter;
 * other labels clear dismiss so the row can stay in「仅告警」.
 */
export function alarmFeedbackPatch(
  feedback: AlarmFeedback | null,
  at = Date.now(),
): Pick<SymbolConfig, 'alarmFeedback' | 'alarmFeedbackAt' | 'alarmDismissed' | 'needsReview'> {
  if (!feedback) {
    return {
      alarmFeedback: null,
      alarmFeedbackAt: null,
      alarmDismissed: false,
      needsReview: false,
    }
  }
  return {
    alarmFeedback: feedback,
    alarmFeedbackAt: at,
    alarmDismissed: feedback === 'wrong',
    // True-positive / suspect: drop sticky needsReview once labeled
    needsReview: false,
  }
}

export function feedbackLogLabel(feedback: AlarmFeedback | null): string {
  if (feedback === 'correct') return '正确'
  if (feedback === 'suspect') return '疑似'
  if (feedback === 'wrong') return '错误'
  return '清除'
}
