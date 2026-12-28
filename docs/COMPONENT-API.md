# TagTag UI 组件 API 与封装约定

> 适用范围：`@tagjs/ui`（`packages/ui`）中对外导出的高阶组件。
> 本文记录组件 API（属性 / 事件 / 插槽 / 受控模型）与封装约定；完整 API 参考由 `pnpm gen:api` 生成并维护在 `docs/API.md`。
> 底层原语的能力仍然以 [Nuxt UI v4 文档](https://ui.nuxt.com) 为准，本文只描述 TagTag 封装后新增或收窄的部分。

---

## 1. 通用约定

### 1.1 引入方式

```ts
// 具名引入
import { DataTable, PageShell, StatusDot } from "@tagjs/ui";

// 或走自动导入前缀（由 vue-plugin 注册）
// <TagDataTable /> <TagPageShell /> <TagStatusDot />
```

组件内部依赖的 `@nuxt/ui` 由 `@tagjs/ui` 一并带入，宿主无需重复安装。

### 1.2 三种覆写通道

所有封装组件统一支持三种覆写方式，按以下顺序合并：

1. 组件内默认样式（`resolveUi` 的第一个参数）
2. `ui` 属性：逐槽位覆写，键名与原语槽位一致（`root` / `header` / `body` / `footer` …）
3. 根 `class`：合并到组件根节点，后写优先

```vue
<DataPanel title="成员" :ui="{ body: 'p-0', header: 'px-2' }" class="shadow-none" />
```

> 注意：`ui.root` 能否生效取决于底层原语是否有 `root` 槽位。`UBadge`、`UPopover` 没有 `root` 槽位，相关组件（`StatusDot` 的 pill 形态、`Popconfirm`）会把 `ui.root` 与 `class` 合并到徽标 / 触发元素上，避免类名被静默丢弃。

### 1.3 `data-slot` 标记

组件根节点及关键结构节点带 `data-slot`（如 `data-slot="root"`、`"title"`、`"actions"`），便于测试与用户侧定向样式：

```css
[data-slot="root"] {
  /* ... */
}
```

### 1.4 响应式配置

`AppShell` / `useShellSidebar` / `useResizablePanel` 的尺寸与持久化键均接受 `MaybeRefOrGetter`，运行期切换主题、侧栏配置或 `storageKey` 会即时生效，无需重建组件。

### 1.5 语义令牌

颜色与间距使用 Nuxt UI 语义令牌（`bg-default`、`text-muted`、`border-default`、`bg-elevated`、`text-highlighted`、`bg-primary`、`text-error` …），跟随 `html.dark` 自动切换，禁止在组件内写死色值。

---

## 2. 布局与页面

### PageShell

页面骨架：标题区 + 可选页签 + 主体。

| 属性          | 类型                   | 默认    | 说明                            |
| ------------- | ---------------------- | ------- | ------------------------------- |
| `title`       | `string`               | —       | 必填，页面标题                  |
| `description` | `string`               | —       | 标题下说明                      |
| `tabs`        | `PageTabItem[]`        | —       | 页签定义，有值才渲染 `PageTabs` |
| `tab`         | `string`               | —       | 当前页签 key，受控              |
| `back`        | `boolean`              | `false` | 显示返回按钮                    |
| `size`        | `"md" \| "sm"`         | `"md"`  | 标题尺寸                        |
| `level`       | `"h1" \| "h2" \| "h3"` | `"h1"`  | 标题语义层级                    |
| `ui`          | `UIProp`               | —       | 透传给 `PageHeader` 的槽位覆写  |
| `class`       | `ClassValue`           | —       | 合并到根节点                    |

- 事件：`back`、`update:tab`
- 插槽：`default`（主体）、`meta`（标题行附加信息）、`actions`（标题行右侧操作区）

```vue
<PageShell title="用户管理" :tabs="tabs" v-model:tab="tab" @back="router.back()">
  <template #actions><UButton label="新建" /></template>
  <DataTable ... />
</PageShell>
```

### PageHeader

`PageShell` 的标题区，可单独使用。

| 属性           | 类型                   | 默认    | 说明         |
| -------------- | ---------------------- | ------- | ------------ |
| `title`        | `string`               | —       | 必填         |
| `description`  | `string`               | —       | 说明         |
| `back`         | `boolean`              | `false` | 返回按钮     |
| `size`         | `"md" \| "sm"`         | `"md"`  | 尺寸         |
| `level`        | `"h1" \| "h2" \| "h3"` | `"h1"`  | 标题语义层级 |
| `ui` / `class` | —                      | —       | 同上         |

- 事件：`back`
- 插槽：`description`、`meta`、`actions`

### PageTabs

分段式页签条：浅色浮层承载，选中项为白色卡片，图标与计数随选中态着色；支持 ←/→/Home/End 键盘导航。

| 属性           | 类型            | 默认 | 说明                            |
| -------------- | --------------- | ---- | ------------------------------- |
| `items`        | `PageTabItem[]` | —    | `{ key, label, count?, icon? }` |
| `modelValue`   | `string`        | `""` | 当前 key（`v-model`）           |
| `ui` / `class` | —               | —    | 槽位覆写 / 根类名               |

- 事件：`update:modelValue`（始终回传字符串）

### ToolbarBand

列表页工具条：左侧筛选区 + 右侧操作区 + 内置刷新。

| 属性           | 类型      | 默认    | 说明              |
| -------------- | --------- | ------- | ----------------- |
| `loading`      | `boolean` | `false` | 刷新按钮 loading  |
| `refresh`      | `boolean` | `true`  | 是否显示刷新按钮  |
| `ui` / `class` | —         | —       | 槽位覆写 / 根类名 |

- 事件：`refresh`
- 插槽：`filters`、`actions`

### StatStrip

指标条，一格一个指标，基于 `UCard`。

| 属性           | 类型         | 默认    | 说明     |
| -------------- | ------------ | ------- | -------- |
| `items`        | `StatItem[]` | —       | 指标列表 |
| `loading`      | `boolean`    | `false` | 骨架态   |
| `ui` / `class` | —            | —       | 槽位覆写 |

```ts
interface StatItem {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "primary" | "success" | "warning" | "error";
  icon?: string;
}
```

### StatusDot

状态点 / 状态徽标。

| 属性      | 类型                                                        | 默认     | 说明                                 |
| --------- | ----------------------------------------------------------- | -------- | ------------------------------------ |
| `label`   | `string`                                                    | —        | 必填                                 |
| `tone`    | `"run" \| "done" \| "ended" \| "warn" \| "error" \| "idle"` | `"idle"` | 语义色                               |
| `variant` | `"dot" \| "pill"`                                           | `"dot"`  | 圆点 / 徽标                          |
| `ui`      | `UIProp`                                                    | —        | `dot` 用 `root`；`pill` 用 `base` 等 |
| `class`   | `ClassValue`                                                | —        | 合并到根节点                         |

> `variant="pill"` 时渲染 `UBadge`（无 `root` 槽位），`ui.root` 与 `class` 会一起落到徽标根节点。

### DataPanel

内容面板（`UCard` 薄封装），可带标题栏与页脚。

| 属性           | 类型                     | 默认     | 说明              |
| -------------- | ------------------------ | -------- | ----------------- |
| `title`        | `string`                 | —        | 标题（默认 h2）   |
| `description`  | `string`                 | —        | 描述              |
| `padding`      | `"none" \| "sm" \| "md"` | `"none"` | 内容区内边距      |
| `level`        | `"h1" \| "h2" \| "h3"`   | `"h2"`   | 标题语义层级      |
| `ui` / `class` | —                        | —        | 槽位覆写 / 根类名 |

- 插槽：`default`、`actions`（标题行右侧）、`footer`

### ShellUserMenu

外壳用户菜单，`AppShell` 侧栏、移动抽屉与门户顶栏共用；默认标准下拉菜单，可选账户面板形态。

| 属性         | 类型                   | 默认     | 说明                                            |
| ------------ | ---------------------- | -------- | ----------------------------------------------- |
| `items`      | `DropdownMenuItem[]`   | —        | `menu` 形态的菜单项                             |
| `name`       | `string`               | —        | 必填，显示名                                    |
| `username`   | `string`               | —        | 头像散列键与副标题兜底                          |
| `email`      | `string`               | —        | 面板头部副标题优先于 `username`                 |
| `role`       | `string`               | —        | 必填，角色文案                                  |
| `variant`    | `"menu" \| "panel"`    | `"menu"` | 下拉菜单 / 账户面板                             |
| `panelItems` | `ShellUserPanelItem[]` | `[]`     | 面板快捷入口（2 列卡片）                        |
| `logout`     | `ShellUserPanelItem`   | —        | 面板底部退出项                                  |
| `footer`     | `string`               | `""`     | 面板底部品牌文案                                |
| `compact`    | `boolean`              | `false`  | 紧凑触发，只显示头像与姓名，适合顶栏            |
| `side`       | `"top" \| "bottom"`    | `"top"`  | 面板弹出方向，侧栏底部用 `top`、顶栏用 `bottom` |
| `collapsed`  | `boolean`              | `false`  | 侧栏折叠态                                      |
| `ariaLabel`  | `string`               | —        | 显式可访问名称；缺省时由可见文本提供            |

```ts
interface ShellUserPanelItem {
  key?: string;
  label: string;
  description?: string;
  icon?: string;
  to?: string; // 传 to 渲染 RouterLink，点击后关闭面板
  onSelect?: () => void;
  disabled?: boolean;
}
```

> 面板只负责呈现与关闭，主题切换、退出登录等动作由宿主通过 `onSelect` 注入；`ShellUserConfig` 同步支持这些字段，便于整包传给 `AppShell`。

---

## 3. 数据展示

### EmptyState

空状态，支持整页与 inline 两种形态。

| 属性           | 类型      | 默认               | 说明                                    |
| -------------- | --------- | ------------------ | --------------------------------------- |
| `title`        | `string`  | —                  | 必填                                    |
| `description`  | `string`  | —                  | 描述（inline 模式下与操作按钮同时显示） |
| `icon`         | `string`  | `"i-lucide-inbox"` | 图标                                    |
| `actionLabel`  | `string`  | —                  | 操作按钮文案                            |
| `inline`       | `boolean` | `false`            | 行内紧凑形态                            |
| `ui` / `class` | —         | —                  | 统一走 `resolveUi`，两种形态都生效      |

- 事件：`action`

### KeyValueGrid

「标签 — 值」网格，基于 `Descriptions`。

| 属性           | 类型             | 默认 | 说明                              |
| -------------- | ---------------- | ---- | --------------------------------- |
| `items`        | `KeyValueItem[]` | —    | `{ label, value?, mono?, span? }` |
| `columns`      | `1 \| 2 \| 3`    | `2`  | 列数；`span` 项跨整行             |
| `ui` / `class` | —                | —    | 透传给 `Descriptions`             |

- 插槽：按 `label` 具名转发，`#<label>` 可自定义某一项的值

### Descriptions

描述列表，标题区 / 响应式列数 / 描边表格。

| 属性           | 类型                 | 默认    | 说明                                    |
| -------------- | -------------------- | ------- | --------------------------------------- |
| `items`        | `DescriptionsItem[]` | —       | `{ key?, label, value?, mono?, span? }` |
| `columns`      | `1 \| 2 \| 3 \| 4`   | `2`     | 移动端单列，`sm` 起分栏                 |
| `title`        | `string`             | —       | 标题                                    |
| `description`  | `string`             | —       | 描述                                    |
| `bordered`     | `boolean`            | `false` | 描边表格样式                            |
| `ui` / `class` | —                    | —       | 槽位覆写 / 根类名                       |

- 插槽：`header`（整块标题区）、`extra`（标题右侧操作区）、`value`（通用值兜底）、`#<item.key>` / `#<label>`（单项自定义）

### LoadingSkeleton

统一加载骨架。

| 属性           | 类型                                                  | 默认      | 说明     |
| -------------- | ----------------------------------------------------- | --------- | -------- |
| `rows`         | `number`                                              | `4`       | 行数     |
| `variant`      | `"stats" \| "table" \| "cards" \| "detail" \| "list"` | `"table"` | 形态     |
| `label`        | `string`                                              | i18n      | 读屏文案 |
| `ui` / `class` | —                                                     | —         | 槽位覆写 |

> 根节点带 `role="status"` / `aria-busy`，占位内容对读屏隐藏；动画使用 `motion-safe`，减少动态偏好下不脉动。

---

## 4. 反馈与确认

### Result

结果页 / 结果块。

| 属性           | 类型                                                                                | 默认     | 说明                         |
| -------------- | ----------------------------------------------------------------------------------- | -------- | ---------------------------- |
| `status`       | `"success" \| "error" \| "warning" \| "info" \| "403" \| "404" \| "500" \| "empty"` | `"info"` | 语义状态                     |
| `title`        | `string`                                                                            | `""`     | 不传时按 `status` 取默认文案 |
| `description`  | `string`                                                                            | `""`     | 不传时不渲染描述节点         |
| `icon`         | `string`                                                                            | —        | 覆盖默认图标                 |
| `bordered`     | `boolean`                                                                           | `false`  | 边框底色                     |
| `level`        | `"h1" \| "h2" \| "h3"`                                                              | `"h3"`   | 标题语义层级                 |
| `ui` / `class` | —                                                                                   | —        | 槽位覆写 / 根类名            |

- 插槽：`icon`、`title`、`description`、`extra`、`default`

### Dialog

通用对话框：标题 / 副标题 / 说明 / 图标 / 尺寸 / 异步确认 / 关闭守卫。

| 属性               | 类型                                                                    | 默认        | 说明                                     |
| ------------------ | ----------------------------------------------------------------------- | ----------- | ---------------------------------------- |
| `open`             | `boolean`                                                               | `false`     | `v-model:open`                           |
| `title`            | `string`                                                                | —           | 标题                                     |
| `subtitle`         | `string`                                                                | `""`        | 副标题，留在 header                      |
| `description`      | `string`                                                                | `""`        | 正文说明                                 |
| `icon`             | `string`                                                                | —           | 标题左侧图标                             |
| `tone`             | `"primary" \| "success" \| "info" \| "warning" \| "error" \| "neutral"` | `"primary"` | 语义色                                   |
| `danger`           | `boolean`                                                               | `false`     | 等价 `tone="error"`                      |
| `size`             | `"sm" \| "md" \| "lg" \| "xl" \| "full"`                                | `"md"`      | 尺寸                                     |
| `loading`          | `boolean`                                                               | `false`     | 确定按钮 loading                         |
| `showConfirm`      | `boolean`                                                               | `true`      | 显示确定按钮                             |
| `showCancel`       | `boolean`                                                               | `true`      | 显示取消按钮                             |
| `showFooter`       | `boolean`                                                               | `true`      | 显示页脚                                 |
| `closeOnConfirm`   | `boolean`                                                               | `true`      | 确认后自动关闭（异步场景设 `false`）     |
| `lockWhileLoading` | `boolean`                                                               | `true`      | loading 中禁止关闭                       |
| `beforeClose`      | `() => boolean \| Promise<boolean>`                                     | —           | 关闭前守卫，返回 `false` 取消            |
| `ui` / `class`     | —                                                                       | —           | `ui` 透传 `UModal`；`class` 并入 content |

- 事件：`confirm`、`cancel`
- 插槽：`default`、`subtitle`、`header-actions`、`footer`、`actions`、`confirm`

### Drawer

同 `Dialog`，额外支持 `side`。

| 属性   | 类型                                     | 默认      | 说明     |
| ------ | ---------------------------------------- | --------- | -------- |
| `side` | `"left" \| "right" \| "top" \| "bottom"` | `"right"` | 滑出方向 |

其余属性、事件、插槽与 `Dialog` 一致。

### ConfirmDialog

二次确认弹窗，`Dialog` 的语义化预设。

| 属性             | 类型      | 默认    | 说明             |
| ---------------- | --------- | ------- | ---------------- |
| `title`          | `string`  | —       | 必填             |
| `subtitle`       | `string`  | `""`    | 操作对象名等     |
| `description`    | `string`  | `""`    | 说明             |
| `confirmLabel`   | `string`  | —       | 默认取全局文案   |
| `cancelLabel`    | `string`  | —       | 默认取全局文案   |
| `danger`         | `boolean` | `false` | 错误色主按钮     |
| `loading`        | `boolean` | `false` | 确定按钮 loading |
| `closeOnConfirm` | `boolean` | `true`  | 确认后关闭       |
| `ui` / `class`   | —         | —       | 透传 `Dialog`    |

- 事件：`confirm`、`cancel`（取消事件会被完整转发）

### Popconfirm

气泡确认，默认插槽为触发元素。

| 属性             | 类型                                     | 默认        | 说明                              |
| ---------------- | ---------------------------------------- | ----------- | --------------------------------- |
| `open`           | `boolean`                                | `false`     | `v-model:open`                    |
| `title`          | `string`                                 | `""`        | 标题                              |
| `description`    | `string`                                 | `""`        | 说明                              |
| `confirmLabel`   | `string`                                 | —           | 确认文案                          |
| `cancelLabel`    | `string`                                 | —           | 取消文案                          |
| `tone`           | `DialogTone`                             | `"primary"` | 语义色                            |
| `danger`         | `boolean`                                | `false`     | 等价错误色                        |
| `loading`        | `boolean`                                | `false`     | 确认 loading                      |
| `placement`      | `"top" \| "right" \| "bottom" \| "left"` | `"top"`     | 气泡方向                          |
| `closeOnConfirm` | `boolean`                                | `true`      | 确认后关闭                        |
| `ui` / `class`   | —                                        | —           | `ui.root` 与 `class` 落到触发元素 |

- 事件：`confirm`、`cancel`
- 插槽：`default`（触发器）、`title`、`description`、`actions`、`confirm`

---

## 5. 表格

### DataTable

通用数据表：`UTable` + 工具栏 + 三态 + 分页 + 行选择 + 树形 / 展开 / 编辑 / 虚拟滚动 / 固定列 / 列筛选 / 持久化 / 导出。

**受控模型**

| 模型                        | 类型                                 | 说明       |
| --------------------------- | ------------------------------------ | ---------- |
| `v-model:page`              | `number`                             | 页码       |
| `v-model:page-size`         | `number`                             | 每页条数   |
| `v-model:row-selection`     | `Record<string, boolean>`            | 行选中状态 |
| `v-model:column-visibility` | `Record<string, boolean>`            | 列显隐     |
| `v-model:density`           | `"default" \| "compact"`             | 行高密度   |
| `v-model:expanded`          | `Record<string, boolean> \| boolean` | 展开行     |
| `v-model:sorting`           | `DataTableSort[]`                    | 排序状态   |
| `v-model:column-pinning`    | `DataTablePinning`                   | 左右固定列 |
| `v-model:column-filters`    | `Record<string, string>`             | 列筛选值   |

**主要属性**

| 属性                                            | 类型                                 | 默认         | 说明                                  |
| ----------------------------------------------- | ------------------------------------ | ------------ | ------------------------------------- |
| `columns`                                       | `DataTableColumn[]`                  | —            | 必填                                  |
| `data`                                          | `unknown[]`                          | —            | 必填                                  |
| `rowId`                                         | `string`                             | —            | 行主键；不传时使用筛选后的全局序号    |
| `loading`                                       | `boolean`                            | `false`      | 加载态                                |
| `error`                                         | `string \| Error \| boolean \| null` | `null`       | 错误态                                |
| `errorTitle`                                    | `string`                             | —            | 错误标题                              |
| `retryable`                                     | `boolean`                            | `false`      | 错误态显示重试                        |
| `total`                                         | `number`                             | —            | 总条数，传值后显示分页                |
| `unitLabel`                                     | `string`                             | —            | 分页单位                              |
| `pageSizeOptions`                               | `number[]`                           | —            | 每页条数选项                          |
| `paginate`                                      | `boolean`                            | `false`      | 本地分页；服务端分页保持 `false`      |
| `title` / `description`                         | `string`                             | `""`         | 表格上方标题 / 描述                   |
| `emptyTitle` / `emptyDescription` / `emptyIcon` | —                                    | —            | 空状态文案 / 图标                     |
| `selectable`                                    | `boolean`                            | `false`      | 首列复选框                            |
| `sticky`                                        | `boolean`                            | `false`      | 粘性表头                              |
| `expandable`                                    | `boolean`                            | `false`      | 行展开                                |
| `getSubRows`                                    | `(row) => unknown[]`                 | —            | 树形子行访问器                        |
| `rowIndent`                                     | `number`                             | `20`         | 树形缩进像素                          |
| `rotateExpandedIcon`                            | `boolean`                            | `true`       | 展开图标旋转                          |
| `editable`                                      | `boolean`                            | `false`      | 单元格内联编辑                        |
| `editTrigger`                                   | `"click" \| "dblclick"`              | `"dblclick"` | 编辑触发方式                          |
| `virtualize`                                    | `boolean \| object`                  | `false`      | 虚拟滚动                              |
| `maxHeight`                                     | `string`                             | `"28rem"`    | 虚拟滚动容器最大高度                  |
| `virtualRowHeight`                              | `number`                             | —            | 行高估算                              |
| `manualSorting`                                 | `boolean`                            | `false`      | 服务端排序                            |
| `manualFiltering`                               | `boolean`                            | `false`      | 服务端筛选                            |
| `showFullscreen`                                | `boolean`                            | `false`      | 全屏切换                              |
| `storageKey`                                    | `string`                             | —            | 密度 / 列显隐 / 固定列 / 筛选持久化键 |
| `bordered`                                      | `boolean`                            | `true`       | 容器边框与底色                        |
| `showSelectionBar`                              | `boolean`                            | `true`       | 选中行批量操作条                      |
| `showSettings`                                  | `boolean`                            | `false`      | 列显隐 / 行高设置入口                 |
| `showExport`                                    | `boolean`                            | `false`      | CSV 导出入口                          |
| `exportFileName`                                | `string`                             | —            | 导出文件名，默认取 `title`            |
| `ui` / `class`                                  | —                                    | —            | 槽位覆写 / 外层容器类名               |

**事件**：`retry`、`export`、`cell-edit`

**插槽**：`toolbar`、`selection`、`error`、`footer`、`empty`、`loading`、`expanded`、`#<key>-cell`

```ts
interface DataTableColumn {
  key: string; // 同时作为 #<key>-cell 插槽名
  label?: string;
  align?: "left" | "center" | "right";
  width?: string; // CSS 宽度，如 "12rem"
  sortable?: boolean;
  pinned?: "left" | "right";
  hideable?: boolean;
  exportable?: boolean;
  editable?: boolean | "text" | "number" | "select";
  editOptions?: { label: string; value: string | number | boolean }[];
  editProps?: Record<string, unknown>;
  filter?: boolean | "text" | "select" | "number";
  filterOptions?: { label: string; value: string | number | boolean }[];
  filterPlaceholder?: string;
  filterFn?: (value: unknown, query: string) => boolean;
  headerClass?: ClassValue;
  cellClass?: ClassValue;
}
```

> 选择列固定宽 `3rem`（TanStack `size: 48`），表头 / 单元格宽度与固定列偏移三者对齐；自定义 `width` 会换算成像素尺寸参与 `getStart` 计算。

### TablePagination

独立分页条。

| 属性           | 类型       | 默认 | 说明                                         |
| -------------- | ---------- | ---- | -------------------------------------------- |
| `total`        | `number`   | —    | 必填                                         |
| `unitLabel`    | `string`   | —    | 单位文案                                     |
| `sizeOptions`  | `number[]` | —    | 每页条数选项                                 |
| `ui` / `class` | —          | —    | 槽位覆写（`root` / `select` / `pagination`） |

- 模型：`v-model:page`、`v-model:page-size`
- 每页条数变化时自动回到第一页；总数收缩时把越界页码收敛到最后一页。

---

## 6. 表单

### Form

组合 `UForm`，内置栅格、页脚与提交态。

| 属性           | 类型                                | 默认    | 说明                                                              |
| -------------- | ----------------------------------- | ------- | ----------------------------------------------------------------- |
| `state`        | `Record<string, unknown>`           | —       | 必填，响应式表单对象                                              |
| `schema`       | `unknown`                           | —       | Standard Schema（zod / valibot 等）                               |
| `validate`     | `(state) => unknown`                | —       | 自定义校验                                                        |
| `validateOn`   | `("blur" \| "change" \| "input")[]` | —       | 校验时机                                                          |
| `loading`      | `boolean`                           | `false` | 提交 loading                                                      |
| `disabled`     | `boolean`                           | `false` | 整体禁用                                                          |
| `columns`      | `number`                            | `1`     | 字段栅格列数（`sm` 起生效；1–4 用预设类，其余走 CSS 栅格，如 24） |
| `showFooter`   | `boolean`                           | `true`  | 显示页脚                                                          |
| `submitLabel`  | `string`                            | —       | 提交文案                                                          |
| `cancelLabel`  | `string`                            | —       | 取消文案                                                          |
| `showCancel`   | `boolean`                           | `true`  | 显示取消                                                          |
| `align`        | `"start" \| "end" \| "between"`     | `"end"` | 页脚对齐                                                          |
| `submitIcon`   | `string`                            | —       | 提交按钮图标                                                      |
| `loadingAuto`  | `boolean`                           | `false` | 提交时自动禁用字段                                                |
| `ui` / `class` | —                                   | —       | 槽位覆写 / 根类名                                                 |

- 事件：`submit`、`error`
- 插槽：`default`、`footer`、`actions`、`submit`

### FormItem

字段包装（`UFormField`），支持栅格跨列。

| 属性                   | 类型                         | 默认         | 说明              |
| ---------------------- | ---------------------------- | ------------ | ----------------- |
| `name`                 | `string`                     | —            | 字段名            |
| `label`                | `string`                     | —            | 标签              |
| `description`          | `string`                     | —            | 说明              |
| `help` / `hint`        | `string`                     | —            | 帮助 / 提示       |
| `error`                | `boolean \| string`          | —            | 错误              |
| `required`             | `boolean`                    | `false`      | 必填              |
| `size`                 | `"sm" \| "md" \| "lg"`       | `"md"`       | 尺寸              |
| `orientation`          | `"vertical" \| "horizontal"` | `"vertical"` | 排列              |
| `span`                 | `1 \| 2 \| 3 \| 4 \| "full"` | `1`          | 跨列              |
| `errorPattern`         | `RegExp`                     | —            | 错误匹配          |
| `eagerValidation`      | `boolean`                    | `false`      | 提前校验          |
| `validateOnInputDelay` | `number`                     | —            | 输入校验防抖      |
| `ui` / `class`         | —                            | —            | 槽位覆写 / 根类名 |

### FormDialog

`Dialog` + `Form`，内置提交生命周期。

| 属性                                 | 类型                               | 默认        | 说明                   |
| ------------------------------------ | ---------------------------------- | ----------- | ---------------------- |
| `open`                               | `boolean`                          | `false`     | `v-model:open`         |
| `title`                              | `string`                           | —           | 必填                   |
| `subtitle` / `description`           | `string`                           | `""`        | 副标题 / 说明          |
| `state`                              | `Record<string, unknown>`          | —           | 必填                   |
| `schema` / `validate` / `validateOn` | —                                  | —           | 同 `Form`              |
| `columns`                            | `1 \| 2 \| 3 \| 4`                 | `1`         | 栅格列数               |
| `size`                               | `DialogSize`                       | `"md"`      | 弹窗尺寸               |
| `tone`                               | `DialogTone`                       | `"primary"` | 语义色                 |
| `submitLabel` / `cancelLabel`        | `string`                           | —           | 按钮文案               |
| `loading`                            | `boolean`                          | `false`     | 外部提交态             |
| `onSubmit`                           | `(event) => void \| Promise<void>` | —           | 由组件管理提交生命周期 |
| `closeOnSuccess`                     | `boolean`                          | `true`      | 成功后关闭             |
| `ui` / `class` / `formUi`            | —                                  | —           | 弹窗 / 表单槽位覆写    |

- 事件：`submit`、`success`、`error`、`cancel`
- 插槽：`default`、`actions`、`footer`

### SearchForm

搜索栏，`inline` 行内筛选条 / `grid` 字段栅格。行内模式按容器宽度排成自适应栅格（列宽 8rem–14rem，桌面最多 4 列），首行放不下的字段自动折叠进展开区（无需手动分组）；展开后常显字段与 `#advanced` 字段在同一栅格内连续排成多行（每行多个字段，不会每项独占一行），操作区固定在首行右侧。

| 属性                                                           | 类型                   | 默认       | 说明                                                 |
| -------------------------------------------------------------- | ---------------------- | ---------- | ---------------------------------------------------- |
| `layout`                                                       | `"inline" \| "grid"`   | `"inline"` | 排列方式                                             |
| `columns`                                                      | `2 \| 3 \| 4`          | `3`        | 栅格模式列数                                         |
| `bordered`                                                     | `boolean`              | `true`     | 边框                                                 |
| `loading`                                                      | `boolean`              | `false`    | 查询按钮 loading                                     |
| `live`                                                         | `boolean`              | `false`    | 即时筛选，隐藏提交                                   |
| `showSubmit`                                                   | `boolean`              | `true`     | 显示提交                                             |
| `showReset`                                                    | `boolean`              | `true`     | 显示重置                                             |
| `submitLabel` / `resetLabel` / `expandLabel` / `collapseLabel` | `string`               | —          | 文案                                                 |
| `defaultExpanded`                                              | `boolean`              | `false`    | 默认展开进阶字段                                     |
| `expanded`                                                     | `boolean \| undefined` | —          | `v-model:expanded` 受控展开                          |
| `ui` / `class`                                                 | —                      | —          | 槽位覆写（`root` / `grid` / `actions` / `advanced`） |

- 事件：`submit`、`reset`
- 插槽：`default`（常显字段，首行放不下的自动折叠）、`advanced`（展开字段，与常显字段同栅格连续排列）、`actions`（操作区左侧附加控件）

---

## 7. 使用建议

1. **页面骨架固定组合**：`PageShell` + `ToolbarBand` + `DataPanel` + `DataTable`，不要在页面里手写卡片和标题。
2. **类名覆写优先用 `ui`**：根级微调用 `class`，槽位级用 `ui`；不要用 `:deep` 穿透原语内部。
3. **表格服务端模式**：`manualSorting` / `manualFiltering` + `v-model:*` 状态，配合 `useServerTable` 统一查询态，`paginate` 保持 `false`。
4. **弹层异步确认**：`closeOnConfirm=false`，成功后由宿主关闭；`loading` 期间默认锁定关闭。
5. **新组件必须带测试**：至少覆盖默认渲染、事件、`ui` / `class` 合并三件事。
