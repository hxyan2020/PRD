/**
 * Hytech: no hardcoded Lark oc_* chat defaults — env only.
 * Run: npx tsx scripts/lark-chat-targets-selftest.mjs
 */
import assert from 'node:assert/strict'
import {
  marketChatEnvNames,
  resolveEnvChatId,
  warnMissingLarkChatEnv,
} from '../api/lark/_lib/chatTargets.ts'
import { DEFAULT_MARKET_CHAT_ID } from '../api/lark/market-report.ts'
import { DEFAULT_DAILY_MARKET_CHAT_ID } from '../api/lark/daily-market-report.ts'
import { DEFAULT_OSC_DM_CHAT_ID, DEFAULT_OSC_GROUP_CHAT_ID } from '../api/lark/_lib/oscillationAlert.ts'
import { DEFAULT_ALERT_NUDGE_CHAT_ID } from '../api/lark/_lib/alertNudge.ts'
import { DEFAULT_WEEKLY_DEMO_CHAT_ID } from '../api/lark/weekly-demo.ts'

for (const [name, v] of [
  ['DEFAULT_MARKET_CHAT_ID', DEFAULT_MARKET_CHAT_ID],
  ['DEFAULT_DAILY_MARKET_CHAT_ID', DEFAULT_DAILY_MARKET_CHAT_ID],
  ['DEFAULT_OSC_GROUP_CHAT_ID', DEFAULT_OSC_GROUP_CHAT_ID],
  ['DEFAULT_OSC_DM_CHAT_ID', DEFAULT_OSC_DM_CHAT_ID],
  ['DEFAULT_ALERT_NUDGE_CHAT_ID', DEFAULT_ALERT_NUDGE_CHAT_ID],
  ['DEFAULT_WEEKLY_DEMO_CHAT_ID', DEFAULT_WEEKLY_DEMO_CHAT_ID],
]) {
  assert.equal(v, '', `${name} must be empty (no hardcoded oc_*)`)
  assert.ok(!String(v).startsWith('oc_'), `${name} must not be an oc_* id`)
}

const prevMarket = process.env.LARK_MARKET_CHAT_ID
const prevAdmin = process.env.LARK_ADMIN_CHAT_ID
delete process.env.LARK_MARKET_CHAT_ID
delete process.env.LARK_ADMIN_CHAT_ID

const missing = resolveEnvChatId(undefined, marketChatEnvNames())
assert.equal(missing.chatId, '')
assert.equal(missing.source, 'missing')

process.env.LARK_MARKET_CHAT_ID = 'oc_test_from_env'
const fromEnv = resolveEnvChatId(undefined, marketChatEnvNames())
assert.equal(fromEnv.chatId, 'oc_test_from_env')
assert.equal(fromEnv.source, 'env')

const fromReq = resolveEnvChatId('oc_from_request', marketChatEnvNames())
assert.equal(fromReq.chatId, 'oc_from_request')
assert.equal(fromReq.source, 'request')

delete process.env.LARK_MARKET_CHAT_ID
delete process.env.LARK_DAILY_MARKET_CHAT_ID
const warned = []
warnMissingLarkChatEnv((m) => warned.push(m))
assert.ok(warned.length >= 1, 'warn when chat env missing')
assert.ok(/LARK_MARKET_CHAT_ID|LARK_DAILY_MARKET_CHAT_ID/.test(warned[0]))

if (prevMarket != null) process.env.LARK_MARKET_CHAT_ID = prevMarket
else delete process.env.LARK_MARKET_CHAT_ID
if (prevAdmin != null) process.env.LARK_ADMIN_CHAT_ID = prevAdmin
else delete process.env.LARK_ADMIN_CHAT_ID

console.log('lark-chat-targets-selftest: ok')
