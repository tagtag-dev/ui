# 设计令牌（Design Tokens）

TAGTAG UI 的视觉参数全部收敛为运行时 CSS 变量：组件的 Tailwind 类只消费**语义 token**，
主题引擎在运行时写入色阶与语义值，宿主无需重新构建即可切换预设、主色、中性色、圆角与字号。

## 1. 分层与来源

| 层             | 载体                                                                      | 说明                                                                                |
| -------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 基础色板       | `packages/core/src/theme/palettes.ts`                                     | Tailwind OKLCH 11 档色板 + 预设自带色板 + 由任意品牌色 seed 生成的 11 档            |
| 预设           | `packages/core/src/theme/presets.ts`                                      | `PRESETS`（核心 4 套）与 `GALLERY_PRESETS`（主题库 9 套），含中性骨架 `BASE_TOKENS` |
| 选项与预设数据 | `packages/core/src/theme/options.ts`                                      | 圆角、字号、密度、字体族档位，侧栏背景预设（`SIDEBAR_PRESETS`，颜色唯一来源）       |
| 运行时引擎     | `packages/core/src/theme/engine.ts`                                       | `buildThemeCss()` 生成未分层样式表写入 `<style id="tagtag-theme">`                  |
| 首屏缓存       | `packages/core/src/theme/boot-cache.ts` + `packages/ui/src/theme-boot.ts` | 持久化已生成的主题 CSS，首帧直接注入，避免自定义品牌色闪默认主题                    |
| 静态令牌层     | `packages/ui/src/styles/main.css`                                         | `@theme` 排版坡道、层次、动效、层级尺度与基础层规则                                 |
| 文档数据       | 本文件 + 文档站「主题与令牌」页                                           | 全量 token 参考                                                                     |

> 组件禁止写死颜色与任意像素字号：颜色只用 `bg-*` / `text-*` / `border-*` 语义类、`primary-*` /
> `neutral-*` 等主题色阶或 `--ui-*` 变量（原生色板 `white` / `black` / `slate` / `gray` … 已禁用）；
> 小字号只用 `text-10` … `text-15`、展示标题只用 `text-display-*`，否则字号偏好不生效。
> `pnpm check:tokens`（已串入 `pnpm check`）会拦截像素 / rem 任意字号、原生色板类、裸 `rounded`、
> 裸阴影、任意圆角 / 阴影 / 时长 / 缓动 / 层级、`shadow-inner`（改用 `shadow-well`）、任意数字时长与
> 数字层级（`z-30+`）、`ease-*` 原生缓动名、`transition-all`、硬编码十六进制颜色、绕过语义变量的
> 任意色阶与颜色函数（`var()` / `rgb()` / `hsl()` / `oklch()` 等）写法、语义色任意透明度
> （如 `bg-primary/[0.04]`）、带透明度的语义文字、超过 10% 的同色浅底叠同色文字、Tailwind 默认
> `shadow-md/lg/xl/2xl`、旧版 `bg-gradient-to-*` 以及组件内 `focus:outline` /
> `focus-visible:outline|ring`（含 `focus-visible:before:*` 伪元素形态）覆写等；扫描范围覆盖全部组件库、
> 示例应用与 CLI 模板（CSS 令牌源文件除外，它本身就是原始值定义处）。
> 集中式主题覆写文件 `packages/ui/src/theme-overrides.ts` 及其断言单测仅对「焦点环覆写」单条规则豁免，其余规则照常生效。

## 2. 颜色令牌

### 2.1 Nuxt UI 语义 token（组件主用）

`bg-default` / `bg-muted` / `bg-elevated` / `bg-accented`、`text-highlighted` / `text` /
`text-toned` / `text-muted` / `text-dimmed` / `text-inverted`、`border-default` / `border-muted` /
`border-accented` / `border-inverted`、`bg-primary` / `text-primary` / `border-primary`，以及
状态色 `success` / `warning` / `info` / `error`（含 `subtle` / `soft` / `solid` 组合）。

主题引擎重写它们的底层变量：

- `--ui-color-primary-50…950`、`--ui-color-neutral-50…950`（由预设 / 主色 / 中性色生成）
- `--ui-color-success/info/warning/error-50…950`（内置 green / blue / yellow / red 色阶）
- `--ui-primary` 与 `--ui-success/info/warning/error`（全部按对比度自动选档，见 §3）
- `--ui-bg`、`--ui-bg-muted`、`--ui-bg-elevated`、`--ui-bg-accented`、`--ui-border*`、
  `--ui-text-highlighted`、`--ui-text-inverted`、`--ui-bg-inverted`、`--ui-border-inverted`、
  `--ui-sidebar-bg`（来自 `BASE_TOKENS` / 预设覆盖）

状态色不再在 `main.css` 手写档位：引擎把 4 组状态色阶写入首屏 CSS，并按同一套对比度规则给出
`--ui-success/info/warning/error`（含同色 10% 浅底校验），所以 `text-success` / `bg-error` 等
Nuxt UI 工具类天然跟随；`main.css` 只负责 `--ui-text-muted` / `--ui-text-dimmed` 的 AA 修正与
高对比度偏好增强。

### 2.2 TagTag 派生别名

| Token                                                                                                                              | 值 / 来源                                                                        | 用途                                                                       |
| ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `--ui-canvas`（`bg-canvas`）                                                                                                       | 亮：`mix(--ui-bg-muted 55%, --ui-bg)`；暗：`mix(neutral-950 72%, --ui-bg-muted)` | 外壳画布底色                                                               |
| `--ui-sidebar-bg`                                                                                                                  | 默认 `--ui-bg`，可被预设覆盖                                                     | 侧栏与外壳底色                                                             |
| `--accent-h` / `--accent-ink-l` / `--accent-ink-c` / `--accent-soft-l` / `--accent-soft-c` / `--accent-ring-l` / `--accent-ring-c` | `.accent-tile` 消费                                                              | 应用图标色块：按模块色相生成柔和底 + 主色字 + 细描边，明暗参数集中在变量里 |

### 2.3 图表系列色

`Chart` 通过 `readChartTokens()` 读取 `--ui-chart-1…8`（Nuxt UI 主题色带，`--ui-chart-1`
即 `--ui-primary`），再叠加语义色 `primary/secondary/success/info/warning/error/neutral`，
最后才回落到静态兜底色板；换预设 / 主色时图表随之变化。

## 3. 主色 / 状态色对比度自动选档

`resolveContrastShade(palette, mode)` 用 OKLCH → 线性 sRGB 的相对亮度实算 WCAG 对比度：

- **表面集合**：选档不假设白底 / 纯黑底，而是从 `BASE_TOKENS` 与全部内置预设的 `--ui-bg`、
  `--ui-bg-elevated` 实时汇总表面色。亮色最严苛的是 ocean 的 `#f5f5f7`，暗色最严苛的是 ocean
  提升层的 `#242426`；新增预设会自动纳入判定。
- **亮色**：从 600 起向更深档位查找，要求实心色块上的浅色字（`#fafafa`）、所有预设页面 / 卡片
  表面上的语义色文字，以及**同色 10% 浅底上的语义色文字**都 ≥ 4.5:1。10% 浅底按
  `color-mix(in oklab, color 10%, transparent)` 的真实行为做 sRGB 通道 alpha 合成（再转线性计算
  亮度），不能用线性亮度插值近似。实际档位：orange / amber / yellow / lime / green / emerald /
  teal / cyan 落到 800，red / sky / blue / purple / fuchsia / pink / rose 落到 700，indigo / violet
  保持 600；自定义 hex / oklch 品牌色走同一套判定。
- **暗色**：保持 400 的观感，要求所有预设表面（含 `#242426` 提升层）上的文字、实心底配深色字
  （`#09090b`）以及同色 10% 浅底都 ≥ 4.5:1，不足则逐档提亮；因此 indigo 落到 300，其余内置色板
  维持 400。
- 状态角色 `success/info/warning/error` 分别映射 `STATUS_PALETTES`（green / blue / yellow / red），
  与主色共用同一选档函数；纯黑主色（`black`）不走色阶：亮色 `--ui-primary: black`，暗色 `white`。
- 色点「浅色系」判定（`isLightPalette`）同样按亮度实算：白色前景在色点 500 档不足 3:1 即需要深色前景。
- **保证边界**：4.5:1 只覆盖页面 / 卡片 / 提升层表面、实心语义底色配反色文字，以及**不超过 10%**
  的同色浅底（`bg-<role>/10`）配同色文字。更深的同色浅底（`/15`、`/20`、`/[0.12]`）、
  `bg-accented` 等其它表面与带透明度的语义文字（`text-primary/80`）都不在保证范围内：
  语义文字保持实色，需要更强强调时用 `border` / `ring`，悬停用同色 10% 浅底或下划线，
  这些写法由 `check:tokens` 拦截。

## 4. 排版坡道（`@theme`）

所有档位均乘 `--ui-font-scale`（由字号偏好写入，默认 1）。间距 / 尺寸 / 圆角不参与缩放。

| 类                      | 基准值            | 行高          | 典型用途                     |
| ----------------------- | ----------------- | ------------- | ---------------------------- |
| `text-10`               | 10px              | 1.4           | 角标、极小注记               |
| `text-11`               | 11px              | 1.45          | 辅助说明、时间戳             |
| `text-12`               | 12px              | 1.5           | 标签、分组标题               |
| `text-13`               | 13px              | 1.5           | 紧凑控件文字、文档标签       |
| `text-15`               | 15px              | 1.55          | 舒适段落、导语               |
| `text-xs` … `text-4xl`  | 0.75rem … 2.25rem | Tailwind 默认 | 正文与标题                   |
| `text-5xl` … `text-9xl` | 3rem … 8rem       | 1             | 超大展示字（已纳入字号缩放） |
| `text-display-xs`       | 1.75rem           | 1.2           | 门户 / 登录大标题小屏        |
| `text-display-sm`       | 2rem              | 1.15          | 登录侧栏标题                 |
| `text-display`          | 2.5rem            | 1.12          | 中屏展示标题                 |
| `text-display-lg`       | 2.75rem           | 1.1           | 宽屏展示标题                 |
| `text-display-xl`       | 3.25rem           | 1.08          | 大屏展示标题                 |
| `text-display-2xl`      | 4rem              | 1.05          | 超宽屏展示标题               |

展示标题与 `text-5xl` … `text-9xl` 同样乘 `--ui-font-scale`，所有 `text-[Npx]` / `text-[Nrem]`
任意字号已清零并由 `check:tokens` 拦截（`em` 相对字号保留）。

历史上的 `text-9` 与 `text-10` 都指向 11px（重复别名），现已删除：11px 统一用 `text-11`，
`text-10` 重新定义为 10px。全仓 40 个文件共 186 处 `text-[Npx]` 已清零，全部改走上述档位；
同时把旧的 451 处 `text-9` / `text-10` / `text-11` 统一为按基准像素命名的新类名。
字号偏好档位：13 / 14 / 15 / 16px，默认 14px（`BASE_BODY_FONT_SIZE`，`DEFAULT_FONT_SIZE` 与之同源）。

### 4.1 密度与字体族

| 维度   | 选项                                                   | 机制                                                                                 |
| ------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| 密度   | `compact` / `default` / `comfortable`（0.9 / 1 / 1.1） | `--ui-density` 缩放 `@theme` 的 `--spacing`，Tailwind v4 的间距 / 尺寸工具类整体跟随 |
| 字体族 | `sans` / `serif` / `mono`                              | `html[data-font]` 切换 `--ui-font-sans`，经 `--font-sans` 注入全局字体族             |

两者均由 `useThemeStore` 持久化并写入首屏缓存；字号只缩放 `--text-*`，密度只缩放间距，互不影响。
可精确映射为间距单位的尺寸统一用 v4 动态类（如 `max-w-400`、`size-152`、`w-88`），跟随密度；
固定像素描边（`w-[2px]`）与 `calc()` / `min()` 表达式保留任意值写法。

## 5. 圆角

`--ui-radius`：0（直角）/ 0.25rem（紧凑）/ 0.375rem（默认）/ 0.5rem（柔和），由 `RADIUS_OPTIONS`
定义并经预设默认值带出。组件圆角统一使用 `rounded-sm` / `rounded-md` / `rounded-lg` 等 scale 类
（Nuxt UI 的 `--radius-*` 基于 `--ui-radius` 派生）；裸 `rounded` 已清零并由 `check:tokens` 拦截。

## 6. 层级（z-index）

| Token          | 值  | 语义类       | 用途                         |
| -------------- | --- | ------------ | ---------------------------- |
| `--z-base`     | 0   | `z-base`     | 基准层                       |
| `--z-sticky`   | 10  | `z-sticky`   | 吸顶顶栏、侧栏拖拽把手       |
| `--z-dropdown` | 30  | `z-dropdown` | 下拉、浮层菜单               |
| `--z-overlay`  | 40  | `z-overlay`  | 局部遮罩、移动侧栏抽屉       |
| `--z-modal`    | 60  | `z-modal`    | 弹窗、全屏覆盖层、弹层兜底   |
| `--z-toast`    | 80  | `z-toast`    | 全局提示、路由进度、引导遮罩 |
| `--z-tooltip`  | 120 | `z-tooltip`  | 气泡提示、通知堆栈           |

组件内部的局部堆叠仍可使用 `z-10` / `z-20`，跨区域的弹层统一走上表。

## 7. 层次（elevation）

| Token              | 语义类           | 用途                                                           |
| ------------------ | ---------------- | -------------------------------------------------------------- |
| `--shadow-card`    | `shadow-card`    | 卡片 / 面板壳（登录卡片、设计器画布）；暗色下加深              |
| `--shadow-pop`     | `shadow-pop`     | 浮层：气泡、通知、下拉菜单、引导卡片、表格 tooltip；暗色下加深 |
| `--shadow-control` | `shadow-control` | 顶栏浮起控件（搜索胶囊、启动器触发行）：描边 + 极轻投影        |
| `--shadow-glow`    | `shadow-glow`    | 品牌暗色面板上的白色光点 / 光晕装饰                            |
| `--shadow-well`    | `shadow-well`    | 输入槽 / 画布内凹（替代 `shadow-inner`，亮暗各一套）           |

阴影是 `:root` / `.dark` 运行时变量，由自定义 `@utility` 消费（而非 `@theme --shadow-*`），
因此暗色覆盖与宿主换肤都能即时生效。卡片 / 节点 / 悬停卡片用 `shadow-card`，浮层 / 顶栏 /
CTA 用 `shadow-pop`；组内小控件（分段选中、开关圆点等）继续使用 Tailwind `shadow-xs` /
`shadow-sm`。Tailwind 默认 `shadow-md` / `lg` / `xl` / `2xl` 已由 `check:tokens` 拦截；语义阴影
输出固定 `box-shadow`，不接受 `shadow-primary/5`、`shadow-black/5` 之类的颜色修饰类（需要带色
投影请写自定义 `@utility`）。渐变统一使用 Tailwind v4 的 `bg-linear-to-*`。

## 8. 动效与焦点

| Token                                        | 值                                   | 说明                       |
| -------------------------------------------- | ------------------------------------ | -------------------------- |
| `--ease-out-expo`                            | `cubic-bezier(0.16, 1, 0.3, 1)`      | 路由入场、标签增删、位移   |
| `--duration-fast`（`duration-fast`）         | 150ms                                | 交互控件默认颜色过渡       |
| `--duration-normal`（`duration-normal`）     | 200ms                                | 顶栏状态过渡、入场动画     |
| `--duration-slow`（`duration-slow`）         | 300ms                                | 较大位移 / 展开收起        |
| `--animate-page-enter`                       | `ui-enter 0.2s var(--ease-out-expo)` | 页面切换入场               |
| `--focus-ring-width` / `--focus-ring-offset` | 2px / 2px                            | 全局 `:focus-visible` 轮廓 |

组件不再写 `duration-150/200/300`、任意 `duration-[…]` / `ease-[…]`、`transition-all`
或 `focus-visible:ring-*` / `outline-none` 覆写：统一使用 `duration-fast/normal/slow`、
`ease-out-expo`、`transition` / `transition-colors` 等具体过渡属性与全局 `:focus-visible` 令牌轮廓；
贴边元素（标签页、列表行等）加 `focus-inset` 让轮廓内缩。
`prefers-reduced-motion: reduce` 下过渡与动画时长归零；
`prefers-contrast: more` 下焦点环加粗，并提高次级文字与边框对比度。

## 9. 侧栏背景预设

`SIDEBAR_PRESETS`（`packages/core/src/theme/options.ts`）是唯一数据源：`forest` / `dawn` / `sea` /
`night` 各自声明 `glow`、`line` 与亮暗透明度覆盖。`applySidebarBg()` 切换 `<html data-sidebar-bg>`
并写入 `--sb-glow` / `--sb-line` / `--sb-line-dark` / `--sb-glow-a-light|dark` /
`--sb-line-a-light|dark`；`main.css` 只声明亮暗两套几何与合成公式；主题面板缩略图由
`sidebarPreview()` 用同一份预设数据生成，不再复制色值。

## 10. 首屏主题缓存

`useThemeStore.apply()` 每次应用主题时把 `{ css, fontScale, density, fontFamily, sidebar, vars }`
写入 `<storagePrefix>:theme-boot`。`createThemeBootScript()` 在首屏读取并：

1. 注入 `<style id="tagtag-theme">`（含主色 / 中性色 / 状态色阶与语义值）；
2. 写回 `--ui-font-scale` 与 `--ui-density`；
3. 恢复 `html[data-font]`（serif / mono）与 `data-sidebar-bg`、`--sb-*` 变量。

缓存只接受 `--sb-[a-z-]+` 白名单变量与不含 `<` 且 ≤ 20KB 的 CSS，非法内容直接忽略。

## 11. Nuxt UI 组件主题覆写与宿主覆写契约

### 11.1 官方 `ui` 主题配置（Button 与交互组件焦点）

`packages/ui/src/theme-overrides.ts` 导出 `TAGTAG_UI_THEME`（Nuxt UI 官方 `ui` 配置结构）
与深合并函数 `mergeUiTheme()`，集中覆写 Nuxt UI 默认主题中影响对比度与焦点环的类：

- **Button**（7 色 × 6 变体）：solid 的 hover / active 由 `/75` 提到 `/90`；soft / subtle 的
  hover / active 由 `/15` 收敛到 `/10`，悬停反馈改由内描边承担；link 的 hover / active 由
  `text-<role>/75` 改为实色 + 下划线；焦点统一为实色 `outline-<role>` + 2px 并清掉默认 ring。
- **交互组件焦点环**：Input / Select / Textarea / InputNumber / PinInput / SelectMenu / InputMenu /
  InputDate / InputTime / InputTags / Checkbox / RadioGroup / Switch / Tabs / Table / Listbox /
  Calendar / FileUpload / Slider / InputRating / Stepper / NavigationMenu / Tree / Breadcrumb /
  Toast / Accordion / ScrollArea / Link 的默认 `outline-<role>/25` + `outline-3` + ring 统一为实色
  `outline-<role>` + 2px 宽度并清掉默认 ring；neutral 映射 `outline-inverted`，
  `focus-visible` / `has-focus-visible` / `focus-visible:before` 三种形态按默认主题原槽位覆盖，
  Table 选择行同步为 2px 与 `-outline-offset-2`。覆写只写与默认主题冲突的字面量类名，由
  tailwind-merge 后写覆盖；配置保持纯数据，可被 Vite `app.config` 序列化。

注入遵循 Nuxt UI 官方链路，不写全局 CSS 强改组件：

- **Vite**：`@tagjs/ui/vite` 把合并结果放进 `nuxtUi({ ui })`，宿主传入的 `ui` 字段后写优先；
- **Nuxt**：`@tagjs/ui/nuxt` 在模块 setup 中写入 `nuxt.options.appConfig.ui`，`@nuxt/ui` 随后沿用，
  `app.config.ts` 里用户手写的 `ui` 优先；`moduleDependencies` 保证安装顺序。

### 11.2 颜色与品牌面板规范

- 组件优先用 Nuxt UI 语义类（`bg-default` / `text-muted` / `bg-primary` …）与 `primary-*` /
  `neutral-*` 主题色阶；原生色板类（`bg-white`、`text-black`、`bg-slate-*` …）已全部清零。
- 需要对明暗模式都保持深色的品牌面板使用固定深浅色阶：底 `bg-primary-950`、标题 `text-primary-50`、
  正文 `text-primary-200`、次要文字 `text-primary-300`、描边 `border-primary-50/10…20`，
  反白按钮用 `bg-primary-50 text-primary-950`；不要用会随模式反转的 `text-white` / `bg-inverted`。
  `primary-50…950` 来自 Nuxt UI `@theme` 色阶，主题引擎会同步改写这些 `--color-primary-*` 变量。
- 遮罩、图片预览等固定在任意主题下都为深色的表面用 `neutral-950` / `neutral-50`，不用 `black` / `white`。

### 11.3 宿主覆写契约

- 引擎样式表未分层（unlayered），Nuxt UI 的颜色注入位于 `@layer theme`，因此普通 `:root` /
  `.dark` 选择器即可生效，无需堆特异性。
- 宿主覆写 token 的两种推荐方式：
  1. 主题加载后写一条同等或更高特异性的 CSS 规则（如 `html[data-theme] .x { ... }`）；
  2. 直接给 `document.documentElement` 写内联变量（`style.setProperty("--ui-primary", ...)`）。
- 宿主覆写 Nuxt UI 组件主题：在 Vite 的 `ui({ ui: { button: { ... } } })` 或 Nuxt
  `app.config.ts` 的 `ui` 字段传入同结构配置即可；数组拼接在基准之后，同名变体 / 槽位后写覆盖。
- `installInlineGuard()` 只在首屏清理一次遗留的内联 `--ui-color-*`，不再监听后续变更，
  宿主运行时写入的内联变量会保留。
- 首屏缓存移除 / 替换主题：改写或删除 `<storagePrefix>:theme-boot` 即可。
