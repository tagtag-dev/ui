# 0.1.7

发布日期：2026-12-30 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本以「新项目不做历史兼容」为原则做了一轮整体现代化：组件全面迁移到 Vue 3.5 新 API，删除历史兼容代码与旧浏览器降级分支，并修复 `apps/pro` 对 `@tagjs/ui` 源码直接检查时暴露的类型偏差。**包含破坏性变更**，升级前请阅读下方「破坏性变更」清单。

## 组件 API 现代化

- **响应式 props 解构**：全量 `withDefaults` 迁移为 Vue 3.5 响应式 props 解构（`const { size = "md", class: klass } = defineProps<...>()`），仅保留 4 个整体转发 `props` 给组合式函数的组件（`DataTable` / `Drawer` / `Dialog` / `Tree`）。对象与数组默认值由编译器自动包装，布尔可选 prop 补回 `= undefined` 保持缺省语义。
- **模板引用**：15 处 `ref` / `querySelector` 模式迁移到 `useTemplateRef`；`PortalLayoutSwitch` 迁移到 `defineModel`。
- **移除旧浏览器降级**：删除 `ResizeObserver` / `IntersectionObserver` / `MutationObserver` / `matchMedia` / `scrollIntoView` / `CSS.escape` / `structuredClone` 等 API 的存在性守卫与降级分支，目标浏览器原生支持。
- **新原生 API**：`Object.prototype.hasOwnProperty.call` → `Object.hasOwn`，`[...arr].sort()` → `arr.toSorted()`（`tsconfig` target/lib 为 ES2023）。

## 破坏性变更

- **Flow**：删除 `FlowNode.assignee` 旧字段（统一使用 `assignees: FlowAssigneeRule[]`）；删除 v1 流程实例快照迁移，`parseFlowInstance` 仅接受 `version: 2`。
- **DataTable**：删除行重排事件废弃的 `from` / `to` 字段（使用 `targetKey` / `overKey`）；删除筛选条件的字符串 DSL 解析（`"1~10"`、逗号分隔多选等），`filterFn(value, query)` 的字符串入参仍可用 `serializeFilterValue` 自行构造。
- **SlideSection**：删除兼容 props `tone` / `wide`。
- **CLI 模板**：`menu.ts` 删除「菜单下挂菜单」的历史数据平铺分支，与菜单校验规则（只有目录可作为父级）保持一致。

## 类型与工程质量

- `apps/pro` 直接检查 `@tagjs/ui` 源码（`customConditions: ["development"]`）时，补齐 `@arethetypeswrong/core` 路径映射与 `packages/ui/src/env.d.ts` 全局声明，全仓 `pnpm typecheck` 恢复 4/4 通过。
- 修复 13 处被 `packages/ui` 通配 `*.vue` 声明掩盖的 Nuxt UI 真实类型偏差：`DataTable` 展开状态 / 行回调 / 列固定回调、`Pagination` 与 `TablePagination` 子原语 `ui` 槽位映射、`NavMenu` 选中值适配、`StatusDot` 颜色字面量、`Progress` 多余的 `update:model-value` 监听。
- 依赖升级：vite-plus 1.12.0（内核 8.4.5000）、vue-tsc 3.4.5、vue-router 5.7.7、shiki 4.8.3、unplugin-vue 8.1.0、`@iconify-json/lucide` 1.2.170、pnpm 12.31.0。

## 表单设计器与流程画布 UX

- 列宽拖拽把手焦点环改为贴边内缩（`focus-inset`），拖拽参考线与数值徽标对齐 `z-modal` 层级令牌；流程问题跳转按钮回归全局 `:focus-visible` 焦点轮廓，8 处样式令牌违规清零。
- 删除 `DesignerSpanPicker`，列宽调整收敛到把手交互；新增 `span-resize` / `ux-batch-condition` / `ux-connect-issues` 测试与 `docs/PRO-UX-CHECKLIST.md` 检查清单。

## 发布校验

- `pnpm exec vp check --fix`（0 错误）
- `pnpm check`（格式 / lint / 类型 / 令牌 / 示例快照 / 模板版本 / API / 文档覆盖 / 文档片段 / Changelog）
- `pnpm test`（UI 167 文件 / 1389 例、Core 237 例、Pro 333 例、CLI 69 例）、`pnpm build:libs`（10/10，attw / publint 干净）
- `pnpm verify:pack`（四包 0.1.7）、`pnpm verify:size`（157 chunk / 194.9 KB / 预算 204 KB，最大 chunk 9.7 KB / 预算 13 KB）
- 升级方需按「破坏性变更」清单迁移数据与调用；无数据库或环境变量迁移。
