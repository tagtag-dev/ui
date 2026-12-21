# 页面配方（端到端）

从零加一个后台页面，按顺序走：路由 → 取数 → 列表页 → 详情 / 新增 / 删除 → 权限 → 自检。示例以「用户管理」为蓝本，真实实现见 `packages/demo/src/pages/admin/Users.vue`。

## 1. 路由

```ts
// routes.ts
{
  path: "users",
  name: "users",
  component: () => import("./pages/UsersPage.vue"),
  meta: { title: "用户管理", permission: "user:read" },
}
```

- `meta.title` 写页面标题；`meta.public` 跳过登录校验；`meta.permission` 由 `createTagTagRouter` 统一校验。
- 管理区页面挂在 `adminPrefix` 下，`canAccessAdmin` 不满足会被拦截。
- 页面需要进标签页时，布局在路由变化后调用 `useTagTabsStore().add("admin", { path, title, icon })`。

## 2. 取数

`fetcher` 是唯一与后端耦合的地方，签名 `(query, { signal }) => Promise<{ rows, total }>`：

```ts
import { createTagTag } from "@tagjs/core";
import type { DataTableColumn, DataTableSort } from "@tagjs/ui";

const tagtag = createTagTag({ config: { apiBase: "/api" } });

interface UserFilters {
  keyword: string;
  status: "all" | "active" | "disabled";
}

async function fetchUsers(
  query: { page: number; pageSize: number; sorting: DataTableSort[]; filters: UserFilters },
  { signal }: { signal: AbortSignal },
) {
  return tagtag.http.get<{ rows: User[]; total: number }>("/users", {
    query: {
      page: query.page,
      pageSize: query.pageSize,
      sort: query.sorting[0]?.id,
      order: query.sorting[0]?.desc ? "desc" : "asc",
      ...query.filters,
    },
    signal,
  });
}
```

服务端分页保持 `paginate=false`（默认），把 `page / pageSize / sorting` 交给接口；本地数组才开 `paginate`。

## 3. 列表页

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
  dirty: filterDirty,
  submit: submitFilters,
  resetFilters,
  reload,
  detail: { selected: detailUser, open: detailOpen, show: openDetail },
  deletion: { selected: pendingDelete, open: deleteOpen, show: askDelete },
} = useListPage<User, UserFilters>({
  fetcher: fetchUsers,
  initialPageSize: 10,
  initialFilters: { keyword: "", status: "all" },
});
```

模板按 `PageShell → ToolbarBand(SearchForm) → DataTable` 组合，`#<key>-cell` 渲染自定义列（状态用 `StatusDot`，角色用 `UBadge`）：

```vue
<PageShell title="用户管理" size="sm">
  <template #actions>
    <UButton v-permission="'user:create'" label="新增用户" @click="openCreate" />
  </template>

  <ToolbarBand :loading="loading" @refresh="reload">
    <template #filters>
      <SearchForm :bordered="false" :loading="loading" @submit="submitFilters" @reset="resetFilters">
        <UInput v-model="filterDraft.keyword" icon="i-lucide-search" size="sm" />
        <USelect v-model="filterDraft.status" :items="statusOptions" size="sm" />
      </SearchForm>
    </template>
    <template #actions>
      <span v-if="filterDirty" class="text-xs text-warning">有未应用的修改</span>
      <span class="text-xs text-dimmed">共 {{ total }} 条</span>
    </template>
  </ToolbarBand>

  <DataTable
    v-model:page="page" v-model:page-size="pageSize" v-model:sorting="sorting"
    row-id="id"
    :columns="columns" :data="rows" :total="total"
    :loading="loading" :error="error" retryable
    storage-key="my-app:users-table" show-export show-settings
    @retry="reload"
  >
    <template #status-cell="{ row }">
      <StatusDot :label="statusLabel(row.original.status)" :tone="statusTone(row.original.status)" />
    </template>
  </DataTable>
</PageShell>
```

列定义只放结构与能力，不放渲染逻辑：

```ts
const columns: DataTableColumn[] = [
  { key: "name", label: "用户", sortable: true, pinned: "left" },
  { key: "status", label: "状态", align: "center" },
  { key: "actions", label: "操作", align: "right", exportable: false, pinned: "right" },
];
```

## 4. 详情 / 新增 / 删除

- 详情：`detail.open` 直接绑 `v-model:open`，`detail.selected` 是当前行；内容用 `Descriptions`。
- 新增：`FormDialog` + `FormItem`，传 `:on-submit` 时组件管理 loading 与关闭；成功后 `reload()` + `message.success(...)`。
- 删除：`ConfirmDialog` 用 `deletion.open` / `deletion.selected`，确认后过滤本地数据（或调接口）再 `reload()`。
- 弹窗关闭时把 `selected` 置空由 `useListPage` 自动处理，不要另写双绑 computed。

```vue
<Drawer v-model:open="detailOpen" :title="detailUser?.name" :show-footer="false">
  <Descriptions :items="detailItems" :columns="1" bordered />
</Drawer>

<FormDialog
  v-model:open="createOpen"
  title="新增用户"
  :state="draft"
  :columns="2"
  :on-submit="handleCreate"
>
  <FormItem name="name" label="姓名" required><UInput v-model="draft.name" /></FormItem>
</FormDialog>

<ConfirmDialog v-model:open="deleteOpen" danger title="删除用户" @confirm="confirmDelete" />
```

## 5. 权限三处一致

| 位置 | 写法                                                           |
| ---- | -------------------------------------------------------------- |
| 路由 | `meta: { permission: "user:read" }`                            |
| 按钮 | `v-permission="'user:create'"`（保留布局）或 `<Can>`（不占位） |
| 逻辑 | `usePermission().can([...], "all")` / `auth.hasPermission()`   |

权限码由后端 `/auth/me` 返回的 `permissions` 决定；`*` 视为全量。

## 6. 自检

- [ ] `PageShell` 有 `title`，页面无手写卡片标题。
- [ ] `DataTable` 绑定了 `page / pageSize / sorting`，服务端分页 `paginate=false`。
- [ ] 列表显式 `row-id`，增删行后不错位。
- [ ] 筛选草稿绑 `draft`，提交走 `submit`，`dirty` 有提示。
- [ ] 详情 / 删除复用 `detail` / `deletion`，没有重复的 `ref`。
- [ ] 只使用语义令牌（`text-muted`、`bg-default`、`border-default`），没有硬编码颜色。
- [ ] 新增 / 删除成功后刷新列表并给出 `message` 反馈。
- [ ] 权限码与路由 `meta.permission` 一致。
