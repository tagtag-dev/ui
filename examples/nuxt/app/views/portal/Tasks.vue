<script setup lang="ts">
/** 任务中心 —— 待我处理的审批，支持筛选、批量通过、分页与办理。 */
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { DataTable, PageShell, SearchForm, StatusDot, ToolbarBand } from "@tagjs/ui";
import type { DataTableColumn, PageTabItem } from "@tagjs/ui";
import FlashBanner from "../../components/FlashBanner.vue";
import { useFlash } from "../../composables/useFlash";
import { portalTaskPriority, usePortalStore, type PortalTask } from "../../stores/portal";

const router = useRouter();
const portal = usePortalStore();

const keyword = ref("");
const priority = ref<"all" | "urgent" | "normal">("all");
const tab = ref<"pending" | "done">("pending");

const tabs = computed<PageTabItem[]>(() => [
  { key: "pending", label: "待我处理", count: portal.tasks.length },
  { key: "done", label: "已办", count: portal.taskResults.length },
]);

const priorityOptions = [
  { label: "全部优先级", value: "all" },
  { label: "紧急", value: "urgent" },
  { label: "普通", value: "normal" },
];

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  const source = tab.value === "done" ? portal.taskResults : portal.tasks;
  return source.filter((task) => {
    const priorityOk = priority.value === "all" || task.priority === priority.value;
    const kwOk =
      !kw ||
      [task.name, task.businessKey, task.applicant, task.summary].some((field) =>
        field.toLowerCase().includes(kw),
      );
    return priorityOk && kwOk;
  });
});

const columns = computed<DataTableColumn[]>(() => [
  { key: "name", label: "任务" },
  { key: "businessKey", label: "业务单号" },
  { key: "applicant", label: "申请人" },
  { key: "priority", label: "优先级" },
  ...(tab.value === "done" ? ([{ key: "result", label: "办理结果" }] as DataTableColumn[]) : []),
  { key: "createTime", label: tab.value === "done" ? "办理时间" : "提交时间" },
  { key: "actions", label: "操作", align: "right", exportable: false },
]);

const page = ref(1);
const pageSize = ref(8);
const rowSelection = ref<Record<string, boolean>>({});

watch([keyword, priority], () => {
  page.value = 1;
});

function switchTab(value: string): void {
  tab.value = value as "pending" | "done";
  page.value = 1;
  rowSelection.value = {};
}

const { message: flash, notify } = useFlash();

function resetFilters(): void {
  keyword.value = "";
  priority.value = "all";
}

function openTask(task: PortalTask): void {
  void router.push(`/portal/tasks/${task.id}`);
}

function clampPage(): void {
  const lastPage = Math.max(1, Math.ceil(filtered.value.length / pageSize.value));
  if (page.value > lastPage) page.value = lastPage;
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
  <PageShell
    title="任务中心"
    description="集中处理待办审批，紧急事项优先展示。"
    size="sm"
    :tabs="tabs"
    :tab="tab"
    @update:tab="switchTab"
  >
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
        <span class="text-xs text-dimmed">
          共 {{ filtered.length }} 条{{ tab === "done" ? "已办" : "待办" }}
        </span>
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
      :selectable="tab === 'pending'"
      row-id="id"
      :unit-label="tab === 'done' ? '条已办' : '条待办'"
      :page-size-options="[8, 15, 30]"
      :empty-icon="tab === 'done' ? 'i-lucide-history' : 'i-lucide-check-circle-2'"
      :empty-title="tab === 'done' ? '还没有已办记录' : '没有符合条件的待办'"
      :empty-description="tab === 'done' ? '办理过的待办会显示在这里' : '调整筛选条件后再看看'"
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

      <template #result-cell="{ row }">
        <div class="flex flex-col gap-1">
          <StatusDot
            :label="row.original.approved ? '已通过' : '已驳回'"
            :tone="row.original.approved ? 'run' : 'ended'"
            variant="pill"
          />
          <span v-if="row.original.comment" class="line-clamp-1 text-11 text-dimmed">
            意见：{{ row.original.comment }}
          </span>
        </div>
      </template>

      <template #createTime-cell="{ row }">
        <span class="text-xs text-muted">
          {{
            tab === "done"
              ? new Date(row.original.handledAt).toLocaleString("zh-CN", {
                  month: "2-digit",
                  day: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : row.original.createTime
          }}
        </span>
      </template>

      <template #actions-cell="{ row }">
        <div class="flex justify-end">
          <UButton
            v-if="tab === 'pending'"
            label="办理"
            size="xs"
            variant="soft"
            @click="openTask(row.original)"
          />
          <span v-else class="text-xs text-dimmed">已办结</span>
        </div>
      </template>
    </DataTable>
  </PageShell>
</template>
