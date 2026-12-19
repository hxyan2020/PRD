/**
 * Throttled progress helper: done only advances; flush emits latest.
 * Run: npx tsx scripts/progress-throttle-selftest.mjs
 */
import assert from 'node:assert/strict'

function createThrottledProgress(opts) {
  let done = 0
  let total = 0
  let label = ''
  let timer = null
  let dirty = false
  const emit = () => {
    dirty = false
    opts.onTick({ done, total, label })
  }
  const schedule = () => {
    if (timer != null) return
    timer = setTimeout(() => {
      timer = null
      if (dirty) emit()
    }, opts.intervalMs)
  }
  return {
    reset(nextTotal, nextLabel = '…') {
      if (timer != null) {
        clearTimeout(timer)
        timer = null
      }
      done = 0
      total = nextTotal
      label = nextLabel
      dirty = false
      opts.onTick({ done, total, label })
    },
    bump(nextLabel) {
      done += 1
      label = nextLabel
      dirty = true
      schedule()
    },
    peek(nextLabel) {
      label = nextLabel
      dirty = true
      schedule()
    },
    flush() {
      if (timer != null) {
        clearTimeout(timer)
        timer = null
      }
      emit()
    },
    get done() {
      return done
    },
  }
}

const ticks = []
const ui = createThrottledProgress({
  intervalMs: 30,
  onTick: (s) => ticks.push({ ...s }),
})
ui.reset(100, '…')
for (let i = 0; i < 50; i++) ui.bump(`S${i}`)
assert.equal(ui.done, 50)
// Mid-burst: at most reset + one scheduled tick so far
assert.ok(ticks.length <= 2, `expected few ticks during burst, got ${ticks.length}`)
await new Promise((r) => setTimeout(r, 50))
ui.flush()
const last = ticks[ticks.length - 1]
assert.equal(last.done, 50)
assert.equal(last.total, 100)
// Monotonic done across ticks
for (let i = 1; i < ticks.length; i++) {
  assert.ok(ticks[i].done >= ticks[i - 1].done, 'done must not go backwards')
}
console.log('progress-throttle-selftest: ok', { ticks: ticks.length, last })
