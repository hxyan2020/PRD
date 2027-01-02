import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const BASE = process.env.RD_E2E_BASE || 'http://127.0.0.1:4173'
const ART = '/opt/cursor/artifacts'
mkdirSync(ART, { recursive: true })

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
})

await page.goto(`${BASE}/#/risk-discovery`, { waitUntil: 'networkidle' })
const email = page.locator('input[type="email"], input[name="email"]')
if (await email.count()) {
  await email.first().fill('ops@hytech.com')
  await page.locator('input[type="password"]').first().fill('OpsDemo2026!')
  await page.getByRole('button', { name: /sign|log|登录|登入|進入|进入/i }).first().click()
  await page.waitForTimeout(700)
  await page.goto(`${BASE}/#/risk-discovery`, { waitUntil: 'networkidle' })
}
await page.waitForSelector('[data-testid="risk-discovery-page"]', { timeout: 15000 })
await page.screenshot({ path: `${ART}/rd-mobile-overview.png`, fullPage: true })

await page.getByTestId('rd-tab-governance').click()
await page.waitForSelector('[data-testid="rd-controls"]')
await page.screenshot({ path: `${ART}/rd-mobile-governance.png`, fullPage: true })

await page.getByTestId('rd-tab-knowledge').click()
await page.waitForSelector('[data-testid="rd-engine-b"]')
await page.screenshot({ path: `${ART}/rd-mobile-engine-b.png`, fullPage: true })

console.log(
  JSON.stringify(
    {
      ok: true,
      shots: [
        `${ART}/rd-mobile-overview.png`,
        `${ART}/rd-mobile-governance.png`,
        `${ART}/rd-mobile-engine-b.png`,
      ],
    },
    null,
    2,
  ),
)
await browser.close()
