# SVG Studio — 项目交接与上下文整理

> 用途：本窗口上下文过长，开新对话时用本文档快速恢复项目全貌。  
> 最近一次整理：2026-12-26（已迁移到 GitHub 仓库）  
> GitHub 仓库：<https://github.com/miyagi333/tcg-game>（`main` 分支；换云电脑时先 clone 下来再继续）  
> 项目目录：`/workspace/svg-studio`  
> 交流语言：默认简体中文；工作风格：先检查架构再实现、不重写整个项目、保留旧功能与测试、如实汇报验证结果。

---

## 0. 给新对话的开场提示词（可直接复制）

```text
继续开发 SVG Studio。代码仓库：https://github.com/miyagi333/tcg-game（公开仓库，main 分支）。如果当前环境还没有代码，先 clone 到 /workspace/svg-studio：git clone https://github.com/miyagi333/tcg-game.git /workspace/svg-studio，然后在项目目录运行 pnpm install；如果代码已在本地，直接读它。接着读 /workspace/svg-studio/HANDOFF.md 了解项目全貌、已完成任务、代码结构和发布流程。

当前基线：Task 5（视觉质量升级：6 种 Style Preset + 24 套策展预设 + 4 个生成器风格化 + 编辑器风格选择器 + 静态 /showcase 页）已完成并通过 pnpm check / build / 浏览器 QA / 发布。

约束：
- 只用 pnpm（不要用 npm install）；Next.js 静态导出（output: "export", trailingSlash: true, typedRoutes）；全部生成保持纯客户端/构建时，不接外部 API 或付费服务。
- 保留已有功能与全部 241 项测试；改代码前先检查现有架构；优先视觉质量而不是增加控制项。
- 完成前如实运行并汇报 pnpm check、pnpm build 等验证结果。
- 我当前没有指定新任务时，请先确认要做的范围和是否需要我先看某部分代码。
```

（如果新对话有具体新任务，把最后一条替换为任务描述即可。）

---

## 1. 项目一句话

**SVG Studio** 是一个免费在线 SVG 创意生成器：基于 Next.js App Router 的静态站点，包含营销首页、生成器索引、四个实时 SVG 编辑器（Blob / Wave / Gradient / Pattern），支持确定性种子、6 种艺术指导风格、24 套策展预设、实时预览与复制/下载独立 SVG 文件。

- GitHub 仓库：<https://github.com/miyagi333/tcg-game>（main；2026-12-26 从旧云电脑迁移，已替换原 tcg-game 残留内容）
- 在线地址：<https://a312ec934a6473a83.app.workbuddy.host/?sharecode=FZA5YIEIYZ>
- Showcase：<https://a312ec934a6473a83.app.workbuddy.host/showcase/?sharecode=FZA5YIEIYZ>
- 离线包：`/workspace/svg-studio-static.zip`（约 1.5 MB，解压后打开 `index.html`，资源为相对路径）
- 在线部署产物：`/workspace/svg-studio/out`
- `file://` 离线产物：`/workspace/svg-studio/offline`

---

## 2. 技术栈与固定约束

| 层          | 选择                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------- |
| 框架        | Next.js 16.5.3（App Router，Turbopack，`output: "export"`，`trailingSlash: true`，`typedRoutes: true`） |
| 语言        | TypeScript 5.9.3，strict + 额外严格检查（含 `noUncheckedIndexedAccess`）                                |
| UI          | React 19.3.1 + Tailwind CSS v4（CSS-first tokens）+ shadcn/ui 风格组件（Radix 基元）                    |
| 状态        | Zustand 5.1.1                                                                                           |
| 校验        | Zod 4.6.7                                                                                               |
| 图标 / 字体 | lucide-react / Geist（自托管）                                                                          |
| 测试        | Vitest 5.1.2 + Testing Library（jsdom）                                                                 |
| 工具链      | pnpm 12.16.1、ESLint 9.39.5（flat config）、Prettier 3                                                  |

必须遵守：

- **包管理器只用 pnpm**：环境里 npm 镜像有问题，不要用 `npm install`；`pnpm install` 可用。
- **生成逻辑纯客户端/构建时**：不接外部 API、AI 服务或付费服务；`src/engine/**` 不导入 React、Next.js 或浏览器 API，不访问时钟，不用 `Math.random`。
- **确定性**：相同生成器 + 配置（含 `seed` 与 `style`）必须产生字节完全一致的 SVG；元素 id 必须唯一且风格/种子隔离，支持同页多 SVG 共存。
- **合法独立 SVG**：输出以 `<svg ...>` 开头、`</svg>` 结尾，含 `xmlns`、`width`、`height`、`viewBox`、`role="img"`、`<title>`，无 `NaN/undefined/Infinity`，XML 标签良构，`url(#id)` 引用均可解析。
- **静态导出**：不能使用不兼容静态导出的动态 server route / Route Handler。需要静态的 metadata 路由（`sitemap.ts`、`robots.ts`、`opengraph-image.tsx`）已声明 `export const dynamic = "force-static"`。
- **`typedRoutes`**：配置里的路径字符串通过 `AppLink` 统一转成 `Route`；新增页面/路由后才能被类型识别（`pnpm typecheck` 先跑 `next typegen`）。
- 提交前必须过：`pnpm check`（typecheck + eslint + prettier check + vitest）与 `pnpm build`。
- 保持既有功能、既有测试（旧引擎测试默认走 `style: "minimal"` 的旧结构，不能随意改引擎默认风格）。

---

## 3. 已完成任务历史

### Task 1 — 项目基础搭建（早期）

- 建立 Next.js App Router + TS + Tailwind v4 + shadcn/ui 风格基础、Zustand、Zod、严格 TS。
- 全局样式 tokens、字体、可复用布局（Container / Section / PageHeader）、响应式导航与页脚、metadata / OG 默认、占位路由、ESLint / Prettier、README。
- 当时要求：白/中性底、深色字、紫蓝珊瑚强调、圆角卡片、细边框阴影；暂不实现生成器。

### Task 2 — 首页与基础导出/离线包（早期）

- 完成落地页（Hero、原创 SVG 主视觉、生成器卡片、How it works、社区占位、Footer），完全响应式、可访问。
- 配置静态导出与离线脚本（`export:offline` 生成 `offline/` 相对路径版本）。

### Task 3 — 模块化 SVG 生成引擎

- 四个独立生成器：Blob / Wave / Gradient / Pattern，纯 TS，Zod 校验，种子随机（Murmur3 + mulberry32），配置与 React 分离。
- 单元测试覆盖合法 SVG、确定性、配置校验、边界情况。

### Task 4 — 编辑器接入 UI

- 四个生成器挂到 `/generators/[slug]`，实时预览、源码输出、Randomize / Reset / Copy / Download、画布与专用控制项、Zustand store 持久于会话内。
- 集成测试覆盖编辑器交互。

### Task 5 — 视觉质量升级（刚完成）

- 引入 Style Preset 系统：`minimal`、`vibrant`、`futuristic`、`organic`、`retro`、`luxury`。
- 四个生成器按风格艺术指导渲染（多层、渐变、光晕/发光滤镜、颗粒纹理、网格、轨道、太阳、金线、星芒等）。
- 4 × 6 = **24 套策展预设**（`STYLE_PRESETS`），默认编辑器（`vibrant`）打开即有视觉完成度。
- 编辑器新增风格选择器；Randomize 保留当前风格；Reset 恢复当前风格预设；Blob 增加 Grain texture 开关。
- 新增 `/showcase` 静态视觉展示页：4 生成器 × 6 风格 × 3 seeds = 72 张示例 SVG；已加入导航、页脚与 sitemap。
- 测试从 184 项增加到 **241 项**（14 个测试文件），旧测试全部保留通过。
- 已执行 `pnpm check`、`pnpm build`、Chromium 桌面/移动端 QA，刷新离线 zip 并重新发布在线。

---

## 4. 目录结构速览

```text
/workspace/svg-studio
├── HANDOFF.md                  # 本文档
├── README.md                   # 项目说明（已更新至 Task 5）
├── next.config.ts              # export / trailingSlash / typedRoutes
├── package.json                # scripts + 依赖
├── vitest.config.ts
├── scripts/
│   ├── make-offline.mjs        # out/ → offline/，把 /_next 绝对路径改为相对
│   └── serve-static.mjs        # pnpm start 用的静态服务器
├── out/                        # pnpm build 的在线部署产物
├── offline/                    # pnpm export:offline 的 file:// 产物
└── src/
    ├── app/                    # App Router 页面与元数据路由
    │   ├── page.tsx            # 首页
    │   ├── layout.tsx          # 字体、metadata 默认值、Header/Footer
    │   ├── generators/page.tsx # 生成器索引（显示 available 数量）
    │   ├── generators/[slug]/page.tsx # available → 挂载编辑器；planned → 占位
    │   ├── showcase/page.tsx   # 静态风格视觉展示页（Task 5）
    │   ├── sitemap.ts / robots.ts / opengraph-image.tsx / icon.svg
    │   └── 其他占位页面（templates、gallery、pricing、docs、blog、guides、faq、about、contact、brand、changelog、legal/*）
    ├── components/
    │   ├── ui/                 # button, card, badge, sheet, separator, navigation-menu
    │   ├── layout/             # Container, Section, SiteHeader, DesktopNav, MobileNav, SiteFooter, PageHeader
    │   ├── landing/            # 首页 sections + 原创 SVG 视觉
    │   ├── shared/             # AppLink, Logo, GeneratorCard, AccentSwatch, Placeholder…
    │   └── editor/
    │       ├── generator-editor.tsx   # 编辑器外壳：预览/源码/操作/Controls
    │       ├── style-picker.tsx       # 6 风格选择器（Task 5）
    │       ├── controls.tsx           # 共享控件（RangeControl、ColorListControl、SegmentedControl、Switch 等）
    │       ├── canvas-controls.tsx    # 宽高、预设、seed、background
    │       ├── blob-controls.tsx      # Blob 参数 + Grain texture（Task 5）
    │       ├── wave-controls.tsx
    │       ├── gradient-controls.tsx
    │       ├── pattern-controls.tsx
    │       └── __tests__/generator-editor.test.tsx
    ├── config/                 # site.ts, navigation.ts, generators.ts（Zod 校验）
    ├── engine/                 # 纯 TS 生成引擎，详见第 5 节
    ├── lib/
    │   ├── editor/config.ts    # 编辑器默认值/随机化/风格预设应用
    │   ├── showcase.ts         # Showcase 数据构建（Task 5）
    │   ├── metadata.ts         # createMetadata()
    │   └── utils.ts            # cn()
    ├── schemas/                # generator.ts / navigation.ts / site.ts
    └── store/
        ├── editor-store.ts     # 编辑器 Zustand store
        └── ui-store.ts         # UI 状态
```

---

## 5. 引擎层（`src/engine`）

### 5.1 公共契约

- `src/engine/types.ts`
  - `GENERATOR_IDS = ["blob", "wave", "gradient", "pattern"] as const`
  - `CanvasConfig`、`GenerationResult { id, svg, width, height, seed }`
  - `SvgGenerator<TConfig>`、`defineGenerator()`：`generate()` 先 `schema.parse()` 再 `render()`。
- `src/engine/index.ts`：统一导出公共 API 与类型。
  - 生成：`generateSvg(id, input)`、`generatorEngines`、`getGeneratorEngine(id)`
  - 风格：`STYLE_IDS`、`STYLES`、`STYLE_INFO`、`getStyleInfo`、`styleSchema`、`DEFAULT_ENGINE_STYLE`、`StyleId`、`StyleInfo`
  - 预设：`STYLE_PRESETS`、`getStylePreset`、`STYLE_PALETTE_POOLS`、`STYLE_BACKGROUNDS`、`PresetConfig`、`PresetConfigMap`
  - 颜色工具：`parseHexColor`、`rgbToHex`、`normalizeColor`、`mixColors`、`lightenColor`、`darkenColor`、`alphaOf`、`luminance`、`Rgb`/`Rgba`
- 校验：`src/engine/schemas.ts`（画布/颜色/seed 共享 schema）、各生成器自己的 `schema.ts`。
- 种子随机：`src/engine/random.ts`
  - `createRandom(seed)`（Murmur3 哈希 + mulberry32）→ `next/float/int/bool/pick/shuffle`。
  - 引擎内随机流按 `${id}:${seed}:${style}` 派生，保证风格与种子隔离。
  - 元素 id 通过 `seedSuffix` 从 `${seed}:${style}:${generator}` 派生（如 `blob-grain-...`）。
- 路径工具：`src/engine/spline.ts`（Catmull-Rom → cubic Bézier 闭合/开放路径）、`src/engine/svg.ts`（转义、数字格式化、SVG 文档壳）。
- 旧合法输出不变量见 `README.md` 与 `src/engine/__tests__/helpers.ts`（`findXmlProblems` / `expectValidSvg` / `pathPoints`）。

### 5.2 风格系统（Task 5 新增）

- `src/engine/styles.ts`
  - `STYLE_IDS = ["minimal","vibrant","futuristic","organic","retro","luxury"] as const`
  - `STYLE_INFO`：每个风格有 `id / name / tagline / description / swatches(3)`。
  - `DEFAULT_ENGINE_STYLE = "minimal"`：**引擎 schema 默认值**，用于兼容旧输出与旧测试。
  - `STYLES`、`getStyleInfo()`。
- `src/engine/color.ts`：解析 `#rgb/#rgba/#rrggbb/#rrggbbaa`，混合、提亮、压暗、透明度、亮度。
- `src/engine/style-kit.ts`：无随机数的 SVG 构建块，供生成器复用。
  - `linearGradientDef` / `radialGradientDef` / `stopsMarkup`
  - `backgroundRect`
  - `blurFilterDef`、`glowFilterDef`、`textureFilterDef`（`feTurbulence + feColorMatrix + feComponentTransfer + feComposite(operator="in", in2="SourceAlpha") + feMerge` 颗粒滤镜）
  - `clipPathDef`、`sparklePath`、`filterSeed`
- `src/engine/presets.ts`
  - `STYLE_PRESETS: { blob, wave, gradient, pattern } × { minimal, vibrant, futuristic, organic, retro, luxury }`，共 24 套，**不含 `seed`**（类型 `PresetConfigMap` / `PresetConfig`）。
  - `getStylePreset(id, style)`：返回独立深拷贝。
  - `STYLE_PALETTE_POOLS`：每风格 8 色调色板池，供编辑器 Randomize 与调色板使用。
  - `STYLE_BACKGROUNDS`：每风格默认背景色。
  - 配色方向：Minimal 暖白/墨灰；Vibrant 紫蓝珊瑚/浅紫底；Futuristic 深蓝黑 + 青紫霓虹；Organic 米色 + 绿/陶土；Retro 暖黄纸色 + 橙/青/墨；Luxury 近黑 + 金属金/香槟/祖母绿/酒红。

### 5.3 四个生成器与风格化

每个生成器目录为 `schema.ts + generator.ts + index.ts`；`schema` 都有 `style: styleSchema.default("minimal")`。

| 生成器       | 可配置项                                                                                                            | 风格化要点（`style` 分派）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Blob**     | `complexity` 3–16、`contrast` 0–1、`scale` 0.2–1、`colors` 1–4、`texture` boolean（默认 false）、`style`            | `layerPath()` 近均匀角度 + 2/3/5 谐波调制 + Catmull-Rom 闭合曲线生成有机轮廓；Minimal 单路径/多色才用线性渐变（保留旧结构）；Vibrant 光晕底、强调层、模糊投影、白描边、高光、虚线环、点、星芒；Futuristic 深底网格、轨道、发光滤镜、内轮廓、扫描线；Organic 水彩径向洗染、多层轮廓、叶脉线、种子点；Retro 斜纹/波点 pattern、条纹太阳（clipPath + pattern）、偏移阴影、粗墨线 `#27221f`、星芒；Luxury 金晕、金属渐变描边、衬底、投影、虚线环、金粉、星芒。可选颗粒纹理包裹整组。                                                         |
| **Wave**     | `amplitude`、`frequency`、`layers` 1–6、`colors`、`style`                                                           | `sampleLayers()` 用 `0.7*sin(a+pA) + 0.22*sin(2a+pB) + 0.08*sin(3a+pC)` 乘每层幅度系数；每层为 `WaveLayer`（curve / crest / closed / progress 等）。Minimal 每层扁平 path 无 defs；Vibrant 径向光球、模糊、每层纵向渐变 path + `<use>` 发光副本 + 顶部高光、圆点/空心圈/星芒；Futuristic 网格、地平线渐变、星空、行星 + 光环、虚线偏移、扫描线；Organic 洗染、模糊椭圆、半透明渐变、叶形装饰、花粉、颗粒；Retro 波点、条纹太阳、墨线 `#241f1c`、墨影、云线、高光、星芒；Luxury 金晕、金属渐变、双金线、金粉、星芒。                      |
| **Gradient** | `type` linear/radial、`angle` 0–360°（0° = 左→右）、`stops` 2–8 且 offset 严格递增、`cx/cy/radius`（径向）、`style` | `linearEndpoints()` 保留旧几何行为；主渐变用 userSpaceOnUse 绝对坐标。Minimal 单主渐变定义 + 全屏 rect（保留 `gradient-fill-` id 前缀与旧结构）；Vibrant 基础 rect + 5 个模糊大色斑（轻量 mesh）+ 玻璃环/白点 + 颗粒；Futuristic 主渐变 + 5 层径向 mesh 光斑 + 暗角 + 网格 + 发光核心环/虚线轨道 + 星点 + 扫描线；Organic 径向洗染 + 流动曲线 + 柔化 + 颗粒；Retro 波点 + 条纹太阳 + 四条色带 + 星芒 + 颗粒；Luxury 金色高光 + 暗角 + 斜向光泽 + Art-deco 放射细线 + 双线内嵌金框 + 金粉 + 星芒。                                        |
| **Pattern**  | `shape`（circle/square/triangle/diamond/hexagon）、`spacing`、`density` 0.1–1、`rotation` 0–360°、`colors`、`style` | 2×2 单元 tile，无缝平铺。Minimal 每格纯色随机 shape（保持旧结构：4 shapes/cell、无额外装饰、rotation=0 无 transform、密度半径公式）；Vibrant 白纱、对角细线、渐变 shape + 描边、旋转点缀 + 径向高光/颗粒；Futuristic 十字准线、HUD 虚线环、发光 shape、角标、外部网格/扫描线/暗角/HUD 括号/星点；Organic 白纱、藤蔓曲线、径向渐变 shape、种子点、水彩洗染 + 颗粒；Retro 斜纹带、墨色偏移阴影、粗墨线 shape、星芒、波点 + 颗粒；Luxury 对角金线、外圈细金线、金属渐变 shape、内层线框、旋转小菱形金点、暗角/金晕、双线金框、金粉 + 颗粒。 |

各生成器标题仍为 `SVG Studio ${Name} — seed ${seed}`；具体实现见各 `generator.ts`。

---

## 6. 编辑器层

### 6.1 数据层 `src/lib/editor/config.ts`

- `DEFAULT_STYLE: StyleId = "vibrant"`（编辑器默认风格；与引擎默认 `minimal` 不同）。
- `DEFAULT_SEED = "svg-studio"`。
- `CANVAS_MIN = 16`、`CANVAS_MAX = 4096`、`CANVAS_PRESETS`（landscape 1200×800、square 1200×1200、portrait 800×1200、social 1200×630、story 1080×1920）。
- `EDITOR_PALETTE`：原 Studio 强调色 + 全部 `STYLE_PALETTE_POOLS` 去重；前两个元素用字面量元组固定（因 `noUncheckedIndexedAccess`，`EDITOR_PALETTE[0]` 类型需为 `string`；不要改回普通 `string[]` + 强转元组，之前会触发 TS2352）。
- `DEFAULT_CONFIGS`：四个生成器各自 `{ ...getStylePreset(id, "vibrant"), seed: "svg-studio" }`。
- 关键函数：
  - `createDefaultConfig(id, style = DEFAULT_STYLE)`：返回该风格的独立默认配置。
  - `applyStylePreset(id, style, current)`：套用目标风格 preset，**保留当前 `width`/`height`/`seed`**，经 Zod `safeParse` 校验；失败返回 `null`。
  - `parseGeneratorConfig(id, input)`：Zod 校验入口。
  - `createSeed(length = 6)`：crypto 随机（降级 Math.random）。
  - `pickUnusedColor(colors)`、`randomizeConfig(id, current, seed?)`：
    - 保留 `current.style`、宽高、background；
    - 颜色从 `STYLE_PALETTE_POOLS[current.style]` 抽取；
    - 参数范围：blob complexity 4–10 / contrast 0.3–0.86 / scale 0.58–0.94；wave layers 2–5 / frequency 1–4.5 / amplitude 随高度；gradient 随机 type/angle/stops；pattern spacing 9–19×4 / density 0.35–0.85 / rotation 15° 步进；
    - 同 `seed` 结果确定。

### 6.2 Store `src/store/editor-store.ts`

`useEditorStore` 字段：

- `configs: { blob, wave, gradient, pattern }`（各自独立 slice）
- `updateConfig(id, patch)`：合并 patch 后经 Zod 校验；失败返回原 state。
- `setStyle(id, style)`：调用 `applyStylePreset(id, style, current)`，保留画布与 seed。
- `randomize(id)`：`randomizeConfig(id, current)`（保留当前风格）。
- `reset(id)`：`createDefaultConfig(id, current.style)`（恢复当前风格默认，不是初始风格）。
- `resetAll()`：回到初始 vibrant 默认配置。
- 每个 slice 所有修改都经各自生成器 schema，非法输入不会进 store。

### 6.3 编辑器 UI

- `src/components/editor/generator-editor.tsx`（client component）
  - 通过 `useEditorStore` 读取当前 config；`useMemo` 调用 `generateSvg(id, config)` 实时生成。
  - 布局：左侧预览区（`data-testid="generator-preview"` 内 `dangerouslySetInnerHTML` SVG，注意引擎已做 XML 转义）+ 源码卡（`data-testid="svg-output"`）+ Copy SVG / Download 按钮；右侧 Controls 卡。
  - 顶部操作：Randomize（`Dices`）、Reset（`RotateCcw`）。
  - 预览下方 badges：当前风格名（`getStyleInfo(config.style).name`）、`width × height`、`seed`。
  - Controls 顺序：`StylePicker` → Separator → `CanvasControls` → 生成器专用 controls。
  - 文件名 `${id}-${safeFileSeed(seed)}.svg`；复制支持 `navigator.clipboard` 和 fallback `execCommand`。
- `src/components/editor/style-picker.tsx`（Task 5 新增）
  - `ControlSection title="Style"`，`role="group" aria-label="Style"` 内 3 列网格 6 个按钮；按钮 `aria-pressed`、标题/描述来自 `STYLES`；点击调用 `setStyle(generatorId, style)`；下方显示当前风格 description、右上角风格名。
  - 测试用 `screen.getByRole("group", { name: "Style" })` 与按钮无障碍名 `Minimal`/`Vibrant`/… 定位。
- `src/components/editor/blob-controls.tsx`：颜色列表、Complexity/Contrast/Scale 滑块，外加 **Finish → Grain texture** 开关（`Switch`，`aria-labelledby="blob-texture-label"`）。
- 其余专用 controls 保留原有控制项（Wave：Amplitude/Frequency/Layers；Gradient：type 分段、Angle、stops 列表与位置/颜色、径向 cx/cy/radius；Pattern：shape picker、Spacing/Density/Rotation、颜色列表）。
- 共享控件位于 `controls.tsx`：`RangeControl`、`NumberField`、`SegmentedControl`、`Switch`、`ColorField`、`ColorListControl`、`ShapePicker`、`ControlSection` 等；数值输入采用本地草稿，blur 时 clamp 并提交。

---

## 7. Showcase 页面（Task 5 新增）

- 数据层 `src/lib/showcase.ts`：
  - `SHOWCASE_SEEDS = ["lumen", "orbit", "tide"] as const`
  - `buildShowcaseCard(generator, style, seeds)`：对每个 seed 以 `{ ...getStylePreset(generator, style), seed }` 调 `generateSvg`，返回卡片元数据、3 色 swatches、previews。
  - `buildShowcase(seeds?)`：4 个生成器 section，每 section 6 个 style card。
- 页面 `src/app/showcase/page.tsx`（Server Component，静态预渲染）：
  - `PageHeader`（标题 “Art-directed, out of the box”，badge “24 curated presets”，描述、按钮 “Open a generator”），页头下方 `StyleGuide` 展示 6 风格色板与 tagline。
  - 每个生成器一个 `<section id={generator}>`（blob/wave/gradient/pattern 锚点），标题/编号/描述 + “Open generator” 链接；`lg:grid-cols-2 2xl:grid-cols-3` 卡片网格。
  - 每张卡片：1 张主预览（aspect 3:2，seed badge）+ 2 张小预览 + 风格名/tagline/描述/swatches + “3 seeds” badge + “Customise” 链接回 `/generators/{id}`。
  - 全部 72 张 SVG 直接内联在 HTML 中（`dangerouslySetInnerHTML`）；当前 `out/showcase/index.html` ≈ 1.1 MB，gzip ≈ 185 KB。若未来要减重可改为缩略种子数量、客户端懒加载或外置 SVG 资源（目前未做，属于已知取舍）。
  - 不手写示例图，全部由引擎 + 预设实时生成，因此也充当视觉回归页。
- 导航接入：
  - `src/config/navigation.ts`：Explore 下拉新增 `{ label: "Showcase", href: "/showcase", description: "Every generator in six styles" }`；Footer Product 新增 `{ label: "Showcase", href: "/showcase" }`。
  - `src/app/sitemap.ts`：staticRoutes 加入 `/showcase`，priority 0.8。
  - `src/app/generators/page.tsx` 已显示 `${availableCount} available`（4 available）。

---

## 8. 测试体系与最近验证记录

### 8.1 测试文件（14 个文件，241 项，全部通过）

引擎层 9 个文件 152 项：

- `src/engine/__tests__/engine.test.ts`（29）
- `src/engine/__tests__/validation.test.ts`（29）
- `src/engine/__tests__/styles.test.ts`（25，Task 5 新增）
- `src/engine/__tests__/pattern.test.ts`（13）
- `src/engine/__tests__/random.test.ts`（12）
- `src/engine/__tests__/blob.test.ts`（11）
- `src/engine/__tests__/gradient.test.ts`（11）
- `src/engine/__tests__/wave.test.ts`（11）
- `src/engine/__tests__/svg.test.ts`（11）
- 辅助：`src/engine/__tests__/helpers.ts`（`findXmlProblems`、`expectValidSvg`、`pathNumbers`、`pathPoints`）

编辑器 / store / Showcase 5 个文件 89 项：

- `src/lib/editor/__tests__/config.test.ts`（29）
- `src/lib/editor/__tests__/style-presets.test.ts`（18，Task 5 新增）
- `src/components/editor/__tests__/generator-editor.test.tsx`（28；jsdom，文件首行 `// @vitest-environment jsdom` + `@testing-library/jest-dom/vitest`）
- `src/store/__tests__/editor-store.test.ts`（10）
- `src/lib/__tests__/showcase.test.ts`（4）

Task 5 新增测试覆盖：

- 6 风格元数据完整唯一、24 套 preset 全部 schema-valid、每生成器内 preset 互异；
- 每生成器 × 风格输出合法/确定、同 seed 不同风格输出不同、各风格元素 id 命名空间隔离且所有 `url(#…)` 引用可解析；
- Blob `texture` 开关添加 `feTurbulence` 颗粒；
- Gradient/Wave 风格化 paint server / 滤镜期望；
- 引擎省略 `style` 默认 `minimal`；Blob 默认 `texture: false`；
- `DEFAULT_STYLE = "vibrant"`、`createDefaultConfig` 独立副本、`EDITOR_PALETTE` 覆盖所有风格池；
- `applyStylePreset` 保留宽高与 seed、恢复参数；
- `randomizeConfig` 保留风格并从该风格池取色；
- store 的 `setStyle` / `reset` / `randomize` / `resetAll` 行为；
- Showcase 数据覆盖 4×6、每卡 3 例均合法且确定；
- UI 风格选择器切换（保留宽高/seed、`aria-pressed`、输出同步）、Randomize 保留风格、Reset 恢复当前风格 preset、Blob Grain texture 开关。

### 8.2 最近一次验证（2026-12-26 00:37 左右）

- `pnpm check`：通过（`tsc --noEmit`、ESLint、Prettier check、Vitest 14 files / 241 tests passed）。
- `pnpm build`：通过（Next 16.5.3 静态导出 31 个页面，包含 `/showcase`）。
- `pnpm export:offline`：通过，`offline/` 生成并完成 28 个 HTML 相对化。
- 浏览器 QA（Python Playwright + `/usr/bin/chromium`，本地 `http.server` 预览 `out/`）：
  - 桌面 1440×1000 与移动 390×844：`/showcase/`、四个编辑器均无横向溢出（`scrollWidth - clientWidth = 0`），无 console error / pageerror。
  - 生成并人工查看了 24 张“生成器 × 风格”编辑器预览截图（4 张对比 sheet）与 showcase 页面截图；视觉正常。
  - 在线重新发布并验证：`/showcase/` 200、`/generators/blob/` 200，首页含 `/showcase/` 链接。
- 注意：验证用本地静态服务器已关闭；QA 截图与脚本在 `/root/.codebuddy/artifact/2f8a7d30-9c21-4f0b-1da5-cb19f7766000/`（会话临时产物，非项目源码）。

---

## 9. 常用命令与发布流程

在 `/workspace/svg-studio` 下：

```bash
pnpm install          # 安装依赖（只用 pnpm）
pnpm dev              # 本地开发 http://localhost:3000
pnpm typecheck        # next typegen && tsc --noEmit
pnpm lint             # eslint .
pnpm lint:fix
pnpm format           # prettier --write .
pnpm format:check
pnpm test             # vitest run（241 tests）
pnpm test:watch
pnpm check            # typegen + tsc + eslint + prettier --check + vitest
pnpm build            # 静态导出到 out/
pnpm start            # 用 scripts/serve-static.mjs 预览 out/
pnpm export:offline   # next build + scripts/make-offline.mjs → offline/（file:// 相对路径）
```

注意：`pnpm check` 中 Prettier 是 `--check`，改完文件先 `pnpm format` 再 check。

### 刷新离线 zip

离线 zip 的内容必须是 `offline/` 目录**内部**（根下有 `index.html`，不要多包一层 `offline/`）：

```bash
cd /workspace/svg-studio/offline
rm -f /workspace/svg-studio-static.zip
zip -r -q /workspace/svg-studio-static.zip .
# 验证：unzip -l /workspace/svg-studio-static.zip | head
```

（`rm` 仅针对待重新生成的交付物 zip，不是用户源文件。）

### 发布到在线

```bash
cd /workspace/svg-studio
pnpm build
node /root/.codebuddy/skills/sites/scripts/publish.js \
  --dir /workspace/svg-studio/out --language static
```

- 发布脚本返回 `{"shareLink":"https://a312ec934a6473a83.app.workbuddy.host/?sharecode=FZA5YIEIYZ","verified":true}`。
- 该链接带 sharecode；访问子页可直接拼接查询串，例如 `/showcase/?sharecode=FZA5YIEIYZ`。
- 发布后交付时通常同时提供：在线链接 + `/workspace/svg-studio-static.zip`，最终调用 `present_files`。

### 浏览器 QA 常用方式

- 用 Python Playwright（已安装）+ `/usr/bin/chromium`（启动参数 `--no-sandbox`）。
- 静态 `out/` 可用 `python3 -m http.server 4173 -d out` 在后台预览，但注意验证后停掉；页面路径带尾部斜杠（`trailingSlash: true`）。
- QA 至少检查：`scrollWidth - clientWidth`、console error / pageerror、桌面 1440 与移动 390 视口、`/showcase` 以及四个编辑器的风格切换预览（`[data-testid="generator-preview"]`）。

---

## 10. 当前状态 / 未完成与候选后续

### 已完成且有测试/验证

- 首页、生成器索引、四个生成器编辑器、风格系统与 24 套预设、Showcase、离线包、在线发布。
- 所有 31 个静态路由可构建（其中 `/generators/[slug]` 的 available 为 blob/gradient/pattern/wave；planned 生成器仍为占位：grid/icon/chart/illustration；其余模板、gallery、pricing、docs、blog、guides、faq、about、contact、brand、changelog、legal 页面均为早期占位）。
- 本次交接时没有待修复错误，也没有未提交的半成品改动。

### 尚未做 / 可考虑（并非已批准范围，新对话需先确认）

- 其余生成器（Grid & Dots、Icon Set Builder、Chart Primitives、Abstract Shapes）的引擎与编辑器。
- 真正的 Templates / Gallery / Docs / Pricing 等功能页（目前占位）。
- 分享 URL / 从链接恢复配置、导出 PNG/CSS/React 组件等已有 README “plannedFeatures” 提及的方向。
- Showcase 体积优化（如 72 张内联 SVG 的 1.1 MB HTML / 185 KB gzip 若成为问题）。
- 深色模式（当前设计明确 light-only，README 已说明）。

---

## 11. 已知坑与编辑注意事项

1. **风格默认值分层**：引擎 schema 默认 `style: "minimal"`，编辑器默认 `DEFAULT_STYLE: "vibrant"`。改引擎默认会破坏旧引擎测试和旧配置渲染；若要改编辑器默认，只改 `src/lib/editor/config.ts`，并同步检查 `DEFAULT_CONFIGS`、store 测试与 UI 测试。
2. **`EDITOR_PALETTE` 下标类型**：文件里现在是 `const PALETTE_EXTRA = ...; export const EDITOR_PALETTE = ["#7c3aed", "#2f6bff", ...PALETTE_EXTRA] as const;`。不要改回 `string[] as readonly [string, string, ...string[]]`（会报 TS2352）；`pickUnusedColor` 与测试依赖 `[0]`/`[1]` 为 `string`。
3. **旧测试细节依赖**：
   - Minimal 风格保留旧几何/结构（Blob 单 path、Wave 每层扁平 path、Gradient 单定义 + 全屏 rect + `gradient-fill-` 前缀、Pattern 4 shape/cell 与旋转 0 无 transform 等）。
   - `wave.test.ts` 依赖 `amplitude=0` 时曲线退化为与 seed 无关的直线。
   - `generator-editor.test.tsx` 的 wave/pattern/渐变断言依赖编辑器默认 `vibrant` 下的 `path` 数量、`circle` 数量、`linearGradient`/`radialGradient` 等结构；改动默认风格或渲染结构时先跑全量测试。
4. **新增路由**：`typedRoutes` 开启，新页面需要存在后才能被 `AppLink` 类型检查；`AppLink` 内部已统一 `href as Route`。
5. **`next typecheck` 前先 typegen**：脚本已带 `next typegen`，不要绕过脚本直接 `tsc`。
6. **UI 文案/无障碍**：StylePicker 按钮无障碍名是风格名（`Minimal`、`Vibrant`、…），Blob 纹理开关是 `role="switch"` + `aria-labelledby="blob-texture-label"`（名称 “Grain texture”）。
7. **生成引擎纯净性**：`src/engine` 不要引入 React/Next/浏览器 API、不要用 `Math.random`/`Date.now`；需要随机一律走 `createRandom(seed)`；需要唯一输出 id 一律用 `seedSuffix`/风格后缀机制。
8. **Showcase 生成 72 张 SVG**：构建时同步渲染，单测 `showcase.test.ts` 会重复生成多次；新增风格或修改预设时注意测试耗时仍在可接受范围（当前整套测试约 2–3 秒）。
9. **不要提交 `out/`、`offline/`、`.next/` 之外多余临时脚本到 `src/`**；项目没有把 QA 脚本放进仓库（脚本在 artifact 目录）。改完交付前先删临时文件/确认只留交付物。
10. **交接文档自身不在构建路径**（`HANDOFF.md` 位于项目根，非 `src`）；不影响 Next 构建与 Prettier（若 `pnpm format` 会格式化 md，属正常）。

---

## 12. 关键文件快速索引

| 想看什么                          | 文件                                                                         |
| --------------------------------- | ---------------------------------------------------------------------------- |
| 整体说明、设计 tokens、命令       | `README.md`                                                                  |
| 引擎公共 API / 导出               | `src/engine/index.ts`                                                        |
| 类型与生成器契约                  | `src/engine/types.ts`                                                        |
| 6 风格定义与元数据                | `src/engine/styles.ts`                                                       |
| 24 套预设 / 配色池                | `src/engine/presets.ts`                                                      |
| 共享 SVG 渐变/滤镜/纹理           | `src/engine/style-kit.ts`                                                    |
| 颜色工具                          | `src/engine/color.ts`                                                        |
| 种子随机                          | `src/engine/random.ts`                                                       |
| Blob 渲染                         | `src/engine/blob/generator.ts` + `schema.ts`                                 |
| Wave 渲染                         | `src/engine/wave/generator.ts` + `schema.ts`                                 |
| Gradient 渲染                     | `src/engine/gradient/generator.ts` + `schema.ts`                             |
| Pattern 渲染                      | `src/engine/pattern/generator.ts` + `schema.ts`                              |
| 编辑器默认值 / 风格切换 / 随机化  | `src/lib/editor/config.ts`                                                   |
| 编辑器 store                      | `src/store/editor-store.ts`                                                  |
| 编辑器外壳                        | `src/components/editor/generator-editor.tsx`                                 |
| 风格选择器                        | `src/components/editor/style-picker.tsx`                                     |
| Blob 纹理开关                     | `src/components/editor/blob-controls.tsx`                                    |
| Showcase 数据 / 页面              | `src/lib/showcase.ts`、`src/app/showcase/page.tsx`                           |
| 导航 / sitemap / 生成器注册表     | `src/config/navigation.ts`、`src/app/sitemap.ts`、`src/config/generators.ts` |
| 测试辅助（SVG 合法性与 XML 检查） | `src/engine/__tests__/helpers.ts`                                            |
| 离线脚本 / 静态服务器             | `scripts/make-offline.mjs`、`scripts/serve-static.mjs`                       |

---

_如新对话需要继续视觉迭代：优先看 `/showcase` 与 24 张编辑器预览截图，再对照 `presets.ts` 与各 `generator.ts` 的风格分支调整；每次改动后跑 `pnpm check`、`pnpm build`，再按第 9 节刷新离线包并发布。_
