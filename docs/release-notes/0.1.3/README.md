# 0.1.3

发布日期：2026-12-28 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本是 0.1.2 之后的 patch 版本：围绕设计令牌与 Nuxt UI 主题规范完成一轮系统性收口——统一字号、语义色对比度、阴影、动效、层级与焦点环令牌，新增密度 / 字体族 / 高对比度维度，并通过 Nuxt UI 官方 `ui` 配置覆写全部交互组件焦点环；同时拆分 DataTable 与远程下拉内部实现、补齐令牌与 Changelog 门禁，并精简与更新文档资源。

## 设计令牌与主题

### 对比度与主题引擎

- **语义色自动选档**：`resolveContrastShade` 基于 OKLCH → 线性 sRGB → 相对亮度计算，10% 浅底按真实 sRGB alpha 合成；主色与状态色在亮 / 暗模式下从全部预设的 `--ui-bg` / `--ui-bg-elevated` 最坏表面中选择满足 AA 的色阶，保证实心背景、页面 / 浮层表面文字与 `bg-<role>/10` 同色浅底可读。
- **新增外观维度**：`density`（compact / default / comfortable）输出 `--ui-density`；`fontFamily`（sans / serif / mono）恢复 `html[data-font]`；高对比度预设与 `prefers-contrast: more` 加粗焦点环并提高次级文字与边框对比度。
- **首屏主题缓存**：新增 `packages/core/src/theme/boot-cache.ts`，持久化已生成的主题 CSS 并在首屏直接注入，避免自定义品牌色闪默认主题；缓存拒绝非法变量、`<` 内容与超过 20KB 的 CSS。
- **侧栏背景预设**：`SIDEBAR_PRESETS` 统一侧栏背景的颜色唯一来源，输出 `--sb-*` 白名单变量并在首屏缓存中保留。

### 令牌体系

- **排版**：`--text-display-xs` … `--text-display-2xl`（1.75–4rem），补齐 `text-5xl` … `text-9xl` 随 `--ui-font-scale` 缩放；组件与示例中的任意像素 / rem 字号清零。
- **颜色与表面**：品牌暗色面板统一迁移固定深浅的 Nuxt UI `primary-950 / 50…300` 色阶，遮罩与图片预览使用 `neutral-950 / 50`；原生色板类、任意 alpha、带透明度的语义文字与超过 10% 的同色浅底全部收敛。
- **阴影**：新增 `shadow-well` 令牌与 `@utility`，清除 `shadow-inner` 及 Tailwind 默认 `shadow-md/lg/xl/2xl`，卡片 / 浮层 / 控件分别使用 `shadow-card` / `shadow-pop` / `shadow-control` / `shadow-glow`。
- **层级、动效与焦点**：新增 `--z-base` … `--z-tooltip` 语义层级与 `z-*` 工具类；动效统一 `duration-fast/normal/slow` 与 `ease-out-expo`；全局焦点统一为 2px 实心 `outline` 令牌并支持 `focus-inset`，贴边元素轮廓内缩。

### Nuxt UI 官方主题覆写

- 新增 `packages/ui/src/theme-overrides.ts`，通过 Nuxt UI 官方 `ui` 主题配置（`TVConfig`）集中覆写：
  - **Button**：7 色 × 6 变体，solid 悬停 / 按下由 `/75` 提升到 `/90`；soft / subtle 由 `/15` 收敛到 `/10` 并以内描边表达悬停；link 改为实色 + 下划线；焦点为实色 `outline-<role>` + 2px。
  - **交互组件焦点环**：Input / Select / Textarea / InputNumber / PinInput / SelectMenu / InputMenu / InputDate / InputTime / InputTags / Checkbox / RadioGroup / Switch / Tabs / Table / Listbox / Calendar / FileUpload / Slider / InputRating / Stepper / NavigationMenu / Tree / Breadcrumb / Toast / Accordion / ScrollArea / Link 的默认 `outline-<role>/25 + outline-3 + ring` 统一为实色 `outline-<role>`（neutral → `outline-inverted`）+ 2px 并清掉默认 ring；Table 选择行同步 `-outline-offset-2`。
- `mergeUiTheme()` 递归合并配置且不修改入参；Vite 通过 `@tagjs/ui/vite` 的 `ui` 选项注入，Nuxt 通过 `@tagjs/ui/nuxt` 写入 `appConfig.ui`，宿主同名配置后写优先。
- 新增 `docs/DESIGN-TOKENS.md` 与文档站「主题与令牌」页面更新，完整记录令牌表、对比度保证范围、官方覆写链路与宿主覆写契约。

## 组件与内部实现

- **DataTable 拆分**：将表格逻辑拆为 `dataTableColumn.ts`、`useDataTableTree`、`useDataTableRowDrag`、`useDataTableFilterBridge`、`tableDownload` / `tableXlsx` 等模块，并拆分 `DataTableAdvanced` / `DataTableTree` 测试，行为保持不变、单文件体积下降。
- **远程选项复用**：新增 `useRemoteOptions`，统一 AutoComplete / RemoteSelect / VirtualSelect 的防抖加载、过期响应丢弃、`minChars`、`immediate` 与 loading 状态管理。
- **持久化防抖**：`useTablePersistence` 写入合并后 150ms 落盘，storageKey 切换、卸载与 `pagehide` 时立即写入。
- **公共工具**：新增 `packages/ui/src/utils/number.ts` 统一 `finiteOr`，移除重复实现；`tableFiltering` 导出 `isScalar` 供持久化复用；删除未使用的 `periodBounds` 与展示页旧轮询逻辑。

## 文档、实例与资源

- **文档站**：首页与组件页区块拆分为 `FormInputsSection` / `NavSection` / `TourSection` 等独立组件；主题页补充令牌、高对比度与 Nuxt UI 覆写说明；文档片段与 API 参考同步。
- **示例与模板**：Vue / Nuxt 完整示例与 CLI 模板同步语义令牌类，`FRAMEWORK_VERSION` 升级至 `^0.1.3`；移除重复的 `usePagedList`。
- **资源瘦身与清理**：截图转为 WebP、OG 图改为 `og.jpg`；移除过时路线图 / 报告文档与零引用资源，更新 README 与部署文档链接。

## 工程与门禁

- **令牌守卫**：新增 `scripts/check-tokens.mjs`（`pnpm check:tokens`）并接入 `pnpm check`，拦截任意字号、原生色板、裸 `rounded` / `shadow`、任意值、数字时长、数字层级、`transition-all`、原生缓动、任意颜色函数、语义色任意透明度、带透明度语义文字、超 10% 同色浅底、默认阴影档、旧渐变方向类与组件内焦点环覆写；扫描 708 个文件 0 违规，仅集中主题覆写文件及单测对焦点环规则豁免。
- **Changelog 门禁**：新增 `scripts/check-changelog.mjs`（`pnpm check:changelog`），校验 Changelog 页面、release notes 与 `@tagjs/ui` 版本一致。
- **CI**：新增 `libs` 任务统一构建并上传产物，`check` / `test` / `build` / `pack` / `e2e` 复用 `libs-dist`；E2E 改用内置浏览器的 Playwright 镜像；视觉回归与体积门禁同步更新。

## 发布校验

- 公开组件 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 10），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过；文档代码片段编译 5 个文件 / 75 个片段通过。
- 体积预算：157 个 chunk / 196.1 KB（预算 204 KB），最大 chunk 9.7 KB（`DataTable.vue.js`，预算 13 KB）。
- `pnpm check`（格式 / lint / 类型 / 令牌 / 示例快照 / 模板版本 / API / 文档覆盖 / 文档片段 / Changelog）、`pnpm test` 4/4 包、`pnpm build:libs`（10/10）、`pnpm verify:pack`（四包 0.1.3）、`pnpm verify:size` 全部通过。
- 发版前无需数据库或环境变量迁移；这是 `0.x` 的 patch 版本，未包含标注 **BREAKING** 的变更。
