/**
 * Durable JSON for the long-running Node process.
 * Production stores objects in S3 under ve-lark-durable/.
 * Local runs without STATE_S3_BUCKET use /tmp and log a warning.
 */
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const PREFIX = 've-lark-durable/'
const TMP_DIR = join(tmpdir(), 've-lark-store')

export type DurableStore = {
  get(key: string): Promise<string | null>
  put(key: string, body: string): Promise<void>
}

let testStore: DurableStore | null = null
let warnedLocal = false
let s3: S3Client | null = null

/** Test-only stand-in. Production leaves this unset and uses S3. */
export function __setDurableStoreForTests(store: DurableStore | null) {
  testStore = store
}

export function stateBucket(): string {
  return (process.env.STATE_S3_BUCKET || '').trim()
}

export function isLocalStateAllowed(): boolean {
  return process.env.NODE_ENV !== 'production'
}

export function assertDurableStoreConfig(): void {
  if (!stateBucket() && !isLocalStateAllowed()) {
    throw new Error('STATE_S3_BUCKET is required when NODE_ENV=production')
  }
  if (!stateBucket() && !warnedLocal) {
    warnedLocal = true
    console.error(
      JSON.stringify({
        level: 'warn',
        time: new Date().toISOString(),
        message: 'STATE_S3_BUCKET is unset; durable state stays in /tmp and is lost when the process stops',
      }),
    )
  }
}

export function durableObjectKey(name: string): string {
  if (!name || name.includes('..') || name.includes('/') || name.includes('\\')) {
    throw new Error('invalid durable name')
  }
  return `${PREFIX}${name}`
}

function tmpPath(name: string) {
  return join(TMP_DIR, name.replace(/[^a-zA-Z0-9._-]/g, '_'))
}

function ensureTmp() {
  if (!existsSync(TMP_DIR)) mkdirSync(TMP_DIR, { recursive: true })
}

export function readTmpJson<T>(name: string): T | null {
  try {
    const p = tmpPath(name)
    if (!existsSync(p)) return null
    return JSON.parse(readFileSync(p, 'utf8')) as T
  } catch {
    return null
  }
}

export function writeTmpJson(name: string, value: unknown) {
  try {
    ensureTmp()
    writeFileSync(tmpPath(name), JSON.stringify(value))
  } catch {
    /* ignore */
  }
}

function s3Client(): S3Client {
  if (!s3) {
    s3 = new S3Client({
      region: (process.env.AWS_REGION || 'us-east-1').trim() || 'us-east-1',
    })
  }
  return s3
}

function isMissingObject(err: unknown): boolean {
  const name = (err as { name?: string }).name || ''
  const status = (err as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode
  return name === 'NoSuchKey' || name === 'NotFound' || status === 404
}

async function readRemote(name: string): Promise<string | null> {
  const key = durableObjectKey(name)
  if (testStore) return testStore.get(key)
  const out = await s3Client().send(
    new GetObjectCommand({
      Bucket: stateBucket(),
      Key: key,
    }),
  )
  const text = await out.Body?.transformToString()
  return text ?? null
}

async function writeRemote(name: string, body: string): Promise<void> {
  const key = durableObjectKey(name)
  if (testStore) {
    await testStore.put(key, body)
    return
  }
  await s3Client().send(
    new PutObjectCommand({
      Bucket: stateBucket(),
      Key: key,
      Body: body,
      ContentType: 'application/json',
    }),
  )
}

export async function readDurableJson<T>(name: string): Promise<T | null> {
  if (!stateBucket() && !testStore) return readTmpJson<T>(name)
  try {
    const text = await readRemote(name)
    if (text == null || text === '') return null
    return JSON.parse(text) as T
  } catch (err) {
    if (isMissingObject(err)) return null
    console.error(
      JSON.stringify({
        level: 'error',
        time: new Date().toISOString(),
        message: 'durable read failed',
        name,
        error: err instanceof Error ? err.message : String(err),
      }),
    )
    return null
  }
}

/**
 * Persist JSON. Returns false when the remote write fails so callers can retry.
 * Local /tmp mode (no bucket) returns true after the local write.
 */
export async function writeDurableJson(name: string, value: unknown): Promise<boolean> {
  if (!stateBucket() && !testStore) {
    writeTmpJson(name, value)
    return true
  }
  try {
    await writeRemote(name, JSON.stringify(value))
    return true
  } catch (err) {
    console.error(
      JSON.stringify({
        level: 'error',
        time: new Date().toISOString(),
        message: 'durable write failed',
        name,
        error: err instanceof Error ? err.message : String(err),
      }),
    )
    return false
  }
}
