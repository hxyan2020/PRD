/**
 * Browser E2E for Unknown Risk Discovery (virtual data).
 * Requires: npx vite preview --port 4173
 * Run: npx playwright test is not used; this is a standalone script:
 *   node scripts/risk-discovery-e2e.mjs
 */
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'

const BASE = process.env.RD_E2E_BASE || 'http://127.0.0.1:4173'
const ART = '/opt/cursor/artifacts'
mkdirSync(ART, { recursive: true })

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
})

async function login() {
  await page.goto(`${BASE}/#/risk-discovery`, { waitUntil: 'networkidle' })
  // Login gate?
  const email = page.locator('input[type="email"], input[name="email"]')
  if (await email.count()) {
    await email.first().fill('ops@hytech.com')
    await page.locator('input[type="password"]').first().fill('OpsDemo2026!')
    await page.getByRole('button', { name: /sign|log|登录|登入|進入|进入/i }).first().click()
    await page.waitForTimeout(800)
    await page.goto(`${BASE}/#/risk-discovery`, { waitUntil: 'networkidle' })
  }
}

await login()
await page.waitForSelector('[data-testid="risk-discovery-page"]', { timeout: 15000 })
await page.screenshot({ path: `${ART}/rd-e2e-overview.png`, fullPage: true })

// Overview compare
assert.ok(await page.getByTestId('rd-overview').count())
assert.ok(await page.getByTestId('rd-compare').count())

// Engine A
await page.getByTestId('rd-tab-data').click()
await page.waitForSelector('[data-testid="rd-engine-a"]')
await page.getByTestId('rd-scan-a').click()
await page.waitForSelector('[data-testid="rd-msg"]', { timeout: 8000 })
await page.screenshot({ path: `${ART}/rd-e2e-engine-a.png`, fullPage: true })

// Engine B
await page.getByTestId('rd-tab-knowledge').click()
await page.waitForSelector('[data-testid="rd-engine-b"]')
assert.ok(await page.getByTestId('rd-kb-list').count())
await page.getByTestId('rd-scan-b').click()
await page.waitForTimeout(600)
// coverage appears after B run (seed already had it; re-run keeps it)
await page.screenshot({ path: `${ART}/rd-e2e-engine-b.png`, fullPage: true })

// Registry
await page.getByTestId('rd-tab-registry').click()
await page.waitForSelector('[data-testid="rd-queue"]')
const candCount = await page.locator('[data-testid="rd-queue"] li').count()
assert.ok(candCount >= 1, `expected candidates, got ${candCount}`)

// Governance path — force All engines so filter/approach do not hide the row
await page.getByTestId('rd-tab-governance').click()
await page.waitForSelector('[data-testid="rd-controls"]')
await page.locator('[data-testid="rd-approach-filters"] button').first().click() // All engines
await page.getByTestId('rd-filter-ALL').click()
await page.waitForTimeout(200)
const optionCount = await page.locator('[data-testid="rd-candidate-select"] option').count()
assert.ok(optionCount >= 1, 'need a candidate to govern')
await page.getByTestId('rd-reviewer').fill('E2E_RO')

async function clickGov(testId) {
  await page.getByTestId(testId).click()
  await page.waitForFunction(
    () => !document.querySelector('[data-testid="rd-start-review"]')?.hasAttribute('disabled') || true,
  )
  await page.waitForTimeout(450)
}

await page.getByTestId('rd-note').fill('virtual e2e approve')
await page.getByTestId('rd-analyse').click()
await page.waitForSelector('[data-testid="rd-suggestion"]', { timeout: 5000 })
await clickGov('rd-start-review')
await clickGov('rd-approve-validation')
await clickGov('rd-backtest')
await clickGov('rd-validated')
await clickGov('rd-ready')
await clickGov('rd-approve-monitoring')
const msg = await page.getByTestId('rd-msg').textContent()
assert.ok(
  msg && /(DEPLOYED|Deployed|已入库)/i.test(msg || ''),
  `expected Deployed in msg, got: ${msg}`,
)
await page.screenshot({ path: `${ART}/rd-e2e-governance.png`, fullPage: true })

// After review(), UI auto-switches filter to DEPLOYED
await page.waitForTimeout(200)
let deployedRows = await page.locator('[data-testid="rd-queue"] li').count()
if (deployedRows < 1) {
  await page.getByTestId('rd-filter-DEPLOYED').click()
  await page.locator('[data-testid="rd-approach-filters"] button').first().click()
  await page.waitForTimeout(200)
  deployedRows = await page.locator('[data-testid="rd-queue"] li').count()
}
assert.ok(deployedRows >= 1, 'deployed filter should list promoted candidate')
const detailStatus = await page.locator('[data-testid="rd-detail"] .rd-pill').first().textContent()
assert.ok(/(Deployed|已入库)/i.test(detailStatus || ''), `detail status=${detailStatus}`)

// Reset sim
await page.getByTestId('rd-reset').click()
await page.waitForTimeout(400)
assert.ok(await page.getByTestId('rd-overview').count())

if (errors.length) {
  console.error('PAGE_ERRORS', errors)
  throw new Error(`page errors: ${errors.join(' | ')}`)
}

console.log(
  JSON.stringify(
    {
      ok: true,
      base: BASE,
      candidatesAfterScan: candCount,
      deployedRows,
      msg,
      shots: [
        `${ART}/rd-e2e-overview.png`,
        `${ART}/rd-e2e-engine-a.png`,
        `${ART}/rd-e2e-engine-b.png`,
        `${ART}/rd-e2e-governance.png`,
      ],
    },
    null,
    2,
  ),
)

await browser.close()
