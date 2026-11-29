import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Default `/` for Vercel + local.
// GitHub Pages: `DEPLOY_TARGET=gh-pages npm run build` → `/PRD/mille/`
export default defineConfig(({ mode }) => {
  const base =
    process.env.VITE_BASE ||
    (process.env.DEPLOY_TARGET === 'gh-pages' && mode === 'production'
      ? '/PRD/mille/'
      : '/')

  return {
    plugins: [react()],
    base,
  }
})
