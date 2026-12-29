# Unyra 归一 · 官方网站（五版选稿合集）

归一 Unyra 的官方网站仓库。当前提供 **5 个结构、字体、色彩、图形语言与交互方式各不相同的首页方案**，方便横向对比挑稿（或组合其中元素）。

技术栈：React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + motion + lucide-react + React Router v7。
字体 Fraunces（正/斜可变衬线）与 Nunito（圆体）已自托管在 `public/fonts/`，无外网字体依赖。

## 五版方向与路由

| 编号 | 主题名 | 路由 | 默认主题 | 核心语言 |
| --- | --- | --- | --- | --- |
| V1 | 经纬 · 巨幅编辑体 | `/` 或 `/v1` | 暖白纸 + 深朱红 + 墨黑 | Fraunces 斜体衬线与宋体 500 混排、锐利直角与刊头细线、旋转邮戳印章、错落双截图、报纸页边朱批演示、空心 T/Q/D、破网格画廊、满版朱红收尾 |
| V2 | 极光 · 玻璃光域 | `/v2` | 深靛蓝极光（可切冰川浅色） | 斜向棱镜光束、发光丝带 Logo、极光渐变标题、玻璃胶囊导航与发光胶囊按钮、前实后虚景深三联画、光色联动玻璃体验舱、毛玻璃遮词、立体玻璃星球角色 |
| V3 | 趣学 · 几何乐园 | `/v3` | 纯白 + 品牌朱红 + 明快几何色 | Nunito 肥圆体、按压下沉回弹立体按钮（box-shadow 下沿）、包豪斯几何星球插画与环绕飘带、闯关路径大圆节点、几何小乌龟、答对喷撒彩纸与绿判题横幅、底部朱红大波浪 |
| V4 | 归一 · 墨与朱砂 | `/v4` | 和纸白 + 墨 + 小面积朱砂 | 宋体 400/500 宽字距与超大「间」留白、SVG 斑驳肌理朱砂方印弹簧落印、竖排挂轴、句读朱圈点词、纯朱砂字朱批批注、答对朱笔手绘圈、装裱留白册页画廊、落款盖大印 |
| V5 | 剧场 · 光影放映 | `/v5` | 影院炭黑（可切 Apple 浅灰白） | 顶部体积聚光灯光锥、丝带悬浮与贴合镜面倒影、珠光银金属细字重大标题、sticky 滚动巨幕分镜（4 场景真实大图 + 可点击脉冲热点气泡 + Ambilight 环境光晕）、极简大字宣言 |

## 一键挑版

- 运行 `npm run dev` 后，任意页面**底部居中的悬浮选版胶囊**都可以一键切换 `1 经纬 / 2 极光 / 3 几何 / 4 墨朱 / 5 剧场`，并直接切换亮暗主题与中英语言。
- 也可以直接访问 `/`、`/v2`、`/v3`、`/v4`、`/v5`（支持 `/v1`）。
- 每版默认主题：V1/V3/V4 默认浅色，V2/V5 默认暗色。用户手动点过主题切换按钮后会锁定（pin）手动选择，切换版本时不再自动改主题；语言选择保存在 `localStorage('unyra-site-locale')`。

## 共同遵守的内容底线

- 首屏均保留 `RibbonLogo`（移植自 Unyra 登录页「启明」的丝带游入写出 UNY 动画：1.9s 游入 → 5.6s 停驻 → 1.3s 飞出 → 0.25s 循环）。
- 面向普通用户说人话、文字稀疏、线框克制、不做底层技术术语堆砌。
- 所有功能描述均来自桌面端真实功能：学习路线拆解、教学讲义（点词就学、选中了解/注解/标记、记忆模式遮词）、开卷点原文与闭卷计时考试（手机扫码拍照上传手写答卷由 AI 导师批改）、有声旁白与字幕的 16:9 动画课堂、知识地图画布、导师龟/做题龟/设计龟三位帮手、本地文件保存、多模型预设支持、DeepSeek 官方充值与生成 Key 链接。
- 下载按钮通过 `useGitHubRepo()` 拉取 GitHub `maplexrain/unyra` 最新 Release Windows 安装包，失败回退 `v0.9.4` 安装包直链；仅提供 Windows 10 / 11 下载，不虚构 macOS 版本。

## 命令

```bash
npm install
npm run dev            # 本地开发预览（默认 http://localhost:5173）
npm run typecheck      # TypeScript 类型检查
npm run build          # tsc -b + vite build 生产构建
npm run preview        # 预览生产构建
npm run visual:check   # 无头 Edge 自检（57 项断言：Logo 动画、交互演示、路由切换、双语、双主题、移动端无溢出）并输出截图到 artifacts/variants/
```

## 目录结构（本次 5 版相关）

```
public/fonts/             # Fraunces (normal/italic) 与 Nunito 自托管 woff2
public/media/             # 4 张真实客户端截图（讲义、知识地图、课堂、小考试卷）
src/fonts.css             # 本地字体 @font-face 声明
src/showcase/
  copy.ts                 # 五版独立中英文案（useVariantText）
  demoData.ts             # 共用双语演示素材（useDemoData）
  PickerBar.tsx           # 底部悬浮选版浮条
  useVariantTheme.ts      # 各版默认主题与 body 背景/meta 同步
src/variants/
  v1/  V1Page.tsx, V1Demos.tsx, v1.css
  v2/  V2Page.tsx, V2Demos.tsx, v2.css
  v3/  V3Page.tsx, V3Demos.tsx, v3.css, GeoArt.tsx
  v4/  V4Page.tsx, V4Demos.tsx, v4.css, Seal.tsx
  v5/  V5Page.tsx, V5Demos.tsx, v5.css, V5Theater.tsx
src/components/brand/     # RibbonLogo（丝带游入动画）、LogoMark 等共享品牌组件
scripts/visual-check.mjs  # 5 版无头自检与截图脚本（Edge headless，不接管桌面 GUI）
```
