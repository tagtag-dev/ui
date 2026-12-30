<script setup lang="ts">
import { computed, ref, watch } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UTextarea from "@nuxt/ui/components/Textarea.vue";
import SchemaRenderer from "../../../designer/components/SchemaRenderer.vue";
import type { FormSchemaV1 } from "../../../designer/types";
import type { FlowAttachment, FlowOutcome, FlowTask } from "../types";
import type { FlowSchemaV1 } from "../../types";
import { findFlowRejectTargets, toFlowFormBinding } from "../view";

const props = withDefaults(
  defineProps<{
    task?: FlowTask | null;
    schema: FlowSchemaV1;
    formSchema?: FormSchemaV1 | null;
    loading?: boolean;
    error?: string;
    disabled?: boolean;
    showActions?: boolean;
    submitLabel?: string;
  }>(),
  {
    task: null,
    formSchema: null,
    loading: false,
    error: "",
    disabled: false,
    showActions: true,
    submitLabel: "通过并提交",
  },
);

const emit = defineEmits<{
  submit: [
    payload: {
      taskKey: string;
      outcome: FlowOutcome;
      comment?: string;
      formData?: Record<string, unknown>;
      attachments?: FlowAttachment[];
      rejectTo?: string;
    },
  ];
  claim: [taskKey: string];
  transfer: [payload: { taskKey: string; to: string }];
  delegate: [payload: { taskKey: string; to: string }];
  addSign: [payload: { taskKey: string; to: string }];
}>();

const comment = ref("");
const target = ref("");
const rejectTarget = ref("");
const validationError = ref("");
const formState = ref<Record<string, unknown>>({});

const node = computed(() =>
  props.task ? props.schema.nodes.find((item) => item.key === props.task?.nodeKey) : undefined,
);
const binding = computed(() => toFlowFormBinding(node.value));
const rejectTargets = computed(() =>
  props.task ? findFlowRejectTargets(props.schema, props.task.nodeKey) : [],
);
const isOpen = computed(() => props.task?.status === "pending" || props.task?.status === "claimed");
const busy = computed(() => props.loading || props.disabled);

watch(
  () => [props.task?.key, props.task?.attempt],
  () => {
    comment.value = "";
    target.value = "";
    rejectTarget.value = "";
    validationError.value = "";
    formState.value = { ...props.task?.formData };
  },
);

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

function emitSubmit(outcome: FlowOutcome, formData?: Record<string, unknown>): void {
  const task = props.task;
  if (!task) return;
  const text = comment.value.trim();
  const payload: {
    taskKey: string;
    outcome: FlowOutcome;
    comment?: string;
    formData?: Record<string, unknown>;
    rejectTo?: string;
  } = { taskKey: task.key, outcome };
  if (text) payload.comment = text;
  if (formData) payload.formData = formData;
  if (outcome === "reject" && rejectTarget.value) payload.rejectTo = rejectTarget.value;
  emit("submit", payload);
}

function onFormSubmit(data: Record<string, unknown>): void {
  validationError.value = "";
  formState.value = { ...data };
  emitSubmit("approve", data);
}

function onFormError(): void {
  validationError.value = "请检查表单中的必填项与校验规则";
}

function onFormChange(state: Record<string, unknown>): void {
  formState.value = { ...state };
}

function submitWithoutForm(): void {
  emitSubmit("approve");
}

function reject(): void {
  emitSubmit("reject");
}

function claim(): void {
  if (!props.task) return;
  emit("claim", props.task.key);
}

function forward(kind: "transfer" | "delegate" | "addSign"): void {
  if (!props.task) return;
  const to = target.value.trim();
  if (!to) return;
  const payload = { taskKey: props.task.key, to };
  if (kind === "transfer") emit("transfer", payload);
  else if (kind === "delegate") emit("delegate", payload);
  else emit("addSign", payload);
  target.value = "";
}
</script>

<template>
  <section
    class="@container flex min-w-0 flex-col rounded-2xl border border-default bg-default p-3 sm:p-4"
    data-flow-approval-panel
  >
    <div
      v-if="!task"
      class="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-default px-4 py-10 text-center"
    >
      <UIcon name="i-lucide-mouse-pointer-click" class="size-5 text-dimmed" />
      <p class="text-sm font-medium text-highlighted">选择一条待办</p>
      <p class="text-11 text-muted">这里会显示表单、审批意见与处理操作。</p>
    </div>

    <template v-else>
      <header class="flex items-start gap-2.5">
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20"
        >
          <UIcon name="i-lucide-user-check" class="size-4" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-highlighted">{{ task.label }}</p>
          <p class="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-10 text-dimmed">
            <span class="font-mono">{{ task.nodeKey }}</span>
            <span class="size-0.5 rounded-full bg-current" />
            <span>处理人 {{ ownerLabel(task) }}</span>
            <span class="size-0.5 rounded-full bg-current" />
            <span>{{ modeLabel(task.mode) }}</span>
          </p>
        </div>
        <span
          class="shrink-0 rounded-full px-1.5 py-0.5 text-10 font-medium"
          :class="
            task.status === 'completed'
              ? 'bg-success/10 text-success'
              : task.status === 'cancelled'
                ? 'bg-elevated text-muted'
                : 'bg-primary/10 text-primary'
          "
        >
          {{
            task.status === "claimed"
              ? "已认领"
              : task.status === "pending"
                ? "待处理"
                : task.status === "completed"
                  ? "已完成"
                  : "已取消"
          }}
        </span>
      </header>

      <p
        v-if="error || validationError"
        class="mt-3 flex items-start gap-1.5 rounded-lg border border-error/20 bg-error/10 px-2.5 py-2 text-11 text-error"
        role="alert"
      >
        <UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-3.5 shrink-0" />
        {{ error || validationError }}
      </p>

      <div v-if="!isOpen" class="mt-4 rounded-xl bg-elevated/40 p-3 text-xs text-muted">
        该任务已结束，仅展示历史信息。
        <span v-if="task.opinion || task.comment" class="mt-1 block text-highlighted">
          意见：{{ task.opinion || task.comment }}
        </span>
      </div>

      <template v-else>
        <div v-if="formSchema" class="mt-4 border-b border-default/70 pb-4">
          <SchemaRenderer
            :key="`${task.key}:${task.attempt ?? 1}`"
            :schema="formSchema"
            :binding="binding"
            :initial-state="task.formData"
            :disabled="busy"
            :loading="loading"
            :show-footer="true"
            :submit-label="submitLabel"
            @submit="onFormSubmit"
            @error="onFormError"
            @change="onFormChange"
          />
        </div>

        <div class="mt-4 space-y-1.5">
          <label class="block text-xs font-medium text-muted" for="flow-approval-comment">
            审批意见
          </label>
          <UTextarea
            id="flow-approval-comment"
            v-model="comment"
            :rows="3"
            class="w-full"
            placeholder="填写通过 / 驳回说明（驳回建议必填）"
            :disabled="busy"
            data-flow-approval-comment
          />
        </div>

        <div class="mt-3 flex flex-wrap items-end gap-2">
          <template v-if="!formSchema">
            <UButton
              icon="i-lucide-check"
              :label="submitLabel"
              color="primary"
              :loading="loading"
              :disabled="busy"
              data-flow-approve
              @click="submitWithoutForm"
            />
          </template>
          <div v-if="rejectTargets.length > 0" class="w-full @min-[420px]:w-44">
            <label class="mb-1 block text-10 text-dimmed" for="flow-reject-target"> 驳回到 </label>
            <select
              id="flow-reject-target"
              v-model="rejectTarget"
              class="h-8 w-full rounded-lg border border-default bg-default px-2 text-xs text-highlighted outline-hidden focus:border-primary"
              :disabled="busy"
              data-flow-reject-target
            >
              <option value="">不退回，直接取消</option>
              <option v-for="item in rejectTargets" :key="item.key" :value="item.key">
                {{ item.label }} · {{ item.key }}
              </option>
            </select>
          </div>
          <UButton
            icon="i-lucide-undo-2"
            label="驳回"
            color="error"
            variant="soft"
            :disabled="busy"
            data-flow-reject
            @click="reject"
          />
          <UButton
            v-if="task.status === 'pending'"
            icon="i-lucide-hand"
            label="认领"
            color="neutral"
            variant="soft"
            :disabled="busy"
            @click="claim"
          />
        </div>

        <div
          v-if="showActions"
          class="mt-4 border-t border-default/70 pt-3"
          data-flow-approval-more
        >
          <p class="text-11 font-medium text-muted">更多处理</p>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <UInput
              v-model="target"
              size="xs"
              class="w-full @min-[420px]:w-36"
              placeholder="目标用户账号"
              :disabled="busy"
              data-flow-action-target
            />
            <UButton
              icon="i-lucide-arrow-right-left"
              label="转办"
              color="neutral"
              variant="ghost"
              size="xs"
              :disabled="busy || !target.trim()"
              @click="forward('transfer')"
            />
            <UButton
              icon="i-lucide-user-round-check"
              label="委派"
              color="neutral"
              variant="ghost"
              size="xs"
              :disabled="busy || !target.trim()"
              @click="forward('delegate')"
            />
            <UButton
              icon="i-lucide-user-plus"
              label="加签"
              color="neutral"
              variant="ghost"
              size="xs"
              :disabled="busy || !target.trim()"
              @click="forward('addSign')"
            />
          </div>
        </div>
      </template>
    </template>
  </section>
</template>
