/**
 * Durable-store and background-task checks. No network.
 */
import { defer, drainBackground } from '../api/lark/_lib/background.ts'
import {
  __setDurableStoreForTests,
  assertDurableStoreConfig,
  durableObjectKey,
  readDurableJson,
  writeDurableJson,
  type DurableStore,
} from '../api/lark/_lib/durableJson.ts'

function assert(cond: unknown, message: string) {
  if (!cond) throw new Error(message)
}

const mem = new Map<string, string>()
const store: DurableStore = {
  async get(key) {
    return mem.has(key) ? mem.get(key)! : null
  },
  async put(key, body) {
    if (!key.startsWith('ve-lark-durable/')) throw new Error(`key outside prefix: ${key}`)
    mem.set(key, body)
  },
}

process.env.STATE_S3_BUCKET = 'unit-test-bucket'
__setDurableStoreForTests(store)
assert(durableObjectKey('admin-open-id.json') === 've-lark-durable/admin-open-id.json', 'prefix')
const wrote = await writeDurableJson('admin-open-id.json', { openId: 'ou_1' })
assert(wrote === true, 'write')
const read = await readDurableJson<{ openId: string }>('admin-open-id.json')
assert(read?.openId === 'ou_1', 'read')
assert(mem.has('ve-lark-durable/admin-open-id.json'), 'stored under prefix')
let bad = false
try {
  durableObjectKey('../escape')
} catch {
  bad = true
}
assert(bad, 'rejects traversal')

let finished = false
defer(
  new Promise((resolve) => {
    setTimeout(() => {
      finished = true
      resolve(undefined)
    }, 200)
  }),
)
await drainBackground(5_000)
assert(finished, 'background work finished before drain returned')

const prevEnv = process.env.NODE_ENV
const prevBucket = process.env.STATE_S3_BUCKET
process.env.NODE_ENV = 'production'
delete process.env.STATE_S3_BUCKET
__setDurableStoreForTests(null)
let threw = false
try {
  assertDurableStoreConfig()
} catch {
  threw = true
}
assert(threw, 'production without STATE_S3_BUCKET must fail')
process.env.NODE_ENV = prevEnv
if (prevBucket) process.env.STATE_S3_BUCKET = prevBucket

console.log('eks-state-selftest ok')
