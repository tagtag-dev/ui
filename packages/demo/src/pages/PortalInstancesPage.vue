<script setup lang="ts">
/** 我的申请 —— 查看自己发起过的流程实例，按状态分组。 */
import { computed, ref, watch } from "vue";
import {
  DataTable,
  Descriptions,
  Drawer,
  PageShell,
  SearchForm,
  StatusDot,
  Timeline,
  ToolbarBand,
} from "@tagjs/ui";
import type { DataTableColumn, DescriptionsItem, TimelineItem, PageTabItem } from "@tagjs/ui";
import { useDetail } from "../composables/useDetail";
import {
  matchesInstanceTab,
  portalInstanceStatus,
  usePortalStore,
  type PortalInstance,
  type PortalInstanceTab,
} from "../stores/portal";

const portal = usePortalStore();

const keyword = ref("");
const tab = ref<PortalInstanceTab>("all");

const tabs = computed<PageTabItem[]>(() => [
  { key: "all", label: "全部", count: portal.instances.length },
  {
    key: "running",
    label: "进行中",
    count: portal.instances.filter((item) => matchesInstanceTab(item, "running")).length,
  },
  {
    key: "ended",
    label: "已结束",
    count: portal.instances.filter((item) => matchesInstanceTab(item, "ended")).length,
  },
  {
    key: "suspended",
    label: "已挂起",
    count: portal.instances.filter((item) => matchesInstanceTab(item, "suspended")).length,
  },
]);

const columns: DataTableColumn[] = [
  { key: "processName", label: "流程", pinned: "left" },
  { key: "businessKey", label: "业务单号" },
  { key: "startTime", label: "发起时间" },
  { key: "status", label: "状态", align: "center" },
  { key: "actions", label: "操作", align: "right", exportable: false },
];

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  return portal.instances.filter((item) => {
    if (!matchesInstanceTab(item, tab.value)) return false;
    if (!kw) return true;
    return [item.processName, item.businessKey].some((field) => field.toLowerCase().includes(kw));
  });
});

const page = ref(1);
const pageSize = ref(8);

watch(keyword, () => {
  page.value = 1;
});

function resetFilters(): void {
  keyword.value = "";
}

function switchTab(value: string): void {
  tab.value = value as PortalInstanceTab;
  page.value = 1;
}

const { selected, open: detailOpen, show: openInstance } = useDetail<PortalInstance>();

const detailFields = computed<DescriptionsItem[]>(() => {
  if (!selected.value) return [];
  const item = selected.value;
  const status = portalInstanceStatus(item);
  return [
    { label: "业务单号", value: item.businessKey, mono: true },
    { label: "流程名称", value: item.processName },
    { label: "发起时间", value: item.startTime },
    { label: "当前状态", value: status.label },
  ];
});

const timelineItems = computed<TimelineItem[]>(() => {
  const item = selected.value;
  if (!item) return [];
  const { ended, suspended } = item;
  return [
    {
      value: "submit",
      title: "提交申请",
      description: `${item.startTime} 发起`,
      icon: "i-lucide-file-plus-2",
    },
    {
      value: "approve",
      title: "部门审批",
      description: suspended ? "审批中，流程已挂起" : ended ? "审批已通过" : "等待审批",
      icon: suspended ? "i-lucide-pause" : ended ? "i-lucide-check" : "i-lucide-clock-3",
    },
    {
      value: "archive",
      title: "归档完成",
      description: ended ? "流程已归档" : "待流程结束后归档",
      icon: ended ? "i-lucide-archive" : "i-lucide-circle-dashed",
    },
  ];
});

async function refresh(): Promise<void> {
  await portal.refresh();
}
</script>

<template>
  <PageShell
    title="我的申请"
    description="查看自己发起过的流程实例，掌握每一步进展。"
    size="sm"
    :tabs="tabs"
    :tab="tab"
    @update:tab="switchTab"
  >
    <ToolbarBand :loading="portal.loading" @refresh="refresh">
      <template #filters>
        <SearchForm :bordered="false" live @reset="resetFilters">
          <UInput
            v-model="keyword"
            icon="i-lucide-search"
            placeholder="搜索流程名称或业务单号"
            size="sm"
            class="w-72"
            aria-label="搜索申请"
          />
        </SearchForm>
      </template>
      <template #actions>
        <span class="text-xs text-dimmed">共 {{ filtered.length }} 条记录</span>
      </template>
    </ToolbarBand>

    <DataTable
      v-model:page="page"
      v-model:page-size="pageSize"
      :columns="columns"
      :data="filtered"
      :total="filtered.length"
      :loading="portal.loading"
      paginate
      row-id="id"
      unit-label="条记录"
      :page-size-options="[8, 15, 30]"
      empty-icon="i-lucide-file-text"
      empty-title="当前分类下没有申请记录"
      empty-description="切换分类或调整搜索条件"
    >
      <template #processName-cell="{ row }">
        <div class="flex items-center gap-3">
          <span
            class="accent-tile grid size-9 shrink-0 place-items-center rounded-lg"
            :style="{ '--accent-h': row.original.ended ? 220 : row.original.suspended ? 32 : 243 }"
          >
            <UIcon name="i-lucide-file-text" class="size-4" />
          </span>
          <p class="truncate font-medium text-highlighted">{{ row.original.processName }}</p>
        </div>
      </template>

      <template #businessKey-cell="{ row }">
        <span class="font-mono text-xs tabular-nums text-muted">{{
          row.original.businessKey
        }}</span>
      </template>

      <template #startTime-cell="{ row }">
        <span class="text-xs text-muted">{{ row.original.startTime }}</span>
      </template>

      <template #status-cell="{ row }">
        <StatusDot
          :label="portalInstanceStatus(row.original).label"
          :tone="portalInstanceStatus(row.original).tone"
        />
      </template>

      <template #actions-cell="{ row }">
        <div class="flex justify-end">
          <UButton
            label="查看"
            size="xs"
            color="neutral"
            variant="soft"
            @click="openInstance(row.original)"
          />
        </div>
      </template>
    </DataTable>

    <Drawer
      v-model:open="detailOpen"
      :title="selected?.processName ?? '流程实例'"
      subtitle="流程实例详情"
      size="lg"
      :show-footer="false"
    >
      <div v-if="selected" class="space-y-5">
        <Descriptions :items="detailFields" :columns="2" bordered />
        <div class="space-y-3">
          <p class="text-xs font-medium text-muted">处理进度</p>
          <Timeline :items="timelineItems" size="sm" />
        </div>
      </div>
    </Drawer>
  </PageShell>
</template>
