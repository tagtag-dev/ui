import { vueSfc } from "@/lib/snippet";

export const shellCode = vueSfc(
  `<PageHeader title="成员管理" description="管理团队成员、角色与邀请状态。" size="sm" level="h3">
  <template #actions>
    <UButton label="邀请成员" icon="i-lucide-user-plus" size="sm" />
  </template>
</PageHeader>

<PageShell
  title="订单详情"
  description="页面骨架把标题、页签与内容收拢为一层。"
  :tabs="tabs"
  v-model:tab="tab"
>
  <DataPanel title="审批动态">
    内容插槽 · 当前页签：{{ tab }}
  </DataPanel>
</PageShell>

<PageTabs v-model="tab" :items="tabs" />`,
  `import { ref } from "vue";
import { DataPanel, PageHeader, PageShell, PageTabs, type PageTabItem } from "@tagjs/ui";

const tab = ref("overview");
const tabs: PageTabItem[] = [
  { key: "overview", label: "概览", count: 12 },
  { key: "members", label: "成员", count: 8 },
  { key: "settings", label: "设置" },
];`,
);

export const statCode = vueSfc(
  `<StatStrip :items="stats" />
<StatusDot label="运行中" tone="run" />
<StatusDot label="已完成" tone="done" variant="pill" />`,
  `import { StatStrip, StatusDot, type StatItem } from "@tagjs/ui";

const stats: StatItem[] = [
  { label: "活跃用户", value: "1,284", tone: "primary", icon: "i-lucide-users" },
  { label: "今日申请", value: 36, tone: "success", hint: "较昨日 +12%" },
  { label: "待处理", value: 5, tone: "warning" },
  { label: "异常", value: 0, tone: "error" },
];`,
);

export const panelCode = vueSfc(
  `<DataPanel title="审批动态" description="最近 24 小时的流程事件" padding="md" level="h3">
  <template #actions>
    <UButton label="查看全部" variant="link" size="sm" />
  </template>
  <p>面板正文内容，配合标题、说明与右侧动作使用。</p>
</DataPanel>

<EmptyState
  title="还没有任何应用"
  description="创建你的第一个业务应用，或从行业模板开始。"
  action-label="创建应用"
  icon="i-lucide-package-plus"
/>

<LoadingSkeleton variant="stats" :rows="2" />
<LoadingSkeleton variant="list" :rows="3" />`,
  `import { DataPanel, EmptyState, LoadingSkeleton } from "@tagjs/ui";`,
);

export const kvCode = vueSfc(
  `<KeyValueGrid :items="fields" :columns="2" />
<TablePagination
  v-model:page="page"
  v-model:page-size="pageSize"
  :total="rows.length"
  :size-options="[4, 6, 10]"
/>`,
  `import { ref } from "vue";
import { KeyValueGrid, TablePagination, type KeyValueItem } from "@tagjs/ui";

const fields: KeyValueItem[] = [
  { label: "实例编号", value: "WF-2026-0481", mono: true },
  { label: "发起人", value: "林可" },
  { label: "所属部门", value: "研发中心" },
  { label: "创建时间", value: "2026-12-10 09:24" },
];

const rows = Array.from({ length: 12 }, (_, i) => ({ id: i + 1 }));
const page = ref(1);
const pageSize = ref(4);`,
);

export const paginationCode = vueSfc(
  `<Pagination
  v-model:page="page"
  v-model:page-size="pageSize"
  :total="126"
  :page-sizes="[10, 20, 50]"
/>

<Pagination v-model:page="simplePage" :total="126" :page-size="10" simple :show-total="false" />`,
  `import { ref } from "vue";
import { Pagination } from "@tagjs/ui";

const page = ref(1);
const pageSize = ref(10);
const simplePage = ref(2);`,
);

export const segmentedCode = vueSfc(
  `<Segmented v-model="view" :items="views" />
<Segmented v-model="status" :items="statuses" block size="sm" />`,
  `import { ref } from "vue";
import { Segmented, type SegmentedItem } from "@tagjs/ui";

const view = ref("board");
const views: SegmentedItem[] = [
  { label: "看板", value: "board", icon: "i-lucide-kanban" },
  { label: "列表", value: "list", icon: "i-lucide-list" },
  { label: "报表", value: "report", icon: "i-lucide-chart-column" },
];

const status = ref("all");
const statuses: SegmentedItem[] = [
  { label: "全部", value: "all" },
  { label: "运行中", value: "running" },
  { label: "已停用", value: "stopped" },
];`,
);

export const tableCode = vueSfc(
  `<DataTable
  v-model:page="page"
  v-model:page-size="pageSize"
  :columns="columns"
  :data="rows"
  row-id="id"
  selectable
  paginate
  storage-key="tagtag-docs:design-table"
  :bordered="false"
/>`,
  `import { ref } from "vue";
import { DataTable, type DataTableColumn } from "@tagjs/ui";

const columns: DataTableColumn[] = [
  { key: "name", label: "名称", sortable: true, filter: true },
  { key: "owner", label: "负责人", filter: true },
  {
    key: "status",
    label: "状态",
    filter: "select",
    filterOptions: [
      { label: "运行中", value: "运行中" },
      { label: "已停用", value: "已停用" },
    ],
  },
  { key: "amount", label: "预算", align: "right", sortable: true, filter: "number" },
  { key: "joined", label: "加入日期", filter: "dateRange" },
];

const rows = [
  { id: 1, name: "审批流分析", owner: "林可", status: "运行中", amount: 12800, joined: "2026-12-01" },
  { id: 2, name: "报表中心", owner: "周然", status: "运行中", amount: 8600, joined: "2026-12-05" },
  { id: 3, name: "消息聚合", owner: "陈默", status: "已停用", amount: 3200, joined: "2026-12-09" },
];

const page = ref(1);
const pageSize = ref(4);`,
);

export const editCode = vueSfc(
  `<DataTable
  :columns="editableColumns"
  :data="editableRows"
  row-id="id"
  editable
  show-export
  :bordered="false"
  @cell-edit="onCellEdit"
/>`,
  `import { ref } from "vue";
import { DataTable, type DataTableColumn } from "@tagjs/ui";

const editableColumns: DataTableColumn[] = [
  { key: "name", label: "名称" },
  { key: "amount", label: "预算", align: "right", editable: "number", editProps: { step: 100 } },
  {
    key: "status",
    label: "状态",
    editable: "select",
    editOptions: [
      { label: "运行中", value: "运行中" },
      { label: "已停用", value: "已停用" },
    ],
  },
];

const editableRows = ref([
  { id: 1, name: "审批流分析", amount: 12800, status: "运行中" },
  { id: 2, name: "报表中心", amount: 8600, status: "已停用" },
]);

function onCellEdit(payload: { row: unknown; key: string; value: unknown }): void {
  const target = payload.row as Record<string, unknown>;
  target[payload.key] = payload.value;
}`,
);

export const toolbarCode = vueSfc(
  `<ToolbarBand :refresh="true">
  <template #filters>
    <UInput icon="i-lucide-search" placeholder="搜索名称" size="sm" class="w-48" />
    <USelect :items="['全部状态', '运行中', '已停用']" size="sm" class="w-32" />
  </template>
  <template #actions>
    <UButton label="新建" icon="i-lucide-plus" size="sm" />
  </template>
</ToolbarBand>`,
  `import { ToolbarBand } from "@tagjs/ui";`,
);

export const tableAdvancedCode = vueSfc(
  `<DataTable
  v-model:column-sizing="columnSizing"
  :columns="columns"
  :data="rows"
  row-id="id"
  summary-label="合计"
  column-resize
  row-draggable
  export-format="xlsx"
  show-export
  @row-reorder="applyOrder"
  @export="onExport"
/>`,
  `import { ref } from "vue";
import {
  DataTable,
  type DataTableColumn,
  type DataTableRowReorderEvent,
} from "@tagjs/ui";

const columnSizing = ref<Record<string, number>>({});
const rows = ref([
  { id: "a", name: "林可", amount: 1200 },
  { id: "b", name: "周然", amount: 860 },
]);
const columns: DataTableColumn[] = [
  { key: "name", label: "姓名", width: "200px" },
  { key: "amount", label: "金额", align: "right", summary: "sum" },
];

function applyOrder(event: DataTableRowReorderEvent): void {
  rows.value = event.rows as typeof rows.value;
}

function onExport(): void {
  // 导出由内置工具栏触发，可按需埋点
}`,
);

export const confirmCode = vueSfc(
  `<UButton label="删除记录" color="error" variant="soft" @click="open = true" />
<ConfirmDialog
  v-model:open="open"
  title="删除该记录？"
  subtitle="审批流分析"
  description="删除后不可恢复，请谨慎操作。"
  danger
  confirm-label="删除"
  @confirm="open = false"
/>`,
  `import { ref } from "vue";
import { ConfirmDialog } from "@tagjs/ui";

const open = ref(false);`,
);
