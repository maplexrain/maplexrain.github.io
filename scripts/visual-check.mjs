/**
 * Non-GUI headless visual smoke test for the built site.
 * Launches an isolated headless Edge process (no desktop windows, no user profile),
 * renders http://127.0.0.1:4173 (vite preview), exercises interactions and saves screenshots.
 */
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'artifacts', 'visual-check')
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
    proc.stderr.on('data', (buf) => process.stderr.write(buf))
    proc.on('error', reject)
  })
}

function assert(cond, label) {
  console.log(`${cond ? 'PASS' : 'FAIL'} · ${label}`)
  if (!cond) throw new Error(`Assertion failed: ${label}`)
}

async function main() {
  const server = await startPreview()
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  })

  const pageErrors = []
  const consoleErrors = []

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, locale: 'zh-CN' })
    const page = await ctx.newPage()
    page.on('pageerror', (err) => pageErrors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.goto(BASE, { waitUntil: 'networkidle', timeout: 30000 })
    await page.evaluate(() => localStorage.setItem('unyra-site-locale', 'zh'))
    await page.reload({ waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)

    await page.screenshot({ path: path.join(OUT, '01-hero-zh-light.png') })

    // Why section
    await page.locator('#why').scrollIntoViewIfNeeded()
    await page.waitForTimeout(900)
    await page.screenshot({ path: path.join(OUT, '02-why-zh-light.png') })

    // Showcase tabs
    // Tab 1: learn graph interactions
    await page.locator('[role="tab"]').nth(0).click()
    await page.waitForTimeout(400)
    await page.getByRole('button', { name: /三羧酸循环/ }).first().click()
    await page.waitForTimeout(500)
    assert(await page.getByText('2 / 6 nodes materialized').isVisible(), 'learn link sprouts a new node')
    await page.getByRole('button', { name: /三羧酸循环/ }).first().click()
    await page.waitForTimeout(300)
    assert(await page.getByText(/命中已有节点/).isVisible(), 'clicking existing node reuses without regenerating')
    const learnStage = page.locator('#showcase .rounded-\\[32px\\]').first()
    await learnStage.scrollIntoViewIfNeeded()
    await learnStage.screenshot({ path: path.join(OUT, '03-tab-learn-active.png') })

    // Tab 2: team auto-play to completion via step-next
    await page.locator('[role="tab"]').nth(1).click()
    await page.waitForTimeout(300)
    const nextBtn = page.getByRole('button', { name: /下一步|Next step/ })
    for (let k = 0; k < 9; k++) {
      if (await nextBtn.isEnabled()) {
        await nextBtn.click()
        await page.waitForTimeout(80)
      }
    }
    await page.waitForTimeout(600)
    assert(await page.getByText('DONE').first().isVisible(), 'team works reach DONE state')
    const teamStage = page.locator('#showcase .rounded-\\[32px\\]').first()
    await teamStage.scrollIntoViewIfNeeded()
    await teamStage.screenshot({ path: path.join(OUT, '03-tab-team-complete.png') })

    // Tab 3: doc lab sub-modes
    await page.locator('[role="tab"]').nth(2).click()
    await page.waitForTimeout(400)
    const docStage = page.locator('#showcase .rounded-\\[32px\\]').first()
    await docStage.scrollIntoViewIfNeeded()
    await docStage.screenshot({ path: path.join(OUT, '03-tab-doc-memory.png') })

    await docStage.getByRole('button', { name: /选中正文/ }).click()
    await page.waitForTimeout(350)
    await docStage.getByRole('button', { name: '可理解输入', exact: true }).first().click()
    await docStage.getByRole('button', { name: /了解（导师写行内释义）|Understand/ }).click()
    await page.waitForTimeout(300)
    assert(await docStage.getByText('导师行内释义').isVisible(), '1 了解 shows inline explanation')
    await docStage.screenshot({ path: path.join(OUT, '03-tab-doc-annotate.png') })

    await docStage.getByRole('button', { name: /^超级实验室 ·/ }).click()
    await page.waitForTimeout(350)
    await docStage.screenshot({ path: path.join(OUT, '03-tab-doc-superlab.png') })

    // Tab 4: open-book functional assertions
    await page.locator('[role="tab"]').nth(3).click()
    await page.waitForTimeout(400)
    await page.getByRole('button', { name: '每天必须新背 100 个生词' }).first().click()
    await page.waitForTimeout(200)
    assert(await page.getByText('错误 1 次').isVisible(), 'open-book mismatch increments misses')
    await page.getByRole('button', { name: '略超出当前水平的那一小部分' }).first().click()
    await page.waitForTimeout(200)
    assert(await page.getByText('已填对 1 / 3 空').isVisible(), 'open-book correct fill shows 1/3')

    // Tab 5: message
    await page.locator('[role="tab"]').nth(4).click()
    await page.waitForTimeout(400)
    const msgStage = page.locator('#showcase .rounded-\\[32px\\]').first()
    await msgStage.scrollIntoViewIfNeeded()
    await msgStage.screenshot({ path: path.join(OUT, '03-tab-message.png') })

    // Local-first + run all network tests
    await page.locator('#local').scrollIntoViewIfNeeded()
    await page.waitForTimeout(800)
    await page.screenshot({ path: path.join(OUT, '04-local-zh-light.png') })
    await page.locator('#local').getByRole('button', { name: /全部测试|Run all/ }).click()
    await page.waitForTimeout(900)
    assert(await page.locator('#local').getByText('403', { exact: true }).first().isVisible(), '403 blocked egress label shown')

    // Palette switch
    await page.locator('#local').getByRole('button', { name: /Cyber/i }).first().click()
    await page.waitForTimeout(400)

    // Dark theme toggle via real button click
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(300)
    await page.getByRole('button', { name: '切换到夜航暗色主题' }).click()
    await page.waitForTimeout(900)
    assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'theme switches to dark')
    await page.screenshot({ path: path.join(OUT, '05-hero-zh-dark.png') })

    // Gallery + download in dark
    await page.locator('#gallery').scrollIntoViewIfNeeded()
    await page.waitForTimeout(800)
    await page.screenshot({ path: path.join(OUT, '06-gallery-zh-dark.png') })

    // Switch back to light and English
    await page.getByRole('button', { name: '切换到暖纸浅色主题' }).click()
    await page.waitForTimeout(700)
    await page.getByRole('button', { name: 'Switch to English' }).click()
    await page.waitForTimeout(600)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(400)
    assert((await page.evaluate(() => document.documentElement.lang)) === 'en', 'html lang becomes en')
    await page.screenshot({ path: path.join(OUT, '07-hero-en-light.png') })

    // English download section
    await page.locator('footer').scrollIntoViewIfNeeded()
    await page.waitForTimeout(600)
    await page.evaluate(() => window.scrollBy(0, -900))
    await page.waitForTimeout(500)
    await page.screenshot({ path: path.join(OUT, '08-download-en-light.png') })

    // Mobile viewport & strict clipping checks
    const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', isMobile: true, hasTouch: true })
    const mpage = await mctx.newPage()
    mpage.on('pageerror', (err) => pageErrors.push(err.message))
    await mpage.goto(BASE, { waitUntil: 'networkidle' })
    await mpage.evaluate(() => localStorage.setItem('unyra-site-locale', 'zh'))
    await mpage.reload({ waitUntil: 'networkidle' })
    await mpage.waitForTimeout(1000)
    const mobileGeom = await mpage.evaluate(() => {
      const btn = document.querySelector('header nav button.lg\\:hidden')
      const r = btn ? btn.getBoundingClientRect() : { right: 999 }
      return {
        innerWidth: window.innerWidth,
        clientWidth: document.documentElement.clientWidth,
        menuRight: Math.round(r.right),
      }
    })
    console.log('Mobile geometry:', mobileGeom)
    assert(mobileGeom.innerWidth <= 390 && mobileGeom.clientWidth <= 390, 'mobile layout viewport is not expanded')
    assert(mobileGeom.menuRight <= 390, 'mobile hamburger button is fully inside viewport')
    await mpage.screenshot({ path: path.join(OUT, '09-mobile-hero-zh-light.png') })

    await ctx.close()
    await mctx.close()

    assert(pageErrors.length === 0, `no page errors (${pageErrors.join('; ')})`)
    assert(consoleErrors.length === 0, `no console errors (${consoleErrors.slice(0, 3).join('; ')})`)
  } finally {
    await browser.close()
    server.kill('SIGTERM')
    try {
      spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
    } catch {
      // ignore
    }
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
