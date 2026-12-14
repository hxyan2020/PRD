import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// GitHub Pages: /PRD/ownlab/ — Vercel (and local override) use /
const base =
  process.env.BASE_PATH ??
  (process.env.VERCEL ? '/' : '/PRD/ownlab/')

/**
 * Emits dist/sw.js that precaches the built app shell + hashed assets so
 * flashcards (bundled JS) and the SPA open offline on iPhone/Safari.
 * Notes already live in IndexedDB/localStorage on-device.
 */
function ownlabOfflineSw(): Plugin {
  let resolvedBase = '/'
  let outDir = 'dist'

  return {
    name: 'ownlab-offline-sw',
    apply: 'build',
    configResolved(config) {
      resolvedBase = config.base.endsWith('/') ? config.base : `${config.base}/`
      outDir = config.build.outDir
    },
    closeBundle() {
      const absOut = path.resolve(outDir)
      if (!fs.existsSync(absOut)) return

      const files: string[] = []
      const walk = (dir: string) => {
        for (const name of fs.readdirSync(dir)) {
          const full = path.join(dir, name)
          const st = fs.statSync(full)
          if (st.isDirectory()) {
            walk(full)
            continue
          }
          if (name === 'sw.js' || name.endsWith('.map')) continue
          const rel = path.relative(absOut, full).split(path.sep).join('/')
          files.push(rel)
        }
      }
      walk(absOut)

      const toUrl = (rel: string) => {
        const cleaned = rel.replace(/^\.\//, '')
        if (cleaned === 'index.html') return resolvedBase
        return new URL(cleaned, `https://ownlab.local${resolvedBase}`).pathname
      }

      const precache = Array.from(
        new Set(
          [resolvedBase, ...files.map(toUrl)]
            .map((u) => u.replace(/\/index\.html$/, resolvedBase))
            .filter((u) => !u.includes('/api/')),
        ),
      )

      const version = Date.now().toString(36)
      const sw =
        `/* OWNLAB offline service worker — generated at build */\n` +
        `const CACHE = 'ownlab-offline-${version}';\n` +
        `const PRECACHE = ${JSON.stringify(precache, null, 2)};\n` +
        `\n` +
        `self.addEventListener('install', (event) => {\n` +
        `  event.waitUntil((async () => {\n` +
        `    const cache = await caches.open(CACHE);\n` +
        `    await Promise.all(\n` +
        `      PRECACHE.map(async (url) => {\n` +
        `        try {\n` +
        `          const res = await fetch(url, { cache: 'reload' });\n` +
        `          if (res.ok) await cache.put(url, res);\n` +
        `        } catch (_) {}\n` +
        `      }),\n` +
        `    );\n` +
        `    await self.skipWaiting();\n` +
        `  })());\n` +
        `});\n` +
        `\n` +
        `self.addEventListener('activate', (event) => {\n` +
        `  event.waitUntil((async () => {\n` +
        `    const keys = await caches.keys();\n` +
        `    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));\n` +
        `    await self.clients.claim();\n` +
        `  })());\n` +
        `});\n` +
        `\n` +
        `function sameOrigin(url) {\n` +
        `  try { return new URL(url).origin === self.location.origin; } catch (_) { return false; }\n` +
        `}\n` +
        `\n` +
        `function isFontCdn(url) {\n` +
        `  try {\n` +
        `    const u = new URL(url);\n` +
        `    return u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';\n` +
        `  } catch (_) { return false; }\n` +
        `}\n` +
        `\n` +
        `self.addEventListener('fetch', (event) => {\n` +
        `  const req = event.request;\n` +
        `  if (req.method !== 'GET') return;\n` +
        `  const url = req.url;\n` +
        `  const cacheable = sameOrigin(url) || isFontCdn(url);\n` +
        `  if (!cacheable) return;\n` +
        `\n` +
        `  event.respondWith((async () => {\n` +
        `    const cache = await caches.open(CACHE);\n` +
        `    const cached = await cache.match(req);\n` +
        `    try {\n` +
        `      const fresh = await fetch(req);\n` +
        `      if (fresh && fresh.ok) {\n` +
        `        try { await cache.put(req, fresh.clone()); } catch (_) {}\n` +
        `      }\n` +
        `      return fresh;\n` +
        `    } catch (err) {\n` +
        `      if (cached) return cached;\n` +
        `      if (req.mode === 'navigate' || req.destination === 'document') {\n` +
        `        const shell = await cache.match(PRECACHE[0]) || await cache.match('./') || await cache.match('/');\n` +
        `        if (shell) return shell;\n` +
        `      }\n` +
        `      throw err;\n` +
        `    }\n` +
        `  })());\n` +
        `});\n`

      fs.writeFileSync(path.join(absOut, 'sw.js'), sw, 'utf8')
    },
  }
}

export default defineConfig({
  base,
  plugins: [react(), ownlabOfflineSw()],
})
