<script setup lang="ts">
/** 任务中心 —— 待我处理的审批，支持筛选、批量通过、分页与办理。 */
import { computed, ref, watch } from "vue";
import { DataTable, PageShell, SearchForm, StatusDot, ToolbarBand } from "@tagjs/ui";
import type { DataTableColumn } from "@tagjs/ui";
import FlashBanner from "../components/FlashBanner.vue";
import PortalTaskDrawer from "../components/portal/PortalTaskDrawer.vue";
import { useDetail } from "../composables/useDetail";
import { useFlash } from "../composables/useFlash";
import { portalTaskPriority, usePortalStore, type PortalTask } from "../stores/portal";

const portal = usePortalStore();

const keyword = ref("");
const priority = ref<"all" | "urgent" | "normal">("all");

const priorityOptions = [
  { label: "全部优先级", value: "all" },
  { label: "紧急", value: "urgent" },
  { label: "普通", value: "normal" },
];

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  return portal.tasks.filter((task) => {
    const priorityOk = priority.value === "all" || task.priority === priority.value;
    const kwOk =
      !kw ||
      [task.name, task.businessKey, task.applicant, task.summary].some((field) =>
        field.toLowerCase().includes(kw),
      );
    return priorityOk && kwOk;
  });
});

const columns: DataTableColumn[] = [
  { key: "name", label: "任务" },
  { key: "businessKey", label: "业务单号" },
  { key: "applicant", label: "申请人" },
  { key: "priority", label: "优先级" },
  { key: "createTime", label: "提交时间" },
  { key: "actions", label: "操作", align: "right", exportable: false },
];

const page = ref(1);
const pageSize = ref(8);
const rowSelection = ref<Record<string, boolean>>({});

watch([keyword, priority], () => {
  page.value = 1;
});

const { message: flash, notify } = useFlash();

function resetFilters(): void {
  keyword.value = "";
  priority.value = "all";
}

const { selected, open: detailOpen, show: openTask } = useDetail<PortalTask>();

function clampPage(): void {
  const lastPage = Math.max(1, Math.ceil(filtered.value.length / pageSize.value));
  if (page.value > lastPage) page.value = lastPage;
}

function resolve(approved: boolean): void {
  const task = selected.value;
  if (!task) return;
  portal.resolveTask(task.id, approved);
  selected.value = null;
  if (rowSelection.value[task.id]) {
    const next = { ...rowSelection.value };
    delete next[task.id];
    rowSelection.value = next;
  }
  clampPage();
  notify(approved ? `已通过「${task.name}」` : `已驳回「${task.name}」`);
}

function approveSelected(rows: unknown[], clear: () => void): void {
  if (!rows.length) return;
  const tasks = rows as PortalTask[];
  tasks.forEach((task) => portal.resolveTask(task.id, true));
  clear();
  clampPage();
  notify(`已批量通过 ${tasks.length} 项待办`);
}

async function refresh(): Promise<void> {
  await portal.refresh();
  notify("列表已刷新");
}
</script>

<template>
  <PageShell title="任务中心" description="集中处理待办审批，紧急事项优先展示。" size="sm">
    <FlashBanner :message="flash" @close="flash = ''" />

    <ToolbarBand :loading="portal.loading" @refresh="refresh">
      <template #filters>
        <SearchForm :bordered="false" live @reset="resetFilters">
          <UInput
            v-model="keyword"
            icon="i-lucide-search"
            placeholder="搜索任务、单号或申请人"
            size="sm"
            class="w-72"
            aria-label="搜索待办"
          />
          <USelect
            v-model="priority"
            :items="priorityOptions"
            size="sm"
            class="w-36"
            aria-label="优先级筛选"
          />
        </SearchForm>
      </template>
      <template #actions>
        <span class="text-xs text-dimmed">共 {{ filtered.length }} 条待办</span>
      </template>
    </ToolbarBand>

    <DataTable
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:row-selection="rowSelection"
      :columns="columns"
      :data="filtered"
      :total="filtered.length"
      :loading="portal.loading"
      paginate
      selectable
      row-id="id"
      unit-label="条待办"
      :page-size-options="[8, 15, 30]"
      empty-icon="i-lucide-check-circle-2"
      empty-title="没有符合条件的待办"
      empty-description="调整筛选条件后再看看"
    >
      <template #selection="{ selectedRows, clearSelection }">
        <UButton
          size="xs"
          color="primary"
          variant="soft"
          icon="i-lucide-check-check"
          label="批量通过"
          @click="approveSelected(selectedRows, clearSelection)"
        />
      </template>

      <template #name-cell="{ row }">
        <div class="flex items-center gap-3">
          <span
            class="accent-tile grid size-9 shrink-0 place-items-center rounded-lg"
            :style="{ '--accent-h': row.original.priority === 'urgent' ? 12 : 243 }"
          >
            <UIcon
              :name="
                row.original.priority === 'urgent' ? 'i-lucide-flame' : 'i-lucide-file-check-2'
              "
              class="size-4"
            />
          </span>
          <div class="min-w-0">
            <p class="truncate font-medium text-highlighted">{{ row.original.name }}</p>
            <p class="truncate text-xs text-muted">{{ row.original.summary }}</p>
          </div>
        </div>
      </template>

      <template #businessKey-cell="{ row }">
        <span class="font-mono text-xs tabular-nums text-muted">{{
          row.original.businessKey
        }}</span>
      </template>

      <template #applicant-cell="{ row }">
        <span class="text-default">{{ row.original.applicant }}</span>
      </template>

      <template #priority-cell="{ row }">
        <StatusDot
          :label="portalTaskPriority(row.original).label"
          :tone="portalTaskPriority(row.original).tone"
        />
      </template>

      <template #createTime-cell="{ row }">
        <span class="text-xs text-muted">{{ row.original.createTime }}</span>
      </template>

      <template #actions-cell="{ row }">
        <div class="flex justify-end">
          <UButton label="办理" size="xs" variant="soft" @click="openTask(row.original)" />
        </div>
      </template>
    </DataTable>

    <PortalTaskDrawer v-model:open="detailOpen" :task="selected" @resolve="resolve" />
  </PageShell>
</template>
