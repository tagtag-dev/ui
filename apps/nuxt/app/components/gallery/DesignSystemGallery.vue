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
} from "@tagtag/ui";
import GallerySection from "./GallerySection.vue";

const tab = ref("overview");
const tabs = [
  { key: "overview", label: "概览", count: 12 },
  { key: "members", label: "成员", count: 8 },
  { key: "settings", label: "设置" },
];

const confirmOpen = ref(false);

const page = ref(1);
const pageSize = ref(3);

const columns: DataTableColumn[] = [
  { key: "name", label: "名称", filter: true },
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
];
const rows = [
  { id: 1, name: "审批流分析", owner: "林可", status: "运行中" },
  { id: 2, name: "报表中心", owner: "周然", status: "运行中" },
  { id: 3, name: "消息聚合", owner: "陈默", status: "已停用" },
  { id: 4, name: "权限中心", owner: "韩梅梅", status: "运行中" },
  { id: 5, name: "流程编排", owner: "王强", status: "已停用" },
  { id: 6, name: "数据集成", owner: "赵敏", status: "运行中" },
];
const tablePage = ref(1);
const tablePageSize = ref(3);

const editableColumns: DataTableColumn[] = [
  { key: "name", label: "名称" },
  {
    key: "amount",
    label: "预算",
    align: "right",
    editable: "number",
    editProps: { step: 100 },
    filter: "number",
  },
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

const paginationRows = [
  { name: "审批流分析", owner: "林可", status: "运行中", tone: "run" as const },
  { name: "报表中心", owner: "周然", status: "运行中", tone: "run" as const },
  { name: "消息聚合", owner: "陈默", status: "已停用", tone: "ended" as const },
  { name: "权限中心", owner: "韩梅梅", status: "运行中", tone: "run" as const },
  { name: "流程编排", owner: "王强", status: "已停用", tone: "ended" as const },
  { name: "数据集成", owner: "赵敏", status: "运行中", tone: "run" as const },
  { name: "通知服务", owner: "李雷", status: "运行中", tone: "run" as const },
  { name: "审计日志", owner: "孙悦", status: "已停用", tone: "warn" as const },
];

const pagedRows = computed(() =>
  paginationRows.slice((page.value - 1) * pageSize.value, page.value * pageSize.value),
);

const stats = [
  { label: "活跃用户", value: "1,284", tone: "primary" as const, icon: "i-lucide-users" },
  { label: "今日申请", value: 36, tone: "success" as const, hint: "较昨日 +12%" },
  { label: "待处理", value: 5, tone: "warning" as const },
  { label: "异常", value: 0, tone: "error" as const },
];

const fields = [
  { label: "实例编号", value: "WF-2026-0481", mono: true },
  { label: "发起人", value: "林可" },
  { label: "所属部门", value: "研发中心" },
  { label: "创建时间", value: "2026-12-10 09:24" },
];
</script>

<template>
  <div class="space-y-4">
    <GallerySection title="PageHeader 页面标题" description="全站唯一的一层大标题，右侧可放动作。">
      <PageHeader title="成员管理" description="管理团队成员、角色与邀请状态。" size="sm">
        <template #actions>
          <UButton label="邀请成员" icon="i-lucide-user-plus" size="sm" />
        </template>
      </PageHeader>
    </GallerySection>

    <GallerySection
      title="PageShell 页面骨架"
      description="标题 + 可选页签 + 内容，页面统一从这里开始。"
    >
      <PageShell
        title="订单详情"
        description="页面骨架把标题、页签与内容收拢为一层。"
        :tabs="tabs"
        :tab="tab"
        size="sm"
        @update:tab="tab = $event"
      >
        <p
          class="rounded-lg border border-dashed border-default px-4 py-6 text-center text-sm text-muted"
        >
          内容插槽 · 当前页签：{{ tab }}
        </p>
      </PageShell>
    </GallerySection>

    <GallerySection
      title="PageTabs 页面页签"
      description="分段式切换条，选中项为浮层上的白色卡片。"
    >
      <PageTabs v-model="tab" :items="tabs" />
    </GallerySection>

    <GallerySection
      title="ToolbarBand 工具横带"
      description="列表页顶部唯一的筛选容器，左侧筛选、右侧动作。"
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
    </GallerySection>

    <GallerySection title="StatStrip 指标条" description="一行数字、竖线分隔，不做成一排卡片。">
      <StatStrip :items="stats" />
    </GallerySection>

    <GallerySection
      title="StatusDot 状态标记"
      description="圆点 + 文案；详情记录头可用 pill 形态。"
    >
      <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
        <StatusDot label="运行中" tone="run" />
        <StatusDot label="已完成" tone="done" />
        <StatusDot label="已结束" tone="ended" />
        <StatusDot label="待处理" tone="warn" />
        <StatusDot label="异常" tone="error" />
        <StatusDot label="已暂停" tone="idle" variant="pill" />
      </div>
    </GallerySection>

    <GallerySection title="DataPanel 内容面板" description="表格、列表、时间线共用的唯一卡片材质。">
      <DataPanel title="审批动态" description="最近 24 小时的流程事件" padding="md">
        <template #actions>
          <UButton label="查看全部" variant="link" size="sm" />
        </template>
        <p class="text-sm text-muted">面板正文内容，配合标题、说明与右侧动作使用。</p>
      </DataPanel>
    </GallerySection>

    <GallerySection title="EmptyState 空状态" description="整页引导与内联占位两种形态。">
      <div class="grid gap-4 lg:grid-cols-2">
        <div class="rounded-lg border border-default">
          <EmptyState
            title="还没有任何应用"
            description="创建你的第一个业务应用，或从行业模板开始。"
            action-label="创建应用"
            icon="i-lucide-package-plus"
          />
        </div>
        <div class="rounded-lg border border-default p-4">
          <EmptyState
            title="暂无待办"
            description="所有任务都已完成"
            action-label="刷新列表"
            inline
          />
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="LoadingSkeleton 加载骨架"
      description="stats / table / cards / detail / list 五种形态。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <LoadingSkeleton variant="stats" :rows="2" />
        <LoadingSkeleton variant="table" :rows="3" />
      </div>
    </GallerySection>

    <GallerySection
      title="KeyValueGrid 字段栅格"
      description="Descriptions 的轻量预设，无标题 / 操作区，适合详情侧栏。"
    >
      <KeyValueGrid :items="fields" :columns="2" />
    </GallerySection>

    <GallerySection
      title="TablePagination 表格分页"
      description="左侧统计与区间，右侧页码器；切换每页条数自动回到第一页。"
    >
      <div class="overflow-hidden rounded-lg border border-default">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-default text-left text-xs text-muted">
              <th class="px-4 py-2.5 font-medium">名称</th>
              <th class="px-4 py-2.5 font-medium">负责人</th>
              <th class="px-4 py-2.5 font-medium">状态</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr v-for="row in pagedRows" :key="row.name">
              <td class="px-4 py-2.5 text-highlighted">{{ row.name }}</td>
              <td class="px-4 py-2.5 text-default">{{ row.owner }}</td>
              <td class="px-4 py-2.5">
                <StatusDot :label="row.status" :tone="row.tone" />
              </td>
            </tr>
          </tbody>
        </table>

        <div class="border-t border-default px-4 pb-1">
          <TablePagination
            v-model:page="page"
            v-model:page-size="pageSize"
            :total="paginationRows.length"
            :size-options="[3, 5, 10]"
          />
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="DataTable 数据表"
      description="列配置 + 行数据，支持排序、列筛选、选择、展开与本地分页；选中后出现批量操作条。"
    >
      <DataTable
        v-model:page="tablePage"
        v-model:page-size="tablePageSize"
        :columns="columns"
        :data="rows"
        row-id="id"
        selectable
        paginate
        storage-key="tagtag-gallery:data-table"
        :bordered="false"
      >
        <template #selection>
          <UButton size="xs" color="primary" variant="soft" icon="i-lucide-check">
            批量通过
          </UButton>
          <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-archive">
            归档
          </UButton>
        </template>
      </DataTable>
    </GallerySection>

    <GallerySection
      title="DataTable 内联编辑"
      description="按列编辑类型切换文本 / 数字 / 下拉，`cell-edit` 交给宿主回写；预算列表头支持 min~max 区间筛选。"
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
    </GallerySection>

    <GallerySection
      title="ConfirmDialog 二次确认"
      description="危险操作默认红色主按钮，复用通用弹窗。"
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
    </GallerySection>
  </div>
</template>
