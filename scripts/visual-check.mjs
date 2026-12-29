/**
 * Non-GUI headless verification for the finalized V1 "经纬" homepage.
 * Uses an isolated headless Edge process against `vite preview`, exercises the
 * real-component playground (learn generate 500ms -> instant switch, selection
 * menu 100% clone, memory mask, open-book exam), and saves screenshots to
 * artifacts/v1-final/ for visual review.
 */
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'artifacts', 'v1-final')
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

const PORT = 4185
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
    const onData = (buf) => {
      if (String(buf).includes(String(PORT))) {
        clearTimeout(timer)
        resolve(proc)
      }
    }
    proc.stdout.on('data', onData)
    proc.stderr.on('data', onData)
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

async function snapStage(page, name) {
  const stage = page.locator('[data-testid="v1-demo-stage"]')
  await stage.scrollIntoViewIfNeeded()
  await page.waitForTimeout(220)
  await stage.screenshot({ path: path.join(OUT, name) })
}

const preview = await startPreview()
let browser
try {
  browser = await chromium.launch({ executablePath, headless: true })
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 1.5,
  })
  await context.addInitScript(() => {
    localStorage.setItem('unyra-site-locale', 'zh')
  })
  await context.route('https://api.github.com/**', mockGitHub)

  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })

  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1900)

  // 1. 定稿路由与选稿工具清理
  assert((await page.locator('.v1-root').count()) === 1, '首页 / 直接渲染经纬版（.v1-root）')
  assert((await page.locator('[data-testid="picker-bar"]').count()) === 0, '底部选版浮条 PickerBar 已移除')
  await page.goto(BASE + '/v4', { waitUntil: 'networkidle' })
  await page.waitForURL((u) => u.pathname === '/', { timeout: 5000 }).catch(() => {})
  assert(new URL(page.url()).pathname === '/', '旧备选稿路由 /v4 自动重定向回正式首页 /')
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(OUT, '01-hero-zh.png') })

  // 2. 点词就学（高数 + 原应用组件 + 500ms 过场 + 免加载切换）
  await page.locator('#v1-play').scrollIntoViewIfNeeded()
  await page.getByRole('tab', { name: /点词就学/ }).click()
  await page.waitForTimeout(250)

  const stageText = await page.locator('[data-testid="learn-split-workspace"]').innerText()
  assert(stageText.includes('链式法则') && stageText.includes('复合函数'), '点词就学讲义内容已改为高等数学（链式法则/复合函数）')
  assert((await page.locator('[data-learn-term].moji-learn-new').count()) === 3, '初始 3 个 learn 名词全部为未生成态（moji-learn-new）')
  assert((await page.locator('[data-testid="v1-learn-doc-panel"]').getAttribute('data-state')) === 'empty', '初始右侧为未生成空态（empty）')

  // 点击未生成的「导数」，精确测量过场时长（截图放到计时结束之后）
  const tGen0 = Date.now()
  await page.locator('[data-learn-term="w1"]').click()
  await page.waitForTimeout(60)
  const loadingVisible = (await page.locator('[data-testid="v1-learn-doc-panel"] [data-testid="app-doc-pending"]').count()) === 1
  const waveVisible = (await page.locator('[data-testid="v1-learn-doc-panel"] .moji-wave').count()) === 1
  assert(loadingVisible && waveVisible, '点击未生成名词后，右侧立即显示应用原版 WaveBars 生成过场动画')
  // 仅截右侧小面板，减少截图耗时避免干扰 500ms 计时
  await page.locator('[data-testid="v1-learn-doc-panel"]').screenshot({
    path: path.join(OUT, '02-learn-loading-500ms.png'),
    animations: 'disabled',
  })

  await page.locator('[data-testid="v1-learn-doc-panel"] [data-testid="app-doc-pending"]').waitFor({ state: 'detached', timeout: 3000 })
  const elapsedTotal = Date.now() - tGen0
  assert(elapsedTotal >= 480 && elapsedTotal <= 1500, `500ms 过场时长符合预期（实测总时长 ${elapsedTotal}ms）`)

  const panelState1 = await page.locator('[data-testid="v1-learn-doc-panel"]').getAttribute('data-state')
  const rightTitle1 = (await page.locator('[data-testid="v1-learn-doc-panel"] .doc-header-title').innerText()).trim()
  assert(panelState1 === 'ready' && rightTitle1 === '导数', '过场结束后右侧展示《导数》讲解文档（原应用排版组件）')
  assert(
    (await page.locator('[data-learn-term="w1"].moji-learn-known[data-learn-state="created"]').count()) === 1,
    '生成后超链接变为已生成样式（moji-learn-known + 绿色 ✓）',
  )
  await snapStage(page, '03-learn-generated-derivative.png')

  // 再生成「复合函数」，随后测试两个已生成词之间免加载切换
  await page.locator('[data-learn-term="w2"]').click()
  await page.locator('[data-testid="v1-learn-doc-panel"] [data-testid="app-doc-pending"]').waitFor({ state: 'detached', timeout: 3000 })

  const instantResults = []
  for (const term of ['w1', 'w2', 'w1']) {
    await page.locator(`[data-learn-term="${term}"]`).click()
    // 下一渲染帧立即读取：若需生成会出现 loading 节点；免加载则应直接看到目标文档
    const r = await page.evaluate(() => {
      const panel = document.querySelector('[data-testid="v1-learn-doc-panel"]')
      return {
        loadingCount: panel.querySelectorAll('[data-testid="app-doc-pending"]').length,
        title: panel.querySelector('.doc-header-title')?.textContent?.trim() ?? '',
        activeAttr: panel.getAttribute('data-active-term'),
      }
    })
    instantResults.push({ term, ...r })
  }
  assert(
    instantResults.every((r) => r.loadingCount === 0 && r.activeAttr === r.term && r.title === (r.term === 'w1' ? '导数' : '复合函数')),
    `已生成的名词互相点击时零加载直接切换（实测 ${JSON.stringify(instantResults.map((r) => [r.term, r.loadingCount, r.title]))}）`,
  )
  await snapStage(page, '04-learn-switched-instant.png')

  // 3. 选中就问（指定文本可选 + 100% 复刻原菜单）
  await page.getByRole('tab', { name: /选中就问/ }).click()
  await page.waitForTimeout(300)

  const userSelectNormal = await page.$eval('[data-testid="v1-ask-surface"] .note-preview p', (el) => getComputedStyle(el).userSelect)
  const userSelectSpan = await page.$eval('[data-selectable-span="sel1"]', (el) => getComputedStyle(el).userSelect)
  assert(userSelectNormal === 'none' && userSelectSpan === 'text', `非指定文本不可选中(user-select=${userSelectNormal})，指定文本可选(user-select=${userSelectSpan})`)

  // 尝试真实鼠标拖选指定 span
  const selBox = await page.locator('[data-selectable-span="sel1"]').boundingBox()
  if (selBox) {
    await page.mouse.move(selBox.x + 3, selBox.y + selBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(selBox.x + selBox.width - 3, selBox.y + selBox.height / 2, { steps: 10 })
    await page.mouse.up()
  }
  await page.waitForTimeout(120)
  if ((await page.locator('[data-testid="app-selection-menu-card"]').count()) === 0) {
    await page.locator('[data-selectable-span="sel1"]').click()
    await page.waitForTimeout(120)
  }
  assert((await page.locator('[data-testid="app-selection-menu-card"]').count()) === 1, '选中文本后弹出原应用 SelectionMenuCard')
  const labels = await page.locator('[data-testid="app-selection-menu-card"] [role="menuitem"]').allInnerTexts()
  assert(
    labels.length === 3 && labels[0].includes('了解') && labels[1].includes('注解') && labels[2].includes('标记'),
    `菜单三项与原应用一致：${labels.map((s) => s.trim()).join(' / ')}`,
  )

  // 悬停「标记」弹出 14 色二级色板
  await page.locator('[data-testid="app-selection-menu-card"] [role="menuitem"]').nth(2).hover()
  await page.waitForTimeout(180)
  const swatchCount = await page.locator('[data-highlight-submenu] .moji-hl-swatch').count()
  assert(swatchCount === 14, `悬停「标记」展开原应用二级色板（14 色，实测 ${swatchCount}）`)
  await page.locator('[data-testid="app-selection-menu-card"]').screenshot({ path: path.join(OUT, '05-ask-menu-card.png') })
  await page.screenshot({ path: path.join(OUT, '06-ask-menu-with-submenu.png') })

  await page.locator('[data-highlight-color="amber"]').click()
  await page.waitForTimeout(100)
  assert(
    (await page.locator('[data-anno-span="sel1"][data-anno-kind="mark"]').count()) === 1,
    '选择色板颜色后正文片段染上对应标记色',
  )

  // 「了解」生成 AI 注解（result 模式）
  await page.locator('[data-selectable-span="sel2"]').click()
  await page.waitForTimeout(100)
  await page.locator('[data-testid="app-selection-menu-card"] [role="menuitem"]').nth(0).click()
  await page.locator('[data-testid="ask-ai-answer"]').waitFor({ state: 'visible', timeout: 2000 })
  assert((await page.locator('[data-anno-span="sel2"][data-anno-kind="understand"]').count()) === 1, '「了解」给选中词添加绿色 AI 注解并在菜单结果页展示讲解')
  await page.locator('[data-testid="app-selection-menu-card"]').screenshot({ path: path.join(OUT, '07-ask-ai-result-card.png') })
  await page.locator('button[title="关闭"]').click().catch(() => {})
  await page.keyboard.press('Escape')
  await page.waitForTimeout(80)

  // 「注解」写入自己的笔记（editor 模式）
  await page.locator('[data-selectable-span="sel3"]').click()
  await page.waitForTimeout(100)
  await page.locator('[data-testid="app-selection-menu-card"] [role="menuitem"]').nth(1).click()
  await page.locator('[data-testid="app-selection-menu-card"] textarea').fill('链式法则口诀：外层求导乘内层求导')
  await page.locator('[data-testid="app-selection-menu-card"] button').filter({ hasText: '保存' }).click()
  await page.waitForTimeout(100)
  const summaryText = await page.locator('[data-testid="ask-marks-summary"]').innerText().catch(() => '')
  assert(summaryText.includes('链式法则口诀：外层求导乘内层求导'), '「注解」保存后在正文加蓝标并记录到页下注解列表')
  await snapStage(page, '08-ask-all-marks.png')

  // 4. 遮词自测（原应用记忆模式组件）
  await page.getByRole('tab', { name: /遮词自测/ }).click()
  await page.waitForTimeout(280)
  assert((await page.locator('#v1-play .note-preview.moji-memory-on').count()) === 1, '遮词自测使用原应用 .moji-memory-on 记忆模式容器')
  assert((await page.locator('.moji-mem-word').count()) >= 3, '正文核心词组被原应用纸色遮块盖住（.moji-mem-word）')
  await page.locator('[data-testid="v1-memory-card"] input[type=range]').fill('100')
  await page.waitForTimeout(80)
  assert((await page.locator('[data-testid="v1-memory-percent"]').innerText()).trim() === '100%', '拖动覆盖范围滑块到 100% 生效')
  await page.locator('[data-testid="v1-memory-card"] input[type=range]').fill('60')
  await snapStage(page, '09-mask-memory-mode.png')

  // 5. 翻书考自己（原应用开卷高亮 .openbook-highlight-text）
  await page.getByRole('tab', { name: /翻书考自己/ }).click()
  await page.waitForTimeout(280)
  assert((await page.locator('.openbook-highlight-text').count()) === 4, '原文可作答片段使用原应用开卷高亮 .openbook-highlight-text')
  await page.locator('[data-quiz-seg="d1"]').click()
  await page.waitForTimeout(80)
  assert((await page.locator('[data-testid="v1-exam-feedback"]').getAttribute('data-state')) === 'wrong', '点错原文片段给出错误反馈')
  await page.getByRole('button', { name: '重新作答' }).click()
  await page.waitForTimeout(80)
  await page.locator('[data-quiz-seg="answer"]').click()
  await page.waitForTimeout(120)
  assert((await page.locator('[data-testid="v1-exam-feedback"]').getAttribute('data-state')) === 'correct', '点中高数正确答案片段判为答对')
  await snapStage(page, '10-exam-correct.png')

  // 6. 暗色主题下原应用 token 映射验证
  await page.getByRole('tab', { name: /点词就学/ }).click()
  await page.locator('[data-learn-term="w1"]').click()
  await page.locator('[data-testid="v1-learn-doc-panel"] [data-testid="app-doc-pending"]').waitFor({ state: 'detached', timeout: 3000 })
  await page.getByRole('button', { name: 'Switch to dark theme' }).click()
  await page.waitForTimeout(450)
  const darkTitleColor = await page.$eval('[data-testid="v1-learn-doc-panel"] .doc-header-title', (el) => getComputedStyle(el).color)
  assert(darkTitleColor === 'rgb(246, 242, 234)', `暗色主题下原应用墨色 token 生效（标题色 ${darkTitleColor} = #f6f2ea）`)
  await snapStage(page, '11-learn-dark-theme.png')
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await page.waitForTimeout(450)

  // 6.5 四个 tab 的模拟窗口高度完全一致、切换时底边不动
  const tabRects = []
  for (const name of [/点词就学/, /选中就问/, /遮词自测/, /翻书考自己/]) {
    await page.getByRole('tab', { name }).click()
    await page.waitForTimeout(320)
    const rect = await page.$eval('[data-testid="v1-demo-stage"]', (el) => {
      const r = el.getBoundingClientRect()
      return { height: r.height, absBottom: r.bottom + window.scrollY, absTop: r.top + window.scrollY }
    })
    tabRects.push(rect)
  }
  assert(
    tabRects.every((r) => Math.abs(r.height - tabRects[0].height) < 1 && Math.abs(r.absBottom - tabRects[0].absBottom) < 1),
    `4 个模拟窗口高度统一且底边零跳动（实测高度 ${tabRects.map((r) => r.height).join(' / ')}）`,
  )
  await page.getByRole('tab', { name: /选中就问/ }).click()
  await page.waitForTimeout(280)
  await snapStage(page, '14-ask-unified-height.png')
  await page.getByRole('tab', { name: /翻书考自己/ }).click()
  await page.waitForTimeout(280)
  await snapStage(page, '15-exam-unified-height.png')

  // 6.6 画廊 7 张新版配图与首屏双截图全部加载成功
  const heroImgsOk = await page.$$eval('.v1-shot-main, .v1-shot-sub', (imgs) => imgs.every((i) => i.complete && i.naturalWidth > 0))
  assert(heroImgsOk, '首屏两张新版截图加载成功')
  await page.locator('#v1-scenes').scrollIntoViewIfNeeded()
  await page.waitForTimeout(700)
  const galleryInfo = await page.$$eval('#v1-scenes .v1-gallery-card img', (imgs) =>
    imgs.map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })),
  )
  assert(galleryInfo.length === 7 && galleryInfo.every((g) => g.ok), `画廊 7 张新版实拍图全部加载成功（${galleryInfo.map((g) => g.src).join(', ')}）`)
  await page.locator('#v1-scenes').screenshot({ path: path.join(OUT, '16-gallery-updated.png') })

  // 7. 英文模式验证
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await page.waitForTimeout(350)
  const enText = await page.locator('#v1-play').innerText()
  assert(enText.includes('Chain Rule') && enText.includes('Tap to learn'), '英文模式切换正常且演示内容同步为英文高数')
  await snapStage(page, '12-learn-english.png')

  // 8. 移动端无横向溢出
  await page.getByRole('button', { name: '中文', exact: true }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(350)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  assert(overflow <= 1, `390px 移动端无横向溢出（差值 ${overflow}px）`)
  await snapStage(page, '13-mobile-learn.png')

  assert(errors.length === 0, `零 console/page 错误（实际 ${errors.length}：${errors.slice(0, 3).join(' | ')}）`)

  console.log(`\nRESULT: ${passed} passed, ${failures.length} failed`)
} finally {
  if (browser) await browser.close()
  preview.kill()
}
if (failures.length) process.exit(1)
