# 归一 Unyra 官方网站 (`unyra-site`)

归一 Unyra 的官方网站工程。当前已完成**项目骨架与 Home 页**，围绕 Unyra 开源仓库（`v0.9.4`）的真实功能构建，不虚构功能。

## 技术栈

- **框架**：React 19 + TypeScript 5.8 + Vite 6
- **样式**：Tailwind CSS v4（`@tailwindcss/vite`，CSS 变量桥接 `@theme inline`）
- **动画**：`motion`（`motion/react`：弹簧物理、`AnimatePresence`、`layoutId` 布局动画、`useInView`）+ 原生 `<canvas>` 拓扑力导向模拟 + View Transitions API 主题圆形扩散切换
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

`npm run visual:check` 说明：脚本通过 `playwright-core` 以 `headless: true` 启动**隔离临时配置的 Edge 无头进程**（不打开任何桌面窗口、不接管鼠标键盘、不使用用户浏览器配置），访问本地 `vite preview` 服务执行交互断言并截图到 `artifacts/visual-check/`（已加入 `.gitignore`）。默认查找系统 Edge/Chrome，可用环境变量 `EDGE_PATH` 指定可执行文件路径。

## 目录结构

```text
unyra-site/
├── index.html                    # 防闪烁主题/语言初始化脚本、SEO meta、字体
├── vite.config.ts                # Tailwind v4 + React 插件、@ 别名、vendor 分包
├── vercel.json                   # SPA 路由回退（Vercel）
├── public/
│   ├── _redirects                # SPA 路由回退（Netlify / Cloudflare Pages）
│   ├── robots.txt
│   └── media/                    # 品牌 Logo 与客户端实拍截图
└── src/
    ├── i18n/
    │   ├── zh.ts                 # 中文词典（作为 SiteDict 类型源头）
    │   ├── en.ts                 # 英文词典（类型强制与中文结构完全一致）
    │   └── index.tsx             # I18nProvider、useI18n、localStorage 持久化
    ├── theme/
    │   └── ThemeProvider.tsx     # 暖纸/夜航双主题 + View Transition 圆形扩散
    ├── data/
    │   └── palettes.ts           # 14 套配色精确色值（取自应用 theme.css）
    ├── hooks/
    │   └── useGitHubRepo.ts      # 拉取 GitHub 最新 Release 与 Star 数（带缓存与回落）
    ├── components/
    │   ├── ui/                   # Reveal、Magnetic、SpotlightCard、SectionHeading、Logo
    │   ├── demos/
    │   │   ├── LearnGraphDemo.tsx    # 点击即学惰性生长 + 写前查重演示
    │   │   ├── AgentTeamDemo.tsx     # 三角色 Role×Work 群聊编排 + Relay + 后台执行
    │   │   ├── DocLabDemo.tsx        # 记忆模式遮挡 / 1·2·3 了解注解标记 / 定义域实验室
    │   │   ├── OpenBookDemo.tsx      # 可玩开卷「点空→点原文」 + 闭卷说明与手写答卷
    │   │   └── MessageAnthology.tsx  # 浏览器 handoff、chat.send 卡片、视频与右键删消息
    │   ├── Navbar.tsx / Hero.tsx / HeroGraph.tsx / WhySection.tsx
    │   ├── Showcase.tsx / LocalFirst.tsx / Gallery.tsx / DownloadCta.tsx / Footer.tsx
    ├── pages/HomePage.tsx        # Home 页组装
    ├── App.tsx                   # 路由表（后续新页面在 Routes 中注册）
    └── main.tsx
```

## 设计系统

- **暖纸 (Light)**：纸色 `#f5f1e8`、朱砂石印 `#a8432f`（与 Unyra 默认浅色主题强调色一致），搭配衬线大标题（`Instrument Serif` + `Noto Serif SC` / 宋体回退）、无衬线正文与等宽代码标注，叠加低透明度纸纹颗粒与点阵网格。
- **夜航 (Dark)**：墨黑 `#141310`、暖陶朱 `#d06b55`（呼应 Unyra 深色主题 `#17150f` / `#d0705a`）。点击右上角主题按钮会通过 View Transition 从点击处圆形扩散切换（不支持或开启减少动态效果时自动回落）。
- **Token 类名**：`bg-paper`、`bg-elevated`、`bg-sunken`、`text-ink`、`text-muted`、`text-faint`、`bg-seal` / `text-seal`、`text-seal-on`、`border-line` / `border-line-strong`。新增 UI 请使用这些语义类，以便双主题自动适配。

## 国际化与主题规则

- 所有可见文案集中在 `src/i18n/zh.ts` 与 `src/i18n/en.ts`。`en.ts` 声明为 `SiteDict`（即 `typeof zh`），**漏翻或键名不一致会直接报 TypeScript 错误**。
- 语言默认跟随浏览器语言，切换后写入 `localStorage('unyra-site-locale')`，并同步 `<html lang>`、`document.title` 与 meta description。
- 主题默认跟随系统 `prefers-color-scheme`，手动切换后写入 `localStorage('unyra-site-theme')`；此后用户明确选择优先。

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
- 页面使用了 Google Fonts（`Instrument Serif` / `Inter` / `JetBrains Mono` / `Noto Serif SC`），离线或字体域名不可达时会自动回落到本机宋体/黑体等字体栈，不影响阅读与排版结构。
