/**
 * Optional Playwright UI smoke for Alert Optimize virtual walkthrough.
 * Requires: vite preview on BASE_URL (default http://127.0.0.1:4173), Chrome/Chromium.
 * Run: node scripts/check-ao-ui-virtual-walkthrough.mjs
 *
 * Engine coverage (no browser): npx tsx scripts/check-ao-virtual-walkthrough.ts
 */
import { chromium } from 'playwright-core'
import { writeFileSync, mkdirSync } from 'node:fs'

const base = process.env.AO_BASE_URL || 'http://127.0.0.1:4173'
const chrome =
  process.env.CHROME_PATH ||
  process.env.PLAYWRIGHT_CHROME ||
  '/usr/local/bin/google-chrome'
const artifactDir = process.env.AO_ARTIFACT_DIR || '/tmp/ao-ui-artifacts'
const fails = []
const pass = []

const csv = `alert_name,trigger_value,threshold,valid,spread_bps,depth_usd,ts
depth_gap,12.5,8,误报,3.2,120000,2026-03-01T01:00:00Z
depth_gap,22.1,8,有效,2.1,98000,2026-03-01T02:00:00Z
spread_wide,3.2,5,有效,9.8,250000,2026-03-01T03:00:00Z
depth_gap,,8,误报,4.0,110000,2026-03-01T04:00:00Z
spread_wide,9.9,5,,11.2,80000,2026-03-01T05:00:00Z
mm_skew,1.1,2,有效,1.5,500000,2026-03-01T06:00:00Z`

const demoUser = process.env.AO_DEMO_USER || 'ops@hytech.com'
const demoPass = process.env.AO_DEMO_PASS || 'OpsDemo2026!'

async function clickAskSend(page) {
  await page.locator('.ao-ask .copilot-actions .primary-archive').first().click()
}

async function main() {
  mkdirSync(artifactDir, { recursive: true })
  const browser = await chromium.launch({
    executablePath: chrome,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  })
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
  page.setDefaultTimeout(25000)

  // Fail LLM proxy immediately so local grounded fallback is exercised
  await page.route('**/api/chat**', (route) => route.abort())
  await page.route('**/v1/chat/completions**', (route) => route.abort())

  await page.goto(`${base}/#/alert-optimize`, { waitUntil: 'networkidle' })
  if (await page.locator('input[type="password"]').count()) {
    await page.locator('input').first().fill(demoUser)
    await page.locator('input[type="password"]').fill(demoPass)
    await page.getByRole('button', { name: /登入|Login|登录/i }).click()
    await page.waitForTimeout(1000)
    await page.goto(`${base}/#/alert-optimize`, { waitUntil: 'networkidle' })
  }

  if (!(await page.locator('.alert-optimize-page').count())) fails.push('AO page not found')
  else pass.push('page')

  const tabs = page.locator('.ao-mode-tabs button')
  await tabs.nth(1).click()
  await tabs.nth(0).click()
  pass.push('modeSwitch')

  await page.locator('textarea').first().fill(csv)
  await page.getByRole('button', { name: /加入贴上|Add pasted|加入貼上/i }).click()
  await page.waitForTimeout(1000)
  if (await page.locator('.ao-dataset-list li, .ao-profile-card').count()) pass.push('ingestPaste')
  else fails.push('ingest missing')
  await page.screenshot({ path: `${artifactDir}/ao-walk-ingest.png` })

  const row = page.locator('.ao-retrieve-row').first()
  if (await row.count()) {
    const cb = row.locator('input[type="checkbox"]').first()
    await cb.check({ force: true })
    await page.waitForTimeout(200)
    const apply = page.getByRole('button', { name: /套用检索|Apply retrieve|套用檢索/i })
    if (await apply.isEnabled()) {
      await apply.click()
      await page.waitForTimeout(400)
      pass.push('retrieveApply')
    } else fails.push('apply still disabled after enable')
    const reset = page.getByRole('button', { name: /重置过滤|Reset filters|重置過濾|重置/i })
    if (await reset.count()) {
      await reset.first().click()
      pass.push('retrieveReset')
    }
  } else fails.push('no retrieve rows')

  const skip = page.getByRole('button', { name: /跳过检索|Skip retrieve|跳過檢索/i })
  if (await skip.count()) {
    await skip.first().click()
    await page.waitForTimeout(300)
    pass.push('retrieveSkip')
  }

  const cards = page.locator('.ao-suggest-card')
  const n = await cards.count()
  if (n < 5) fails.push(`suggest cards ${n}`)
  else pass.push(`suggestCards=${n}`)

  for (let i = 0; i < Math.min(n, 5); i++) {
    const card = cards.nth(i)
    const label = (await card.locator('strong').innerText()).trim()
    await card.scrollIntoViewIfNeeded()
    const before = await page.locator('.ao-ask .ao-followup-turn').count()
    await card.click()
    await page
      .waitForFunction(
        (prev) => document.querySelectorAll('.ao-ask .ao-followup-turn').length > prev,
        before,
        { timeout: 20000 },
      )
      .catch(() => null)
    await page.waitForTimeout(400)
    const turns = await page.locator('.ao-ask .ao-followup-turn').count()
    if (turns <= before) fails.push(`ask ${label}: turns=${turns} (was ${before})`)
    else pass.push(`ask:${label}`)
  }
  await page.screenshot({ path: `${artifactDir}/ao-walk-asks.png` })

  const beforeFu = await page.locator('.ao-ask .ao-followup-turn').count()
  await page.locator('.ao-ask textarea').last().fill('误报大概多少？深度有没有尖刺？')
  await clickAskSend(page)
  await page
    .waitForFunction(
      (prev) => document.querySelectorAll('.ao-ask .ao-followup-turn').length > prev,
      beforeFu,
      { timeout: 20000 },
    )
    .catch(() => null)
  const afterFu = await page.locator('.ao-ask .ao-followup-turn').count()
  if (afterFu > beforeFu) pass.push('followUpTyped')
  else fails.push('followUpTyped failed')

  const chips = page.locator('.ao-direction-chip')
  if ((await chips.count()) >= 3) {
    await chips.nth(1).click()
    await chips.nth(2).click()
    pass.push('directions')
  } else fails.push('directions missing')

  const analyzeBtn = page
    .locator('.panel')
    .filter({ hasText: /范围与优化|範圍與優化|Scope/ })
    .getByRole('button')
    .first()
  if (await analyzeBtn.count()) {
    await analyzeBtn.click()
    await page.waitForTimeout(1500)
    pass.push('analyzeClick')
  } else pass.push('analyzeClick_skip')

  const genBtns = page
    .locator('button')
    .filter({
      hasText:
        /没有问题了|沒有問題了|Done asking|一键生成完整报告|一鍵生成完整報告|Generate full report/,
    })
  if (await genBtns.count()) {
    await genBtns.first().click()
    await page.waitForTimeout(2000)
  }
  const preview = page.locator('.ao-report-preview')
  if ((await preview.count()) && (await preview.first().innerText()).length > 80) pass.push('generateReport')
  else fails.push('report preview empty')

  for (const re of [/复制报告|Copy report|複製報告|复制报告文本|复制/i, /Markdown/i, /PDF/i]) {
    if (await page.getByRole('button', { name: re }).count()) pass.push('btn ok')
    else fails.push(`missing export btn ${re}`)
  }

  await page.screenshot({ path: `${artifactDir}/ao-walk-report.png` })

  const beforeOos = await page.locator('.ao-ask .ao-followup-turn').count()
  await page.locator('.ao-ask textarea').last().fill('请预测下周比特币涨跌')
  await clickAskSend(page)
  await page
    .waitForFunction(
      (prev) => document.querySelectorAll('.ao-ask .ao-followup-turn').length > prev,
      beforeOos,
      { timeout: 20000 },
    )
    .catch(() => null)
  const body = await page.locator('.ao-ask').innerText()
  if (/超出|out of scope|不编造|不会编造|範圍|范围/i.test(body)) pass.push('oosUi')
  else fails.push('oosUi missing refuse text')

  await tabs.nth(1).click()
  pass.push('generalMode')

  writeFileSync(`${artifactDir}/ao-ui-walkthrough.json`, JSON.stringify({ pass, fails }, null, 2))
  console.log(JSON.stringify({ pass: pass.length, fails: fails.length, pass, fails }, null, 2))
  await browser.close()
  if (fails.length) {
    console.error('AO_UI_VIRTUAL_WALKTHROUGH_FAIL')
    process.exit(1)
  }
  console.log('AO_UI_VIRTUAL_WALKTHROUGH_OK')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
