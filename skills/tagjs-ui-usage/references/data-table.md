# 数据表格与列表

## useListPage（首选）

把「服务端表格 + 筛选草稿 / 已应用 + URL 同步 + 首屏取数 + 详情 / 删除选择」收成一份声明。

```ts
const {
  page,
  pageSize,
  sorting,
  rows,
  total,
  loading,
  error,
  draft: filterDraft,
  applied: filterApplied,
  dirty: filterDirty,
  submit: submitFilters,
  applyFilters,
  resetFilters,
  reload,
  detail: { selected: detailUser, open: detailOpen, show: openDetail },
  deletion: { selected: pendingDelete, open: deleteOpen, show: askDelete },
} = useListPage<User, UserFilters>({
  fetcher: (query, { signal }) => fetchUsers(query, { signal }),
  initialPageSize: 5,
  initialFilters: { keyword: "", status: "all" },
  normalize: (filters) => ({ ...filters, keyword: filters.keyword.trim() }),
  // query: false, // 弹窗内列表或测试环境关闭 URL 同步
});
```

- `fetcher(query, { signal })` 接收 `{ page, pageSize, sorting, filters }` 与取消信号，返回 `{ rows, total }`。
- 除 `initialFilters`，还可传 `initialPage` / `initialPageSize` / `initialSorting`；`normalize` 在提交前归一化草稿。
- 返回值直接交给 `DataTable`；`draft` 绑定 `SearchForm` 字段；`submit` 归一化后写回 URL 并回到第一页。
- `applied` 是当前生效条件；页面内部联动筛选（如点指标卡）用 `applyFilters(next)` 一次同步草稿、条件与 URL。
- URL 同步默认按 `initialFilters` 字段名解析 / 序列化；需要自定义时传 `query: { parse, serialize }`，无路由环境传 `query: false`。
- 没有路由的列表用 `useServerTable`；只做筛选态同步用 `useSearchState`。

## DataTable

**受控模型**：`v-model:page`、`page-size`、`sorting`、`row-selection`、`column-visibility`、`column-pinning`、`column-sizing`、`column-filters`、`density`、`expanded`。

**主要属性**

| 属性                                                                      | 说明                           |
| ------------------------------------------------------------------------- | ------------------------------ |
| `columns` / `data`                                                        | 必填                           |
| `rowId`                                                                   | 行主键；不传用筛选后的全局序号 |
| `loading` / `error` / `errorTitle` / `retryable`                          | 三态                           |
| `total` / `unitLabel` / `pageSizeOptions`                                 | 分页                           |
| `paginate`                                                                | 本地分页；服务端保持 `false`   |
| `manualSorting` / `manualFiltering`                                       | 服务端排序 / 筛选              |
| `selectable` / `sticky` / `expandable` / `getSubRows`                     | 选择、粘性表头、树形           |
| `editable` / `editTrigger` / `virtualize` / `maxHeight`                   | 内联编辑、虚拟滚动             |
| `showFullscreen` / `showSettings` / `showExport` / `storageKey`           | 工具栏与持久化                 |
| `exportFormat` / `exportFileName`                                         | 导出格式（csv / xlsx）与文件名 |
| `summaryLabel`                                                            | 合计行首列文案                 |
| `columnResize` / `rowDraggable`                                           | 列宽拖拽、行拖拽排序           |
| `title` / `description` / `emptyTitle` / `emptyDescription` / `emptyIcon` | 标题与空态                     |
| `bordered` / `showSelectionBar`                                           | 容器边框、批量操作条           |

**事件**：`retry`、`export`、`cell-edit`、`row-reorder`

**插槽**：`toolbar`、`selection`、`error`、`footer`、`empty`、`loading`、`expanded`、`#<key>-cell`

**表格增强**：列配置 `summary`（`sum` / `avg` / `count` / `min` / `max` 或 `(rows, column) => unknown`）渲染合计行；`columnResize` 或单列 `resizable` 开启列宽拖拽，`v-model:column-sizing` 读写宽度；`rowDraggable` 首列附加拖拽手柄，完成时抛出 `rowReorder`（`{ from, to, row, rows }`）；`exportFormat="xlsx"` 使用无依赖 SpreadsheetML + ZIP 生成工作簿。

```ts
interface DataTableColumn {
  key: string;
  label?: string;
  align?: "left" | "center" | "right";
  width?: string;
  sortable?: boolean;
  pinned?: "left" | "right";
  hideable?: boolean;
  exportable?: boolean;
  editable?: boolean | "text" | "number" | "select";
  filter?: boolean | "text" | "select" | "number" | "date" | "dateRange";
  filterOptions?: { label: string; value: string | number | boolean }[];
  summary?: DataTableSummary;
  resizable?: boolean;
}
```

## 列表页组合

```vue
<PageShell title="用户管理" size="sm">
  <ToolbarBand :loading="loading" @refresh="reload">
    <template #filters>
      <SearchForm :bordered="false" :loading="loading" @submit="submitFilters" @reset="resetFilters">
        <UInput v-model="filterDraft.keyword" icon="i-lucide-search" size="sm" />
        <USelect v-model="filterDraft.status" :items="statusOptions" size="sm" />
      </SearchForm>
    </template>
  </ToolbarBand>

  <DataTable
    v-model:page="page"
    v-model:page-size="pageSize"
    v-model:sorting="sorting"
    :columns="columns"
    :data="rows"
    :total="total"
    :loading="loading"
    :error="error"
    manual-sorting
    manual-filtering
    retryable
    storage-key="my-app:users-table"
    @retry="reload"
  >
    <template #status-cell="{ row }">
      <StatusDot :label="row.original.statusLabel" :tone="row.original.statusTone" />
    </template>
  </DataTable>
</PageShell>
```

## TablePagination

独立分页条：`total`、`unitLabel`、`sizeOptions`、`v-model:page`、`v-model:page-size`；页大小变化自动回第一页。

## Pagination

通用分页器，不依赖表格：`total`、`v-model:page`、`v-model:page-size`、`pageSizes`、`simple`、`showTotal` / `showRange`、`unitLabel`；页大小变化回到第一页，总数收缩时自动收敛页码。

## Segmented

分段控制：`items`（`{ label, value, icon?, disabled? }[]`）、`v-model`、`size`、`block`、`disabled`；事件 `change(value)`。

## 注意

- 选择列固定 `3rem`；自定义 `width` 会参与固定列偏移计算。
- 无 `rowId` 时行主键为筛选后序号，增删行后可能错位，建议显式传主键字段。
- 导出用内置工具栏：`show-export` + `export-file-name`（事件 `export` 可接管），列状态用 `storage-key` 持久化密度 / 列显隐 / 固定列 / 列筛选。
- 工具栏的 `show-settings` 控制列设置入口，`show-fullscreen` 控制全屏；三者默认关闭，按需开启。
