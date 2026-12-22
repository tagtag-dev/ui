# 0.1.0

发布日期：2026-12-22 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本是 0.x 阶段的第一个 minor：把常用但此前缺失的表单、数据、反馈与布局组件补齐，同时增强 `DataTable` 的统计、列宽、行排序与导出能力，并同步升级 CLI 模板依赖、拆分文档站与示例。

## 新增组件

### 表单

- `DateInput` / `DateRangeInput` / `DateTimeInput` / `DateTimeRangeInput` / `TimeInput`：以字符串双向绑定，支持 `min` / `max`、日历弹层与清空；日期类支持 `granularity`（`day` / `month` / `quarter` / `year`）。
- `MonthPicker` / `YearPicker`：月份与年份选择。
- `TreeSelect` / `TreeTransfer`：树形下拉与树形穿梭，支持父子联动、搜索与排除自身及后代。
- `Transfer`：双栏穿梭。
- `Cascader`：级联选择。
- `AutoComplete`：本地 / 远程建议，内置防抖与过期响应丢弃。
- `VirtualSelect`：虚拟滚动的大数据下拉，支持远程搜索。
- `PinInput`：验证码 / PIN 输入。
- `PasswordInput`：密码输入，含可见性切换与强度提示。
- `ColorInput`：颜色选择，支持多种格式与禁用态。
- `CountdownButton`：异步 `beforeSend`、倒计时与重置。
- `FormDrawer`：抽屉式表单容器。

### 数据

- `Kanban`：看板，支持同列与跨列拖拽排序。
- `DataTable` 列筛选新增 `date` / `dateRange` 类型。

### 设计系统与布局

- `Pagination`、`Segmented`。
- `Center`、`AspectRatio`。

### 反馈与导航

- `Notification`：`notify` / `notifySuccess` 等编程式通知队列，`TagTagRoot` 默认挂载宿主。
- `ContextMenu`：右键菜单，支持分隔线、分组、禁用与嵌套子项。
- `CommandPalette`：通用命令面板。

## DataTable 增强

- **合计行**：列级 `summary` / `summaryLabel`。
- **列宽拖拽**：`columnResize` / `resizable` / `v-model:column-sizing`。
- **行拖拽排序**：`rowDraggable` 与 `row-reorder` 事件。
- **xlsx 导出**：`exportFormat="xlsx"`，纯前端生成 SpreadsheetML + ZIP store，无新增依赖。

## 体验与示例

- `packages/demo` 部门表单改用 `TreeSelect`（排除自身及后代），角色权限矩阵新增 `Segmented` 视图切换（分组矩阵 / 穿梭框），登录页改用 `PasswordInput`，系统设置自定义品牌色改用 `ColorInput` 并保存后触发 `notifySuccess`。
- 组件展示页 6 个画廊（设计系统 / 表单 / 数据 / 反馈 / 布局 / 外壳）补齐全部新组件实例，并回填此前缺位的 `Calendar`、`Cropper`、`DiffViewer`、`Image` / `ImagePreview`、`List` / `VirtualList`、`AvatarGroup`、`Tour`、`Affix`、`Anchor`、`BrandTile`，公开组件 99 个在示例中均有可交互演示；`DataTable` 的合计行、列宽拖拽、行拖拽排序、xlsx 导出与 `date` / `dateRange` 列筛选也提供完整画廊示例。
- 表格行操作接入 `ContextMenu`，用户筛选接入 `DateInput`。
- 文档站 Form / Data / DesignSystem / Feedback / Layout / Shell 页补齐全部新组件演示与可复制代码，大页面拆分到 `src/data/snippets`。
- `skills/` 下的 UI 使用文档同步新增组件用法。

## 工程

- **CLI 依赖升级**：Vue 3.5.48、Vue Router 5.7.6、Pinia 4.1.1、`@pinia/nuxt` 1.0.4、`@nuxt/ui` 4.13.3、`@vitejs/plugin-vue` 6.1.2、`@iconify-json/lucide` 1.2.168、`vue-tsc` 3.4.3、Vite+ 1.11.1（内核 8.4.4001）；移除无效的 `@nuxt/vite-server>vite` 覆盖。
- **模板说明拆分**：CLI 模板 README 生成逻辑抽到 `src/template-readmes.mjs`。
- **组件逻辑抽离**：`@tagjs/ui` 抽出 `useUploadTasks` / `useTreeData` / `dataTableModel` / `useShellScroll`；`@tagjs/pro` 抽出 `useDesignerShortcuts`（纯内部重构，公开 API 不变）。
- **体积预算**：组件合计 156 个 chunk / 189.6 KB，预算上调至 192 KB；最大 chunk 6.1 KB（预算 7 KB）。

## 修复

- `DateTimeInput` 回传 `CalendarDateTime` 时被当作非法值输出空串，修复后正确输出 `YYYY-MM-DDTHH:mm`（含 `format="space"`）。
- 日期时间输入统一为紧凑的 `YYYY-MM-DD` / `YYYY-MM-DD, HH:mm`（24 小时制）展示，占位符为英文 `yyyy-mm-dd`；`DateTimeInput` / `DateTimeRangeInput` 弹层内提供日历选日期与时 / 分列选时间，日期与时间互不覆盖，并由「完成」按钮关闭。
- `Tree` / `TreeSelect` 选中态与展开交互修复：`v-model` 统一按节点 `key` 读写（触发区正确回显标签），点击展开箭头不再误触发选中或关闭弹层。
- 边界健壮性延续 0.0.7 的巡检：新增组件同样对非有限数值、缺失宿主 API 与循环引用做安全降级。

## 发布校验

- 公开组件 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 10），`docs:check` 分类登记、API 与演示覆盖通过。
- 单测：UI 160 文件 / 1210 例、Core 26 文件 / 223 例、Pro 25 文件 / 224 例、CLI 63 例全部通过。
- 体积预算：156 个 chunk / 189.6 KB（预算 192 KB），最大 chunk 6.1 KB（预算 7 KB）。
- `pnpm check`（格式 / lint / 类型 / 示例快照 / 模板版本 / API / 文档覆盖）、`pnpm test`、`pnpm build:libs`、`pnpm verify:pack`、`pnpm verify:size`、`pnpm publish:libs:dry`、`pnpm check:examples:build` 全部通过。
