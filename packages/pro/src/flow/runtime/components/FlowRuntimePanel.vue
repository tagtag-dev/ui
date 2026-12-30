<script setup lang="ts">
import { computed, ref, watch } from "vue";
import UBadge from "@nuxt/ui/components/Badge.vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import type { FormSchemaV1 } from "../../../designer/types";
import type { FlowSchemaV1 } from "../../types";
import { getPendingTasks } from "../engine";
import type { CompleteTaskOptions, FlowInstance, FlowTask } from "../types";
import { resolveFlowNodeFormId, summarizeFlowInstance, toFlowFormBinding } from "../view";
import FlowApprovalPanel from "./FlowApprovalPanel.vue";
import FlowProgress from "./FlowProgress.vue";
import FlowTaskList from "./FlowTaskList.vue";
import FlowTimeline from "./FlowTimeline.vue";

const props = withDefaults(
  defineProps<{
    instance: FlowInstance;
    schema: FlowSchemaV1;
    /** 表单 Schema 字典：键为表单 id。 */
    formSchemas?: Record<string, FormSchemaV1>;
    loading?: boolean;
    error?: string;
    /** 单任务操作时透传给引擎的操作人。 */
    operator?: string;
    title?: string;
  }>(),
  {
    formSchemas: () => ({}),
    loading: false,
    error: "",
    operator: undefined,
    title: "流程实例",
  },
);

const emit = defineEmits<{
  complete: [taskKey: string, options: CompleteTaskOptions];
  "batch-complete": [taskKeys: string[], options: CompleteTaskOptions];
  claim: [taskKey: string];
  transfer: [taskKey: string, to: string];
  delegate: [taskKey: string, to: string];
  addSign: [taskKey: string, to: string];
  cancel: [];
}>();

const selectedKey = ref("");
const summary = computed(() => summarizeFlowInstance(props.instance));
const pendingTasks = computed(() => getPendingTasks(props.instance));

watch(
  pendingTasks,
  (tasks) => {
    if (selectedKey.value && !tasks.some((task) => task.key === selectedKey.value)) {
      selectedKey.value = tasks[0]?.key ?? "";
    } else if (!selectedKey.value && tasks.length > 0) {
      selectedKey.value = tasks[0]!.key;
    }
  },
  { immediate: true },
);

const selectedTask = computed<FlowTask | null>(() => {
  if (!selectedKey.value) return null;
  return (
    props.instance.tasks.find((task) => task.key === selectedKey.value) ??
    pendingTasks.value[0] ??
    null
  );
});

const selectedNode = computed(() =>
  selectedTask.value
    ? props.schema.nodes.find((node) => node.key === selectedTask.value?.nodeKey)
    : undefined,
);

const selectedFormSchema = computed<FormSchemaV1 | null>(() => {
  const formId = resolveFlowNodeFormId(selectedNode.value);
  if (!formId) return null;
  return props.formSchemas[formId] ?? null;
});

const activeLabels = computed(() =>
  summary.value.activeNodeKeys.map(
    (key) => props.schema.nodes.find((node) => node.key === key)?.label ?? key,
  ),
);

const statusMeta = computed(() => {
  if (props.instance.status === "completed") {
    return { label: "已完成", color: "success" as const };
  }
  if (props.instance.status === "cancelled") {
    return { label: "已取消", color: "warning" as const };
  }
  return { label: "进行中", color: "primary" as const };
});

const variablesJson = computed(() => JSON.stringify(props.instance.variables ?? {}, null, 2));

function operatorPart(): Pick<CompleteTaskOptions, "operator"> {
  return props.operator ? { operator: props.operator } : {};
}

function onTaskAction(action: "approve" | "reject" | "claim", task: FlowTask): void {
  if (action === "claim") {
    emit("claim", task.key);
    return;
  }
  emit("complete", task.key, { outcome: action, ...operatorPart() });
}

function onBatchAction(action: "approve" | "reject", tasks: FlowTask[]): void {
  emit(
    "batch-complete",
    tasks.map((task) => task.key),
    { outcome: action, ...operatorPart() },
  );
}

function onOpen(task: FlowTask): void {
  selectedKey.value = task.key;
}

function onApprovalSubmit(payload: {
  taskKey: string;
  outcome: CompleteTaskOptions["outcome"];
  comment?: string;
  formData?: Record<string, unknown>;
  rejectTo?: string;
}): void {
  const { taskKey, ...rest } = payload;
  emit("complete", taskKey, { ...rest, ...operatorPart() } as CompleteTaskOptions);
}

function claimTask(taskKey: string): void {
  emit("claim", taskKey);
}

function forward(
  kind: "transfer" | "delegate" | "addSign",
  payload: { taskKey: string; to: string },
): void {
  if (kind === "transfer") emit("transfer", payload.taskKey, payload.to);
  else if (kind === "delegate") emit("delegate", payload.taskKey, payload.to);
  else emit("addSign", payload.taskKey, payload.to);
}
</script>

<template>
  <section class="space-y-4" data-flow-runtime-panel>
    <header
      class="flex flex-wrap items-center gap-2 rounded-2xl border border-default bg-default px-3 py-3 sm:px-4"
      data-flow-runtime-header
    >
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary/10 to-primary/5 text-primary ring-1 ring-primary/15"
      >
        <UIcon name="i-lucide-workflow" class="size-5" />
      </span>
      <div class="min-w-0">
        <p class="truncate text-sm font-semibold text-highlighted">
          {{ schema.title || title }}
        </p>
        <p class="truncate text-11 text-dimmed">实例 {{ instance.id }}</p>
      </div>
      <div class="ml-auto flex items-center gap-2">
        <UBadge :color="statusMeta.color" variant="soft" size="sm">
          {{ statusMeta.label }}
        </UBadge>
        <UButton
          v-if="instance.status === 'running'"
          icon="i-lucide-circle-x"
          label="取消流程"
          color="neutral"
          variant="ghost"
          size="xs"
          data-flow-runtime-cancel
          @click="emit('cancel')"
        />
      </div>
    </header>

    <p
      v-if="error"
      class="flex items-start gap-1.5 rounded-xl border border-error/20 bg-error/10 px-3 py-2 text-xs text-error"
      role="alert"
    >
      <UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-3.5 shrink-0" />
      {{ error }}
    </p>

    <div class="grid grid-cols-3 gap-2 sm:gap-3">
      <div
        class="min-w-0 rounded-xl border border-default bg-elevated/20 px-2.5 py-2 sm:px-3 sm:py-2.5"
      >
        <p class="text-10 text-dimmed">当前节点</p>
        <p class="mt-1 truncate text-xs font-medium text-highlighted sm:text-sm">
          {{ activeLabels.join("、") || "—" }}
        </p>
      </div>
      <div
        class="min-w-0 rounded-xl border border-default bg-elevated/20 px-2.5 py-2 sm:px-3 sm:py-2.5"
      >
        <p class="text-10 text-dimmed">待处理任务</p>
        <p class="mt-1 text-xs font-medium text-highlighted sm:text-sm">
          {{ summary.pendingCount }} 项
        </p>
      </div>
      <div
        class="min-w-0 rounded-xl border border-default bg-elevated/20 px-2.5 py-2 sm:px-3 sm:py-2.5"
      >
        <p class="text-10 text-dimmed">已完成任务</p>
        <p class="mt-1 text-xs font-medium text-highlighted sm:text-sm">
          {{ summary.completedTaskCount }} 项
        </p>
      </div>
    </div>

    <ul
      v-if="instance.issues.length > 0"
      class="space-y-1 rounded-xl border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning"
    >
      <li
        v-for="(issue, index) in instance.issues"
        :key="`${issue.code}-${index}`"
        class="flex items-start gap-1.5"
      >
        <UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-3.5 shrink-0" />
        <span>{{ issue.message }}</span>
      </li>
    </ul>

    <FlowProgress :schema="schema" :instance="instance" height="clamp(240px, 46vh, 360px)" />

    <div class="grid gap-3 sm:gap-4 lg:grid-cols-2">
      <FlowTaskList
        :tasks="instance.tasks"
        :loading="loading"
        :error="error"
        :assignee="operator"
        @action="onTaskAction"
        @batch-action="onBatchAction"
        @open="onOpen"
      />
      <FlowApprovalPanel
        :task="selectedTask"
        :schema="schema"
        :form-schema="selectedFormSchema"
        :loading="loading"
        :error="error"
        @submit="onApprovalSubmit"
        @claim="claimTask"
        @transfer="(payload) => forward('transfer', payload)"
        @delegate="(payload) => forward('delegate', payload)"
        @add-sign="(payload) => forward('addSign', payload)"
      />
    </div>

    <div class="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
      <FlowTimeline :instance="instance" reverse :limit="30" />
      <section class="rounded-2xl border border-default bg-default p-4">
        <header class="flex items-center justify-between gap-2">
          <p class="text-sm font-semibold text-highlighted">流程变量</p>
          <span class="text-11 text-dimmed">只读快照</span>
        </header>
        <pre
          class="mt-3 max-h-72 overflow-auto rounded-xl bg-elevated/50 p-3 font-mono text-11 leading-5 text-muted"
          >{{ variablesJson }}</pre>
        <div
          v-if="selectedNode"
          class="mt-3 rounded-xl bg-elevated/40 px-3 py-2 text-11 text-muted"
        >
          当前表单绑定：
          <span class="font-mono text-highlighted">
            {{ resolveFlowNodeFormId(selectedNode) || "未绑定" }}
          </span>
          <span v-if="toFlowFormBinding(selectedNode)?.mode" class="ml-1.5">
            · 模式 {{ toFlowFormBinding(selectedNode)?.mode }}
          </span>
        </div>
      </section>
    </div>
  </section>
</template>
