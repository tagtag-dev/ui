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
  Pagination,
  Segmented,
  StatStrip,
  StatusDot,
  TablePagination,
  ToolbarBand,
  type DataTableColumn,
  type DataTableRowReorderEvent,
  type SegmentedItem,
} from "@tagjs/ui";
import GallerySection from "./GallerySection.vue";

const tab = ref("overview");
const tabs = [
  { key: "overview", label: "概览", count: 12, icon: "i-lucide-layout-dashboard" },
  { key: "members", label: "成员", count: 8, icon: "i-lucide-users" },
  { key: "settings", label: "设置", icon: "i-lucide-settings" },
];

const confirmOpen = ref(false);
const confirmLoading = ref(false);
const confirmAsyncOpen = ref(false);
const toolbarLoading = ref(false);
const toolbarRefreshed = ref(0);
const statLoading = ref(false);
const emptyActionCount = ref(0);
const headerBackCount = ref(0);

function runToolbarRefresh(): void {
  toolbarLoading.value = true;
  toolbarRefreshed.value += 1;
  window.setTimeout(() => {
    toolbarLoading.value = false;
  }, 800);
}

function runAsyncConfirm(): void {
  confirmLoading.value = true;
  window.setTimeout(() => {
    confirmLoading.value = false;
    confirmAsyncOpen.value = false;
  }, 900);
}

const viewMode = ref<string | number>("matrix");
const viewModes: SegmentedItem[] = [
  { label: "分组矩阵", value: "matrix", icon: "i-lucide-table-2" },
  { label: "穿梭框", value: "transfer", icon: "i-lucide-arrow-left-right" },
  { label: "只读", value: "readonly", icon: "i-lucide-eye", disabled: true },
];
const viewLabel = computed(
  () => viewModes.find((item) => item.value === viewMode.value)?.label ?? "",
);

const pagerPage = ref(2);
const pagerSize = ref(10);
const simplePage = ref(3);

const page = ref(1);
const pageSize = ref(3);

const columns: DataTableColumn[] = [
  { key: "name", label: "名称", sortable: true, filter: true },
  { key: "owner", label: "负责人", sortable: true, filter: true },
  {
    key: "status",
    label: "状态",
    filter: "select",
    filterOptions: [
      { label: "运行中", value: "运行中" },
      { label: "已停用", value: "已停用" },
    ],
  },
  { key: "updatedAt", label: "更新时间", sortable: true },
];
const rows = [
  {
    id: 1,
    name: "审批流分析",
    owner: "林可",
    status: "运行中",
    updatedAt: "2026-12-20 09:24",
    note: "每日 08:00 增量同步",
  },
  {
    id: 2,
    name: "报表中心",
    owner: "周然",
    status: "运行中",
    updatedAt: "2026-12-19 16:40",
    note: "包含 12 张运营看板",
  },
  {
    id: 3,
    name: "消息聚合",
    owner: "陈默",
    status: "已停用",
    updatedAt: "2026-12-18 11:02",
    note: "灰度暂停，等待通知渠道审批",
  },
  {
    id: 4,
    name: "权限中心",
    owner: "韩梅梅",
    status: "运行中",
    updatedAt: "2026-12-17 14:15",
    note: "RBAC 与数据范围规则",
  },
  {
    id: 5,
    name: "流程编排",
    owner: "王强",
    status: "已停用",
    updatedAt: "2026-12-16 10:30",
    note: "旧版编排器，计划下线",
  },
  {
    id: 6,
    name: "数据集成",
    owner: "赵敏",
    status: "运行中",
    updatedAt: "2026-12-15 08:50",
    note: "MySQL / 飞书 / Webhook 连接器",
  },
];
const tablePage = ref(1);
const tablePageSize = ref(3);

function asTableRow(slotProps: Record<string, unknown>): (typeof rows)[number] {
  const row = slotProps.row as { original?: (typeof rows)[number] } | undefined;
  return (row?.original ?? row ?? {}) as (typeof rows)[number];
}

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

const advancedColumns: DataTableColumn[] = [
  { key: "name", label: "名称", width: "180px" },
  { key: "owner", label: "负责人", width: "120px" },
  { key: "amount", label: "预算", align: "right", summary: "sum" },
  { key: "updatedAt", label: "更新日期", filter: "date" },
  { key: "createdAt", label: "创建日期", filter: "dateRange" },
];
const advancedRows = ref([
  {
    id: 1,
    name: "审批流分析",
    owner: "林可",
    amount: 12800,
    updatedAt: "2026-12-20",
    createdAt: "2026-11-02",
  },
  {
    id: 2,
    name: "报表中心",
    owner: "周然",
    amount: 8600,
    updatedAt: "2026-12-18",
    createdAt: "2026-10-15",
  },
  {
    id: 3,
    name: "消息聚合",
    owner: "陈默",
    amount: 3200,
    updatedAt: "2026-12-12",
    createdAt: "2026-09-28",
  },
]);
const advancedColumnSizing = ref<Record<string, number>>({});

function onAdvancedReorder(event: DataTableRowReorderEvent): void {
  advancedRows.value = event.rows as typeof advancedRows.value;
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
const wideFields = [
  ...fields,
  { label: "流程说明", value: "跨部门采购审批，金额超过 5 万需财务复核", span: true },
];
</script>

<template>
  <div class="space-y-5">
    <GallerySection
      title="PageHeader 页面标题"
      description="全站唯一的一层大标题，右侧可放动作；back 显示返回按钮，level 用于嵌套预览降级，meta 插槽补充附加信息。"
    >
      <div class="space-y-6">
        <PageHeader title="成员管理" description="管理团队成员、角色与邀请状态。" size="sm">
          <template #actions>
            <UButton label="邀请成员" icon="i-lucide-user-plus" size="sm" />
          </template>
        </PageHeader>
        <PageHeader title="审批流分析" level="h2" back size="sm" @back="headerBackCount += 1">
          <template #description>
            嵌套预览时用 <code class="text-highlighted">level="h2"</code> 降级，避免多个 h1。
          </template>
          <template #meta>
            <div class="flex flex-wrap items-center gap-2 text-xs text-muted">
              <StatusDot label="运行中" tone="run" />
              <span>· 更新于 2026-12-20 09:24 · 返回已触发 {{ headerBackCount }} 次</span>
            </div>
          </template>
          <template #actions>
            <UButton label="运行" size="sm" variant="soft" icon="i-lucide-play" />
            <UButton
              label="更多"
              size="sm"
              color="neutral"
              variant="ghost"
              icon="i-lucide-ellipsis"
            />
          </template>
        </PageHeader>
      </div>
    </GallerySection>

    <GallerySection
      title="PageShell 页面骨架"
      description="标题 + 可选页签 + 内容，页面统一从这里开始；支持 back 返回、meta 附加信息与 actions 动作区。"
    >
      <PageShell
        title="订单详情"
        description="页面骨架把标题、页签与内容收拢为一层。"
        :tabs="tabs"
        :tab="tab"
        size="sm"
        back
        @back="headerBackCount += 1"
        @update:tab="tab = $event"
      >
        <template #meta>
          <p class="text-xs text-muted">
            订单号 WF-2026-0481 · 返回已触发 {{ headerBackCount }} 次
          </p>
        </template>
        <template #actions>
          <UButton label="复制链接" size="sm" color="neutral" variant="soft" icon="i-lucide-link" />
          <UButton label="保存" size="sm" icon="i-lucide-check" />
        </template>
        <p
          class="rounded-lg border border-dashed border-default px-4 py-6 text-center text-sm text-muted"
        >
          内容插槽 · 当前页签：{{ tab }}
        </p>
      </PageShell>
    </GallerySection>

    <GallerySection
      title="PageTabs 页面页签"
      description="分段式切换条，支持图标、计数与键盘方向键导航，选中项为浮层上的白色卡片。"
    >
      <PageTabs v-model="tab" :items="tabs" />
    </GallerySection>

    <GallerySection
      title="ToolbarBand 工具横带"
      description="列表页顶部唯一的筛选容器，左侧筛选、右侧动作；refresh 触发刷新，loading 显示按钮加载态。"
    >
      <div class="space-y-2">
        <ToolbarBand :loading="toolbarLoading" @refresh="runToolbarRefresh">
          <template #filters>
            <UInput icon="i-lucide-search" placeholder="搜索名称" size="sm" class="w-48" />
            <USelect
              :items="['全部状态', '运行中', '已停用']"
              placeholder="全部状态"
              aria-label="状态筛选"
              size="sm"
              class="w-32"
            />
          </template>
          <template #actions>
            <UButton label="新建" icon="i-lucide-plus" size="sm" />
          </template>
        </ToolbarBand>
        <p class="text-xs text-muted">刷新已触发 {{ toolbarRefreshed }} 次</p>
      </div>
    </GallerySection>

    <GallerySection
      title="StatStrip 指标条"
      description="一行数字、竖线分隔，不做成一排卡片；loading 时数值位置显示骨架。"
    >
      <div class="space-y-4">
        <div>
          <p class="mb-2 text-12 font-medium tracking-wide text-dimmed uppercase">默认态</p>
          <StatStrip :items="stats" />
        </div>
        <div class="border-t border-default/60 pt-4">
          <div class="mb-2 flex items-center justify-between gap-2">
            <p class="text-12 font-medium tracking-wide text-dimmed uppercase">加载态</p>
            <UButton
              size="xs"
              color="neutral"
              variant="soft"
              :label="statLoading ? '结束加载' : '模拟加载'"
              @click="statLoading = !statLoading"
            />
          </div>
          <StatStrip :items="stats" :loading="statLoading" />
        </div>
      </div>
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
        <StatusDot label="运行中" tone="run" variant="pill" />
        <StatusDot label="异常" tone="error" variant="pill" />
      </div>
    </GallerySection>

    <GallerySection
      title="DataPanel 内容面板"
      description="表格、列表、时间线共用的唯一卡片材质；支持标题层级、内边距、动作与 footer 插槽。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <DataPanel title="审批动态" description="最近 24 小时的流程事件" padding="md">
          <template #actions>
            <UButton label="查看全部" variant="link" size="sm" />
          </template>
          <p class="text-sm text-muted">面板正文内容，配合标题、说明与右侧动作使用。</p>
          <template #footer>
            <p class="text-xs text-dimmed">共 18 条动态 · 最后同步 09:24</p>
          </template>
        </DataPanel>
        <DataPanel title="无内边距面板" level="h3" padding="none">
          <div class="px-4 py-3 text-sm text-muted">padding="none" 适合直接放列表或表格。</div>
        </DataPanel>
      </div>
    </GallerySection>

    <GallerySection
      title="EmptyState 空状态"
      description="整页引导与内联占位两种形态，触发的 action 会回传宿主。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <div class="rounded-lg border border-default">
          <EmptyState
            title="还没有任何应用"
            description="创建你的第一个业务应用，或从行业模板开始。"
            action-label="创建应用"
            icon="i-lucide-package-plus"
            @action="emptyActionCount += 1"
          />
        </div>
        <div class="rounded-lg border border-default p-4">
          <EmptyState
            title="暂无待办"
            description="所有任务都已完成"
            action-label="刷新列表"
            inline
            @action="emptyActionCount += 1"
          />
        </div>
      </div>
      <p class="mt-2 text-xs text-muted">action 已触发 {{ emptyActionCount }} 次</p>
    </GallerySection>

    <GallerySection
      title="LoadingSkeleton 加载骨架"
      description="stats / table / cards / detail / list 五种形态，按各自适用的版式独立预览。"
    >
      <div class="grid gap-3 xl:grid-cols-12">
        <article
          class="flex flex-col overflow-hidden rounded-xl border border-default/70 bg-elevated/20 xl:col-span-12"
        >
          <header class="flex items-center gap-2 border-b border-default/60 px-3 py-2">
            <code
              class="rounded-sm bg-primary/10 px-1.5 py-0.5 font-mono text-11 font-medium text-primary"
              >stats</code
            >
            <span class="text-12 text-muted">指标卡 · 4 项</span>
          </header>
          <div class="p-3 sm:p-4">
            <LoadingSkeleton variant="stats" :rows="4" />
          </div>
        </article>

        <article
          class="flex flex-col overflow-hidden rounded-xl border border-default/70 bg-elevated/20 xl:col-span-7"
        >
          <header class="flex items-center gap-2 border-b border-default/60 px-3 py-2">
            <code
              class="rounded-sm bg-primary/10 px-1.5 py-0.5 font-mono text-11 font-medium text-primary"
              >table</code
            >
            <span class="text-12 text-muted">表格 · 表头 + 4 行</span>
          </header>
          <div class="p-3 sm:p-4">
            <LoadingSkeleton variant="table" :rows="4" />
          </div>
        </article>

        <article
          class="flex flex-col overflow-hidden rounded-xl border border-default/70 bg-elevated/20 xl:col-span-5"
        >
          <header class="flex items-center gap-2 border-b border-default/60 px-3 py-2">
            <code
              class="rounded-sm bg-primary/10 px-1.5 py-0.5 font-mono text-11 font-medium text-primary"
              >detail</code
            >
            <span class="text-12 text-muted">详情 · 概览 + 内容块</span>
          </header>
          <div class="p-3 sm:p-4">
            <LoadingSkeleton variant="detail" :rows="1" />
          </div>
        </article>

        <article
          class="flex flex-col overflow-hidden rounded-xl border border-default/70 bg-elevated/20 xl:col-span-5"
        >
          <header class="flex items-center gap-2 border-b border-default/60 px-3 py-2">
            <code
              class="rounded-sm bg-primary/10 px-1.5 py-0.5 font-mono text-11 font-medium text-primary"
              >cards</code
            >
            <span class="text-12 text-muted">卡片 · 2 张</span>
          </header>
          <div class="p-3 sm:p-4">
            <LoadingSkeleton variant="cards" :rows="2" />
          </div>
        </article>

        <article
          class="flex flex-col overflow-hidden rounded-xl border border-default/70 bg-elevated/20 xl:col-span-7"
        >
          <header class="flex items-center gap-2 border-b border-default/60 px-3 py-2">
            <code
              class="rounded-sm bg-primary/10 px-1.5 py-0.5 font-mono text-11 font-medium text-primary"
              >list</code
            >
            <span class="text-12 text-muted">列表 · 5 行</span>
          </header>
          <div class="p-3 sm:p-4">
            <LoadingSkeleton variant="list" :rows="5" />
          </div>
        </article>
      </div>
    </GallerySection>

    <GallerySection
      title="KeyValueGrid 字段栅格"
      description="Descriptions 的轻量预设，无标题 / 操作区，适合详情侧栏；支持 1~3 列与跨列项。"
    >
      <div class="space-y-3">
        <KeyValueGrid :items="fields" :columns="2" />
        <KeyValueGrid :items="wideFields" :columns="3" />
      </div>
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
      title="Segmented 分段控制"
      description="在少量互斥视图间切换，支持图标、禁用项（单项或整体）、尺寸与撑满宽度。"
    >
      <div class="flex flex-wrap items-center gap-3">
        <Segmented v-model="viewMode" :items="viewModes" />
        <span class="text-xs text-muted">当前视图：{{ viewLabel }}</span>
        <Segmented v-model="viewMode" :items="viewModes.slice(0, 2)" disabled size="sm" />
      </div>
      <div class="mt-3 max-w-xs">
        <Segmented v-model="viewMode" :items="viewModes.slice(0, 2)" block size="lg" />
      </div>
    </GallerySection>

    <GallerySection
      title="Pagination 分页器"
      description="独立的页码器，展示总数与区间，可切换每页条数、隐藏统计/区间、禁用或使用简洁模式。"
    >
      <div class="space-y-4">
        <Pagination
          v-model:page="pagerPage"
          v-model:page-size="pagerSize"
          :total="84"
          :page-sizes="[10, 20, 50]"
          unit-label="条"
        />
        <Pagination v-model:page="simplePage" :total="84" simple />
        <Pagination v-model:page="simplePage" :total="84" :show-total="false" :show-range="false" />
        <Pagination v-model:page="pagerPage" :total="84" disabled />
        <p class="text-xs text-muted">
          当前第 {{ pagerPage }} 页，每页 {{ pagerSize }} 条；简洁模式第 {{ simplePage }} 页
        </p>
      </div>
    </GallerySection>

    <GallerySection
      title="DataTable 数据表"
      description="列配置 + 行数据：表头排序（名称 / 负责人 / 更新时间）、列筛选（文本与状态下拉）、行选择与批量操作条、行展开详情、本地分页；工具栏支持密度与列显隐设置、CSV 导出与全屏。"
    >
      <DataTable
        v-model:page="tablePage"
        v-model:page-size="tablePageSize"
        :columns="columns"
        :data="rows"
        row-id="id"
        title="审批流列表"
        description="点击表头排序、展开行查看备注，勾选后出现批量操作条"
        selectable
        expandable
        paginate
        show-settings
        show-export
        show-fullscreen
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
        <template #expanded="slotProps">
          <dl class="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <div class="flex gap-2">
              <dt class="text-muted">名称</dt>
              <dd class="text-highlighted">{{ asTableRow(slotProps).name }}</dd>
            </div>
            <div class="flex gap-2">
              <dt class="text-muted">负责人</dt>
              <dd class="text-highlighted">{{ asTableRow(slotProps).owner }}</dd>
            </div>
            <div class="flex gap-2">
              <dt class="text-muted">状态</dt>
              <dd class="text-highlighted">{{ asTableRow(slotProps).status }}</dd>
            </div>
            <div class="flex gap-2">
              <dt class="text-muted">更新时间</dt>
              <dd class="text-highlighted">{{ asTableRow(slotProps).updatedAt }}</dd>
            </div>
            <div class="flex gap-2 sm:col-span-2">
              <dt class="text-muted">备注</dt>
              <dd class="text-highlighted">{{ asTableRow(slotProps).note }}</dd>
            </div>
          </dl>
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
      title="DataTable 合计 / 列宽 / 行拖拽 / xlsx"
      description='列级 summary 自动生成合计行（sum / avg / count / min / max 或自定义函数）；column-resize 拖动表头右缘调整列宽并双向绑定 column-sizing；row-draggable 通过首列手柄重排并抛出 row-reorder；export-format="xlsx" 走内置无依赖工作簿导出。'
    >
      <DataTable
        v-model:column-sizing="advancedColumnSizing"
        :columns="advancedColumns"
        :data="advancedRows"
        row-id="id"
        summary-label="合计"
        column-resize
        row-draggable
        show-export
        export-format="xlsx"
        export-file-name="projects.xlsx"
        :bordered="false"
        @row-reorder="onAdvancedReorder"
      />
    </GallerySection>

    <GallerySection
      title="ConfirmDialog 二次确认"
      description="危险操作默认红色主按钮，复用通用弹窗；支持 loading 与 close-on-confirm=false 的异步确认。"
    >
      <div class="flex flex-wrap items-center gap-2">
        <UButton label="删除记录" color="error" variant="soft" @click="confirmOpen = true" />
        <UButton
          label="提交审批（异步）"
          color="primary"
          variant="soft"
          @click="confirmAsyncOpen = true"
        />
      </div>
      <ConfirmDialog
        v-model:open="confirmOpen"
        title="删除该记录？"
        subtitle="审批流分析"
        description="删除后不可恢复，请谨慎操作。"
        danger
        confirm-label="删除"
        @confirm="confirmOpen = false"
      />
      <ConfirmDialog
        v-model:open="confirmAsyncOpen"
        title="提交审批？"
        subtitle="审批流分析"
        description="提交后将进入部门负责人审批流程。"
        confirm-label="提交"
        :loading="confirmLoading"
        :close-on-confirm="false"
        @confirm="runAsyncConfirm"
        @cancel="confirmAsyncOpen = false"
      />
    </GallerySection>
  </div>
</template>
