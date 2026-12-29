# Unyra 归一 · 官方网站

Unyra 归一的正式官网（已定稿为 **经纬 · 巨幅编辑体** 方向，路由 `/`）。
早期 5 个备选首页方案完整保存在 git 提交 `725b0f8` 中，不再挂载路由。

- **线上地址**：<https://maplexrain.github.io/>
- **托管与发布**：GitHub Pages（仓库 `maplexrain/maplexrain.github.io`，`build_type: workflow`）。
  在本地修改并提交后执行 `git push`（remote 走 SSH：`git@github.com:maplexrain/maplexrain.github.io.git`），`.github/workflows/deploy.yml` 会自动构建 `dist/` 并发布到 Pages，无需手动上传构建产物。

技术栈：React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + motion + lucide-react + React Router v7。
字体 Fraunces（正/斜可变衬线）自托管在 `public/fonts/`，无外网字体依赖。

## 页面结构与「亲手试」组件复刻

- 首页 `/`：报刊刊头 + 丝带游入 `RibbonLogo` 动画 + 巨幅编辑体标题 + 邮戳印章 + 错落双截图 + 功能三要点 + 「亲手试」交互区 + 三位帮手（T/Q/D 空心大字）+ 真实客户端截图画廊 + 满版朱红下载区。
- 「亲手试」全部使用**从桌面仓库 `E:\unyra` 原样移植的展示层组件与样式**（位于 `src/components/app-preview/`），演示内容统一为**高等数学（链式法则 / 导数 / 极限）**，中英双语：
  - `AppDocView.tsx`：复刻桌面端 `NodeNote` 标题头、`DocBody` 滚动容器与 `EmptyTeachingDoc`（含 5 根 `WaveBars` 波形生成过场与静态排版占位框、空态生成按钮）、`SideRail` / `RailButton` 侧栏、`LearnConceptIndex` 概念索引。
  - `WaveBars.tsx`：桌面端 `src/components/WaveBars.tsx` 的 1:1 移植。
  - `SelectionMenuCard.tsx` + `HighlightColorPicker.tsx` + `appT.ts`：1:1 移植桌面端选中弹出菜单（顶部选中文字预览与 ×、`了解`(1) / `注解`(2) / `标记`(3)、悬停二级 14 色色板、editor 输入与 result 结果视图、卡片小三角箭头 `selectionArrowFor`）。
  - `unyra-app.css`：作用域限定在 `.unyra-app` 内，原样移植 `theme.css` 亮暗色板、`typography.css` `.note-preview` 排版与 `.doc-header`、`annotation.css` 的 `.moji-learn-new`（朱红虚线 ＋）/ `.moji-learn-known`（柔墨点线绿 ✓）与 `.moji-anno-*` 标记、`markdown.css` 记忆模式 `.moji-memory-on` / `.moji-mem-word`、`open-book.css` 开卷高亮 `.openbook-highlight-text`、`motion.css` 动效。
- 交互状态机：
  - **点词就学**：初始 3 个名词均为未生成态 → 点击后右侧播放 500ms 原应用 WaveBars 生成过场 → 展示对应讲解文档、左侧链接切换为 `.moji-learn-known`（✓）→ 再点任意已生成名词**不播加载直接切换**。
  - **选中就问**：整段正文 `user-select: none`，仅指定词句可划选（也可点击直接选中）；选中后按桌面端 `SelectionMenuPopup` 规则在选区下方/上方弹出菜单并带指向箭头。支持「了解」生成 AI 注解、「注解」保存个人笔记、「标记」直接染色或悬停选 14 色色板，数字键 1/2/3 快捷键可用。
  - **遮词自测**：原应用记忆模式纸色遮块（悬停显字、点击钉住显字）+ 覆盖范围滑块 + 随机种子换一批。
  - **翻书考自己**：链式法则开卷题，点选原文中的 `.openbook-highlight-text` 句段作答并判对错。

## 内容底线

- 面向普通用户说人话、文字稀疏、线框克制。
- 只写真实功能，仅提供 Windows 10 / 11 安装包（构建时由 `scripts/resolve-release.mjs` 通过带 token 的 `gh api` 拉取 `maplexrain/unyra` 最新 Release 写入 `VITE_RELEASE_*`，`useGitHubRepo()` 同步读取，不在访客浏览器里请求 GitHub API，避免匿名限流 403）。
- 提供 DeepSeek 官方充值与生成 Key 链接，不含赞助/打赏信息。

## 命令

```bash
npm install
npm run dev            # 本地开发预览
npm run build          # tsc -b + vite build 生产构建（交付前必跑）
npm run visual:check   # 无头 Edge 自检（31 项断言，不接管桌面 GUI）并输出截图到 artifacts/v1-final/
```

## 目录结构

```
public/fonts/             # Fraunces (normal/italic) 自托管 woff2
public/media/             # 7 张新版高数实拍截图（讲义批注、群聊、消息内阅读、拓扑、课堂、考试、外观）
.github/workflows/deploy.yml  # GitHub Pages 自动构建与部署（push main 触发）
src/fonts.css             # 本地字体 @font-face 声明
src/showcase/
  copy.ts                 # 中英文案（useVariantText）
  demoData.ts             # 高数双语演示素材（useDemoData）
  useVariantTheme.ts      # 主题与页面标题同步
src/variants/v1/          # 经纬正式首页：V1Page.tsx, V1Demos.tsx, v1.css
src/components/app-preview/  # 桌面端原应用展示层组件与样式移植
src/components/brand/     # RibbonLogo 等品牌组件
scripts/visual-check.mjs  # 定稿无头自检与截图脚本
```
