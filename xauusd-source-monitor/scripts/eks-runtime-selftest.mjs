/**
 * Local checks for the long-running Node server.
 * Does not call Lark, S3, or the public internet.
 */
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'

const PORT = 3099
const BASE = `http://127.0.0.1:${PORT}`
const CRON_SECRET = 'test-cron-secret'
const DESK = 'test-desk-token'
const LARK_TOKEN = 'test-lark-verify'

function assert(cond, message) {
  if (!cond) throw new Error(message)
}

async function get(path, headers) {
  const res = await fetch(`${BASE}${path}`, { headers })
  const text = await res.text()
  let json = null
  try {
    json = JSON.parse(text)
  } catch {
    json = null
  }
  return { status: res.status, text, json }
}

function spawnServer(extraEnv) {
  return spawn(process.execPath, ['--import', 'tsx', 'server/index.ts'], {
    cwd: new URL('..', import.meta.url),
    env: { ...process.env, ...extraEnv },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

async function waitOn(port) {
  const deadline = Date.now() + 20_000
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/healthz`)
      if (res.status === 200) return
    } catch {
      /* not up yet */
    }
    await delay(150)
  }
  throw new Error(`server on ${port} did not start`)
}

async function postAbs(port, path, body) {
  const res = await fetch(`http://127.0.0.1:${port}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const text = await res.text()
  return { status: res.status, text }
}

async function post(path, body, headers) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
  const text = await res.text()
  let json = null
  try {
    json = JSON.parse(text)
  } catch {
    json = null
  }
  return { status: res.status, text, json }
}

const child = spawnServer({
  PORT: String(PORT),
  NODE_ENV: 'development',
  CRON_SECRET,
  DESK_GATEWAY_TOKEN: DESK,
  LARK_VERIFICATION_TOKEN: LARK_TOKEN,
  PUBLIC_BASE_URL: `http://127.0.0.1:${PORT}`,
  INTERNAL_BASE_URL: `http://127.0.0.1:${PORT}`,
})
let logs = ''
child.stdout.on('data', (buf) => {
  logs += buf.toString()
})
child.stderr.on('data', (buf) => {
  logs += buf.toString()
})

async function waitReady() {
  const deadline = Date.now() + 20_000
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/healthz`)
      if (res.status === 200) return
    } catch {
      /* not up yet */
    }
    await delay(150)
  }
  throw new Error(`server did not start\n${logs}`)
}

try {
  await waitReady()
  const health = await get('/healthz')
  assert(health.status === 200 && health.json?.ok === true, `healthz ${health.status} ${health.text}`)

  const spa = await get('/alert-optimize')
  assert(spa.status === 200 && spa.text.includes('<div id="root">'), 'SPA fallback missing')
  const root = await get('/')
  assert(root.status === 200 && root.text.includes('<div id="root">'), 'index missing')

  const badCron = await get('/api/lark/cron-tick?dry=1')
  assert(badCron.status === 401, `cron without credentials ${badCron.status}`)
  const headerCron = await get('/api/lark/cron-tick?dry=1', { 'x-vercel-cron': '1' })
  assert(headerCron.status === 401, `cron header accepted ${headerCron.status}`)
  const okCron = await get('/api/lark/cron-tick?dry=1', {
    authorization: `Bearer ${CRON_SECRET}`,
  })
  assert(okCron.status === 200 && okCron.json?.dry === true, `cron dry ${okCron.status} ${okCron.text}`)

  const desk = await get('/api/lark/price-alarm-alert?dry=1', { 'x-desk-token': DESK })
  assert(desk.status === 200, `desk token ${desk.status} ${desk.text.slice(0, 240)}`)
  const noDesk = await get('/api/lark/price-alarm-alert?dry=1')
  assert(noDesk.status === 401, `missing desk token ${noDesk.status}`)

  const challenge = await post('/api/lark/event', {
    type: 'url_verification',
    token: LARK_TOKEN,
    challenge: 'abc123',
  })
  assert(challenge.status === 200 && challenge.json?.challenge === 'abc123', `challenge ${challenge.text}`)
  const badChallenge = await post('/api/lark/event', {
    type: 'url_verification',
    token: 'wrong',
    challenge: 'abc123',
  })
  assert(badChallenge.status === 401, `bad token ${badChallenge.status}`)

  child.kill('SIGTERM')
  const [code] = await Promise.race([
    once(child, 'exit'),
    delay(25_000).then(() => {
      throw new Error('SIGTERM did not exit within 25s')
    }),
  ])
  assert(code === 0, `SIGTERM exit ${code}`)

  const unset = await spawnServer({
    PORT: '3101',
    NODE_ENV: 'development',
    CRON_SECRET,
    DESK_GATEWAY_TOKEN: DESK,
  })
  try {
    await waitOn(3101)
    const rejected = await postAbs(3101, '/api/lark/event', {
      type: 'url_verification',
      challenge: 'no-token',
    })
    assert(rejected.status === 401, `unset verification token ${rejected.status} ${rejected.text}`)
  } finally {
    unset.kill('SIGTERM')
    await once(unset, 'exit').catch(() => undefined)
  }

  const prod = spawnServer({ PORT: '3102', NODE_ENV: 'production' })
  const [prodCode] = await Promise.race([
    once(prod, 'exit'),
    delay(15_000).then(() => {
      prod.kill('SIGKILL')
      throw new Error('production without STATE_S3_BUCKET kept running')
    }),
  ])
  assert(prodCode === 1, `production exit ${prodCode}`)
  console.log('eks-runtime-selftest ok')
} catch (err) {
  child.kill('SIGKILL')
  console.error(err)
  console.error(logs.slice(-4000))
  process.exit(1)
}
