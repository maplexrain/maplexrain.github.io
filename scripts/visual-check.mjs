/**
 * Non-GUI headless verification of the 5 homepage concepts (V1–V5).
 * Launches an isolated headless Edge process, serves vite preview, exercises
 * interactions on every concept (zh/en, dark/light, desktop/mobile), and saves
 * screenshots to artifacts/variants/ for manual visual review.
 */
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'artifacts', 'variants')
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

async function snap(page, name, fullPage = false) {
  const file = path.join(OUT, `${name}.png`)
  await page.screenshot({ path: file, fullPage })
  return file
}

async function waitRibbonRest(page) {
  await page.waitForSelector('[data-testid="hero-ribbon-logo"]', { timeout: 8000 })
  await page.waitForFunction(
    () => {
      const fold = document.querySelector('.ribbon-logo__fold')
      return fold && fold.style.opacity === '1'
    },
    undefined,
    { timeout: 7000 },
  )
  await page.waitForTimeout(250)
}

async function getTheme(page) {
  return page.evaluate(() => document.documentElement.dataset.theme || document.documentElement.getAttribute('data-theme'))
}

async function scrollIntoView(page, selector) {
  await page.locator(selector).first().scrollIntoViewIfNeeded()
  await page.waitForTimeout(450)
}

const preview = await startPreview()
const browser = await chromium.launch({ executablePath, headless: true })

const variants = [
  { n: 1, path: '/', name: 'v1', defaultTheme: 'light' },
  { n: 2, path: '/v2', name: 'v2', defaultTheme: 'dark' },
  { n: 3, path: '/v3', name: 'v3', defaultTheme: 'light' },
  { n: 4, path: '/v4', name: 'v4', defaultTheme: 'light' },
  { n: 5, path: '/v5', name: 'v5', defaultTheme: 'dark' },
]

try {
  for (const v of variants) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: 'zh-CN',
    })
    await context.route('https://api.github.com/**', mockGitHub)
    await context.addInitScript(() => {
      try {
        localStorage.setItem('unyra-site-locale', 'zh')
      } catch {}
    })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })

    await page.goto(`${BASE}${v.path}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)

    // 1. Ribbon logo animated & resting
    const ribbonPresent = await page.locator('[data-testid="hero-ribbon-logo"]').isVisible()
    assert(ribbonPresent, `${v.name}: ribbon logo visible in hero`)
    await waitRibbonRest(page)

    // 2. Default theme & no horizontal overflow on desktop
    const theme0 = await getTheme(page)
    assert(theme0 === v.defaultTheme, `${v.name}: default theme is ${v.defaultTheme} (got ${theme0})`)
    const overflow0 = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    assert(overflow0 <= 2, `${v.name}: no horizontal overflow on desktop (${overflow0}px)`)
    await snap(page, `${v.name}-01-hero-zh`)

    // 3. Theme toggle works and changes palette, screenshot opposite theme
    await page.click('[data-testid="picker-bar"] button[aria-label*="theme"]')
    await page.waitForTimeout(750)
    const theme1 = await getTheme(page)
    assert(theme1 !== theme0, `${v.name}: theme toggles ${theme0} -> ${theme1}`)
    await snap(page, `${v.name}-02-hero-alt-theme`)
    await page.click('[data-testid="picker-bar"] button[aria-label*="theme"]')
    await page.waitForTimeout(750)

    // 4. Variant-specific interactive demos
    if (v.n === 1) {
      await scrollIntoView(page, '.v1-masthead-box')
      await page.locator('.v1-masthead-box .v1-term').first().click()
      await page.waitForTimeout(450)
      assert(await page.locator('[data-testid="v1-learn-note"] .v1-margin-note').isVisible(), 'v1: learn term reveals margin note')
      await snap(page, 'v1-03-learn-note')

      await page.locator('#try [role="tab"], section [role="tab"]').filter({ hasText: '翻书' }).first().click().catch(async () => {
        await page.locator('button.v1-tab').nth(3).click()
      })
      await page.waitForTimeout(450)
      await page.locator('button.v1-term', { hasText: '腺苷受体' }).first().click()
      await page.waitForTimeout(300)
      assert(
        (await page.locator('[data-testid="v1-exam-feedback"]').getAttribute('data-state')) === 'correct',
        'v1: exam correct answer marks correct',
      )
    }

    if (v.n === 2) {
      await scrollIntoView(page, '[data-testid="v2-lab"]')
      await page.locator('[data-testid="v2-lab"] .v2-term').first().click()
      await page.waitForTimeout(450)
      assert(await page.locator('[data-testid="v2-learn-card"]').isVisible(), 'v2: learn term opens glowing card')
      await snap(page, 'v2-03-glass-lab')

      await page.locator('#v2-play [role="tab"]').nth(2).click()
      await page.waitForTimeout(500)
      const veil = page.locator('.v2-veil').first()
      await veil.click()
      assert((await veil.getAttribute('data-peek')) === 'true', 'v2: frosted mask peek works')
      assert((await page.locator('[data-testid="v2-lab"]').getAttribute('data-tab')) === 'mask', 'v2: lab glow switches to mask state')
    }

    if (v.n === 3) {
      await scrollIntoView(page, '[data-testid="v3-play"]')
      await page.locator('.v3-tab-btn').nth(3).click()
      await page.waitForTimeout(450)
      await page.locator('button.v3-quiz-opt', { hasText: '腺苷受体' }).first().click()
      await page.waitForTimeout(220)
      assert(
        (await page.locator('[data-testid="v3-exam-feedback"]').getAttribute('data-state')) === 'correct',
        'v3: quiz correct triggers green verdict banner',
      )
      assert((await page.locator('.v3-confetti-piece').count()) > 10, 'v3: confetti burst renders')
      await snap(page, 'v3-03-quiz-confetti')
    }

    if (v.n === 4) {
      await scrollIntoView(page, '[data-testid="v4-manuscript"]')
      await page.locator('[data-testid="v4-manuscript"] .v4-term').first().click()
      await page.waitForTimeout(650)
      assert(await page.locator('[data-testid="v4-learn-note"]').isVisible(), 'v4: cinnabar annotation appears')
      await snap(page, 'v4-03-zhupi')

      await page.locator('.v4-tab-item').nth(3).click()
      await page.waitForTimeout(800)
      await page.locator('button.v4-ink-ans', { hasText: '腺苷受体' }).first().click()
      await page.waitForTimeout(800)
      assert(
        (await page.locator('[data-testid="v4-exam-feedback"]').getAttribute('data-state')) === 'correct',
        'v4: tracing answer draws vermilion circle and marks correct',
      )
      await snap(page, 'v4-04-vermilion-circle')

      // Seal in download section stamps down in view
      await scrollIntoView(page, '#v4-download')
      await page.waitForTimeout(1500)
      await snap(page, 'v4-05-download-seal')
    }

    if (v.n === 5) {
      // Theater sticky scroll & hotspot popover
      await scrollIntoView(page, '[data-testid="v5-scene-controls"]')
      await page.waitForTimeout(800)
      await page.locator('[data-testid="v5-scene-controls"] button').nth(3).click()
      await page.waitForTimeout(1400)
      assert((await page.locator('[data-testid="v5-scene-controls"]').getAttribute('data-index')) === '3', 'v5: theater chip switches scene to exam')
      await page.locator('.v5-hotspot').first().click()
      await page.waitForTimeout(450)
      assert(await page.locator('.v5-pop').isVisible(), 'v5: hotspot popover opens over screenshot')
      await snap(page, 'v5-03-theater-hotspot')

      await scrollIntoView(page, '[data-testid="v5-lab"]')
      await page.locator('[data-testid="v5-lab"] .v5-pill-term').first().click()
      await page.waitForTimeout(400)
      assert(await page.locator('[data-testid="v5-learn-note"]').isVisible(), 'v5: inline lab learn interaction works')
    }

    // Mid-page signature sections for visual review
    const extraShots = {
      1: [['#v1-features', 'v1-06-features'], ['#v1-scenes figure, #v1-scenes button', 'v1-07-gallery']],
      2: [['#v2-helpers', 'v2-06-orbs']],
      3: [['#v3-features', 'v3-06-level-path'], ['#v3-helpers', 'v3-07-turtles']],
      4: [['#v4-scenes figure', 'v4-06-scene-leaf']],
      5: [['#v5-helpers', 'v5-06-helpers']],
    }
    for (const [sel, file] of extraShots[v.n]) {
      const loc = page.locator(sel).first()
      if ((await loc.count()) > 0) {
        await loc.scrollIntoViewIfNeeded()
        await page.waitForTimeout(1300)
        await snap(page, file)
      }
    }

    // 5. Picker navigation across concepts
    const targetN = v.n === 1 ? 4 : 1
    await page.click(`[data-testid="pick-v${targetN}"]`)
    await page.waitForTimeout(900)
    const urlAfter = page.url()
    const expectedSuffix = targetN === 1 ? '/' : `/v${targetN}`
    assert(
      urlAfter.endsWith(expectedSuffix) && (await page.locator(`.v${targetN}-root`).isVisible()),
      `${v.name}: PickerBar navigates to ${expectedSuffix}`,
    )

    // Back to original variant, English screenshot
    await page.goto(`${BASE}${v.path}`, { waitUntil: 'networkidle' })
    await page.click('[data-testid="picker-bar"] button[aria-label*="language"]')
    await page.waitForTimeout(600)
    await page.evaluate(() => window.scrollTo(0, 0))
    await waitRibbonRest(page)
    assert((await page.evaluate(() => localStorage.getItem('unyra-site-locale'))) === 'en', `${v.name}: locale switches to English`)
    const overflowEn = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    assert(overflowEn <= 2, `${v.name}: no horizontal overflow in English (${overflowEn}px)`)
    await snap(page, `${v.name}-04-hero-en`)

    assert(errors.length === 0, `${v.name}: zero console/page errors${errors.length ? ' (' + errors.slice(0, 2).join(' | ') + ')' : ''}`)
    await context.close()
  }

  // 6. Mobile 390px checks for all 5 concepts
  for (const v of variants) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    })
    await context.route('https://api.github.com/**', mockGitHub)
    await context.addInitScript(() => {
      try {
        localStorage.setItem('unyra-site-locale', 'zh')
      } catch {}
    })
    const page = await context.newPage()
    await page.goto(`${BASE}${v.path}`, { waitUntil: 'networkidle' })
    await waitRibbonRest(page)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    assert(overflow <= 2, `${v.name}: mobile 390px no horizontal overflow (${overflow}px)`)
    await snap(page, `${v.name}-05-mobile-zh`)
    await context.close()
  }
} finally {
  await browser.close()
  preview.kill()
}

console.log(`\nResult: ${passed} passed, ${failures.length} failed.`)
if (failures.length) {
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}
