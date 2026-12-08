import { defineConfig, type Plugin, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'

const pagesBase = process.env.GITHUB_PAGES === '1' ? '/PRD/xauusd-source-monitor/' : '/'

function isPrivateHost(host: string): boolean {
  const h = host.toLowerCase()
  return (
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h === '0.0.0.0' ||
    h === '::1' ||
    h.endsWith('.local') ||
    h.startsWith('169.254.') ||
    h.startsWith('10.') ||
    h.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(h)
  )
}

/** Serve multi-asset board JSON + price-alarm proxy in Vite dev/preview. */
function deskApiPlugin(): Plugin {
  const attach = (server: ViteDevServer | PreviewServer) => {
    server.middlewares.use(async (req, res, next) => {
      const rawUrl = req.url || ''
      if (rawUrl.startsWith('/api/market/board')) {
        try {
          const { fetchMultiAssetBoard } = await import('./src/engine/multiAssetMarket.ts')
          const board = await fetchMultiAssetBoard()
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(JSON.stringify({ ok: true, board }))
        } catch (e) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ ok: false, error: e instanceof Error ? e.message : String(e) }))
        }
        return
      }

      if (rawUrl.startsWith('/api/price-alarm')) {
        try {
          const u = new URL(rawUrl, 'http://127.0.0.1')
          const target = String(u.searchParams.get('url') || '').trim()
          if (!target) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify({ error: 'url required' }))
            return
          }
          let parsed: URL
          try {
            parsed = new URL(target)
          } catch {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify({ error: 'invalid url' }))
            return
          }
          if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify({ error: 'protocol not allowed' }))
            return
          }
          if (isPrivateHost(parsed.hostname)) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(
              JSON.stringify({
                error:
                  'URL blocked (private/LAN hosts cannot be proxied). Use browser fetch on the same network, or paste JSON.',
              }),
            )
            return
          }
          const upstream = await fetch(target, {
            headers: {
              Accept: 'application/json,text/plain,*/*',
              'User-Agent': 'CFD-Desk-PriceAlarm/1.0',
            },
          })
          const text = await upstream.text()
          res.statusCode = upstream.ok ? 200 : 502
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          if (!upstream.ok) {
            res.end(JSON.stringify({ error: `Upstream HTTP ${upstream.status}`, body: text.slice(0, 500) }))
            return
          }
          res.end(text)
        } catch (e) {
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }))
        }
        return
      }

      return next()
    })
  }
  return {
    name: 'desk-api',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}

export default defineConfig({
  base: pagesBase,
  plugins: [react(), deskApiPlugin()],
  define: {
    // Non-secret URL only (e.g. https://xxx.vercel.app). Never bake API keys into the client.
    __VEX_LLM_PROXY_BASE__: JSON.stringify(process.env.LLM_PROXY_BASE || ''),
  },
  server: {
    host: '0.0.0.0',
    port: 5180,
    proxy: {
      '/api/chat': {
        target: process.env.LLM_PROXY_TARGET || 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 4180,
  },
})
