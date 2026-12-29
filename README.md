# Unyra 归一 · 官方网站

归一 Unyra 的官方网站仓库（当前为「启明」登录页视觉语言版）。面向普通用户讲清楚「归一能帮你把想弄懂的事学明白」，默认浅色暖纸风，支持暗色切换与中英双语。

## 技术栈

- **React 19 + TypeScript + Vite 6**
- **Tailwind CSS v4**（`@theme inline` 绑定 CSS 变量实现双主题）
- **Motion**（`motion/react` 进场上浮与切换过渡）
- **lucide-react** 图标、**React Router v7** 路由

## 设计与内容要点

- **首屏「启明」丝带 Logo 动画**：完整移植 Unyra 登录页 `LoginLogoAnimation` 的蛇形丝带生长算法——一条朱红丝带从左下游入写出 UNY 连笔，长停驻展示立体折带细节，再向上飞出循环；左上导航同步官方丝带标。
- **登录页同款交互星图**：目标 / 概念 / 讲义 / 练习 / 课堂 5 个漂浮胶囊，Canvas 实时绘制平滑曲线、流动光点、鼠标彗星连线与点击涟漪。
- **少线框、少文字、说人话**：全站不用矩形描边卡片与分格线框，用纸面柔投影和大留白组织层次；不出现代码、UUID、接口、端口或底层术语，面向大众介绍拆路线、点词就学、选中就问、遮词自测、开卷/闭卷考试（手写拍照批改）、动画课堂、互动小实验与本地文件保存。
- **可直接上手的白话小演示**：
  - 点词就学（首次生成笔记，再点直接打开不重写，传达「学过不重复写」）
  - 选中就问（了解 / 注解 / 标记 三操作）
  - 遮词自测（比例滑块 + 换一批 + 悬停/点按偷看，遮块不改变文字宽度）
  - 翻书考自己（点原文作答、温和纠错与提示，说明闭卷全屏计时与手写拍照批改）
  - 设计龟互动小实验示意（每月投入与年数滑块驱动本金 vs 复利曲线）
  - 14 套真实配色试色台（色值取自客户端调色板，点击实时换讲义配色）
- **画廊**：4 张真实客户端截图（讲义、知识地图画布、会动会讲的课堂、考试与手写答卷），点击打开灯箱大图（支持 Esc 与左右方向键）。
- **双主题与双语**：默认启明暖纸浅色，暗色为暖墨夜航，切换带 View Transition 圆形扩散并持久化到 `localStorage('unyra-site-theme')`；中英 i18n 自动识别浏览器语言并持久化。
- **下载链接**：通过 `useGitHubRepo` 拉取 GitHub `maplexrain/unyra` 最新 Release 安装包与 star（带 sessionStorage 缓存），失败自动回退到 `v0.9.4` Windows 安装包直链；附 DeepSeek 官方充值与生成 Key 链接。

## 命令

```bash
npm install
npm run dev            # 本地开发服务器
npm run typecheck      # TypeScript 类型检查
npm run build          # tsc -b + vite build 生产构建
npm run preview        # 预览生产构建
npm run visual:check   # 无头 Edge 自检（20 项断言）并输出截图到 artifacts/visual-check
```

## 目录结构

```
src/
  components/
    brand/            # 丝带标、丝带游入动画、交互星图、靶心标
    demos/            # 点词就学、选中就问、遮词自测、开卷自测、复利小实验
    ui/               # Rise 上浮动效、SectionHeader
    Ambience.tsx      # 全站柔光斑 + 圆点纸纹 + 纸颗粒背景
    Navbar.tsx        # 顶栏（语言、主题、下载、移动菜单）
    Hero.tsx          # 首屏
    HowItWorks.tsx    # 三步开始
    TrySection.tsx    # 亲手试试
    RolesSection.tsx  # 三位帮手
    OwnIt.tsx         # 本地与安心
    PalettePlayground.tsx / Gallery.tsx / DownloadCta.tsx / Footer.tsx
  data/palettes.ts    # 客户端 14 套真实配色 token
  hooks/useGitHubRepo.ts
  i18n/               # zh.ts / en.ts / index.tsx
  theme/              # ThemeProvider（含 View Transition 切换）
  pages/HomePage.tsx
scripts/visual-check.mjs
```
