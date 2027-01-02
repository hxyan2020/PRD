/**
 * Independent op-log streams share one batch timestamp and stay capped per stream.
 */
import assert from 'node:assert/strict'
import {
  makeOpLog,
  opLogsForStream,
  prependOpLogs,
  OP_LOG_STREAM_MAX,
} from '../src/engine/priceAlarm/logs.ts'

const at = Date.UTC(2026, 11, 9, 5, 27, 0)
const batch = [
  makeOpLog({ at, stream: 'pull', action: 'peer_pull', detail: 'EURUSD 拉取', symbol: 'EURUSD' }),
  makeOpLog({
    at,
    stream: 'compare',
    action: 'mid_compare',
    detail: 'EURUSD 比对',
    symbol: 'EURUSD',
  }),
  makeOpLog({ at, stream: 'alert', action: 'mid_vs_market', detail: 'EURUSD 告警', symbol: 'EURUSD' }),
  makeOpLog({
    at,
    stream: 'source_switch',
    action: 'failover_use',
    detail: 'EURUSD 切换',
    fromSourceId: 'a',
    toSourceId: 'b',
  }),
  makeOpLog({ at, stream: 'manual', action: 'config_patch', detail: '人工忽略' }),
]

const merged = prependOpLogs([], batch)
assert.equal(merged.length, 5)
assert.ok(merged.every((e) => e.at === at))
assert.equal(opLogsForStream(merged, 'pull').length, 1)
assert.equal(opLogsForStream(merged, 'compare').length, 1)
assert.equal(opLogsForStream(merged, 'alert').length, 1)
assert.equal(opLogsForStream(merged, 'source_switch').length, 1)
assert.equal(opLogsForStream(merged, 'manual').length, 1)

const flood = Array.from({ length: OP_LOG_STREAM_MAX + 40 }, (_, i) =>
  makeOpLog({ at: at + i, stream: 'compare', action: 'x', detail: `n${i}` }),
)
const capped = prependOpLogs(merged, flood)
assert.equal(opLogsForStream(capped, 'compare').length, OP_LOG_STREAM_MAX)
assert.ok(opLogsForStream(capped, 'pull').length >= 1)

console.log('op-logs-selftest: ok')
console.log({ streams: Object.fromEntries(
  ['pull', 'compare', 'alert', 'source_switch', 'manual'].map((s) => [
    s,
    opLogsForStream(capped, s).length,
  ]),
)})
