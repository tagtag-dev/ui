<!-- 此文件由 scripts/gen-api.mjs 根据组件源码自动生成，请勿手改。 -->

# @tagjs/ui API 参考

> 覆盖 `@tagjs/ui` 99 个公开组件。运行 `pnpm gen:api` 更新，`pnpm check:api` 校验漂移。

## AppShell

源码：`packages/ui/src/components/AppShell.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `scroll` | `"contained" \| "document"` | — | contained：整屏固定、内容区独立滚动（后台）；document：文档流、窗口滚动（门户）。 |
| `brand` | `ShellBrand` | — | — |
| `nav` | `ShellNav` | — | — |
| `sidebar` | `ShellSidebarConfig` | `undefined` | — |
| `showSidebar` | `boolean` | `true` | — |
| `tabsScope` | `"admin" \| "portal"` | — | — |
| `pageTitle` | `string` | — | — |
| `mobileSubtitle` | `string` | `""` | — |
| `launcher` | `LauncherConfig` | — | — |
| `user` | `ShellUserConfig` | — | — |
| `search` | `ShellSearchConfig` | — | — |
| `breadcrumb` | `ShellBreadcrumb` | `undefined` | — |
| `backTarget` | `string` | `undefined` | — |
| `crossLink` | `TagTagLinkTarget` | `undefined` | — |
| `topNav` | `ShellTopNav` | `undefined` | — |
| `glow` | `"always" \| "unless-flush"` | `"always"` | — |
| `contentMaxWidth` | `boolean` | `false` | — |
| `footer` | `{ left: string; right: string }` | `undefined` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 默认插槽：外部框架（如 Nuxt `<NuxtPage>`）自带路由出口时，用它替代内置 `RouteTransition`。 |
| `mobile-brand` | — |
| `drawer-brand` | — |
| `drawer-extras` | — |
| `header-actions` | — |
| `header-user` | — |

## AppLauncher

源码：`packages/ui/src/components/AppLauncher.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `apps` | `TagTagModule[]` | — | — |
| `activeKey` | `string` | — | — |
| `recentApps` | `TagTagModule[]` | `() => []` | — |
| `switchTo` | `{ label: string; icon: string; to: string }` | `undefined` | — |
| `browseApps` | `{ label: string; to: string }` | `undefined` | — |
| `loading` | `boolean` | `false` | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select` | `[key: string]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `trigger` | 触发启动器的元素（按钮等）。 |

## BrandMark

源码：`packages/ui/src/components/BrandMark.vue`

无公开 props / emits / slots。

## BrandTile

源码：`packages/ui/src/components/BrandTile.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `"sm" \| "md"` | `"md"` | — |
| `lift` | `boolean` | `true` | — |

## NotificationBell

源码：`packages/ui/src/components/NotificationBell.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `"sm" \| "md"` | `"md"` | — |
| `grow` | `boolean` | `false` | — |
| `items` | `NotificationInput[]` | `undefined` | — |
| `categoryLabels` | `Partial<Record<CategoryFilter, string>>` | `() => ({})` | 覆盖分类页签文案（默认中文，接入 i18n 时传入）。 |

## ShellNavList

源码：`packages/ui/src/components/ShellNavList.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `sections` | `ShellNavSection[]` | — | — |
| `active` | `(to: string) => boolean` | — | — |
| `collapsed` | `boolean` | `false` | — |
| `variant` | `"sidebar" \| "drawer"` | `"sidebar"` | — |
| `ariaLabel` | `string` | `undefined` | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `navigate` | `[to: string]` | — |

## ShellSearchPanel

源码：`packages/ui/src/components/ShellSearchPanel.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `groups` | `CommandPaletteGroup<CommandPaletteItem>[]` | — | — |
| `placeholder` | `string` | — | — |

## CommandPalette

源码：`packages/ui/src/components/CommandPalette.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `groups` | `CommandPaletteGroup<CommandPaletteItem>[]` | — | — |
| `placeholder` | `string` | `undefined` | — |
| `title` | `string` | `undefined` | — |
| `description` | `string` | `undefined` | — |
| `shortcut` | `string` | `"meta_k"` | 打开面板的快捷键，默认 `meta_k`。 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | — |
| `loading` | `boolean` | `false` | — |
| `closeOnSelect` | `boolean` | `true` | 选中命令后自动关闭，默认 true。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select` | `[item: CommandPaletteItem]` | — |

## ShellUserMenu

源码：`packages/ui/src/components/ShellUserMenu.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `DropdownMenuItem[]` | — | — |
| `name` | `string` | — | — |
| `username` | `string` | `undefined` | — |
| `email` | `string` | `undefined` | — |
| `role` | `string` | — | — |
| `collapsed` | `boolean` | `false` | — |
| `ariaLabel` | `string` | `undefined` | — |
| `variant` | `"menu" \| "panel"` | `"menu"` | 菜单 / 账户面板。 |
| `panelItems` | `ShellUserPanelItem[]` | `() => []` | 面板模式快捷入口。 |
| `logout` | `ShellUserPanelItem` | `undefined` | 面板模式底部退出项。 |
| `footer` | `string` | `""` | 面板模式底部品牌文案。 |
| `compact` | `boolean` | `false` | 紧凑触发：只显示头像与姓名，适合顶栏。 |
| `side` | `"top" \| "bottom"` | `"top"` | 面板弹出方向；侧栏底部用 `top`，顶栏用 `bottom`。 |

## TabsBar

源码：`packages/ui/src/components/TabsBar.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `scope` | `TagTabScope` | `"admin"` | — |
| `inline` | `boolean` | `false` | 内嵌模式：嵌进外壳顶栏当弹性区用。 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `refresh` | `[]` | — |

## ThemeSettingsButton

源码：`packages/ui/src/components/ThemeSettingsButton.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `grow` | `boolean` | `false` | 按钮撑满所处行（`flex-1`）。 |
| `sidebar` | `{ widthKey: string; defaultWidth: number; minWidth: number; maxWidth?: number; } \| null` | `undefined` | 外壳侧栏配置：与侧栏右缘拖拽把手共用同一份宽度状态。 |
| `tabsScope` | `"admin" \| "portal"` | `"admin"` | 标签页 scope（仅用于无障碍文案）。 |

## UserAvatar

源码：`packages/ui/src/components/UserAvatar.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | `string \| null` | `""` | — |
| `name` | `string \| null` | `""` | — |
| `src` | `string \| null` | `""` | 头像图片地址；加载失败时自动回退到首字。 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | — |
| `labelled` | `boolean` | `false` | — |

## PageHeader

源码：`packages/ui/src/components/ui/PageHeader.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | — |
| `description` | `string` | — | — |
| `back` | `boolean` | `false` | — |
| `size` | `"md" \| "sm"` | `"md"` | — |
| `level` | `"h1" \| "h2" \| "h3"` | `"h1"` | 标题渲染的语义标签，页面级默认 h1；嵌套预览时降为 h2 / h3。 |
| `ui` | `UIProp` | — | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `back` | `[]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `description` | 标题下方的说明，替代 `description` 文案。 |
| `meta` | 标题与说明下方的附加信息。 |
| `actions` | 标题行右侧操作区。 |

## PageShell

源码：`packages/ui/src/components/ui/PageShell.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | — |
| `description` | `string` | — | — |
| `tabs` | `PageTabItem[]` | — | — |
| `tab` | `string` | — | — |
| `back` | `boolean` | `false` | — |
| `size` | `"md" \| "sm"` | `"md"` | — |
| `level` | `"h1" \| "h2" \| "h3"` | `"h1"` | 透传给 `PageHeader` 的标题层级，页面级默认 h1。 |
| `ui` | `UIProp` | — | 透传给内部 `PageHeader` 的 `ui`。 |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `back` | `[]` | — |
| `update:tab` | `[value: string]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 页面主体内容。 |
| `meta` | 标题行下方的附加信息。 |
| `actions` | 标题行右侧操作区。 |

## PageTabs

源码：`packages/ui/src/components/ui/PageTabs.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `PageTabItem[]` | — | — |
| `modelValue` | `string` | `""` | — |
| `ui` | `UIProp` | — | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `[value: string]` | — |

## ToolbarBand

源码：`packages/ui/src/components/ui/ToolbarBand.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `loading` | `boolean` | `false` | — |
| `refresh` | `boolean` | `true` | — |
| `ui` | `UIProp` | — | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `refresh` | `[]` | — |

## StatStrip

源码：`packages/ui/src/components/ui/StatStrip.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `StatItem[]` | — | — |
| `loading` | `boolean` | `false` | — |
| `ui` | `UIProp` | — | — |
| `class` | `ClassValue` | — | — |

## StatusDot

源码：`packages/ui/src/components/ui/StatusDot.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | — |
| `tone` | `Tone` | `"idle"` | — |
| `variant` | `"dot" \| "pill"` | `"dot"` | — |
| `ui` | `UIProp` | — | — |
| `class` | `ClassValue` | — | — |

## DataPanel

源码：`packages/ui/src/components/ui/DataPanel.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | — |
| `description` | `string` | — | — |
| `padding` | `"none" \| "sm" \| "md"` | `"none"` | — |
| `level` | `"h1" \| "h2" \| "h3"` | `"h2"` | 标题的语义层级，面板默认 h2；嵌套在页面标题下时按需降级。 |
| `ui` | `UIProp` | — | 逐槽位覆写 `UCard`，写法与 Nuxt UI 一致。 |
| `class` | `ClassValue` | — | — |

## EmptyState

源码：`packages/ui/src/components/ui/EmptyState.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | — |
| `description` | `string` | — | — |
| `icon` | `string` | `"i-lucide-inbox"` | — |
| `actionLabel` | `string` | — | — |
| `inline` | `boolean` | `false` | — |
| `ui` | `UIProp` | — | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `action` | `[]` | — |

## LoadingSkeleton

源码：`packages/ui/src/components/ui/LoadingSkeleton.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rows` | `number` | `4` | — |
| `variant` | `"stats" \| "table" \| "cards" \| "detail" \| "list"` | `"table"` | — |
| `label` | `string` | `undefined` | 读屏播报的加载文案，默认取 i18n。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## KeyValueGrid

源码：`packages/ui/src/components/ui/KeyValueGrid.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `KeyValueItem[]` | — | — |
| `columns` | `1 \| 2 \| 3` | `2` | — |
| `ui` | `UIProp` | — | — |
| `class` | `ClassValue` | — | — |

## ConfirmDialog

源码：`packages/ui/src/components/ui/ConfirmDialog.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | — |
| `subtitle` | `string` | `""` | 标题下方副标题（留在 header），如操作对象名。 |
| `description` | `string` | `""` | — |
| `confirmLabel` | `string` | `undefined` | — |
| `cancelLabel` | `string` | `undefined` | — |
| `danger` | `boolean` | `false` | — |
| `loading` | `boolean` | `false` | — |
| `closeOnConfirm` | `boolean` | `true` | 异步确认场景设为 false，由宿主在成功后自行关闭。 |
| `ui` | `UIProp` | — | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `confirm` | `[]` | — |
| `cancel` | `[]` | — |

## TablePagination

源码：`packages/ui/src/components/ui/TablePagination.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `total` | `number` | — | — |
| `unitLabel` | `string` | — | — |
| `sizeOptions` | `number[]` | — | — |
| `ui` | `UIProp` | — | 逐槽位覆写：root / select / pagination。 |
| `class` | `ClassValue` | — | — |

## Pagination

源码：`packages/ui/src/components/ui/Pagination.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `total` | `number` | — | — |
| `unitLabel` | `string` | `undefined` | — |
| `pageSizes` | `number[]` | `undefined` | 提供后显示每页条数选择器。 |
| `showTotal` | `boolean` | `true` | — |
| `showRange` | `boolean` | `true` | — |
| `simple` | `boolean` | `false` | 简洁模式：只显示上一页 / 页码文本 / 下一页。 |
| `disabled` | `boolean` | `false` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## Segmented

源码：`packages/ui/src/components/ui/Segmented.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `SegmentedItem[]` | — | — |
| `size` | `ControlSize` | `"md"` | — |
| `block` | `boolean` | `false` | 撑满容器宽度，各段等分。 |
| `disabled` | `boolean` | `false` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[value: string \| number]` | — |

## DataTable

源码：`packages/ui/src/components/ui/DataTable.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `columns` | `DataTableColumnTree[]` | — | — |
| `data` | `unknown[]` | — | — |
| `rowId` | `string` | `undefined` | 行主键字段，用于稳定选中态，默认按索引。 |
| `loading` | `boolean` | `false` | — |
| `loadingMode` | `DataTableLoadingMode` | `"skeleton"` | 加载态展示方式：`skeleton` 用骨架屏替换内容（默认）；`overlay` 在已有数据时保留旧数据并叠加遮罩， 刷新时不整块跳动。 |
| `loadingOverlayInteractive` | `boolean` | `true` | `overlay` 模式下旧数据默认可交互；设为 `false` 时遮罩拦截交互。 |
| `error` | `string \| Error \| boolean \| null` | `null` | 错误信息；设置后以结果页替代表格。 |
| `errorTitle` | `string` | `undefined` | — |
| `retryable` | `boolean` | `false` | — |
| `total` | `number` | `undefined` | 数据总条数；传入后显示分页。 |
| `unitLabel` | `string` | `undefined` | — |
| `pageSizeOptions` | `number[]` | `() => [...DEFAULT_PAGE_SIZE_OPTIONS]` | 每页条数选项，默认 `[10, 20, 50, 100]`。 |
| `paginate` | `boolean` | `false` | 本地分页：按 `page` / `pageSize` 切片 `data`；服务端分页保持 `false`。 |
| `title` | `string` | `""` | 表格上方标题。 |
| `description` | `string` | `""` | — |
| `emptyTitle` | `string` | `undefined` | — |
| `emptyDescription` | `string` | `undefined` | — |
| `emptyIcon` | `string` | `"i-lucide-inbox"` | — |
| `filteredEmptyTitle` | `string` | — | 存在列筛选且无结果时的标题，默认读 `uiConfig.dataTable.filteredEmptyTitle`。 |
| `filteredEmptyDescription` | `string` | — | 存在列筛选且无结果时的描述，默认读 `uiConfig.dataTable.filteredEmptyDescription`。 |
| `filteredEmptyIcon` | `string` | — | 存在列筛选且无结果时的图标，默认 `i-lucide-filter-x`。 |
| `selectable` | `boolean` | `false` | 首列显示复选框，配合 `v-model:row-selection`。 |
| `rowSelectable` | `boolean \| ((row: unknown) => boolean)` | `undefined` | 行级勾选控制：传函数按原始行决定是否可选，默认全部可选。 |
| `sticky` | `boolean` | `false` | — |
| `expandable` | `boolean` | `false` | 每行都显示展开按钮，配合 `v-model:expanded` 与 `#expanded` 渲染详情行。 |
| `rowExpandable` | `boolean \| ((row: unknown) => boolean)` | `undefined` | 行级展开控制：传函数按原始行决定是否可展开；默认 `expandable` 或存在子行。 |
| `selectAllFiltered` | `( context: DataTableSelectAllContext, ) => DataTableRowSelectionResult \| Promise<DataTableRowSelectionResult>` | `undefined` | 选择全部筛选结果（含跨页）：本地模式自动选中全部筛选结果； 服务端模式可据此返回选中行 id 列表或选择状态。 |
| `getSubRows` | `DataTableSubRows` | `undefined` | 树形数据访问器：返回某行的子行；提供后按层级缩进并可展开。 |
| `loadChildren` | `DataTableLoadChildren` | `undefined` | 树形子行异步加载器：展开未加载子行的节点时调用，带行级加载态与失败重试。 |
| `expandStrategy` | `DataTableExpandStrategy` | `"default"` | 展开策略：`default` 独立展开；`all` 默认展开全部已加载节点；`accordion` 同时只展开一行。 |
| `showExpandControls` | `boolean` | `undefined` | 工具栏显示“全部展开 / 全部收起”；树形表默认显示。 |
| `rowIndent` | `number` | `20` | 树形每层缩进像素。 |
| `rotateExpandedIcon` | `boolean` | `true` | 首列展开图标是否旋转 90 度表示展开，默认 `true`。 |
| `editable` | `boolean` | `false` | 开启单元格内联编辑（双击进入，回车保存，Esc 取消）。 |
| `editTrigger` | `"click" \| "dblclick"` | `"dblclick"` | 编辑触发方式，默认双击。 |
| `virtualize` | `boolean \| Record<string, unknown>` | `false` | 开启虚拟滚动（自动测量行高，适合大列表）。 |
| `maxHeight` | `string` | `"28rem"` | 虚拟滚动容器最大高度，默认 `28rem`；全屏时由布局接管。 |
| `virtualRowHeight` | `number` | `undefined` | 虚拟滚动行高估算（px）；不传时按密度取 40 / 52。 |
| `manualSorting` | `boolean` | `false` | 服务端排序：仅同步排序状态，不在本地重排。 |
| `manualFiltering` | `boolean` | `false` | 服务端筛选：仅同步列筛选状态（`v-model:column-filters`），不在本地过滤。 |
| `applyFilters` | `(filters: DataTableFilterState) => void \| Promise<void>` | `undefined` | 服务端筛选桥接：表头筛选变化后调用（通常直接传 `useServerTable` 的 `applyFilters`）。 传入后由该回调原子地更新筛选条件、重置页码并取数，避免旧条件先发一次请求。 |
| `filterDebounce` | `number` | `300` | 服务端筛选桥接的输入防抖毫秒数，默认 `300`；`0` 关闭防抖。 |
| `showRefresh` | `boolean` | `false` | 工具栏显示刷新入口，点击后触发 `refresh` 事件（可对接 `useServerTable` 的 `reload`）。 |
| `showFullscreen` | `boolean` | `false` | 工具栏显示全屏切换。 |
| `storageKey` | `string` | `undefined` | 本地持久化密度 / 列显隐 / 固定列 / 列顺序 / 列宽 / 列筛选的键。 |
| `bordered` | `boolean` | `true` | 是否带容器边框与底色。 |
| `showSelectionBar` | `boolean` | `true` | 选中行后显示批量操作条，默认 `true`。 |
| `showSettings` | `boolean` | `false` | 工具栏显示列显隐 / 行高设置入口。 |
| `showExport` | `boolean` | `false` | 工具栏显示导出入口。 |
| `exportFormat` | `DataTableExportFormat` | `"csv"` | 导出格式，默认 CSV；`xlsx` 使用内置的无依赖工作簿生成器。 |
| `exportScope` | `DataTableExportScope` | `"page"` | 导出范围，默认当前页；也可选全部筛选结果或选中行。 |
| `exportFileName` | `string` | `undefined` | 导出文件名，默认取 `title`。 |
| `exportFn` | `(context: DataTableExportContext) => void \| Promise<void>` | `undefined` | 自定义 / 服务端导出钩子；提供后跳过内置下载，由钩子负责生成或请求文件。 |
| `exporting` | `boolean` | `false` | 外部可控的导出加载态（与内部异步导出态叠加）。 |
| `summaryLabel` | `string` | `undefined` | 合计行首列文案，默认读 `uiConfig.dataTable.summary`。 |
| `summaryScope` | `DataTableSummaryScope` | `"page"` | 合计范围：`page` 仅汇总当前页（默认）；`all` 汇总全部筛选结果。 |
| `columnResize` | `boolean` | `false` | 开启列宽拖拽调整（列上可用 `resizable` 单独覆盖）。 |
| `rowDraggable` | `boolean` | `false` | 开启行拖拽排序，通过 `row-reorder` 事件回传新顺序（以 `rowId` 语义描述落点）。 |
| `canDrop` | `DataTableCanDrop` | `undefined` | 行拖拽落点守卫：返回 `false` 或异步 resolve `false` 时禁止落位； 校验中目标行展示等待态，禁止目标展示禁用态且不触发 `rowReorder`。 |
| `stripe` | `boolean` | `false` | 斑马纹：奇数行使用浅底色区分。 |
| `hover` | `boolean` | `true` | 悬停高亮行，默认 `true`。 |
| `highlightCurrentRow` | `boolean` | `false` | 高亮当前行（点击行切换，配合 `v-model:current-row-key`），默认 `false`。 |
| `spanMethod` | `DataTableSpanMethod` | `undefined` | 表格级单元格合并方法；列级 `spanMethod` 优先。 |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写 `UTable`。 |
| `class` | `ClassValue` | — | 合并到外层容器。 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `retry` | `[]` | — |
| `refresh` | `[]` | 点击工具栏刷新入口（或调用 `refresh()`）时触发，可直接绑定 `useServerTable` 的 `reload`。 |
| `export` | `[event: DataTableExportContext]` | 导出完成（内置下载或 `exportFn` 成功返回后触发），携带导出上下文。 |
| `cellEdit` | `[{ row: unknown; key: string; value: string \| number \| boolean \| null }]` | 单元格编辑提交（值有变化时触发），由调用方决定如何写回数据源。 |
| `rowReorder` | `[event: DataTableRowReorderEvent]` | 行拖拽排序完成，`rows` 为按当前页 / 筛选结果重排后的新数组。 |
| `filterChange` | `[event: DataTableFilterChangeEvent]` | 表头筛选变更（结构化值）；`key` 为 `null` 表示清空全部筛选。 |
| `rowClick` | `[event: DataTableRowClickEvent]` | 行点击（交互控件内部的点击不触发）。 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `toolbar` | 工具栏右侧自定义操作区。 |
| `selection` | 选中行后的批量操作区。 |
| `error` | 错误态自定义内容。 |
| `footer` | 分页区。 |
| `empty` | 空数据态。 |
| `loading` | 加载态。 |
| `summary` | 合计行单元格插槽：按单元格调用，可完全自定义汇总内容。 |
| `key` | 指定列的合计单元格插槽：`#<列 key>-summary`。 |

## Breadcrumb

源码：`packages/ui/src/components/nav/Breadcrumb.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `BreadcrumbItem[]` | — | — |
| `separatorIcon` | `string` | `undefined` | 分隔符图标，默认由 Nuxt UI 按语言方向提供。 |
| `color` | `BreadcrumbColor` | `"neutral"` | 当前页的高亮色。 |
| `size` | `"sm" \| "md" \| "lg"` | `"sm"` | 尺寸档位：sm 更紧凑，适合外壳顶栏。 |
| `home` | `boolean \| { label?: string; to?: string; icon?: string }` | `false` | 是否在最前面插入「首页」；传对象可自定义文案/图标/地址。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## Anchor

源码：`packages/ui/src/components/nav/Anchor.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `AnchorItem[]` | — | — |
| `offsetTop` | `number` | `0` | 激活判定与定位预留的顶部偏移（px）。 |
| `target` | `string \| HTMLElement` | `undefined` | 滚动容器选择器或元素；缺省监听窗口。 |
| `affix` | `boolean` | `false` | 是否吸顶展示（仅视觉）。 |
| `scrollIntoView` | `(element: HTMLElement) => void` | `undefined` | 自定义滚动定位行为。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[key: string, item: AnchorItem]` | — |

## NavMenu

源码：`packages/ui/src/components/nav/NavMenu.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `NavMenuItem[]` | — | — |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `"pill" \| "link"` | `"pill"` | — |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 字号与内边距档位。 |
| `align` | `"start" \| "center" \| "end" \| "between"` | `"start"` | 横向时的整体对齐；`between` 把两侧内容推开。 |
| `block` | `boolean` | `false` | 横向时让每一项等分宽度，适合页签式的二级导航。 |
| `surface` | `boolean` | `false` | 给导航加一层描边外壳，适合独立悬浮的顶部栏或侧栏。 |
| `collapsed` | `boolean` | `false` | — |
| `highlight` | `boolean` | `true` | — |
| `type` | `"single" \| "multiple"` | `"multiple"` | — |
| `valueKey` | `string` | `"value"` | — |
| `labelKey` | `string` | `"label"` | — |
| `trailingIcon` | `string` | `undefined` | — |
| `externalIcon` | `boolean \| string` | `true` | — |
| `tooltip` | `boolean` | `undefined` | 折叠态默认开启 tooltip，可显式关闭。 |
| `popover` | `boolean` | `undefined` | 折叠态带子项时默认改用浮层，可显式关闭。 |
| `disabled` | `boolean` | `false` | — |
| `as` | `string` | `"nav"` | 根节点语义与读屏名称，默认 `nav` / 「导航」。 |
| `ariaLabel` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## SplitPane

源码：`packages/ui/src/components/layout/SplitPane.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction` | `"horizontal" \| "vertical"` | `"horizontal"` | 分栏方向：horizontal = 左右，vertical = 上下。 |
| `defaultSize` | `number` | `280` | 初始尺寸（px）。 |
| `min` | `number` | `180` | 第一栏最小尺寸（px）。 |
| `max` | `number` | `undefined` | 第一栏最大尺寸（px），默认由容器与第二栏最小宽度决定。 |
| `minSecond` | `number` | `180` | 第二栏最小尺寸（px），保证拖动时不会把另一侧挤没。 |
| `resizable` | `boolean` | `true` | 是否可拖拽。 |
| `storageKey` | `string` | `undefined` | 宽度/高度持久化键；不传则不记忆。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `resize` | `[size: number]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 第一栏内容。 |
| `second` | 第二栏内容。 |

## Stack

源码：`packages/ui/src/components/layout/Stack.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction` | `StackDirection` | `"vertical"` | — |
| `gap` | `SpaceSize` | `4` | — |
| `align` | `StackAlign` | `"stretch"` | — |
| `justify` | `StackJustify` | `"start"` | — |
| `wrap` | `boolean` | `false` | — |
| `inline` | `boolean` | `false` | 渲染为 `inline-flex` 而非 `flex`。 |
| `as` | `string` | `"div"` | 渲染标签。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 堆叠内容。 |

## Grid

源码：`packages/ui/src/components/layout/Grid.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `columns` | `GridColumns` | `1` | — |
| `sm` | `GridColumns` | `undefined` | — |
| `md` | `GridColumns` | `undefined` | — |
| `lg` | `GridColumns` | `undefined` | — |
| `gap` | `SpaceSize` | `4` | — |
| `colGap` | `SpaceSize` | `undefined` | — |
| `rowGap` | `SpaceSize` | `undefined` | — |
| `align` | `GridAlign` | `"stretch"` | — |
| `as` | `string` | `"div"` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 栅格单元。 |

## AuthLayout

源码：`packages/ui/src/components/layout/AuthLayout.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `mode` | `"split" \| "centered"` | `"split"` | split = 品牌面 + 表单面；centered = 单卡居中。 |
| `brand` | `string` | `undefined` | 品牌名，用于默认品牌面板与页脚。 |
| `tagline` | `string` | `undefined` | 品牌名下方的一行小字。 |
| `brandEyebrow` | `string` | `undefined` | 品牌面眉题。 |
| `brandHeadline` | `string` | `undefined` | 品牌面主标题（纯视觉，不占用页面的 h1）。 |
| `brandDescription` | `string` | `undefined` | 品牌面说明。 |
| `features` | `AuthFeature[]` | `undefined` | 品牌面能力列表。 |
| `splitAt` | `"md" \| "lg" \| "xl"` | `"md"` | 品牌区出现的容器宽度阈值：md ≈ 42rem，lg ≈ 56rem，xl ≈ 64rem。 |
| `title` | `string` | `undefined` | — |
| `description` | `string` | `undefined` | — |
| `maxWidth` | `"sm" \| "md" \| "lg" \| "xl"` | `"sm"` | 表单区最大宽度。 |
| `card` | `boolean` | `true` | 居中模式下是否渲染卡片外壳。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## ScrollArea

源码：`packages/ui/src/components/layout/ScrollArea.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction` | `"vertical" \| "horizontal" \| "both"` | `"vertical"` | 滚动方向，默认纵向。 |
| `scrollbar` | `"thin" \| "default" \| "hidden"` | `"thin"` | 滚动条外观：细滚动条（默认）/ 默认 / 隐藏。 |
| `maxHeight` | `string` | `undefined` | 最大高度（CSS 值，如 `24rem`）。 |
| `maxWidth` | `string` | `undefined` | 最大宽度（CSS 值）。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## BackTop

源码：`packages/ui/src/components/layout/BackTop.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `target` | `string \| HTMLElement` | `undefined` | 监听的滚动容器选择器或元素；缺省监听窗口。 |
| `threshold` | `number` | `240` | 出现阈值（像素），默认 240。 |
| `position` | `"fixed" \| "absolute"` | `"fixed"` | 定位方式。 |
| `right` | `string` | `"1.5rem"` | — |
| `bottom` | `string` | `"1.5rem"` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `"neutral"` | — |
| `variant` | `"solid" \| "soft" \| "subtle" \| "outline" \| "ghost" \| "link"` | `"soft"` | — |
| `icon` | `string` | `"i-lucide-arrow-up"` | — |
| `label` | `string` | `undefined` | 无障碍标签，默认读 `uiConfig.backTop.label`。 |
| `zIndex` | `number` | `40` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## Affix

源码：`packages/ui/src/components/layout/Affix.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `offsetTop` | `number` | `undefined` | 距视口顶部吸附的偏移（像素）；未设置 `offsetBottom` 时默认 0。 |
| `offsetBottom` | `number` | `undefined` | 距视口底部吸附的偏移（像素）；单独设置时优先于 `offsetTop`。 |
| `target` | `string \| HTMLElement` | `undefined` | 监听的滚动容器选择器或元素；缺省监听窗口。 |
| `zIndex` | `number` | `20` | 固定层叠顺序，默认 20。 |
| `disabled` | `boolean` | `false` | 禁用吸附，恢复普通文档流。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[affixed: boolean]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | — |

## Watermark

源码：`packages/ui/src/components/layout/Watermark.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `text` | `string` | — | 水印文本。 |
| `fontSize` | `number` | `14` | — |
| `color` | `string` | `"#000000"` | — |
| `opacity` | `number` | `0.08` | — |
| `rotate` | `number` | `-22` | — |
| `gapX` | `number` | `160` | — |
| `gapY` | `number` | `160` | — |
| `position` | `"absolute" \| "fixed"` | `"absolute"` | — |
| `zIndex` | `number` | `10` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## Center

源码：`packages/ui/src/components/layout/Center.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `axis` | `"both" \| "horizontal" \| "vertical"` | `"both"` | 居中轴向：both 水平+垂直，horizontal 仅水平，vertical 仅垂直。 |
| `inline` | `boolean` | `false` | 渲染为 `inline-flex`。 |
| `minHeight` | `string` | `undefined` | 最小高度（CSS 值），例如 `16rem` 或 `100vh`。 |
| `as` | `string` | `"div"` | 渲染标签。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## AspectRatio

源码：`packages/ui/src/components/layout/AspectRatio.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ratio` | `number` | `16 / 9` | 宽高比，例如 `16 / 9`、`1`、`4 / 3`。 |
| `as` | `string` | `"div"` | 渲染标签。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## Alert

源码：`packages/ui/src/components/feedback/Alert.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `""` | — |
| `description` | `string` | `""` | — |
| `tone` | `DialogTone` | `"info"` | — |
| `variant` | `"solid" \| "outline" \| "soft" \| "subtle"` | `"soft"` | — |
| `icon` | `string` | `undefined` | 覆盖默认图标。 |
| `showIcon` | `boolean` | `true` | 是否显示图标（默认显示）。 |
| `closable` | `boolean` | `false` | 显示关闭按钮。 |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | — |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写 `UAlert`。 |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `close` | `[]` | — |

## Dialog

源码：`packages/ui/src/components/feedback/Dialog.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | — |
| `subtitle` | `string` | `""` | 标题下方的副标题，留在 header；正文说明请用 `description`。 |
| `description` | `string` | `""` | — |
| `icon` | `string` | `undefined` | 标题左侧图标（可选）。 |
| `tone` | `DialogTone` | `"primary"` | 语义色：影响图标底色与主按钮。 |
| `danger` | `boolean` | `false` | danger 等价于 tone="error"。 |
| `size` | `DialogSize` | `"md"` | — |
| `loading` | `boolean` | `false` | — |
| `confirmLabel` | `string` | `undefined` | — |
| `cancelLabel` | `string` | `undefined` | — |
| `showConfirm` | `boolean` | `true` | — |
| `showCancel` | `boolean` | `true` | — |
| `showFooter` | `boolean` | `true` | — |
| `closeOnConfirm` | `boolean` | `true` | 点击确定后自动关闭；异步提交场景设为 false。 |
| `lockWhileLoading` | `boolean` | `true` | 加载中是否禁止关闭（点遮罩 / Esc / 取消）。 |
| `beforeClose` | `() => boolean \| Promise<boolean>` | `undefined` | 关闭前守卫：返回 false 或抛错则取消关闭。 |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写 `UModal`。 |
| `class` | `ClassValue` | — | 合并到弹层 `content` 槽位，后写优先。 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `confirm` | `[]` | — |
| `cancel` | `[]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 正文内容。 |
| `subtitle` | 标题下方副标题，替代 `subtitle` 文案。 |
| `header-actions` | 标题栏右侧操作区。 |
| `footer` | 完全自定义页脚，替代默认按钮。 |
| `actions` | 默认页脚中、按钮左侧的附加操作。 |
| `confirm` | 确定按钮文案。 |

## Drawer

源码：`packages/ui/src/components/feedback/Drawer.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | — |
| `subtitle` | `string` | `""` | 标题下方副标题，留在 header；正文说明请用 `description`。 |
| `description` | `string` | `""` | — |
| `icon` | `string` | `undefined` | — |
| `tone` | `DialogTone` | `"primary"` | — |
| `danger` | `boolean` | `false` | — |
| `side` | `"left" \| "right" \| "top" \| "bottom"` | `"right"` | 滑出方向。 |
| `size` | `DialogSize` | `"md"` | — |
| `loading` | `boolean` | `false` | — |
| `confirmLabel` | `string` | `undefined` | — |
| `cancelLabel` | `string` | `undefined` | — |
| `showConfirm` | `boolean` | `true` | — |
| `showCancel` | `boolean` | `true` | — |
| `showFooter` | `boolean` | `true` | — |
| `closeOnConfirm` | `boolean` | `true` | 点击确定后自动关闭；异步提交场景设为 false。 |
| `lockWhileLoading` | `boolean` | `true` | 加载中是否禁止关闭（点遮罩 / Esc / 取消）。 |
| `beforeClose` | `() => boolean \| Promise<boolean>` | `undefined` | 关闭前守卫：返回 false 或抛错则取消关闭。 |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写 `UDrawer`。 |
| `class` | `ClassValue` | — | 合并到抽屉 `content` 槽位，后写优先。 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `confirm` | `[]` | — |
| `cancel` | `[]` | — |

## ErrorBoundary

源码：`packages/ui/src/components/feedback/ErrorBoundary.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `""` | — |
| `description` | `string` | `""` | — |
| `showDetails` | `boolean` | `false` | 显示错误堆栈，便于开发排查。 |
| `showReload` | `boolean` | `true` | 显示「刷新页面」按钮。 |
| `resetKey` | `unknown` | `undefined` | 变化时自动重置错误状态（如路由参数）。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `error` | `[error: unknown, info: string]` | — |
| `reset` | `[]` | — |

## LoadingOverlay

源码：`packages/ui/src/components/feedback/LoadingOverlay.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `loading` | `boolean` | `true` | — |
| `label` | `string` | `""` | 遮罩中央文案；为空时只显示转圈。 |
| `blur` | `boolean` | `false` | 是否磨砂背景。 |
| `fullscreen` | `boolean` | `false` | 覆盖整个视口（fixed）而非父容器。 |
| `transparent` | `boolean` | `false` | 透出底层内容（无底色），只保留指示器。 |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写。 |
| `class` | `ClassValue` | — | — |

## Popconfirm

源码：`packages/ui/src/components/feedback/Popconfirm.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `""` | — |
| `description` | `string` | `""` | — |
| `confirmLabel` | `string` | `undefined` | — |
| `cancelLabel` | `string` | `undefined` | — |
| `tone` | `DialogTone` | `"primary"` | — |
| `danger` | `boolean` | `false` | — |
| `loading` | `boolean` | `false` | — |
| `placement` | `"top" \| "right" \| "bottom" \| "left"` | `"top"` | 气泡相对触发元素的位置。 |
| `closeOnConfirm` | `boolean` | `true` | 点击确定后自动关闭；异步确认设为 false。 |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写 `UPopover`。 |
| `class` | `ClassValue` | — | 合并到触发元素（`UPopover` 的 `class` 语义落在 trigger）。 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `confirm` | `[]` | — |
| `cancel` | `[]` | — |

## Result

源码：`packages/ui/src/components/feedback/Result.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `status` | `ResultStatus` | `"info"` | — |
| `title` | `string` | `""` | — |
| `description` | `string` | `""` | — |
| `icon` | `string` | `undefined` | 覆盖默认图标。 |
| `bordered` | `boolean` | `false` | 是否带边框底色（默认不带，适合整页居中）。 |
| `level` | `"h1" \| "h2" \| "h3"` | `"h3"` | 标题的语义层级，块级结果默认 h3；整页 404 可提升为 h1。 |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写。 |
| `class` | `ClassValue` | — | — |

## MessageProvider

源码：`packages/ui/src/components/feedback/MessageProvider.vue`

无公开 props / emits / slots。

## Notification

源码：`packages/ui/src/components/feedback/Notification.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `position` | `NotificationPosition` | `"top-right"` | 通知堆叠方位，默认右上角。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## ContextMenu

源码：`packages/ui/src/components/feedback/ContextMenu.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `ContextMenuItem[]` | — | — |
| `disabled` | `boolean` | `false` | — |
| `size` | `ControlSize` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select` | `[item: ContextMenuItem]` | — |

## Tour

源码：`packages/ui/src/components/feedback/Tour.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `steps` | `TourStep[]` | — | 引导步骤列表。 |
| `placement` | `TourPlacement` | `"bottom"` | 步骤未指定方位时的默认方位。 |
| `mask` | `boolean` | `true` | 是否显示遮罩。 |
| `closeOnEsc` | `boolean` | `true` | Esc 关闭。 |
| `closeOnOverlay` | `boolean` | `true` | 点击遮罩关闭。 |
| `scrollIntoView` | `boolean` | `true` | 打开 / 切换步骤时将目标滚动到可视区。 |
| `showSkip` | `boolean` | `true` | 显示「跳过」按钮。 |
| `nextLabel` | `string` | `undefined` | — |
| `prevLabel` | `string` | `undefined` | — |
| `finishLabel` | `string` | `undefined` | — |
| `skipLabel` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写类名：root / overlay / mask / highlight / card / header / title / description / footer。 |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[index: number, step: TourStep]` | — |
| `finish` | `[]` | — |
| `skip` | `[]` | — |
| `close` | `[reason: TourCloseReason]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `title` | — |
| `description` | — |
| `footer` | — |

## Form

源码：`packages/ui/src/components/form/Form.vue`

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `submit` | `[event: unknown]` | — |
| `error` | `[event: unknown]` | — |
| `cancel` | `[]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 表单字段。 |
| `footer` | 完全自定义页脚，替代默认按钮。 |
| `actions` | 默认页脚中、按钮左侧的附加操作。 |
| `submit` | 提交按钮文案。 |

## FormDialog

源码：`packages/ui/src/components/form/FormDialog.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | — |
| `subtitle` | `string` | `""` | 标题下方副标题（留在 header）。 |
| `description` | `string` | `""` | — |
| `state` | `Record<string, unknown>` | — | — |
| `schema` | `unknown` | `undefined` | — |
| `validate` | `(state: Record<string, unknown>) => unknown` | `undefined` | — |
| `validateOn` | `("blur" \| "change" \| "input")[]` | `undefined` | — |
| `columns` | `1 \| 2 \| 3 \| 4` | `1` | — |
| `size` | `DialogSize` | `"md"` | — |
| `tone` | `DialogTone` | `"primary"` | — |
| `submitLabel` | `string` | `undefined` | — |
| `cancelLabel` | `string` | `undefined` | — |
| `loading` | `boolean` | `false` | 外部可控的提交态（与内部 onSubmit 叠加）。 |
| `onSubmit` | `(event: unknown) => void \| Promise<void>` | `undefined` | 提供后由 FormDialog 管理提交生命周期。 |
| `closeOnSuccess` | `boolean` | `true` | — |
| `ui` | `UIProp` | `undefined` | 透传给弹窗壳 `Dialog` 的 `ui`。 |
| `class` | `ClassValue` | — | 透传给弹窗壳 `Dialog` 的 `class`（并入弹层 content）。 |
| `formUi` | `UIProp` | `undefined` | 透传给内部 `Form` 的 `ui`。 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `submit` | `[event: unknown]` | — |
| `success` | `[]` | — |
| `error` | `[error: unknown]` | — |
| `cancel` | `[]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 表单内容。 |
| `actions` | 标题栏右侧操作区。 |
| `footer` | 完全自定义页脚。 |

## FormDrawer

源码：`packages/ui/src/components/form/FormDrawer.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `side` | `"left" \| "right" \| "top" \| "bottom"` | `"right"` | 滑出方向，默认右侧。 |
| `beforeClose` | `() => boolean \| Promise<boolean>` | `undefined` | 关闭前守卫：返回 false 或抛错则取消关闭。 |
| `showFooter` | `boolean` | `true` | 是否显示默认页脚，默认 true。 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `submit` | `[event: unknown]` | — |
| `success` | `[]` | — |
| `error` | `[error: unknown]` | — |
| `cancel` | `[]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 表单内容。 |
| `actions` | 标题栏右侧操作区。 |
| `footer` | 完全自定义页脚。 |

## FormItem

源码：`packages/ui/src/components/form/FormItem.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | `undefined` | — |
| `label` | `string` | `undefined` | — |
| `description` | `string` | `undefined` | — |
| `help` | `string` | `undefined` | — |
| `hint` | `string` | `undefined` | — |
| `error` | `boolean \| string` | `undefined` | — |
| `required` | `boolean` | `false` | — |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | — |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | — |
| `span` | `1 \| 2 \| 3 \| "full"` | `1` | 在 `Form` 的栅格里跨列。 |
| `errorPattern` | `RegExp` | `undefined` | — |
| `eagerValidation` | `boolean` | `false` | — |
| `validateOnInputDelay` | `number` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写 `UFormField`。 |
| `class` | `ClassValue` | — | — |

## SearchForm

源码：`packages/ui/src/components/form/SearchForm.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `layout` | `"inline" \| "grid"` | `"inline"` | 排列方式：`inline` 行内筛选条（默认，与列表页搜索栏一致）；`grid` 标签化字段栅格。 |
| `columns` | `2 \| 3 \| 4` | `3` | 栅格模式下的列数；行内模式忽略。 |
| `bordered` | `boolean` | `true` | — |
| `loading` | `boolean` | `false` | — |
| `live` | `boolean` | `false` | 即时筛选：输入即生效，隐藏提交按钮，只保留重置。 |
| `showSubmit` | `boolean` | `true` | — |
| `showReset` | `boolean` | `true` | — |
| `submitLabel` | `string` | `undefined` | — |
| `resetLabel` | `string` | `undefined` | — |
| `expandLabel` | `string` | `undefined` | — |
| `collapseLabel` | `string` | `undefined` | — |
| `defaultExpanded` | `boolean` | `false` | — |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写：root / grid / actions。 |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `submit` | `[]` | — |
| `reset` | `[]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 始终显示的查询字段。 |
| `advanced` | 展开后显示的进阶字段。 |
| `actions` | 操作区左侧的附加控件。 |

## AmountInput

源码：`packages/ui/src/components/form/AmountInput.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `precision` | `number` | `2` | 小数位，默认 2。 |
| `min` | `number` | `undefined` | — |
| `max` | `number` | `undefined` | — |
| `allowNegative` | `boolean` | `true` | 是否允许负数；为 false 时下限自动收敛到 0。 |
| `currency` | `string` | `"¥"` | 币种符号；传空字符串可隐藏。 |
| `placeholder` | `string` | `undefined` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `disabled` | `boolean` | `false` | — |
| `readonly` | `boolean` | `false` | — |
| `name` | `string` | `undefined` | — |
| `id` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## DateInput

源码：`packages/ui/src/components/form/DateInput.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `granularity` | `DateGranularity` | `"day"` | 日期粒度：日 / 月 / 季 / 年，默认日。 |
| `min` | `string \| Date` | `undefined` | 可选最早日期，接受对应粒度的字符串或 `Date`。 |
| `max` | `string \| Date` | `undefined` | 可选最晚日期，接受对应粒度的字符串或 `Date`。 |
| `placeholder` | `string` | `undefined` | 面板触发区占位文案。 |
| `ariaLabel` | `string` | `undefined` | 可访问名称；传入时覆盖面板默认文案。 |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `disabled` | `boolean` | `false` | — |
| `readonly` | `boolean` | `false` | — |
| `clearable` | `boolean` | `true` | 有值时展示清空按钮，默认 true。 |
| `name` | `string` | `undefined` | — |
| `id` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## DateRangeInput

源码：`packages/ui/src/components/form/DateRangeInput.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `granularity` | `DateGranularity` | `"day"` | 日期粒度：日 / 月 / 季 / 年；两端共用。 |
| `min` | `string \| Date` | `undefined` | 可选最早日期（左端与右端共用）。 |
| `max` | `string \| Date` | `undefined` | 可选最晚日期（左端与右端共用）。 |
| `separator` | `string` | `"~"` | — |
| `presets` | `DateRangePreset[]` | `undefined` | 快捷区间按钮。 |
| `size` | `ControlSize` | `"md"` | — |
| `disabled` | `boolean` | `false` | — |
| `readonly` | `boolean` | `false` | — |
| `clearable` | `boolean` | `true` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## DateTimeRangeInput

源码：`packages/ui/src/components/form/DateTimeRangeInput.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `min` | `string \| Date` | `undefined` | 可选最早时刻（两端共用）。 |
| `max` | `string \| Date` | `undefined` | 可选最晚时刻（两端共用）。 |
| `separator` | `string` | `"~"` | — |
| `format` | `"iso" \| "space"` | `"iso"` | 时间格式：`iso` → `YYYY-MM-DDTHH:mm`，`space` → `YYYY-MM-DD HH:mm`。 |
| `presets` | `DateRangePreset[]` | `undefined` | 快捷区间按钮。 |
| `size` | `ControlSize` | `"md"` | — |
| `disabled` | `boolean` | `false` | — |
| `readonly` | `boolean` | `false` | — |
| `clearable` | `boolean` | `true` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## MonthPicker

源码：`packages/ui/src/components/form/MonthPicker.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `min` | `string \| Date` | `undefined` | — |
| `max` | `string \| Date` | `undefined` | — |
| `placeholder` | `string` | `undefined` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `disabled` | `boolean` | `false` | — |
| `readonly` | `boolean` | `false` | — |
| `clearable` | `boolean` | `true` | — |
| `name` | `string` | `undefined` | — |
| `id` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## YearPicker

源码：`packages/ui/src/components/form/YearPicker.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `min` | `string \| Date` | `undefined` | — |
| `max` | `string \| Date` | `undefined` | — |
| `placeholder` | `string` | `undefined` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `disabled` | `boolean` | `false` | — |
| `readonly` | `boolean` | `false` | — |
| `clearable` | `boolean` | `true` | — |
| `name` | `string` | `undefined` | — |
| `id` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## AutoComplete

源码：`packages/ui/src/components/form/AutoComplete.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `AutoCompleteItem[]` | `() => []` | 本地建议列表。 |
| `loader` | `AutoCompleteLoader` | `undefined` | 远程加载器：入参为搜索词，返回建议数组。 |
| `debounce` | `number` | `300` | 防抖毫秒数，默认 300。 |
| `minChars` | `number` | `0` | 触发远程搜索的最少字符数，默认 0。 |
| `immediate` | `boolean` | `false` | 挂载时是否立即加载一次空查询，默认 false。 |
| `labelKey` | `string` | `"label"` | — |
| `valueKey` | `string` | `"value"` | — |
| `by` | `string \| ((a: unknown, b: unknown) => boolean)` | `undefined` | — |
| `placeholder` | `string` | `undefined` | — |
| `clearable` | `boolean` | `false` | — |
| `disabled` | `boolean` | `false` | — |
| `loading` | `boolean` | `false` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `search` | `[query: string]` | — |
| `load` | `[items: AutoCompleteItem[]]` | — |
| `select` | `[value: unknown]` | — |
| `error` | `[error: unknown]` | — |

## CountdownButton

源码：`packages/ui/src/components/form/CountdownButton.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `seconds` | `number` | `60` | 倒计时秒数，默认 60。 |
| `beforeSend` | `() => boolean \| Promise<boolean>` | `undefined` | 发送前钩子：返回 false 或抛错则取消发送与倒计时。 |
| `label` | `string` | `undefined` | 空闲时按钮文案，默认读 `uiConfig.countdown.send`。 |
| `resendLabel` | `string` | `undefined` | 倒计时文案模板，`{seconds}` 为剩余秒数，默认读 `uiConfig.countdown.resend`。 |
| `icon` | `string` | `undefined` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `"primary"` | — |
| `variant` | `Exclude<InputVariant, "none">` | `"soft"` | — |
| `disabled` | `boolean` | `false` | — |
| `loading` | `boolean` | `false` | — |
| `block` | `boolean` | `false` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `send` | `[]` | 通过 beforeSend 校验并开始倒计时。 |
| `finish` | `[]` | 倒计时结束。 |
| `error` | `[error: unknown]` | beforeSend 抛错。 |

## VirtualSelect

源码：`packages/ui/src/components/form/VirtualSelect.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `unknown[]` | `() => []` | 静态选项。 |
| `loader` | `VirtualSelectLoader` | `undefined` | 远程加载器：入参为搜索词，返回选项数组。 |
| `labelKey` | `string` | `"label"` | — |
| `valueKey` | `string` | `"value"` | — |
| `by` | `string \| ((a: unknown, b: unknown) => boolean)` | `undefined` | — |
| `multiple` | `boolean` | `false` | — |
| `placeholder` | `string` | `undefined` | — |
| `debounce` | `number` | `300` | 防抖毫秒数，默认 300。 |
| `minChars` | `number` | `0` | 触发远程搜索的最少字符数，默认 0。 |
| `immediate` | `boolean` | `true` | — |
| `virtualize` | `boolean \| Record<string, unknown>` | `true` | 虚拟滚动配置，默认开启。 |
| `disabled` | `boolean` | `false` | — |
| `loading` | `boolean` | `false` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `search` | `[query: string]` | — |
| `load` | `[items: unknown[]]` | — |
| `error` | `[error: unknown]` | — |

## TimeInput

源码：`packages/ui/src/components/form/TimeInput.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `min` | `string` | `undefined` | 可选最早时间，`HH:mm`。 |
| `max` | `string` | `undefined` | 可选最晚时间，`HH:mm`。 |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `disabled` | `boolean` | `false` | — |
| `readonly` | `boolean` | `false` | — |
| `clearable` | `boolean` | `true` | 有值时展示清空按钮，默认 true。 |
| `name` | `string` | `undefined` | — |
| `id` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## DateTimeInput

源码：`packages/ui/src/components/form/DateTimeInput.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `min` | `string \| Date` | `undefined` | 可选最早时刻，接受 `YYYY-MM-DDTHH:mm` / `YYYY-MM-DD` / `Date`。 |
| `max` | `string \| Date` | `undefined` | 可选最晚时刻，接受 `YYYY-MM-DDTHH:mm` / `YYYY-MM-DD` / `Date`。 |
| `format` | `"iso" \| "space"` | `"iso"` | 输出格式：`iso` → `YYYY-MM-DDTHH:mm`，`space` → `YYYY-MM-DD HH:mm`。 |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `disabled` | `boolean` | `false` | — |
| `readonly` | `boolean` | `false` | — |
| `clearable` | `boolean` | `true` | 有值时展示清空按钮，默认 true。 |
| `name` | `string` | `undefined` | — |
| `id` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## TreeSelect

源码：`packages/ui/src/components/form/TreeSelect.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `TreeNode[]` | — | — |
| `labelKey` | `string` | `"label"` | — |
| `getKey` | `(item: TreeNode) => string` | `undefined` | — |
| `placeholder` | `string` | `undefined` | — |
| `multiple` | `boolean` | `false` | — |
| `checkable` | `boolean` | `false` | 勾选框展示，并自动启用多选。 |
| `searchable` | `boolean` | `true` | — |
| `clearable` | `boolean` | `true` | — |
| `disabled` | `boolean` | `false` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `"primary"` | — |
| `emptyText` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[value: unknown]` | — |
| `clear` | `[]` | — |

## Transfer

源码：`packages/ui/src/components/form/Transfer.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `TransferItem[]` | — | — |
| `titles` | `[string, string]` | `undefined` | 左右两栏标题，缺省读取 uiConfig。 |
| `searchable` | `boolean` | `true` | — |
| `disabled` | `boolean` | `false` | — |
| `height` | `string` | `"16rem"` | 列表区域高度（CSS 值），默认 `16rem`。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[value: TransferKey[]]` | — |

## TreeTransfer

源码：`packages/ui/src/components/form/TreeTransfer.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `TreeNode[]` | — | 树形数据源。 |
| `labelKey` | `string` | `"label"` | 节点标签字段，默认 `label`。 |
| `getKey` | `(node: TreeNode) => TransferKey` | `undefined` | 自定义节点 key 读取；缺省依次回退 `value` / `key` / `id` / 标签。 |
| `titles` | `[string, string]` | `undefined` | 左右两栏标题，缺省读取 uiConfig。 |
| `searchable` | `boolean` | `true` | — |
| `disabled` | `boolean` | `false` | — |
| `height` | `string` | `"16rem"` | 列表区域高度（CSS 值），默认 `16rem`。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[value: TransferKey[]]` | — |

## PinInput

源码：`packages/ui/src/components/form/PinInput.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `length` | `number` | `6` | 输入位数，默认 6。 |
| `type` | `"text" \| "number"` | `"text"` | — |
| `mask` | `boolean` | `false` | 以圆点遮蔽输入内容（密码 / 敏感验证码）。 |
| `otp` | `boolean` | `false` | — |
| `placeholder` | `string` | `undefined` | — |
| `disabled` | `boolean` | `false` | — |
| `autofocus` | `boolean` | `false` | — |
| `highlight` | `boolean` | `false` | — |
| `separator` | `number \| number[]` | `undefined` | 每 N 位插入分隔符，或指定位置数组。 |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `name` | `string` | `undefined` | — |
| `id` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `complete` | `[value: string]` | — |

## Cascader

源码：`packages/ui/src/components/form/Cascader.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `options` | `CascaderOption[]` | — | — |
| `placeholder` | `string` | `undefined` | — |
| `separator` | `string` | `" / "` | 已选路径的展示分隔符，默认 `" / "`。 |
| `clearable` | `boolean` | `true` | — |
| `changeOnSelect` | `boolean` | `false` | 任意一级都可选中并提交，默认 false（必须选到末级）。 |
| `disabled` | `boolean` | `false` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `"primary"` | — |
| `emptyText` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[value: CascaderValue[]]` | — |
| `clear` | `[]` | — |

## ColorInput

源码：`packages/ui/src/components/form/ColorInput.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `presets` | `string[]` | `() => [ "#2563eb", "#7c3aed", "#db2777", "#dc2626", "#ea580c", "#ca8a04", "#16a34a", "#0d9488", "#0284c7", "#475569", ]` | 预设色板，传空数组隐藏；默认提供一组常用语义色。 |
| `format` | `ColorFormat` | `"hex"` | 取色器输出格式，默认 hex。 |
| `placeholder` | `string` | `undefined` | — |
| `clearable` | `boolean` | `true` | — |
| `disabled` | `boolean` | `false` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `name` | `string` | `undefined` | — |
| `id` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[value: string]` | — |
| `clear` | `[]` | — |

## PasswordInput

源码：`packages/ui/src/components/form/PasswordInput.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `placeholder` | `string` | `undefined` | — |
| `disabled` | `boolean` | `false` | — |
| `readonly` | `boolean` | `false` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `name` | `string` | `undefined` | — |
| `id` | `string` | `undefined` | — |
| `autocomplete` | `string` | `undefined` | — |
| `maxlength` | `number` | `undefined` | — |
| `showStrength` | `boolean` | `false` | 显示密码强度条，默认 false。 |
| `hideToggle` | `boolean` | `false` | 隐藏明文切换按钮。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `toggle` | `[visible: boolean]` | — |
| `change` | `[value: string]` | — |

## NumberRangeInput

源码：`packages/ui/src/components/form/NumberRangeInput.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `separator` | `string` | `"~"` | — |
| `minPlaceholder` | `string` | `undefined` | — |
| `maxPlaceholder` | `string` | `undefined` | — |
| `min` | `number` | `undefined` | 数值下限（不是区间左端）。 |
| `max` | `number` | `undefined` | 数值上限（不是区间右端）。 |
| `step` | `number` | `undefined` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `disabled` | `boolean` | `false` | — |
| `name` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## RemoteSelect

源码：`packages/ui/src/components/form/RemoteSelect.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `loader` | `RemoteLoader` | `undefined` | 异步加载器：入参为搜索词，返回选项数组。 |
| `items` | `unknown[]` | `() => []` | 静态选项；不传 `loader` 时使用。 |
| `multiple` | `boolean` | `false` | — |
| `placeholder` | `string` | `undefined` | — |
| `debounce` | `number` | `300` | 防抖毫秒数，默认 300。 |
| `minChars` | `number` | `0` | 触发搜索所需的最少字符数，默认 0。 |
| `immediate` | `boolean` | `true` | 挂载时是否立即加载一次空查询，默认 true。 |
| `labelKey` | `string` | `"label"` | — |
| `valueKey` | `string` | `undefined` | — |
| `by` | `string \| ((a: unknown, b: unknown) => boolean)` | `undefined` | 选中值比较字段或函数。 |
| `loading` | `boolean` | `false` | 外部叠加的 loading。 |
| `disabled` | `boolean` | `false` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `search` | `[query: string]` | — |
| `load` | `[items: unknown[]]` | — |
| `error` | `[error: unknown]` | — |

## FileUpload

源码：`packages/ui/src/components/form/FileUpload.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `accept` | `string` | `undefined` | — |
| `multiple` | `boolean` | `false` | — |
| `maxSize` | `number` | `undefined` | 单文件大小上限（字节）。 |
| `maxFiles` | `number` | `undefined` | 最大文件数；单选模式恒为 1。 |
| `dropzone` | `boolean` | `true` | — |
| `preview` | `boolean` | `true` | — |
| `fileDelete` | `boolean \| Record<string, unknown>` | `true` | — |
| `disabled` | `boolean` | `false` | — |
| `label` | `string` | `undefined` | — |
| `description` | `string` | `undefined` | — |
| `ariaLabel` | `string` | `undefined` | 拖拽区可访问名称；缺省取 label，再回退到本地化的「上传文件」。 |
| `icon` | `string \| boolean` | `undefined` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `"area" \| "button"` | `undefined` | — |
| `layout` | `"grid" \| "list"` | `"grid"` | — |
| `position` | `"inside" \| "outside"` | `"outside"` | — |
| `paste` | `boolean` | `true` | 允许粘贴文件（剪贴板图片/文件）上传，默认开启。 |
| `upload` | `( file: File, context: { onProgress: (percent: number) => void; signal: AbortSignal }, ) => Promise<unknown>` | `undefined` | 自定义上传执行器；传入后自动上传并展示进度与重试。 |
| `autoUpload` | `boolean` | `true` | 传入 `upload` 后是否自动开始上传，默认开启。 |
| `crop` | `FileUploadCrop` | `undefined` | 选择图片后先裁剪：`true` 为默认正方形，或传入裁剪选项。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `reject` | `[files: File[], reason: FileRejectReason]` | — |
| `change` | `[value: File \| File[] \| null]` | — |
| `error` | `[message: string]` | — |
| `paste` | `[files: File[]]` | — |
| `upload-start` | `[file: File]` | — |
| `upload-progress` | `[file: File, percent: number]` | — |
| `upload-success` | `[file: File, result: unknown]` | — |
| `upload-error` | `[file: File, error: unknown]` | — |
| `crop` | `[file: File, source: File]` | 图片裁剪确认后抛出裁剪结果与原文件。 |
| `crop-cancel` | `[file: File]` | 取消图片裁剪。 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | — |
| `leading` | — |
| `label` | — |
| `description` | — |
| `actions` | — |
| `files` | — |
| `files-top` | — |
| `files-bottom` | — |
| `file` | — |
| `file-leading` | — |
| `file-name` | — |
| `file-size` | — |
| `file-trailing` | — |

## Cropper

源码：`packages/ui/src/components/form/Cropper.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | `undefined` | 图片地址：URL、data URL 或 blob URL。 |
| `alt` | `string` | `undefined` | 图片替代文本，默认使用组件标题。 |
| `aspectRatio` | `number` | `1` | 裁剪框宽高比（宽 / 高），默认 1。 |
| `outputWidth` | `number` | `undefined` | 输出宽度（像素）；缺省按选区原始像素。 |
| `outputHeight` | `number` | `undefined` | 输出高度（像素）；缺省按宽度与比例推导。 |
| `quality` | `number` | `0.92` | 输出质量（0–1），默认 0.92。 |
| `type` | `string` | `undefined` | 输出 MIME 类型，默认 `image/png`。 |
| `frameWidth` | `number` | `320` | 裁剪框显示宽度（像素），高度按宽高比推导，默认 320。 |
| `minZoom` | `number` | `1` | 最小缩放倍数，默认 1。 |
| `maxZoom` | `number` | `3` | 最大缩放倍数，默认 3。 |
| `zoomStep` | `number` | `0.05` | 缩放滑块步进，默认 0.05。 |
| `disabled` | `boolean` | `false` | — |
| `showControls` | `boolean` | `true` | 是否显示缩放滑块与重置 / 确认按钮，默认开启。 |
| `zoomLabel` | `string` | `undefined` | — |
| `resetLabel` | `string` | `undefined` | — |
| `confirmLabel` | `string` | `undefined` | — |
| `errorText` | `string` | `undefined` | 覆盖加载失败与导出失败的提示文案。 |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写类名：root / frame / image / placeholder / controls / zoom / zoomInput / actions / error。 |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `ready` | `[info: { naturalWidth: number; naturalHeight: number }]` | 图片加载完成。 |
| `change` | `[layout: CropLayout]` | 缩放或平移导致裁剪布局变化。 |
| `confirm` | `[result: CropImageOutput, layout: CropLayout]` | 确认裁剪后抛出导出结果与最终布局。 |
| `error` | `[message: string]` | 图片加载或导出失败。 |
| `reset` | `[]` | 重置缩放与位置。 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `actions` | — |

## SchemaForm

源码：`packages/ui/src/components/form/SchemaForm.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `state` | `Record<string, unknown>` | — | 表单数据对象（响应式），字段值按 `name` 原地读写。 |
| `fields` | `FormFieldSchema[]` | — | 字段配置。 |
| `schema` | `unknown` | `undefined` | Standard Schema（zod / valibot 等）。 |
| `validate` | `(state: Record<string, unknown>) => unknown` | `undefined` | 表单级自定义校验，与字段级 `validate` 叠加。 |
| `validateOn` | `("blur" \| "change" \| "input")[]` | `undefined` | — |
| `loading` | `boolean` | `false` | — |
| `disabled` | `boolean` | `false` | — |
| `columns` | `number` | `1` | — |
| `showFooter` | `boolean` | `true` | — |
| `submitLabel` | `string` | `undefined` | — |
| `cancelLabel` | `string` | `undefined` | — |
| `showCancel` | `boolean` | `true` | — |
| `align` | `"start" \| "end" \| "between"` | `"end"` | — |
| `submitIcon` | `string` | `undefined` | — |
| `loadingAuto` | `boolean` | `false` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `submit` | `[event: unknown]` | — |
| `error` | `[event: unknown]` | — |
| `cancel` | `[]` | — |
| `change` | `[name: string, value: unknown, state: Record<string, unknown>]` | — |

## PhoneInput

源码：`packages/ui/src/components/form/PhoneInput.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `countryCode` | `string` | `"86"` | 国家/地区码，展示为 `+{countryCode}`，默认 `86`。 |
| `showCountryCode` | `boolean` | `true` | 是否展示国家码前缀，默认 true。 |
| `maxlength` | `number` | `11` | 最多保留的位数，默认 11。 |
| `format` | `boolean` | `true` | 失焦后是否按 3-4-4 分组展示，默认 true。 |
| `placeholder` | `string` | `undefined` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `disabled` | `boolean` | `false` | — |
| `readonly` | `boolean` | `false` | — |
| `name` | `string` | `undefined` | — |
| `id` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## DictSelect

源码：`packages/ui/src/components/form/DictSelect.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `dict` | `DictSource` | — | 字典来源：选项数组或已注册的字典名。 |
| `multiple` | `boolean` | `false` | — |
| `placeholder` | `string` | `undefined` | — |
| `showDot` | `boolean` | `true` | 是否为带语义色的选项渲染圆点，默认 true。 |
| `max` | `number` | `undefined` | 最大可选数量（`multiple` 时生效）。 |
| `disabled` | `boolean` | `false` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `undefined` | — |
| `variant` | `InputVariant` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## Tree

源码：`packages/ui/src/components/data/Tree.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `TreeNode[]` | — | — |
| `multiple` | `boolean` | `false` | — |
| `nested` | `boolean` | `true` | 是否按 `children` 递归渲染，默认开启。 |
| `labelKey` | `string` | `"label"` | — |
| `getKey` | `(item: TreeNode) => string` | `undefined` | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `"primary"` | — |
| `disabled` | `boolean` | `false` | — |
| `selectionBehavior` | `"toggle" \| "replace"` | `undefined` | — |
| `propagateSelect` | `boolean` | `undefined` | — |
| `bubbleSelect` | `boolean` | `undefined` | — |
| `loop` | `boolean` | `false` | — |
| `virtualize` | `boolean \| Record<string, unknown>` | `false` | — |
| `searchable` | `boolean` | `false` | 显示搜索框，按 `labelKey` 过滤节点并自动展开命中分支。 |
| `searchPlaceholder` | `string` | `undefined` | — |
| `checkable` | `boolean` | `false` | 勾选框展示，并自动启用多选。 |
| `loadData` | `(item: TreeNode) => Promise<TreeNode[]>` | `undefined` | 异步加载子节点；节点需标记 `lazy: true` 或 `leaf: false`。 |
| `draggable` | `boolean` | `false` | 开启节点拖拽排序：拖拽节点可放到目标前、内、后，拖放后抛 `drop` 与 `reorder`。 |
| `canDrop` | `(event: { item: TreeNode; target: TreeNode; position: TreeDropPosition }) => boolean` | `undefined` | 落点守卫：返回 false 禁止该次放置。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `search` | `[query: string]` | — |
| `load` | `[item: TreeNode, children: TreeNode[]]` | — |
| `load-error` | `[item: TreeNode, error: unknown]` | — |
| `drag-start` | `[item: TreeNode]` | — |
| `drag-over` | `[item: TreeNode, position: TreeDropPosition]` | — |
| `drag-end` | `[]` | — |
| `drop` | `[event: TreeDropEvent]` | — |
| `reorder` | `[items: TreeNode[]]` | — |

## Descriptions

源码：`packages/ui/src/components/data/Descriptions.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `DescriptionsItem[]` | — | — |
| `columns` | `1 \| 2 \| 3 \| 4` | `2` | 响应式列数：移动端单列，`sm` 起按该值分栏。 |
| `title` | `string` | `undefined` | 标题 / 描述。 |
| `description` | `string` | `undefined` | — |
| `bordered` | `boolean` | `false` | 描边表格样式（项之间显示分隔线）。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | `undefined` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `props` | — |

## Timeline

源码：`packages/ui/src/components/data/Timeline.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `TimelineItem[]` | — | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `"primary"` | — |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | — |
| `valueKey` | `string` | `"value"` | — |
| `reverse` | `boolean` | `false` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select` | `[event: Event, item: TimelineItem]` | — |

## Steps

源码：`packages/ui/src/components/data/Steps.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `StepItem[]` | — | — |
| `size` | `ControlSize` | `"md"` | — |
| `color` | `ControlColor` | `"primary"` | — |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | — |
| `valueKey` | `string` | `"value"` | — |
| `linear` | `boolean` | `true` | 是否必须按顺序推进，默认开启。 |
| `disabled` | `boolean` | `false` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `next` | `[item: StepItem]` | — |
| `prev` | `[item: StepItem]` | — |

## Statistic

源码：`packages/ui/src/components/data/Statistic.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `undefined` | — |
| `value` | `number \| string` | — | — |
| `prefix` | `string` | `undefined` | — |
| `suffix` | `string` | `undefined` | — |
| `precision` | `number` | `0` | — |
| `separator` | `string` | `"` | — |
| `hint` | `string` | `undefined` | — |
| `icon` | `string` | `undefined` | — |
| `tone` | `StatisticTone` | `"default"` | — |
| `trend` | `StatisticTrend` | `undefined` | — |
| `animated` | `boolean` | `true` | — |
| `duration` | `number` | `1200` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## CountTo

源码：`packages/ui/src/components/data/CountTo.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | — | — |
| `from` | `number` | `0` | 动画起点，默认 0。 |
| `duration` | `number` | `1200` | 动画时长（毫秒），默认 1200。 |
| `precision` | `number` | `0` | — |
| `separator` | `string` | `"` | — |
| `prefix` | `string` | `""` | — |
| `suffix` | `string` | `""` | — |
| `animated` | `boolean` | `true` | — |

## Progress

源码：`packages/ui/src/components/data/Progress.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `max` | `number` | `100` | 最大值，默认 100。 |
| `size` | `ControlSize` | `"md"` | 尺寸，与 Nuxt UI 的 `size` 对齐。 |
| `color` | `ControlColor` | `"primary"` | 语义色。 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | — |
| `status` | `boolean` | `false` | 强制显示数值；未传 `label` 时默认显示。 |
| `inverted` | `boolean` | `false` | — |
| `animation` | `"carousel" \| "carousel-inverse" \| "swing" \| "elastic"` | `"carousel"` | — |
| `label` | `string` | `undefined` | 状态区文案（通常放在进度条末端）。 |
| `showValue` | `boolean` | `true` | 是否显示百分比，默认 `true`。 |
| `format` | `(percent: number) => string` | `undefined` | 自定义百分比文案。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

## JsonViewer

源码：`packages/ui/src/components/data/JsonViewer.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `unknown` | — | 任意 JSON 值（对象、数组或基本类型）。 |
| `rootLabel` | `string` | `"root"` | 根节点标签，默认 `root`。 |
| `defaultExpandedDepth` | `number` | `1` | 初始展开层数：0 仅根收起，1 展开根，2 再展开第一层，默认 1。 |
| `maxHeight` | `string` | `"24rem"` | 内容区最大高度，默认 `24rem`。 |
| `copyable` | `boolean` | `true` | 显示复制按钮，默认 `true`。 |
| `bordered` | `boolean` | `true` | 是否带边框与底色，默认 `true`。 |
| `copyLabel` | `string` | `undefined` | — |
| `copiedLabel` | `string` | `undefined` | — |
| `emptyLabel` | `string` | `undefined` | — |
| `expandLabel` | `string` | `undefined` | — |
| `collapseLabel` | `string` | `undefined` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `copy` | `[text: string]` | — |

## QrCode

源码：`packages/ui/src/components/data/QrCode.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | — | 需要编码的文本（网址、文本片段等）。 |
| `size` | `number \| string` | `180` | 展示尺寸，数字按 px 处理，默认 180。 |
| `level` | `QrCodeLevel` | `"M"` | 纠错等级，默认 `M`。 |
| `margin` | `number` | `2` | 静区宽度（模块数），默认 2。 |
| `minVersion` | `number` | `undefined` | — |
| `maxVersion` | `number` | `undefined` | — |
| `maskPattern` | `number` | `undefined` | — |
| `boostEcc` | `boolean` | `undefined` | — |
| `invert` | `boolean` | `false` | — |
| `foreground` | `string` | `"#000000"` | 深色模块颜色。 |
| `background` | `string` | `"#ffffff"` | 浅色模块颜色。 |
| `alt` | `string` | `undefined` | 无障碍名称，缺省走 `uiConfig.qrcode.alt`。 |
| `loading` | `boolean` | `false` | 生成中：覆盖二维码并显示加载态。 |
| `expired` | `boolean` | `false` | 已过期：覆盖二维码并提供刷新操作。 |
| `loadingText` | `string` | `undefined` | — |
| `expiredText` | `string` | `undefined` | — |
| `refreshText` | `string` | `undefined` | — |
| `errorText` | `string` | `undefined` | — |
| `downloadable` | `boolean` | `false` | 是否显示下载按钮。 |
| `downloadName` | `string` | `undefined` | 下载文件名，默认 `qrcode.svg`。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `refresh` | `[]` | — |
| `download` | `[]` | — |
| `error` | `[error: unknown]` | — |

## List

源码：`packages/ui/src/components/data/List.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `readonly unknown[]` | — | — |
| `itemKey` | `ListKey` | `undefined` | 列表项主键：字段路径或函数；缺省用索引。 |
| `title` | `string` | `undefined` | — |
| `description` | `string` | `undefined` | — |
| `loading` | `boolean` | `false` | — |
| `loadingText` | `string` | `undefined` | — |
| `loadingRows` | `number` | `3` | — |
| `error` | `string \| Error \| boolean \| null` | `null` | — |
| `errorText` | `string` | `undefined` | — |
| `retryable` | `boolean` | `true` | — |
| `retryText` | `string` | `undefined` | — |
| `emptyText` | `string` | `undefined` | — |
| `emptyDescription` | `string` | `undefined` | — |
| `emptyIcon` | `string` | `"i-lucide-inbox"` | — |
| `bordered` | `boolean` | `true` | — |
| `divided` | `boolean` | `true` | — |
| `dense` | `boolean` | `false` | — |
| `selectable` | `boolean` | `false` | — |
| `multiple` | `boolean` | `false` | — |
| `disabled` | `boolean` | `false` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select` | `[item: unknown, index: number]` | — |
| `retry` | `[]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 列表项内容，作用域含 item / index / selected / toggle。 |
| `header` | 列表头部整体替换。 |
| `actions` | 头部右侧操作区。 |
| `loading` | 加载态替换。 |
| `error` | 错误态替换。 |
| `empty` | 空态替换。 |
| `footer` | 列表底部。 |

## VirtualList

源码：`packages/ui/src/components/data/VirtualList.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `readonly unknown[]` | — | — |
| `itemHeight` | `number` | `44` | 固定行高（像素），默认 44。 |
| `height` | `number \| string` | `320` | 视口高度：数字按 px，字符串原样作为 CSS 值。 |
| `overscan` | `number` | `3` | 视口上下额外渲染的条目数，默认 3。 |
| `itemKey` | `ListKey` | `undefined` | 列表项主键：字段路径或函数；缺省用索引。 |
| `loading` | `boolean` | `false` | — |
| `loadingText` | `string` | `undefined` | — |
| `error` | `string \| Error \| boolean \| null` | `null` | — |
| `errorText` | `string` | `undefined` | — |
| `retryable` | `boolean` | `true` | — |
| `retryText` | `string` | `undefined` | — |
| `emptyText` | `string` | `undefined` | — |
| `emptyDescription` | `string` | `undefined` | — |
| `emptyIcon` | `string` | `"i-lucide-inbox"` | — |
| `selectable` | `boolean` | `false` | — |
| `multiple` | `boolean` | `false` | — |
| `disabled` | `boolean` | `false` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select` | `[item: unknown, index: number]` | — |
| `retry` | `[]` | — |
| `scroll` | `[scrollTop: number]` | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 列表项内容，作用域含 item / index / selected / toggle。 |
| `header` | — |
| `footer` | — |
| `loading` | — |
| `error` | — |
| `empty` | — |

## Calendar

源码：`packages/ui/src/components/data/Calendar.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `locale` | `string` | `"zh-CN"` | 区域语言，用于月份与星期文案。 |
| `firstDayOfWeek` | `number` | `1` | 一周起始：0 = 周日，1 = 周一。 |
| `min` | `CalendarDate` | `undefined` | 可选最早日期。 |
| `max` | `CalendarDate` | `undefined` | 可选最晚日期。 |
| `disabledDate` | `(date: CalendarDate) => boolean` | `undefined` | 自定义禁用规则。 |
| `showToday` | `boolean` | `true` | 是否展示「今天」快捷按钮。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[date: CalendarDate]` | — |
| `select` | `[date: CalendarDate]` | — |
| `month-change` | `[month: CalendarDate]` | — |

## Image

源码：`packages/ui/src/components/data/Image.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | `""` | — |
| `alt` | `string` | `""` | — |
| `fit` | `ImageFit` | `"cover"` | 对应 `object-fit`。 |
| `width` | `number \| string` | `undefined` | 容器宽度：数字按 px，字符串原样作为 CSS 值。 |
| `height` | `number \| string` | `undefined` | 容器高度：数字按 px，字符串原样作为 CSS 值。 |
| `radius` | `"none" \| "sm" \| "md" \| "lg" \| "full"` | `"md"` | — |
| `lazy` | `boolean` | `true` | — |
| `preview` | `boolean` | `false` | 点击是否打开灯箱预览。 |
| `placeholder` | `string` | `undefined` | 加载中的占位图地址。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `load` | `[event: Event]` | — |
| `error` | `[event: Event]` | — |
| `preview` | `[]` | — |

## ImagePreview

源码：`packages/ui/src/components/data/ImagePreview.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | `""` | — |
| `alt` | `string` | `""` | — |
| `minScale` | `number` | `0.5` | — |
| `maxScale` | `number` | `4` | — |
| `zoomStep` | `number` | `0.25` | — |
| `rotateStep` | `number` | `90` | — |
| `downloadable` | `boolean` | `true` | 是否提供下载按钮。 |
| `closeOnOverlay` | `boolean` | `true` | 点击遮罩是否关闭。 |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `close` | `[]` | — |

## AvatarGroup

源码：`packages/ui/src/components/data/AvatarGroup.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `AvatarGroupItem[]` | — | — |
| `max` | `number` | `4` | 最多展示的头像数，超出折叠。 |
| `size` | `ControlSize` | `"md"` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `[item: AvatarGroupItem, index: number]` | — |

## DiffViewer

源码：`packages/ui/src/components/data/DiffViewer.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `before` | `string` | `""` | 变更前文本。 |
| `after` | `string` | `""` | 变更后文本。 |
| `mode` | `"unified" \| "split"` | `"unified"` | 统一视图（单列）或并排视图（左右两列）。 |
| `title` | `string` | `""` | 顶部标题，通常为文件名。 |
| `showLineNumbers` | `boolean` | `true` | — |
| `showStats` | `boolean` | `true` | — |
| `emptyText` | `string` | `undefined` | — |
| `maxHeight` | `string \| number` | `undefined` | 内容区最大高度（数字按 px 处理），超出滚动。 |
| `ui` | `UIProp` | `undefined` | 逐槽位覆写类名：root / header / title / stats / body / line / lineNumbers / lineNumber / marker / content / empty / splitRow / splitCell。 |
| `class` | `ClassValue` | — | — |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `header` | — |
| `empty` | — |

## Kanban

源码：`packages/ui/src/components/data/Kanban.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | — |
| `ui` | `UIProp` | `undefined` | — |
| `class` | `ClassValue` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `move` | `[event: KanbanMoveEvent]` | — |
| `change` | `[columns: KanbanColumn[]]` | — |

## Can

源码：`packages/ui/src/components/permission/Can.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `permission` | `string \| readonly string[]` | `undefined` | — |
| `role` | `string \| readonly string[]` | `undefined` | — |
| `mode` | `AccessMode` | `"any"` | — |
| `reverse` | `boolean` | `false` | 反转判定：不具备权限时渲染默认插槽。 |
