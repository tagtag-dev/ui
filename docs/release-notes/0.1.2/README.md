# 0.1.2

发布日期：2026-12-25 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本是 0.1.1 之后的 patch 版本：`DataTable` 完成一轮系统性增强（多级表头、单元格合并、树形异步加载、结构化筛选、选择全部筛选结果、持久化与导出范围、行拖拽守卫等），`@tagjs/core` 菜单支持页面级缓存配置，并修复日期区间组件在窄容器下的宽度自适应问题，同时补齐文档片段与宿主应用体积门禁。

## DataTable 增强

### 表头、列与布局

- **多级表头 / 列树**：`columns` 支持 `DataTableColumnTree[]`（`DataTableColumnGroup` 分组 + 叶子列），表头按层级渲染。
- **列顺序拖拽**：工具栏「表格设置」内可拖动调整列顺序，`v-model:column-order` 受控、`columnOrder` 支持重置。
- **列固定与重置**：工具栏可直接固定到左侧 / 右侧 / 取消固定；「恢复默认」一次性重置密度、显隐、固定、顺序、列宽与筛选。
- **单元格合并**：表格级 `spanMethod` 与列级 `spanMethod`（列级优先），返回 `{ rowspan, colspan }` 实现合并单元格。
- **行样式**：`stripe` 斑马纹、`hover` 悬停高亮、`highlightCurrentRow` 高亮当前行（配合 `v-model:current-row-key`），并抛出带上下文的行点击事件。

### 树形、展开与加载

- **异步子行加载**：`loadChildren` 在展开未加载节点时调用，提供行级加载态与失败重试。
- **展开策略**：`expandStrategy` 支持 `default`（独立展开）、`all`（默认展开全部已加载节点）、`accordion`（手风琴，同时只展开一行）。
- **全部展开 / 收起**：`showExpandControls` 在树形表工具栏提供「展开全部 / 收起全部」。
- **行级可选 / 可展开**：`rowSelectable`、`rowExpandable` 支持布尔或按原始行判断的函数。
- **加载态模式**：`loadingMode` 支持 `skeleton`（骨架屏）与 `overlay`（保留旧数据并叠加遮罩），`loadingOverlayInteractive` 控制遮罩下是否可交互，刷新时不再整块跳动。

### 选择、筛选与导出

- **选择全部筛选结果**：`selectAllFiltered` 支持本地模式自动选中全部筛选结果、服务端模式由回调返回选中行 id 或选择状态；工具栏同步展示已选数量与清除入口。
- **结构化列筛选**：表头筛选升级为文本、数字区间、日期区间、单选、多选五类；`column-filters` 类型升级为 `DataTableFilterState`，并新增 `filterChange` 事件与工具栏筛选控件。
- **服务端筛选桥接**：`applyFilters` 直接接入 `useServerTable` 的 `applyFilters`，筛选变化后原子地更新条件、重置页码并取数；`filterDebounce` 控制输入防抖（默认 `300ms`，`0` 关闭）。
- **导出增强**：`exportScope` 支持当前页 / 全部筛选结果 / 选中行；`exportFn` 提供自定义或服务端导出钩子；`exporting` 接受外部导出加载态。
- **合计范围**：`summaryScope` 支持仅当前页（默认）或全部筛选结果；新增合计单元格上下文与自定义渲染插槽。

### 交互与持久化

- **工具栏刷新**：`showRefresh` 显示刷新入口并触发 `refresh` 事件（可对接 `useServerTable` 的 `reload`）。
- **行拖拽守卫**：`canDrop` 支持同步或异步判断落点，校验中目标行展示等待态、禁止落点展示禁用态且不触发 `rowReorder`；`row-reorder` 落点以 `rowId` 语义描述。
- **持久化扩展**：`storageKey` 持久化范围扩展至密度、列显隐、固定列、列顺序、列宽与结构化列筛选，读取时对损坏数据逐项校验并丢弃。
- **i18n**：新增列设置、固定、刷新、展开全部 / 收起全部、子节点加载中 / 加载失败、选择全部筛选结果等中英文文案。

## Core 与导航

- **菜单页面级缓存**：`MenuNode` 新增 `keepAlive`；新增 `collectMenuKeepAlive` / `applyMenuKeepAlive` 与菜单 store 的 `adminKeepAlive` / `portalKeepAlive`；外壳与路由过渡优先读取菜单缓存配置，未配置时回退路由 `meta.keepAlive` / `keepalive`。
- **标签保留查询参数**：`AppShell` / `useShellLayout` / `TabsBar` 改为按 `route.fullPath` 记录与匹配标签，带查询参数的页面在切换、关闭与回退时保留参数，同时保留按路径前缀匹配的兼容逻辑。

## 组件修复与测试

- **日期区间宽度自适应**：`DateRangeInput` / `DateTimeRangeInput` 窄屏改为纵向堆叠、`sm` 及以上横向排列；字段使用 `min-w-0 sm:flex-1` 并可收缩，分隔符仅 `sm+` 显示，移除 `DateTimeRangeInput` 的固定 `min-w-56`，不再溢出或异常换行。
- **FileUpload**：插槽转发改为统一的 `forwardedSlots` 列表，修复部分插槽透传不一致的问题。
- **测试补齐**：新增 `ThemeSettingsButton`、`useShellLayout`、`useShellScroll` 用例；扩充 `DataTable` 相关的表头、筛选、模型、持久化、服务端表格、导出、分页、工具栏与筛选控件用例，以及 `AppShell`、`AuthLayout`、`Chart`、`SplitPane`、`Statistic`、`TabsBar`、`RouteTransition` 等边界测试。

## 文档与工程

- **文档片段编译门禁**：新增 `scripts/check-doc-snippets.mjs`（`pnpm check:snippets`），用 `vue/compiler-sfc` 完整编译文档站 `snippets/*.ts` 中的 SFC 代码片段，并接入 `pnpm check`。
- **宿主应用体积门禁**：新增 `scripts/check-app-bundle-size.mjs`（`pnpm verify:app-size`），校验 `admin` / `docs` / `pro` 构建产物 JS 的 gzip 总预算。
- **组件体积预算**：随 `DataTable` 增强调整组件预算至 204 KB、单 chunk 上限 13 KB；当前 156 个 chunk / 199.1 KB，最大 chunk 为 `DataTable.vue.js`（12.1 KB）。
- **API 与类型契约**：重新生成 `docs/API.md` 与 `apps/docs/src/data/api.generated.ts`；同步更新 `props.ts`、`ui.ts`、`index.ts` 导出与中英文 locale。
- **文档归档**：新增单机报表平台设计文档与 SFC 代码模式 POC 方案文档，作为后续 `@tagjs/report` 的设计输入。
- **CLI 与示例**：`sync-examples.mjs` 遍历时跳过 `node_modules` 等生成目录，避免符号链接递归导致栈溢出；`FRAMEWORK_VERSION` 同步为 `^0.1.2`，完整示例依赖与 187 个生成文件已重新同步。
- **版本与发版文档**：`VERSIONING.md`、`RELEASE-READINESS.md`、文档站更新日志页面同步到 `0.1.2`。

## 发布校验

- 公开组件 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 10），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过；文档代码片段编译检查 5 个文件 / 75 个片段通过。
- 体积预算：156 个 chunk / 199.1 KB（预算 204 KB），最大 chunk 12.1 KB（预算 13 KB）。
- `pnpm check`（格式 / lint / 类型 / 示例快照 / 模板版本 / API / 文档覆盖 / 文档片段）、`pnpm test` 4/4 包、`pnpm build:libs`、`pnpm verify:pack`、`pnpm verify:size`、`pnpm publish:libs:dry` 全部通过。
- 发版前无需数据库或环境变量迁移；这是 `0.x` 的 patch 版本，未包含标注 **BREAKING** 的变更。
