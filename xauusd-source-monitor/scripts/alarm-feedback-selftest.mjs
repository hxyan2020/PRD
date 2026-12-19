/**
 * Alarm HITL feedback: latest wins; wrong dismisses; all edits are loggable.
 * Run: npx tsx scripts/alarm-feedback-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  alarmFeedbackNotePatch,
  alarmFeedbackPatch,
  feedbackLogLabel,
  isAlarmFeedback,
} from '../src/engine/priceAlarm/alarmFeedback.ts'

assert.equal(isAlarmFeedback('correct'), true)
assert.equal(isAlarmFeedback('suspect'), true)
assert.equal(isAlarmFeedback('wrong'), true)
assert.equal(isAlarmFeedback(''), false)

const at = 1_700_000_000_000
const wrong = alarmFeedbackPatch('wrong', at, '假阳：休市')
assert.equal(wrong.alarmFeedback, 'wrong')
assert.equal(wrong.alarmFeedbackAt, at)
assert.equal(wrong.alarmFeedbackNote, '假阳：休市')
assert.equal(wrong.alarmDismissed, true)
assert.equal(wrong.needsReview, false)

const correct = alarmFeedbackPatch('correct', at + 1, '源延迟')
assert.equal(correct.alarmFeedback, 'correct')
assert.equal(correct.alarmFeedbackNote, '源延迟')
assert.equal(correct.alarmDismissed, false)

const noteOnly = alarmFeedbackNotePatch('补充原因', at + 1.5)
assert.equal(noteOnly.alarmFeedbackNote, '补充原因')

const cleared = alarmFeedbackPatch(null, at + 2)
assert.equal(cleared.alarmFeedback, null)
assert.equal(cleared.alarmFeedbackNote, null)
assert.equal(cleared.alarmDismissed, false)

// Latest wins: re-edit wrong → correct un-dismisses
let cur = { ...wrong }
cur = { ...cur, ...alarmFeedbackPatch('suspect', at + 3) }
assert.equal(cur.alarmFeedback, 'suspect')
assert.equal(cur.alarmDismissed, false)
cur = { ...cur, ...alarmFeedbackPatch('correct', at + 4) }
assert.equal(cur.alarmFeedback, 'correct')
assert.equal(cur.alarmFeedbackAt, at + 4)

assert.equal(feedbackLogLabel('correct'), '正确')
assert.equal(feedbackLogLabel('suspect'), '疑似')
assert.equal(feedbackLogLabel('wrong'), '错误')
assert.equal(feedbackLogLabel(null), '清除')

console.log(
  JSON.stringify(
    {
      ok: true,
      latest: cur.alarmFeedback,
      dismissedWhenWrong: alarmFeedbackPatch('wrong', at).alarmDismissed,
    },
    null,
    2,
  ),
)
