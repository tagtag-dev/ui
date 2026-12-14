<script setup lang="ts">
import { computed, ref } from "vue";
import {
  ConfirmDialog,
  DataPanel,
  DataTable,
  EmptyState,
  KeyValueGrid,
  LoadingSkeleton,
  PageHeader,
  PageShell,
  PageTabs,
  StatStrip,
  StatusDot,
  TablePagination,
  ToolbarBand,
  type DataTableColumn,
  type KeyValueItem,
  type PageTabItem,
  type StatItem,
} from "@tagtag/ui";
import ApiTable from "@/components/ApiTable.vue";
import DemoCard from "@/components/DemoCard.vue";
import DocsCallout from "@/components/DocsCallout.vue";
import DocsSection from "@/components/DocsSection.vue";
import PageTitle from "@/components/PageTitle.vue";
import { vueSfc } from "@/lib/snippet";

const tab = ref("overview");
const tabs: PageTabItem[] = [
  { key: "overview", label: "概览", count: 12 },
  { key: "members", label: "成员", count: 8 },
  { key: "settings", label: "设置" },
];

const stats: StatItem[] = [
  { label: "活跃用户", value: "1,284", tone: "primary", icon: "i-lucide-users" },
  { label: "今日申请", value: 36, tone: "success", hint: "较昨日 +12%" },
  { label: "待处理", value: 5, tone: "warning" },
  { label: "异常", value: 0, tone: "error" },
];

const fields: KeyValueItem[] = [
  { label: "实例编号", value: "WF-2026-0481", mono: true },
  { label: "发起人", value: "林可" },
  { label: "所属部门", value: "研发中心" },
  { label: "创建时间", value: "2026-12-10 09:24" },
];

const confirmOpen = ref(false);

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
];
const rows = [
  { id: 1, name: "审批流分析", owner: "林可", status: "运行中", amount: 12800 },
  { id: 2, name: "报表中心", owner: "周然", status: "运行中", amount: 8600 },
  { id: 3, name: "消息聚合", owner: "陈默", status: "已停用", amount: 3200 },
  { id: 4, name: "权限中心", owner: "韩梅梅", status: "运行中", amount: 15400 },
  { id: 5, name: "流程编排", owner: "王强", status: "已停用", amount: 6100 },
  { id: 6, name: "数据集成", owner: "赵敏", status: "运行中", amount: 9800 },
];
const page = ref(1);
const pageSize = ref(4);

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
  { id: 3, name: "消息聚合", amount: 3200, status: "运行中" },
]);

function onCellEdit(payload: {
  row: unknown;
  key: string;
  value: string | number | boolean | null;
}): void {
  const target = payload.row as Record<string, unknown>;
  target[payload.key] = payload.value;
}

const pagedRows = computed(() =>
  rows.slice((page.value - 1) * pageSize.value, page.value * pageSize.value),
);

const shellCode = vueSfc(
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
import { DataPanel, PageHeader, PageShell, PageTabs, type PageTabItem } from "@tagtag/ui";

const tab = ref("overview");
const tabs: PageTabItem[] = [
  { key: "overview", label: "概览", count: 12 },
  { key: "members", label: "成员", count: 8 },
  { key: "settings", label: "设置" },
];`,
);

const statCode = vueSfc(
  `<StatStrip :items="stats" />
<StatusDot label="运行中" tone="run" />
<StatusDot label="已完成" tone="done" variant="pill" />`,
  `import { StatStrip, StatusDot, type StatItem } from "@tagtag/ui";

const stats: StatItem[] = [
  { label: "活跃用户", value: "1,284", tone: "primary", icon: "i-lucide-users" },
  { label: "今日申请", value: 36, tone: "success", hint: "较昨日 +12%" },
  { label: "待处理", value: 5, tone: "warning" },
  { label: "异常", value: 0, tone: "error" },
];`,
);

const panelCode = vueSfc(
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
  `import { DataPanel, EmptyState, LoadingSkeleton } from "@tagtag/ui";`,
);

const kvCode = vueSfc(
  `<KeyValueGrid :items="fields" :columns="2" />
<TablePagination
  v-model:page="page"
  v-model:page-size="pageSize"
  :total="rows.length"
  :size-options="[4, 6, 10]"
/>`,
  `import { ref } from "vue";
import { KeyValueGrid, TablePagination, type KeyValueItem } from "@tagtag/ui";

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

const tableCode = vueSfc(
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
import { DataTable, type DataTableColumn } from "@tagtag/ui";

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
];

const rows = [
  { id: 1, name: "审批流分析", owner: "林可", status: "运行中", amount: 12800 },
  { id: 2, name: "报表中心", owner: "周然", status: "运行中", amount: 8600 },
  { id: 3, name: "消息聚合", owner: "陈默", status: "已停用", amount: 3200 },
];

const page = ref(1);
const pageSize = ref(4);`,
);

const editCode = vueSfc(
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
import { DataTable, type DataTableColumn } from "@tagtag/ui";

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

const toolbarCode = vueSfc(
  `<ToolbarBand :refresh="true">
  <template #filters>
    <UInput icon="i-lucide-search" placeholder="搜索名称" size="sm" class="w-48" />
    <USelect :items="['全部状态', '运行中', '已停用']" size="sm" class="w-32" />
  </template>
  <template #actions>
    <UButton label="新建" icon="i-lucide-plus" size="sm" />
  </template>
</ToolbarBand>`,
  `import { ToolbarBand } from "@tagtag/ui";`,
);

const confirmCode = vueSfc(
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
import { ConfirmDialog } from "@tagtag/ui";

const open = ref(false);`,
);

const pageShellApi = [
  { prop: "title", type: "string", description: "页面主标题，渲染为唯一的一层 h1。" },
  { prop: "description", type: "string", description: "标题下方的一句话说明。" },
  { prop: "tabs", type: "PageTabItem[]", description: "可选页签，自动渲染 PageTabs。" },
  { prop: "tab", type: "string", description: "当前页签，配合 v-model:tab 使用。" },
  { prop: "size", type: "'md' | 'sm'", default: "'md'", description: "标题与间距密度。" },
  {
    prop: "level",
    type: "'h1' | 'h2' | 'h3'",
    default: "'h1'",
    description: "标题的语义层级；嵌套预览时降级，保证整页只有一个 h1。",
  },
  { prop: "actions", type: "slot", description: "标题右侧动作区。" },
];

const dataTableApi = [
  {
    prop: "columns",
    type: "DataTableColumn[]",
    description: "列配置：排序、筛选、编辑、固定与隐藏。",
  },
  {
    prop: "data",
    type: "Record<string, unknown>[]",
    description: "行数据；开启 paginate 时自动切片。",
  },
  { prop: "row-id", type: "string", description: "行唯一键，用于选择、展开与持久化。" },
  {
    prop: "paginate",
    type: "boolean",
    default: "false",
    description: "本地分页，自动收敛越界页码；切换每页条数时回到第一页。",
  },
  { prop: "selectable", type: "boolean", default: "false", description: "行选择与批量操作条。" },
  {
    prop: "editable",
    type: "boolean",
    default: "false",
    description: "按列 edit 配置启用内联编辑。",
  },
  { prop: "storage-key", type: "string", description: "列显隐、密度、筛选条件的持久化键。" },
  {
    prop: "manual-filtering",
    type: "boolean",
    default: "false",
    description: "服务端筛选：只同步条件，不在本地过滤。",
  },
];

const dataPanelApi = [
  { prop: "title", type: "string", description: "面板标题，默认渲染为 h2。" },
  { prop: "description", type: "string", description: "标题下方的一句话说明。" },
  {
    prop: "padding",
    type: "'none' | 'sm' | 'md'",
    default: "'none'",
    description: "正文内边距；表格类内容保持 none。",
  },
  {
    prop: "level",
    type: "'h1' | 'h2' | 'h3'",
    default: "'h2'",
    description: "标题语义层级，嵌套在页面标题下时按需降级。",
  },
  { prop: "actions", type: "slot", description: "标题右侧操作区。" },
  { prop: "footer", type: "slot", description: "面板底部区域。" },
];

const paginationApi = [
  { prop: "page", type: "number", description: "当前页，配合 v-model:page 使用。" },
  {
    prop: "page-size",
    type: "number",
    description: "每页条数，配合 v-model:page-size 使用；变化时回到第一页。",
  },
  { prop: "total", type: "number", description: "数据总数，用于计算页数与区间。" },
  { prop: "unit-label", type: "string", description: "覆盖统计与区间的单位，默认「条」。" },
  {
    prop: "size-options",
    type: "number[]",
    description: "传入后显示每页条数选择器，如 [10, 20, 50]。",
  },
];

const related = [
  { label: "表单：查询与筛选", to: "/docs/components/form", icon: "i-lucide-square-pen" },
  { label: "反馈：确认与结果", to: "/docs/components/feedback", icon: "i-lucide-message-square" },
  { label: "主题与令牌：密度与配色", to: "/docs/theming", icon: "i-lucide-palette" },
];
</script>

<template>
  <PageTitle
    title="设计系统"
    description="页面骨架、面板、指标、状态与数据表，构成企业后台页面的基本拼装单元。"
    action-to="/docs/components/form"
    action-label="下一组：表单"
  />

  <div class="mt-8 space-y-12">
    <DocsSection
      title="概述"
      description="设计系统组件是后台页面的「骨架层」：它们决定标题、面板、指标与数据表如何摆放，而不是业务字段本身。页面应先确定骨架，再填充业务组件。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <DocsCallout title="推荐组合" tone="success">
          <ul class="list-disc space-y-1 pl-4">
            <li>列表页：PageShell + ToolbarBand + DataTable。</li>
            <li>看板页：PageShell + StatStrip + DataPanel。</li>
            <li>详情页：PageShell + KeyValueGrid / DataPanel。</li>
          </ul>
        </DocsCallout>
        <DocsCallout title="避免的用法" tone="warning">
          <ul class="list-disc space-y-1 pl-4">
            <li>在一个页面里叠加多层 PageShell，标题会重复。</li>
            <li>用 StatStrip 承载需要阅读的长文本。</li>
            <li>把 LoadingSkeleton 当成加载逻辑，它只负责占位。</li>
          </ul>
        </DocsCallout>
      </div>
      <DocsCallout title="层级约定" tone="neutral">
        PageShell 渲染页面唯一的 <code>h1</code>；面板标题使用 <code>h2</code>，组件内部小节使用
        <code>h3</code>。这样右侧目录与读屏结构才能保持一致。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="页面骨架"
      description="PageShell 把标题、页签与内容收拢为一层，PageHeader 可单独用于局部页面，PageTabs 负责同级视图切换。"
    >
      <DemoCard
        title="PageHeader / PageShell / PageTabs"
        description="全站唯一的页面标题层。PageShell 把标题、页签与内容收拢为一层；PageTabs 也可单独使用。"
        :code="shellCode"
        lang="vue"
        filename="PageShell.vue"
      >
        <PageHeader
          title="成员管理"
          description="管理团队成员、角色与邀请状态。"
          size="sm"
          level="h3"
        >
          <template #actions>
            <UButton label="邀请成员" icon="i-lucide-user-plus" size="sm" />
          </template>
        </PageHeader>
        <div class="my-5 border-t border-default/60" />
        <PageShell
          title="订单详情"
          description="页面骨架把标题、页签与内容收拢为一层。"
          :tabs="tabs"
          :tab="tab"
          size="sm"
          level="h3"
          @update:tab="tab = $event"
        >
          <div
            class="rounded-lg border border-dashed border-default px-4 py-6 text-center text-sm text-muted"
          >
            内容插槽 · 当前页签：{{ tab }}
          </div>
        </PageShell>
        <div class="my-5 border-t border-default/60" />
        <PageTabs v-model="tab" :items="tabs" />
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="指标与状态"
      description="StatStrip 用一行数字概括页面级指标，StatusDot 用统一圆点表达记录状态。状态含义应同时出现在文字里，不只靠颜色。"
    >
      <DemoCard
        title="StatStrip / StatusDot"
        description="指标条一行数字、竖线分隔；状态标记统一圆点与语义色，详情记录头可用 pill。"
        :code="statCode"
        lang="vue"
        filename="StatStrip.vue"
      >
        <StatStrip :items="stats" />
        <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <StatusDot label="运行中" tone="run" />
          <StatusDot label="已完成" tone="done" />
          <StatusDot label="已结束" tone="ended" />
          <StatusDot label="待处理" tone="warn" />
          <StatusDot label="异常" tone="error" />
          <StatusDot label="已暂停" tone="idle" variant="pill" />
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="面板与空态"
      description="DataPanel 是表格、列表、时间线共用的卡片材质；EmptyState 说明为什么为空以及下一步；LoadingSkeleton 在数据到达前保持布局稳定。"
    >
      <DemoCard
        title="DataPanel / EmptyState / LoadingSkeleton"
        description="面板是表格、列表、时间线共用的卡片材质；空态与骨架用同一套表面层级。"
        :code="panelCode"
        lang="vue"
        filename="DataPanel.vue"
      >
        <DataPanel title="审批动态" description="最近 24 小时的流程事件" padding="md" level="h3">
          <template #actions>
            <UButton label="查看全部" variant="link" size="sm" />
          </template>
          <p class="text-sm text-muted">面板正文内容，配合标题、说明与右侧动作使用。</p>
        </DataPanel>
        <div class="mt-4 grid gap-4 lg:grid-cols-2">
          <div class="rounded-lg border border-default">
            <EmptyState
              title="还没有任何应用"
              description="创建你的第一个业务应用，或从行业模板开始。"
              action-label="创建应用"
              icon="i-lucide-package-plus"
            />
          </div>
          <div class="grid gap-3 sm:grid-cols-2">
            <LoadingSkeleton variant="stats" :rows="2" />
            <LoadingSkeleton variant="list" :rows="3" />
          </div>
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="字段与分页"
      description="KeyValueGrid 面向详情侧栏的轻量字段展示，TablePagination 只负责统计、区间与页码，不绑定具体表格实现。"
    >
      <DemoCard
        title="KeyValueGrid / TablePagination"
        description="KeyValueGrid 是详情侧栏的轻量字段栅格；TablePagination 只负责统计、区间与页码器。"
        :code="kvCode"
        lang="vue"
        filename="KeyValueGrid.vue"
      >
        <KeyValueGrid :items="fields" :columns="2" />
        <div class="mt-4 overflow-hidden rounded-lg border border-default">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-default text-left text-xs text-muted">
                <th class="px-4 py-2.5 font-medium">名称</th>
                <th class="px-4 py-2.5 font-medium">负责人</th>
                <th class="px-4 py-2.5 font-medium">状态</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-default">
              <tr v-for="row in pagedRows" :key="row.id">
                <td class="px-4 py-2.5 text-highlighted">{{ row.name }}</td>
                <td class="px-4 py-2.5 text-default">{{ row.owner }}</td>
                <td class="px-4 py-2.5">
                  <StatusDot
                    :label="row.status"
                    :tone="row.status === '运行中' ? 'run' : 'ended'"
                  />
                </td>
              </tr>
            </tbody>
          </table>
          <div class="border-t border-default px-4 pb-1">
            <TablePagination
              v-model:page="page"
              v-model:page-size="pageSize"
              :total="rows.length"
              :size-options="[4, 6, 10]"
            />
          </div>
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="数据表"
      description="DataTable 用列配置 + 行数据生成工具栏、排序、筛选、选择与分页。分页、筛选与列状态可持久化；服务端筛选通过 manual-filtering 切换。"
    >
      <DemoCard
        title="DataTable"
        description="列配置 + 行数据即可得到工具栏、排序、列筛选、行选择、批量条与分页；复杂单元格用 #key-cell 插槽。"
        :code="tableCode"
        lang="vue"
        filename="DataTable.vue"
        flush
      >
        <DataTable
          v-model:page="page"
          v-model:page-size="pageSize"
          :columns="columns"
          :data="rows"
          row-id="id"
          selectable
          paginate
          storage-key="tagtag-docs:design-table"
          :bordered="false"
        >
          <template #selection="{ selectedCount, clearSelection }">
            <UBadge color="primary" variant="soft" size="xs">已选 {{ selectedCount }} 项</UBadge>
            <UButton
              size="xs"
              color="neutral"
              variant="ghost"
              icon="i-lucide-x"
              label="清空"
              @click="clearSelection"
            />
          </template>
        </DataTable>
      </DemoCard>

      <DemoCard
        title="DataTable 内联编辑"
        description="按列声明 editable 类型，双击进入编辑；cell-edit 事件交给宿主写回数据源。"
        :code="editCode"
        lang="vue"
        filename="DataTableEdit.vue"
      >
        <DataTable
          :columns="editableColumns"
          :data="editableRows"
          row-id="id"
          editable
          show-export
          :bordered="false"
          @cell-edit="onCellEdit"
        />
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="操作与工具栏"
      description="ToolbarBand 是列表页顶部唯一的筛选容器，ConfirmDialog 承载危险操作确认。两者配合可以覆盖大多数列表页的顶部操作区。"
    >
      <DemoCard
        title="ToolbarBand"
        description="列表页顶部唯一的筛选容器：左侧筛选、右侧动作，可选刷新按钮。"
        :code="toolbarCode"
        lang="vue"
        filename="ToolbarBand.vue"
      >
        <ToolbarBand :refresh="true">
          <template #filters>
            <UInput icon="i-lucide-search" placeholder="搜索名称" size="sm" class="w-48" />
            <USelect :items="['全部状态', '运行中', '已停用']" size="sm" class="w-32" />
          </template>
          <template #actions>
            <UButton label="新建" icon="i-lucide-plus" size="sm" />
          </template>
        </ToolbarBand>
      </DemoCard>

      <DemoCard
        title="ConfirmDialog"
        description="危险操作默认红色主按钮，复用通用弹窗；标题、副标题、说明与按钮文案都可覆盖。"
        :code="confirmCode"
        lang="vue"
        filename="ConfirmDialog.vue"
      >
        <UButton label="删除记录" color="error" variant="soft" @click="confirmOpen = true" />
        <ConfirmDialog
          v-model:open="confirmOpen"
          title="删除该记录？"
          subtitle="审批流分析"
          description="删除后不可恢复，请谨慎操作。"
          danger
          confirm-label="删除"
          @confirm="confirmOpen = false"
        />
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="API 参考"
      description="PageShell 决定页面级结构，DataTable 的属性最多也最常调整；DataPanel 与 TablePagination 则覆盖面板与分页这两类高频组合。"
    >
      <div class="grid gap-6 lg:grid-cols-2">
        <ApiTable title="PageShell API" :rows="pageShellApi" />
        <ApiTable title="DataTable API" :rows="dataTableApi" />
        <ApiTable title="DataPanel API" :rows="dataPanelApi" />
        <ApiTable title="TablePagination API" :rows="paginationApi" />
      </div>
    </DocsSection>

    <DocsSection title="无障碍与键盘">
      <div class="docs-prose space-y-3">
        <p>
          DataTable 的排序、筛选与选择都应可通过键盘完成；表头排序按钮暴露当前排序方向，
          行选择使用原生复选框，批量操作条在出现时通过 <code>aria-live</code> 告知选中数量。
        </p>
        <ul class="list-disc space-y-1 pl-5">
          <li>表头排序按钮可用 Enter / Space 切换升序、降序与取消。</li>
          <li>内联编辑双击进入，<kbd>Enter</kbd> 保存、<kbd>Esc</kbd> 取消。</li>
          <li>分页器为原生按钮，当前页通过 <code>aria-current</code> 标记。</li>
          <li>空态与骨架带状态语义，加载完成前不朗读占位内容。</li>
        </ul>
      </div>
    </DocsSection>

    <DocsSection title="相关">
      <div class="grid gap-3 sm:grid-cols-3">
        <UButton
          v-for="item in related"
          :key="item.to"
          :to="item.to"
          :icon="item.icon"
          :label="item.label"
          color="neutral"
          variant="soft"
          class="justify-start"
        />
      </div>
    </DocsSection>
  </div>
</template>
