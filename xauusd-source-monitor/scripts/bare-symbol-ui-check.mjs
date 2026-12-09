/**
 * Load sample quotes and assert AUDCAD / AUDCAD.c / AUDCAD+ share
 * 报价源 + 我方/市场 mid after bare-symbol unification.
 *
 * Requires: npm i --no-save playwright  (or a local playwright install)
 * Preview:  npx vite preview --host 127.0.0.1 --port 4180
 * Run:      PA_BASE=http://127.0.0.1:4180 node scripts/bare-symbol-ui-check.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'

const base = process.env.PA_BASE || 'http://127.0.0.1:4180'
const outLog = process.env.PA_LOG || '/opt/cursor/artifacts/bare-symbol-ui-verify.log'
const shot = process.env.PA_SHOT || '/opt/cursor/artifacts/bare-symbol-shared-mids.png'

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH || '/usr/local/bin/google-chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } })
const lines = []
const log = (s) => {
  lines.push(s)
  console.log(s)
}

try {
  await page.goto(`${base}/#/price-alarm/ingest`, { waitUntil: 'networkidle', timeout: 60000 })
  await page.evaluate(() => localStorage.clear())
  await page.reload({ waitUntil: 'networkidle' })

  if (await page.getByRole('button', { name: /Log in|登录|登入/i }).count()) {
    await page.fill('input[type="email"], input[name="email"], input[placeholder*="email" i]', 'ops@hytech.com')
    await page.fill('input[type="password"]', 'OpsDemo2026!')
    await page.getByRole('button', { name: /Log in|登录|登入/i }).click()
    await page.waitForTimeout(1200)
  }

  await page.goto(`${base}/#/price-alarm/ingest`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /加载样例|載入樣例|Load sample/i }).first().click()
  await page.waitForTimeout(800)
  log('loaded sample')

  await page.goto(`${base}/#/price-alarm`, { waitUntil: 'networkidle' })
  for (let i = 0; i < 25; i++) {
    const ready = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('table tbody tr')].filter((tr) =>
        /AUDCAD/i.test(tr.innerText),
      )
      if (rows.length < 2) return false
      return rows.every((tr) => {
        const mid = tr.querySelector('.pa-col-apimid')?.innerText.trim() || ''
        return mid && mid !== '…' && mid !== '—'
      })
    })
    if (ready) break
    await page.waitForTimeout(800)
  }

  const filt = page.locator('input[type="search"], .pa-toolbar input, .pa-filters input').first()
  if (await filt.count()) await filt.fill('AUDCAD')
  await page.waitForTimeout(500)

  const indexed = await page.evaluate(() =>
    [...document.querySelectorAll('table tbody tr')]
      .map((tr) => {
        const sym = tr.querySelector('code')?.textContent?.trim() || ''
        return {
          sym,
          bidask: tr.querySelector('.pa-col-bidask')?.innerText.replace(/\s+/g, ' ').trim() || null,
          apimid: tr.querySelector('.pa-col-apimid')?.innerText.replace(/\s+/g, ' ').trim() || null,
          mktmid: tr.querySelector('.pa-col-mktmid')?.innerText.replace(/\s+/g, ' ').trim() || null,
          source: tr.querySelector('.pa-col-source')?.innerText.replace(/\s+/g, ' ').trim() || null,
          base: tr.querySelector('.pa-col-base')?.innerText.replace(/\s+/g, ' ').trim() || null,
        }
      })
      .filter((r) => r.sym === 'AUDCAD' || r.sym === 'AUDCAD.c' || r.sym === 'AUDCAD+'),
  )
  log(`indexed=${JSON.stringify(indexed, null, 2)}`)

  const mids = indexed.map((r) => r.apimid)
  const srcs = indexed.map((r) => r.source)
  const bids = indexed.map((r) => r.bidask)
  const mkts = indexed.map((r) => (r.mktmid || '').split(/\s+/)[0])
  const same = (arr) => arr.length >= 2 && arr.every((v) => v && v === arr[0])
  const midSame = same(mids)
  const srcSame = same(srcs)
  const bidSame = same(bids)
  const mktNumeric = mkts.filter(
    (v) => v && v !== '—' && v !== '…' && !v.includes('…') && !/err|error|失败|失敗|无|No/i.test(v),
  )
  const mktSame = mktNumeric.length < 2 || mktNumeric.every((v) => v === mktNumeric[0])
  log(
    `count=${indexed.length} midSame=${midSame} srcSame=${srcSame} bidSame=${bidSame} mktSame=${mktSame}`,
  )
  const pass = indexed.length >= 2 && midSame && srcSame && bidSame && mktSame
  log(`PASS=${pass}`)

  await page.screenshot({ path: shot, fullPage: true })
  fs.writeFileSync(outLog, lines.join('\n') + '\n')
  if (!pass) process.exit(1)
} catch (e) {
  log(`ERROR ${e?.stack || e}`)
  try {
    await page.screenshot({ path: shot.replace(/\.png$/, '-err.png'), fullPage: true })
  } catch {
    /* ignore */
  }
  fs.writeFileSync(outLog, lines.join('\n') + '\n')
  process.exit(1)
} finally {
  await browser.close()
}
