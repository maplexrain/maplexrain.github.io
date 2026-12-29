/**
 * Non-GUI headless smoke test for the built site ("启明" rewrite).
 * Launches an isolated headless Edge process (no desktop windows, no user profile),
 * renders vite preview on 127.0.0.1:4173, exercises interactions and saves screenshots.
 */
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'artifacts', 'visual-check')
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

const EDGE_CANDIDATES = [
  process.env.EDGE_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean)
const executablePath = EDGE_CANDIDATES.find((p) => fs.existsSync(p))
if (!executablePath) {
  console.error('No Chromium/Edge executable found for headless verification.')
  process.exit(1)
}

const PORT = 4173
const BASE = `http://127.0.0.1:${PORT}`

// Isolate external GitHub API quota (anonymous 403 rate limits) in headless checks.
async function mockGitHub(route) {
  const url = route.request().url()
  const headers = { 'Access-Control-Allow-Origin': '*', 'content-type': 'application/json' }
  if (url.endsWith('/releases/latest')) {
    await route.fulfill({
      status: 200,
      headers,
      body: JSON.stringify({
        tag_name: 'v0.9.4',
        html_url: 'https://github.com/maplexrain/unyra/releases/tag/v0.9.4',
        assets: [
          {
            name: 'Unyra-0.9.4-Setup.exe',
            browser_download_url: 'https://github.com/maplexrain/unyra/releases/download/v0.9.4/Unyra-0.9.4-Setup.exe',
          },
        ],
      }),
    })
  } else {
    await route.fulfill({ status: 200, headers, body: JSON.stringify({ stargazers_count: 128 }) })
  }
}

function startPreview() {
  const bin = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js')
  const proc = spawn(process.execPath, [bin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Preview server timed out')), 20000)
    proc.stdout.on('data', (buf) => {
      if (String(buf).includes(String(PORT))) {
        clearTimeout(timer)
        resolve(proc)
      }
    })
    proc.stderr.on('data', (buf) => {
      if (String(buf).includes(String(PORT))) {
        clearTimeout(timer)
        resolve(proc)
      }
    })
  })
}

let passed = 0
const failures = []
function assert(cond, label) {
  if (cond) {
    passed += 1
    console.log(`PASS · ${label}`)
  } else {
    failures.push(label)
    console.error(`FAIL · ${label}`)
  }
}

const preview = await startPreview()
let browser
try {
  browser = await chromium.launch({ executablePath, headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 })
  await context.route('https://api.github.com/**', mockGitHub)
  const page = await context.newPage()
  const pageErrors = []
  const consoleErrors = []
  page.on('pageerror', (e) => pageErrors.push(String(e)))
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })

  await page.goto(BASE, { waitUntil: 'networkidle' })

  // 1. Default theme is warm paper light
  const initialTheme = await page.evaluate(() => document.documentElement.dataset.theme)
  assert(initialTheme === 'light', 'default theme is warm-paper light')

  // 2. Ribbon logo animation mid-flight and resting (T_ENTER=1.9s, T_HOLD=5.6s)
  await page.waitForTimeout(1150)
  await page.screenshot({ path: path.join(OUT, '01-hero-ribbon-entering.png') })
  await page.waitForTimeout(1050) // ~2.2s total: inside the long resting hold
  const ribbonState = await page.evaluate(() => {
    const p = document.querySelector('svg[data-testid="hero-ribbon-logo"] path.ribbon-logo__ribbon')
    return {
      animated: p?.dataset.animated === 'true',
      dash: p?.style.strokeDasharray || '',
      foldOpacity: document.querySelector('.ribbon-logo__fold')?.style.opacity,
    }
  })
  assert(ribbonState.animated && ribbonState.dash.length > 0 && ribbonState.foldOpacity === '1', 'ribbon logo snake animation reaches resting logo', ribbonState)
  await page.screenshot({ path: path.join(OUT, '02-hero-zh-light.png') })

  // 3. Constellation chips
  const chipCount = await page.locator('.stage-chip').count()
  assert(chipCount === 5, 'constellation renders 5 floating chips')
  const dlHref = await page.locator('section#top a.btn-ink').getAttribute('href')
  assert(
    dlHref === 'https://github.com/maplexrain/unyra/releases/download/v0.9.4/Unyra-0.9.4-Setup.exe',
    'download CTA points to resolved Windows installer',
  )

  // 4. Click-to-learn: first click writes, second click reuses
  const trySection = page.locator('#try')
  await trySection.scrollIntoViewIfNeeded()
  await trySection.locator('[role="tab"]').nth(0).click()
  await page.waitForTimeout(400)
  const adenoBtn = trySection.getByRole('button', { name: '腺苷', exact: true })
  await adenoBtn.click()
  await page.waitForTimeout(450)
  assert(await page.locator('[data-testid="learn-status"][data-state="new"]').isVisible(), 'first click creates a new explanation')
  await adenoBtn.click()
  await page.waitForTimeout(450)
  assert(await page.locator('[data-testid="learn-status"][data-state="existing"]').isVisible(), 'second click opens existing note without rewriting')
  await trySection.locator('[role="tabpanel"]').screenshot({ path: path.join(OUT, '03-try-learn.png') })

  // 5. Select & ask: 了解
  await trySection.locator('[role="tab"]').nth(1).click()
  await page.waitForTimeout(450)
  await trySection.getByRole('button', { name: '机会成本', exact: true }).click()
  await page.waitForTimeout(200)
  await trySection.getByRole('button', { name: '了解', exact: true }).click()
  await page.waitForTimeout(300)
  assert(await page.locator('[data-testid="ask-explain"]').isVisible(), '"了解" shows tutor inline explanation')
  await trySection.locator('[role="tabpanel"]').screenshot({ path: path.join(OUT, '04-try-ask.png') })

  // 6. Memory mode
  await trySection.locator('[role="tab"]').nth(2).click()
  await page.waitForTimeout(450)
  const masks = trySection.locator('.mask-token')
  const maskCount = await masks.count()
  assert(maskCount >= 4, `memory mode masks keywords (${maskCount} masked)`)
  await trySection.locator('[role="tabpanel"]').screenshot({ path: path.join(OUT, '05-try-memory.png') })
  await masks.first().click()
  assert((await masks.first().getAttribute('data-peek')) === 'true', 'clicking a mask reveals the original word')

  // 7. Open-book quiz: wrong then right
  await trySection.locator('[role="tab"]').nth(3).click()
  await page.waitForTimeout(450)
  await trySection.getByRole('button', { name: '多巴胺', exact: true }).click()
  await page.waitForTimeout(200)
  assert(await page.locator('[data-testid="exam-feedback"][data-state="wrong"]').isVisible(), 'wrong source pick shows gentle feedback')
  await trySection.getByRole('button', { name: '腺苷受体', exact: true }).click()
  await page.waitForTimeout(250)
  assert(await page.locator('[data-testid="exam-feedback"][data-state="correct"]').isVisible(), 'correct source pick solves the blank')
  await trySection.locator('[role="tabpanel"]').screenshot({ path: path.join(OUT, '06-try-exam.png') })

  // 8. Compound lab interactive sliders
  await page.locator('#helpers').scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  const beforeTotal = await page.locator('[data-testid="lab-total"]').textContent()
  await page.getByLabel('每月存下').fill('3000')
  await page.waitForTimeout(250)
  const afterTotal = await page.locator('[data-testid="lab-total"]').textContent()
  assert(beforeTotal !== afterTotal, 'compound lab updates result when slider changes')
  await page.locator('#helpers .paper-surface').screenshot({ path: path.join(OUT, '07-compound-lab.png') })

  // 9. Palette playground
  const navyDot = page.getByRole('button', { name: '夜航蓝', exact: true })
  await navyDot.scrollIntoViewIfNeeded()
  await navyDot.click()
  await page.waitForTimeout(700)
  const previewBg = await page.locator('[data-testid="palette-preview"]').evaluate((el) => getComputedStyle(el).backgroundColor)
  assert(previewBg === 'rgb(16, 20, 31)', `palette playground applies real navy tokens (${previewBg})`)
  await page.locator('[data-testid="palette-preview"]').screenshot({ path: path.join(OUT, '08-palette-navy.png') })

  // 10. Gallery view (align cleanly below the fixed header)
  await page.evaluate(() => {
    const el = document.querySelector('#gallery')
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 76, behavior: 'instant' })
  })
  await page.waitForTimeout(700)
  await page.screenshot({ path: path.join(OUT, '09-gallery.png') })

  // 11. Download section
  await page.evaluate(() => {
    const el = document.querySelector('#download')
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: 'instant' })
  })
  await page.waitForTimeout(600)
  await page.screenshot({ path: path.join(OUT, '10-download-zh-light.png') })

  // 12. Theme switch to dark (reload to restart ribbon cycle in resting window & verify persistence)
  await page.getByRole('button', { name: '切换到暗色主题' }).click()
  await page.waitForTimeout(900)
  assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'theme switches to dark')
  await page.goto(BASE, { waitUntil: 'networkidle' })
  assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'dark theme persists after reload')
  await page.waitForTimeout(2200)
  await page.screenshot({ path: path.join(OUT, '11-hero-zh-dark.png') })

  // 13. Language switch to English (reload restarts ribbon so hero shot shows full logo)
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await page.waitForTimeout(400)
  assert((await page.evaluate(() => document.documentElement.lang)) === 'en', 'html lang becomes en')
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2200)
  await page.screenshot({ path: path.join(OUT, '12-hero-en-dark.png') })

  // 14. English light hero
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await page.waitForTimeout(800)
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2200)
  await page.screenshot({ path: path.join(OUT, '13-hero-en-light.png') })

  // 15. Mobile (fresh context -> light + zh)
  const mContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'zh-CN' })
  await mContext.route('https://api.github.com/**', mockGitHub)
  const mPage = await mContext.newPage()
  mPage.on('pageerror', (e) => pageErrors.push(String(e)))
  await mPage.goto(BASE, { waitUntil: 'networkidle' })
  await mPage.waitForTimeout(2200)
  const mGeom = await mPage.evaluate(() => {
    const btn = document.querySelector('header button.lg\\:hidden')
    const r = btn?.getBoundingClientRect()
    return {
      innerWidth: window.innerWidth,
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      menuRight: r ? Math.round(r.right) : null,
    }
  })
  assert(mGeom.scrollWidth <= mGeom.innerWidth && mGeom.clientWidth === mGeom.innerWidth, 'mobile layout has no horizontal overflow')
  assert(mGeom.menuRight !== null && mGeom.menuRight <= mGeom.innerWidth, 'mobile menu button is inside viewport')
  await mPage.screenshot({ path: path.join(OUT, '14-mobile-hero-zh-light.png') })

  await mPage.evaluate(() => {
    const el = document.querySelector('#try')
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 78, behavior: 'instant' })
  })
  await mPage.waitForTimeout(700)
  await mPage.screenshot({ path: path.join(OUT, '15-mobile-try-zh-light.png') })
  await mContext.close()

  assert(pageErrors.length === 0, `no page errors (${pageErrors.join('; ')})`)
  assert(consoleErrors.length === 0, `no console errors (${consoleErrors.join('; ')})`)

  console.log(`\n${passed} passed, ${failures.length} failed. Screenshots in ${OUT}`)
  if (failures.length) process.exitCode = 1
} finally {
  if (browser) await browser.close()
  preview.kill()
}
