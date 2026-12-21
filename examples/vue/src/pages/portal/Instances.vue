<script setup lang="ts">
/** 我的申请 —— 查看自己发起过的流程实例，按状态分组。 */
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { DataTable, PageShell, SearchForm, StatusDot, ToolbarBand } from "@tagjs/ui";
import type { DataTableColumn, PageTabItem } from "@tagjs/ui";
import {
  matchesInstanceTab,
  portalInstanceStatus,
  usePortalStore,
  type PortalInstance,
  type PortalInstanceTab,
} from "../../stores/portal";

const router = useRouter();
const portal = usePortalStore();

const keyword = ref("");
const tab = ref<PortalInstanceTab>("all");

// 一次遍历统计各状态数量，避免每个页签都 filter 一遍实例列表。
const tabCounts = computed(() => {
  const counts = { all: portal.instances.length, running: 0, ended: 0, suspended: 0 };
  for (const item of portal.instances) {
    if (item.suspended) counts.suspended += 1;
    else if (item.ended) counts.ended += 1;
    else counts.running += 1;
  }
  return counts;
});

const tabs = computed<PageTabItem[]>(() => [
  { key: "all", label: "全部", count: tabCounts.value.all },
  { key: "running", label: "进行中", count: tabCounts.value.running },
  { key: "ended", label: "已结束", count: tabCounts.value.ended },
  { key: "suspended", label: "已挂起", count: tabCounts.value.suspended },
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

function openInstance(item: PortalInstance): void {
  void router.push(`/portal/instances/${item.id}`);
}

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
  </PageShell>
</template>
