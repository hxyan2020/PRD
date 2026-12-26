/**
 * Long-running Node server for EKS.
 * Image author: use Node 22 (package.json engines). One process serves dist/ and /api/*.
 *
 *   npm ci && npm run build && npm run start
 *
 * PORT defaults to 3000. Request timeout is 120s.
 * SIGTERM and SIGINT stop new connections, then wait up to 25s for in-flight HTTP
 * and detached Lark work.
 */
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { drainBackground } from '../api/lark/_lib/background.js'
import { warnMissingLarkChatEnv } from '../api/lark/_lib/chatTargets.js'
import { assertDurableStoreConfig } from '../api/lark/_lib/durableJson.js'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const apiRoot = join(root, 'api')
const distRoot = join(root, 'dist')
const PORT = Number(process.env.PORT || 3000)
const REQUEST_TIMEOUT_MS = 120_000
const SHUTDOWN_MS = 25_000

type Handler = (req: VercelishReq, res: VercelishRes) => unknown

type VercelishReq = IncomingMessage & {
  query: Record<string, string | string[]>
  body: unknown
}

type VercelishRes = ServerResponse & {
  status: (code: number) => VercelishRes
  json: (body: unknown) => VercelishRes
  send: (body?: unknown) => VercelishRes
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
}

function log(level: string, message: string, extra?: Record<string, unknown>) {
  console.log(
    JSON.stringify({
      level,
      time: new Date().toISOString(),
      message,
      ...extra,
    }),
  )
}

function walkApi(dir: string, base = ''): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    if (name.startsWith('_') || name.startsWith('.')) continue
    const abs = join(dir, name)
    const rel = base ? `${base}/${name}` : name
    if (statSync(abs).isDirectory()) out.push(...walkApi(abs, rel))
    else if (name.endsWith('.ts') && !name.endsWith('.d.ts')) out.push(rel.slice(0, -3))
  }
  return out
}

async function loadHandlers(): Promise<Map<string, Handler>> {
  const handlers = new Map<string, Handler>()
  for (const rel of walkApi(apiRoot)) {
    const mod = (await import(pathToFileURL(join(apiRoot, `${rel}.ts`)).href)) as {
      default?: Handler
    }
    if (typeof mod.default !== 'function') continue
    handlers.set(`/api/${rel}`, mod.default)
  }
  return handlers
}

function parseQuery(search: string): Record<string, string | string[]> {
  const query: Record<string, string | string[]> = {}
  const params = new URLSearchParams(search)
  for (const [key, value] of params) {
    const prev = query[key]
    if (prev == null) query[key] = value
    else if (Array.isArray(prev)) prev.push(value)
    else query[key] = [prev, value]
  }
  return query
}

function readRawBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolvePromise, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > 2_000_000) {
        reject(new Error('body too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolvePromise(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

function parseBody(raw: Buffer, contentType: string): unknown {
  if (!raw.length) return {}
  const text = raw.toString('utf8')
  if (contentType.includes('application/json') || contentType.includes('+json')) {
    try {
      return JSON.parse(text) as unknown
    } catch {
      return text
    }
  }
  if (contentType.includes('application/x-www-form-urlencoded')) {
    return Object.fromEntries(new URLSearchParams(text))
  }
  if (text.startsWith('{') || text.startsWith('[')) {
    try {
      return JSON.parse(text) as unknown
    } catch {
      return text
    }
  }
  return text
}

function adaptResponse(nodeRes: ServerResponse): VercelishRes {
  let finished = false
  const origSetHeader = nodeRes.setHeader.bind(nodeRes)
  const origEnd = nodeRes.end.bind(nodeRes)
  const origGetHeader = nodeRes.getHeader.bind(nodeRes)
  const res = nodeRes as VercelishRes
  const finish = (body?: string | Buffer) => {
    if (finished || nodeRes.writableEnded) return
    finished = true
    if (body == null) origEnd()
    else origEnd(body)
  }
  res.status = (code: number) => {
    nodeRes.statusCode = code
    return res
  }
  res.setHeader = ((name: string, value: number | string | readonly string[]) => {
    origSetHeader(name, value)
    return res
  }) as VercelishRes['setHeader']
  res.json = (body: unknown) => {
    if (!origGetHeader('content-type')) {
      origSetHeader('content-type', 'application/json; charset=utf-8')
    }
    finish(JSON.stringify(body))
    return res
  }
  res.send = (body?: unknown) => {
    if (body == null) {
      finish()
      return res
    }
    if (typeof body === 'object' && !Buffer.isBuffer(body)) {
      return res.json(body)
    }
    finish(typeof body === 'string' || Buffer.isBuffer(body) ? body : String(body))
    return res
  }
  res.end = ((chunk?: unknown) => {
    if (typeof chunk === 'string' || Buffer.isBuffer(chunk)) finish(chunk)
    else if (chunk == null) finish()
    else finish(String(chunk))
    return res
  }) as VercelishRes['end']
  return res
}

function safeDistFile(urlPath: string): string | null {
  const decoded = decodeURIComponent(urlPath.split('?')[0] || '/')
  const rel = normalize(decoded).replace(/^(\.\.(\/|\\|$))+/, '')
  const abs = resolve(distRoot, rel.replace(/^[/\\]+/, ''))
  if (!abs.startsWith(distRoot)) return null
  return abs
}

function serveFile(res: ServerResponse, file: string) {
  const body = readFileSync(file)
  const type = MIME[extname(file).toLowerCase()] || 'application/octet-stream'
  res.statusCode = 200
  res.setHeader('content-type', type)
  res.end(body)
}

function serveSpa(res: ServerResponse) {
  const index = join(distRoot, 'index.html')
  if (!existsSync(index)) {
    res.statusCode = 503
    res.setHeader('content-type', 'text/plain; charset=utf-8')
    res.end('dist/index.html missing. Run npm run build.')
    return
  }
  serveFile(res, index)
}

function checkProductionEnv() {
  assertDurableStoreConfig()
  if (process.env.NODE_ENV !== 'production') return
  if (!(process.env.LARK_VERIFICATION_TOKEN || '').trim()) {
    throw new Error('LARK_VERIFICATION_TOKEN is required when NODE_ENV=production')
  }
  if (!(process.env.LARK_APP_ID || '').trim() || !(process.env.LARK_APP_SECRET || '').trim()) {
    throw new Error('LARK_APP_ID and LARK_APP_SECRET are required when NODE_ENV=production')
  }
  warnMissingLarkChatEnv((msg) => log('warn', msg))
}

async function main() {
  try {
    checkProductionEnv()
  } catch (err) {
    log('error', err instanceof Error ? err.message : String(err))
    process.exit(1)
  }

  const handlers = await loadHandlers()
  log('info', 'api routes mounted', { count: handlers.size })

  let accept = true
  let inflightHttp = 0

  const server = createServer(async (nodeReq, nodeRes) => {
    const started = Date.now()
    if (!accept) {
      nodeRes.statusCode = 503
      nodeRes.setHeader('content-type', 'text/plain; charset=utf-8')
      nodeRes.end('shutting down')
      return
    }
    inflightHttp += 1
    let closed = false
    const done = () => {
      if (closed) return
      closed = true
      inflightHttp = Math.max(0, inflightHttp - 1)
    }
    nodeRes.on('finish', done)
    nodeRes.on('close', done)

    try {
      const host = nodeReq.headers.host || `127.0.0.1:${PORT}`
      const url = new URL(nodeReq.url || '/', `http://${host}`)
      let path = url.pathname
      if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1)

      if (nodeReq.method === 'GET' && path === '/healthz') {
        nodeRes.statusCode = 200
        nodeRes.setHeader('content-type', 'application/json; charset=utf-8')
        nodeRes.setHeader('cache-control', 'no-store')
        nodeRes.end(JSON.stringify({ ok: true }))
        return
      }

      if (path === '/api/lark/events') path = '/api/lark/event'

      const handler = handlers.get(path)
      if (handler) {
        const contentType = String(nodeReq.headers['content-type'] || '')
        let body: unknown = {}
        if (nodeReq.method !== 'GET' && nodeReq.method !== 'HEAD') {
          const raw = await readRawBody(nodeReq)
          body = parseBody(raw, contentType)
        }
        const req = nodeReq as VercelishReq
        req.query = parseQuery(url.search)
        req.body = body
        const res = adaptResponse(nodeRes)
        await handler(req, res)
        if (!nodeRes.writableEnded) nodeRes.end()
        return
      }

      if (path.startsWith('/api/')) {
        nodeRes.statusCode = 404
        nodeRes.setHeader('content-type', 'application/json; charset=utf-8')
        nodeRes.end(JSON.stringify({ error: 'not found' }))
        return
      }

      if (nodeReq.method !== 'GET' && nodeReq.method !== 'HEAD') {
        nodeRes.statusCode = 405
        nodeRes.end('method not allowed')
        return
      }

      const file = safeDistFile(path)
      if (file && existsSync(file) && statSync(file).isFile()) {
        if (nodeReq.method === 'HEAD') {
          nodeRes.statusCode = 200
          nodeRes.end()
          return
        }
        serveFile(nodeRes, file)
        return
      }
      if (nodeReq.method === 'HEAD') {
        nodeRes.statusCode = 200
        nodeRes.end()
        return
      }
      serveSpa(nodeRes)
    } catch (err) {
      log('error', 'request failed', {
        error: err instanceof Error ? err.message : String(err),
      })
      if (!nodeRes.writableEnded) {
        nodeRes.statusCode = 500
        nodeRes.setHeader('content-type', 'application/json; charset=utf-8')
        nodeRes.end(JSON.stringify({ error: 'internal error' }))
      }
    } finally {
      log('info', 'request', {
        method: nodeReq.method,
        path: (nodeReq.url || '').split('?')[0],
        status: nodeRes.statusCode,
        ms: Date.now() - started,
      })
    }
  })

  server.requestTimeout = REQUEST_TIMEOUT_MS
  server.headersTimeout = REQUEST_TIMEOUT_MS + 5_000
  server.listen(PORT, '0.0.0.0', () => {
    log('info', 'listening', { port: PORT })
  })

  const shutdown = (signal: string) => {
    if (!accept) return
    accept = false
    log('info', 'shutdown', { signal, inflightHttp })
    server.close()
    const timer = setTimeout(() => {
      log('error', 'shutdown timed out', { inflightHttp })
      process.exit(1)
    }, SHUTDOWN_MS)
    timer.unref()
    void (async () => {
      const start = Date.now()
      while (inflightHttp > 0 && Date.now() - start < SHUTDOWN_MS) {
        await new Promise((resolvePromise) => setTimeout(resolvePromise, 20))
      }
      await drainBackground(Math.max(0, SHUTDOWN_MS - (Date.now() - start)))
      clearTimeout(timer)
      process.exit(0)
    })()
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

void main()
