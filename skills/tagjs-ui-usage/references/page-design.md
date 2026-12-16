# 页面骨架与设计块

## PageShell

页面统一外壳：标题区 + 可选页签 + 主体。

| 属性          | 类型                   | 默认    | 说明                         |
| ------------- | ---------------------- | ------- | ---------------------------- |
| `title`       | `string`               | —       | 必填                         |
| `description` | `string`               | —       | 标题下说明                   |
| `tabs`        | `PageTabItem[]`        | —       | 有值才渲染 `PageTabs`        |
| `tab`         | `string`               | —       | 当前页签，受控 `v-model:tab` |
| `back`        | `boolean`              | `false` | 返回按钮                     |
| `size`        | `"md" \| "sm"`         | `"md"`  | 标题尺寸                     |
| `level`       | `"h1" \| "h2" \| "h3"` | `"h1"`  | 标题语义层级                 |

- 事件：`back`、`update:tab`
- 插槽：`default`、`meta`、`actions`

## PageHeader / PageTabs

- `PageHeader`：`PageShell` 的标题区，可单独使用；props：`title`（必填）、`description`、`back`、`size`、`level`；事件 `back`；插槽 `description`、`meta`、`actions`。
- `PageTabs`：`items: { key, label, count?, icon? }[]` + `v-model`，支持 ←/→/Home/End。

## ToolbarBand

列表页工具条：左侧筛选 + 右侧操作 + 内置刷新。

| 属性      | 默认    | 说明             |
| --------- | ------- | ---------------- |
| `loading` | `false` | 刷新按钮 loading |
| `refresh` | `true`  | 是否显示刷新按钮 |

- 事件：`refresh`；插槽：`filters`、`actions`

## StatStrip

指标条，`items: StatItem[]`，`StatItem = { label, value, hint?, tone?, icon? }`；`loading` 显示骨架。

## StatusDot

| 属性      | 类型                                                        | 默认     |
| --------- | ----------------------------------------------------------- | -------- |
| `label`   | `string`                                                    | 必填     |
| `tone`    | `"run" \| "done" \| "ended" \| "warn" \| "error" \| "idle"` | `"idle"` |
| `variant` | `"dot" \| "pill"`                                           | `"dot"`  |

## DataPanel

`UCard` 薄封装：`title`、`description`、`padding: "none" \| "sm" \| "md"`、`level`；插槽 `default`、`actions`、`footer`。

## 空态与骨架

- `EmptyState`：`title`（必填）、`description`、`icon`（默认 `i-lucide-inbox`）、`actionLabel`、`inline`；事件 `action`。
- `LoadingSkeleton`：`rows`（默认 4）、`variant: "stats" \| "table" \| "cards" \| "detail" \| "list"`、`label`；自带 `role="status"`。

## 字段展示

- `Descriptions`：`items: { key?, label, value?, mono?, span? }[]`、`columns: 1|2|3|4`（默认 2，移动端单列）、`title`、`description`、`bordered`（默认 `false`）；插槽 `header`、`extra`、`value`、`#<key>` / `#<label>`。
- `KeyValueGrid`：`items: { label, value?, mono?, span? }[]`、`columns: 1|2|3`（默认 2），是 `Descriptions` 的预设，`span` 为布尔（跨满整行）。

## 组合示例

```vue
<PageShell title="用户管理" description="统一管理账号与状态。" size="sm">
  <template #actions>
    <UButton icon="i-lucide-user-plus" label="新增用户" />
  </template>

  <StatStrip :items="stats" class="mb-4" />

  <DataPanel title="账号列表" padding="none">
    <ToolbarBand :loading="loading" @refresh="reload">
      <template #filters><SearchForm @submit="submit" @reset="reset" /></template>
    </ToolbarBand>
    <DataTable :columns="columns" :data="rows" :loading="loading" :total="total" />
  </DataPanel>
</PageShell>
```

## 覆写规则

1. 组件默认样式 → 2. `ui` 逐槽位覆写 → 3. 根 `class`。不要用 `:deep` 穿透原语。
