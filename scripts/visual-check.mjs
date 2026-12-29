/**
 * Non-GUI headless smoke test for the built site.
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
    await page.evaluate(() => {
      localStorage.setItem('unyra-site-locale', 'zh')
      localStorage.setItem('unyra-site-theme', 'dark')
    })
    await page.reload({ waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)

    assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'default theme is dark')
    await page.screenshot({ path: path.join(OUT, '01-hero-zh-dark.png') })

    // Command palette
    await page.keyboard.press('Control+k')
    await page.waitForTimeout(350)
    assert(await page.getByRole('dialog').isVisible(), 'command palette opens with Ctrl+K')
    await page.screenshot({ path: path.join(OUT, '02-palette-zh-dark.png') })
    await page.keyboard.press('Escape')
    await page.waitForTimeout(250)

    // Why scrollytelling: capture fixed offsets inside the 260vh track (sticky panel stages)
    const whyOffsets = [0, 450, 1100]
    for (let k = 0; k < whyOffsets.length; k += 1) {
      await page.evaluate((o) => {
        const el = document.querySelector('#why .lg\\:block')
        if (!el) return
        const top = el.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top: top + o, behavior: 'instant' })
      }, whyOffsets[k])
      await page.waitForTimeout(800)
      await page.screenshot({ path: path.join(OUT, `03-why-0${k + 1}.png`) })
    }

    // Showcase chapter 1: learn graph
    const chapters = page.locator('#showcase [role="tablist"]').first().getByRole('tab')
    await page.locator('#showcase').scrollIntoViewIfNeeded()
    await chapters.nth(0).click()
    await page.waitForTimeout(500)
    await page.getByRole('button', { name: /糖酵解/ }).first().click()
    await page.waitForTimeout(500)
    assert(await page.getByText(/node\.create/).first().isVisible(), 'learn link sprouts a new node')
    await page.getByRole('button', { name: /糖酵解/ }).first().click()
    await page.waitForTimeout(400)
    assert(await page.getByText(/→ hit/).first().isVisible(), 'existing node is reused without regenerating')
    await page.locator('#showcase [role="tabpanel"]').screenshot({ path: path.join(OUT, '04-tab-learn.png') })

    // Chapter 2: team
    await chapters.nth(1).click()
    await page.waitForTimeout(400)
    const stepBtn = page.getByRole('button', { name: /下一步/ })
    for (let k = 0; k < 12; k += 1) {
      if (await stepBtn.isEnabled()) {
        await stepBtn.click()
        await page.waitForTimeout(60)
      }
    }
    await page.waitForTimeout(700)
    assert(await page.getByText('DONE').first().isVisible(), 'team works reach DONE state')
    await page.locator('#showcase [role="tabpanel"]').screenshot({ path: path.join(OUT, '05-tab-team.png') })

    // Chapter 3: doc lab
    await chapters.nth(2).click()
    await page.waitForTimeout(400)
    const docPanel = page.locator('#showcase [role="tabpanel"]')
    await docPanel.screenshot({ path: path.join(OUT, '06-tab-doc-memory.png') })
    await docPanel.getByRole('tab', { name: /选中正文/ }).click()
    await page.waitForTimeout(350)
    await docPanel.getByRole('button', { name: '可理解输入', exact: true }).first().click()
    await page.waitForTimeout(250)
    await docPanel.getByRole('button', { name: /了解（导师写行内释义）/ }).click()
    await page.waitForTimeout(350)
    assert(await docPanel.getByText('导师行内释义').first().isVisible(), '1 了解 shows inline explanation')
    await docPanel.screenshot({ path: path.join(OUT, '07-tab-doc-annotate.png') })
    await docPanel.getByRole('tab', { name: /^超级实验室/ }).click()
    await page.waitForTimeout(350)
    await docPanel.screenshot({ path: path.join(OUT, '08-tab-doc-lab.png') })

    // Chapter 4: open book
    await chapters.nth(3).click()
    await page.waitForTimeout(400)
    await page.getByRole('button', { name: /第 1 空/ }).first().click()
    await page.waitForTimeout(150)
    await page.getByRole('button', { name: '每天必须新背 100 个生词' }).first().click()
    await page.waitForTimeout(250)
    assert(await page.getByText('错误 1 次').first().isVisible(), 'open-book mismatch increments misses')
    await page.getByRole('button', { name: /第 1 空/ }).first().click()
    await page.waitForTimeout(150)
    await page.getByRole('button', { name: '略超出当前水平的那一小部分' }).first().click()
    await page.waitForTimeout(250)
    assert(await page.getByText('已填对 1 / 3 空').first().isVisible(), 'open-book correct fill shows 1/3')
    await page.locator('#showcase [role="tabpanel"]').screenshot({ path: path.join(OUT, '09-tab-exam.png') })

    // Chapter 5: message
    await chapters.nth(4).click()
    await page.waitForTimeout(400)
    await page.getByRole('button', { name: /开始浏览器实操/ }).click()
    await page.waitForTimeout(3400)
    assert(await page.getByText(/智能体已把浏览器控制权交给你/).first().isVisible(), 'browser handoff appears')
    await page.locator('#showcase [role="tabpanel"]').screenshot({ path: path.join(OUT, '10-tab-message.png') })

    // Local-first + egress tester
    await page.locator('#local').scrollIntoViewIfNeeded()
    await page.waitForTimeout(700)
    await page.locator('#local').getByRole('button', { name: /全部测试/ }).click()
    await page.waitForTimeout(900)
    assert(await page.locator('#local').getByText('403', { exact: true }).first().isVisible(), '403 blocked egress label shown')
    await page.screenshot({ path: path.join(OUT, '11-local-zh-dark.png') })

    // Light theme
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(400)
    await page.getByRole('button', { name: '切换到亮色主题' }).click()
    await page.waitForTimeout(1000)
    assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'theme switches to light')
    await page.screenshot({ path: path.join(OUT, '12-hero-zh-light.png') })

    await page.locator('#gallery').scrollIntoViewIfNeeded()
    await page.waitForTimeout(800)
    await page.screenshot({ path: path.join(OUT, '13-gallery-zh-light.png') })

    // English
    await page.getByRole('button', { name: 'Switch to English' }).click()
    await page.waitForTimeout(700)
    assert((await page.evaluate(() => document.documentElement.lang)) === 'en', 'html lang becomes en')
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(500)
    await page.screenshot({ path: path.join(OUT, '14-hero-en-light.png') })
    await page.locator('footer').scrollIntoViewIfNeeded()
    await page.waitForTimeout(600)
    await page.evaluate(() => window.scrollBy(0, -900))
    await page.waitForTimeout(500)
    await page.screenshot({ path: path.join(OUT, '15-download-en-light.png') })

    // Mobile viewport
    const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', isMobile: true, hasTouch: true })
    const mpage = await mctx.newPage()
    mpage.on('pageerror', (err) => pageErrors.push(err.message))
    await mpage.goto(BASE, { waitUntil: 'networkidle' })
    await mpage.evaluate(() => {
      localStorage.setItem('unyra-site-locale', 'zh')
      localStorage.setItem('unyra-site-theme', 'dark')
    })
    await mpage.reload({ waitUntil: 'networkidle' })
    await mpage.waitForTimeout(1000)
    const mobileGeom = await mpage.evaluate(() => {
      const btn = document.querySelector('header button.lg\\:hidden')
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
    await mpage.screenshot({ path: path.join(OUT, '16-mobile-hero-zh-dark.png') })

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
