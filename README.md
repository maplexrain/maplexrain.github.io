# 归一 Unyra 官方网站 (`unyra-site`)

归一 Unyra 的官方网站工程。当前已完成**项目骨架与 Home 页**，视觉方向为「暗色精密质感」（近黑底、发丝线网格、精确排版、单一朱红强调）。页面文案与交互演示全部依据 Unyra 开源仓库 `v0.9.4` 的真实功能构建，不虚构功能。

## 技术栈

- **框架**：React 19 + TypeScript 5.8 + Vite 6
- **样式**：Tailwind CSS v4（`@tailwindcss/vite`，语义 token 通过 `@theme inline` 暴露）
- **动画**：`motion`（`motion/react`：弹簧物理、`AnimatePresence`、`useScroll`/`useTransform`、`useSpring`）+ View Transitions API 主题圆形扩散切换
- **图标**：`lucide-react`
- **路由**：`react-router-dom` v7（已接入，预留后续 `/features`、`/download`、`/docs` 页面扩展）

## 快速开始

```bash
npm install
npm run dev          # 本地开发服务器
npm run typecheck    # tsc -b 类型检查
npm run build        # 生产构建（tsc -b + vite build，输出到 dist/）
npm run preview      # 预览生产构建
npm run visual:check # 无头 Edge 非 GUI 冒烟测试与多主题/多语言/移动端截图自检
```

`npm run visual:check` 说明：脚本通过 `playwright-core` 以 `headless: true` 启动**隔离临时配置的 Edge 无头进程**（不打开任何桌面窗口、不接管鼠标键盘、不使用用户浏览器配置），自行拉起本地 `vite preview` 服务，执行 16 项交互断言（默认暗色、⌘K 命令面板、learn 新建/复用、三角色 work 完成、1 了解行内释义、开卷错配与填对、浏览器 handoff、出站 403、亮色切换、英文切换、移动端无横向溢出、无 page/console error），并截图到 `artifacts/visual-check/`（已加入 `.gitignore`）。默认查找系统 Edge/Chrome，可用环境变量 `EDGE_PATH` 指定可执行文件路径。

## 目录结构

```text
unyra-site/
├── index.html                    # 防闪烁主题/语言初始化脚本（默认暗色）、SEO meta、字体
├── vite.config.ts                # Tailwind v4 + React 插件、@ 别名、vendor 分包
├── vercel.json                   # SPA 路由回退（Vercel）
├── scripts/visual-check.mjs      # 无头非 GUI 自检与截图
├── public/
│   ├── _redirects                # SPA 路由回退（Netlify / Cloudflare Pages）
│   ├── robots.txt
│   └── media/                    # 品牌 Logo 与客户端实拍截图
└── src/
    ├── i18n/
    │   ├── zh.ts                 # 中文词典（作为 SiteDict 类型源头）
    │   ├── en.ts                 # 英文词典（类型强制与中文结构完全一致）
    │   └── index.tsx             # I18nProvider、useI18n、localStorage 持久化
    ├── theme/ThemeProvider.tsx   # 默认暗色 + View Transition 圆形扩散切换
    ├── data/palettes.ts          # 14 套配色精确色值（取自应用 theme.css）
    ├── hooks/useGitHubRepo.ts    # 拉取 GitHub 最新 Release 与 Star 数（带缓存与回落）
    ├── components/
    │   ├── ui/
    │   │   ├── motion.tsx        # MaskLine / Fade / Hairline / Magnetic / Scramble 与统一 EASE
    │   │   ├── SectionHeader.tsx # 章节编号 + 标题 + 副标题
    │   │   └── topology.ts       # 拓扑折线连接与文本宽度估算（确定性布局）
    │   ├── demos/
    │   │   ├── LearnDemo.tsx     # 点击即学惰性生长 + 写前查重 + 4 种跳转语法
    │   │   ├── TeamDemo.tsx      # 三角色 Role×Work 群聊编排 + Relay + 后台执行
    │   │   ├── DocDemo.tsx       # 记忆模式遮挡 / 1·2·3 选中正文 / 定义域实验室
    │   │   ├── ExamDemo.tsx      # 可玩开卷「点空→点原文」 + 闭卷说明与手写答卷
    │   │   └── MessageDemo.tsx   # 浏览器 handoff、chat.send 卡片、视频与右键删消息
    │   ├── GridBackdrop.tsx      # 指针点亮发丝线网格 + 光晕
    │   ├── ScrollRail.tsx        # 右侧章节刻度（≥2xl 显示）
    │   ├── CommandPalette.tsx    # ⌘K / Ctrl+K 跳转与操作面板
    │   ├── Navbar.tsx / Hero.tsx / HeroTopology.tsx / WhySection.tsx
    │   ├── Showcase.tsx / LocalFirst.tsx / Gallery.tsx / DownloadCta.tsx / Footer.tsx
    ├── pages/HomePage.tsx        # Home 页组装
    ├── App.tsx                   # 路由表（后续新页面在 Routes 中注册）
    └── main.tsx
```

## 设计系统

- **暗色（默认）**：近黑底 `#08090b`、面板 `#0b0d11`、墨白文字 `#f2f4f7`、发丝线 `rgba(255,255,255,.075)`、单一强调色朱红 `#ff5c39`。
- **亮色**：白底墨字，同一套结构与发丝线网格，仅翻转明度层级。
- **排版**：`Inter Tight`（大标题）+ `Inter`（正文）+ `JetBrains Mono`（编号、标签、路径等精密标注）；不使用圆角卡牌，改用「`gap-px bg-line` + 子格 `bg-bg`」的发丝线网格分栏。
- **Token 类名**：`bg-bg`、`bg-panel`、`bg-raised`、`text-ink`、`text-muted`、`text-faint`、`border-line` / `border-line-strong`、`bg-accent` / `text-accent-ink`、`text-ok` / `text-warn`。新增 UI 请使用这些语义类，以便双主题自动适配。
- **动效语言**：遮罩逐行揭示（`MaskLine`）、发丝线画出（`Hairline`）、磁吸按钮（`Magnetic`）、ASCII 标签解码（`Scramble`）、统一缓动 `EASE = [0.16, 1, 0.3, 1]`；Hero 拓扑与 learn 演示使用弹簧重排；主题切换为 View Transition 圆形扩散（不支持或开启「减少动态效果」时自动回落）。

## 国际化与主题规则

- 所有可见文案集中在 `src/i18n/zh.ts` 与 `src/i18n/en.ts`。`en.ts` 声明为 `SiteDict`（即 `typeof zh`），**漏翻或键名不一致会直接报 TypeScript 错误**。
- 语言默认跟随浏览器语言（命中 `zh*` 用中文，否则英文），切换后写入 `localStorage('unyra-site-locale')`，并同步 `<html lang>`、`document.title` 与 meta description。
- 主题**默认暗色**，手动切换后写入 `localStorage('unyra-site-theme')`；此后用户明确选择优先。

## 下载链接与版本号

`src/hooks/useGitHubRepo.ts` 请求 `https://api.github.com/repos/maplexrain/unyra/releases/latest` 与仓库信息：

- 自动识别 `-Setup.exe`（排除 `.blockmap`）作为 Windows 直链；
- 请求失败或离线时回落到 `v0.9.4` 的固定下载直链 `Unyra-0.9.4-Setup.exe`；
- 结果缓存于 `sessionStorage` 30 分钟，避免频繁触发 GitHub API 匿名限流。

## 真实截图替换指南

`public/media/` 中的图片来自 `E:\unyra\docs\assets\` 的真实应用截图。后续补拍后**按相同文件名覆盖 `public/media/` 下文件即可**，文案配置位于 `src/i18n/zh.ts` 与 `en.ts` 的 `gallery.items`。

## 部署说明

- 构建产物为纯静态文件（`dist/`），可部署到 Vercel、Netlify、Cloudflare Pages、GitHub Pages。
- 使用 `BrowserRouter`：部署到 Vercel / Netlify / Cloudflare Pages 时已内置回退配置；若部署到子路径（如 GitHub Pages 的 `https://<user>.github.io/<repo>/`），请在 `vite.config.ts` 设置 `base: '/<repo>/'`，并同步给 `BrowserRouter` 传入 `basename={import.meta.env.BASE_URL}`，以及调整 `/media/...` 公共路径引用。
- 页面使用了 Google Fonts（`Inter Tight` / `Inter` / `JetBrains Mono`），离线或字体域名不可达时会自动回落到本机黑体等字体栈，不影响阅读与排版结构。
