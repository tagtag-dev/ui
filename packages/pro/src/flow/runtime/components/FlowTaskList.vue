<script setup lang="ts">
import { computed, ref, watch } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import type { FlowPendingTask, FlowTask } from "../types";
import { filterFlowTasks, type FlowTaskFilterStatus } from "../view";

type TaskRow = FlowTask & { instanceId?: string };

const props = withDefaults(
  defineProps<{
    tasks: readonly FlowTask[];
    title?: string;
    defaultStatus?: FlowTaskFilterStatus;
    assignee?: string;
    nodeKey?: string;
    loading?: boolean;
    error?: string;
    selectable?: boolean;
    showFilters?: boolean;
    emptyText?: string;
  }>(),
  {
    title: "待办任务",
    defaultStatus: "open",
    assignee: undefined,
    nodeKey: undefined,
    loading: false,
    error: "",
    selectable: true,
    showFilters: true,
    emptyText: "当前没有符合条件的任务",
  },
);

const emit = defineEmits<{
  action: [action: "approve" | "reject" | "claim", task: FlowTask];
  "batch-action": [action: "approve" | "reject", tasks: FlowTask[]];
  open: [task: FlowTask];
}>();

const status = ref<FlowTaskFilterStatus>(props.defaultStatus);
const keyword = ref("");
const selectedKeys = ref<string[]>([]);

const STATUS_OPTIONS: Array<{ label: string; value: FlowTaskFilterStatus }> = [
  { label: "待处理", value: "open" },
  { label: "全部", value: "all" },
  { label: "未认领", value: "pending" },
  { label: "已认领", value: "claimed" },
  { label: "已完成", value: "completed" },
  { label: "已取消", value: "cancelled" },
];

function rowKey(task: FlowTask): string {
  const pending = task as FlowPendingTask;
  return pending.instanceId ? `${pending.instanceId}:${task.key}` : task.key;
}

const filtered = computed(() =>
  filterFlowTasks(props.tasks as TaskRow[], {
    status: status.value,
    keyword: keyword.value,
    assignee: props.assignee,
    nodeKey: props.nodeKey,
  }),
);

const selectedSet = computed(() => new Set(selectedKeys.value));
const selectedTasks = computed(() =>
  filtered.value.filter((task) => selectedSet.value.has(rowKey(task))),
);
const allSelected = computed(
  () => filtered.value.length > 0 && selectedTasks.value.length === filtered.value.length,
);
const someSelected = computed(
  () => selectedTasks.value.length > 0 && selectedTasks.value.length < filtered.value.length,
);

watch(
  () => props.tasks,
  () => {
    const valid = new Set((props.tasks as TaskRow[]).map((task) => rowKey(task)));
    selectedKeys.value = selectedKeys.value.filter((key) => valid.has(key));
  },
);

function toggle(task: FlowTask): void {
  const key = rowKey(task);
  selectedKeys.value = selectedSet.value.has(key)
    ? selectedKeys.value.filter((item) => item !== key)
    : [...selectedKeys.value, key];
}

function toggleAll(event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;
  selectedKeys.value = checked ? filtered.value.map((task) => rowKey(task)) : [];
}

function isOpen(task: FlowTask): boolean {
  return task.status === "pending" || task.status === "claimed";
}

function modeLabel(mode?: FlowTask["mode"]): string {
  if (mode === "all") return "会签";
  if (mode === "sequential") return "依次审批";
  return "或签";
}

function ownerLabel(task: FlowTask): string {
  if (task.owner) return task.owner;
  if (task.assignee) return task.assignee;
  if (task.candidates && task.candidates.length > 0) return task.candidates.join(" / ");
  return "未指派";
}

function statusLabel(task: FlowTask): string {
  if (task.status === "claimed") return "已认领";
  if (task.status === "completed") return "已完成";
  if (task.status === "cancelled") return "已取消";
  return "待处理";
}

function statusTone(task: FlowTask): string {
  if (task.status === "claimed") return "bg-info/10 text-info";
  if (task.status === "completed") return "bg-success/10 text-success";
  if (task.status === "cancelled") return "bg-elevated text-muted";
  return "bg-primary/10 text-primary";
}

function isOverdue(task: FlowTask): boolean {
  return typeof task.dueAt === "number" && isOpen(task) && task.dueAt < Date.now();
}

function formatDue(task: FlowTask): string {
  if (typeof task.dueAt !== "number") return "";
  return new Date(task.dueAt).toLocaleString("zh-CN", { hour12: false });
}

function batch(action: "approve" | "reject"): void {
  if (selectedTasks.value.length === 0) return;
  emit("batch-action", action, selectedTasks.value);
}
</script>

<template>
  <section
    class="@container flex min-w-0 flex-col rounded-2xl border border-default bg-default p-3 sm:p-4"
    data-flow-task-list
  >
    <header class="flex flex-wrap items-center gap-2">
      <p class="text-sm font-semibold text-highlighted">{{ title }}</p>
      <span class="rounded-full bg-elevated px-2 py-0.5 text-10 font-medium text-muted">
        {{ filtered.length }}
      </span>
      <div
        v-if="selectable && selectedTasks.length > 0"
        class="ml-auto flex flex-wrap items-center justify-end gap-1.5"
      >
        <span class="text-11 text-muted">已选 {{ selectedTasks.length }} 项</span>
        <UButton
          label="批量通过"
          icon="i-lucide-check-check"
          size="xs"
          color="primary"
          variant="soft"
          data-flow-batch-approve
          @click="batch('approve')"
        />
        <UButton
          label="批量驳回"
          icon="i-lucide-undo-2"
          size="xs"
          color="error"
          variant="soft"
          data-flow-batch-reject
          @click="batch('reject')"
        />
      </div>
    </header>

    <div v-if="showFilters" class="mt-3 flex flex-wrap items-center gap-2">
      <div
        class="flex max-w-full items-center gap-1 overflow-x-auto pb-0.5 @min-[420px]:flex-wrap @min-[420px]:overflow-visible @min-[420px]:pb-0"
      >
        <button
          v-for="item in STATUS_OPTIONS"
          :key="item.value"
          type="button"
          class="shrink-0 rounded-lg px-2 py-1 text-11 font-medium whitespace-nowrap transition"
          :class="
            status === item.value
              ? 'bg-primary/10 text-primary'
              : 'text-muted hover:bg-elevated hover:text-highlighted'
          "
          :data-flow-filter-status="item.value"
          @click="status = item.value"
        >
          {{ item.label }}
        </button>
      </div>
      <UInput
        v-model="keyword"
        icon="i-lucide-search"
        size="xs"
        class="w-full @min-[420px]:ml-auto @min-[420px]:w-40"
        placeholder="搜索标题 / 处理人"
        data-flow-task-search
      />
    </div>

    <p
      v-if="error"
      class="mt-3 flex items-start gap-1.5 rounded-lg border border-error/20 bg-error/10 px-2.5 py-2 text-11 text-error"
      role="alert"
    >
      <UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-3.5 shrink-0" />
      {{ error }}
    </p>

    <div v-if="loading" class="mt-3 space-y-2" aria-busy="true">
      <div v-for="index in 3" :key="index" class="h-20 animate-pulse rounded-xl bg-elevated/60" />
    </div>

    <div
      v-else-if="filtered.length === 0"
      class="mt-3 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-default px-4 py-8 text-center"
    >
      <UIcon name="i-lucide-inbox" class="size-5 text-dimmed" />
      <p class="text-xs text-muted">{{ emptyText }}</p>
    </div>

    <template v-else>
      <label v-if="selectable" class="mt-3 flex items-center gap-2 px-0.5 text-11 text-muted">
        <input
          type="checkbox"
          class="size-3.5 accent-primary"
          :checked="allSelected"
          :indeterminate="someSelected"
          data-flow-select-all
          @change="toggleAll"
        />
        全选当前筛选结果
      </label>

      <ul class="mt-2 space-y-2">
        <li
          v-for="task in filtered"
          :key="rowKey(task)"
          class="rounded-xl border border-default bg-elevated/20 p-3 transition hover:border-primary/30"
          :data-flow-task="task.key"
          :data-flow-task-status="task.status"
        >
          <div class="flex items-start gap-2.5">
            <input
              v-if="selectable"
              type="checkbox"
              class="mt-1 size-3.5 shrink-0 accent-primary"
              :checked="selectedSet.has(rowKey(task))"
              :aria-label="`选择任务 ${task.label}`"
              @change="toggle(task)"
            />
            <div class="min-w-0 flex-1">
              <button type="button" class="block w-full text-left" @click="emit('open', task)">
                <span class="line-clamp-1 text-sm font-medium text-highlighted">
                  {{ task.label }}
                </span>
              </button>
              <p class="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-10 text-dimmed">
                <span class="font-mono">{{ task.nodeKey }}</span>
                <span class="size-0.5 rounded-full bg-current" />
                <span>{{ ownerLabel(task) }}</span>
                <span class="size-0.5 rounded-full bg-current" />
                <span>{{ modeLabel(task.mode) }}</span>
                <span v-if="task.dueAt" class="size-0.5 rounded-full bg-current" />
                <span v-if="task.dueAt" :class="isOverdue(task) ? 'text-error' : ''">
                  {{ isOverdue(task) ? "已超时 · " : "截止 " }}{{ formatDue(task) }}
                </span>
              </p>
              <p
                v-if="task.comment || task.opinion"
                class="mt-1.5 line-clamp-2 rounded-md bg-default px-2 py-1 text-11 text-muted"
              >
                {{ task.opinion || task.comment }}
              </p>
            </div>
            <span
              class="shrink-0 rounded-full px-1.5 py-0.5 text-10 font-medium"
              :class="statusTone(task)"
            >
              {{ statusLabel(task) }}
            </span>
          </div>

          <div v-if="isOpen(task)" class="mt-2.5 flex flex-wrap items-center gap-1.5 pl-0">
            <UButton
              icon="i-lucide-check"
              label="通过"
              size="xs"
              color="primary"
              @click="emit('action', 'approve', task)"
            />
            <UButton
              icon="i-lucide-undo-2"
              label="驳回"
              size="xs"
              color="error"
              variant="soft"
              @click="emit('action', 'reject', task)"
            />
            <UButton
              v-if="task.status === 'pending'"
              icon="i-lucide-hand"
              label="认领"
              size="xs"
              color="neutral"
              variant="ghost"
              @click="emit('action', 'claim', task)"
            />
          </div>
        </li>
      </ul>
    </template>
  </section>
</template>
