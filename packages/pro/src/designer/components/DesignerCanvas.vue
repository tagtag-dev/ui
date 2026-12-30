<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import { SchemaForm } from "@tagjs/ui/form";
import { createFormState } from "../rules";
import { toSubmitData } from "../runtime";
import {
  FORM_GRID_COLUMNS,
  type DesignField,
  type DesignerDragPayload,
  type DesignerDropTarget,
} from "../types";
import DesignerNode from "./DesignerNode.vue";

const props = defineProps<{
  fields: DesignField[];
  selectedKey: string | null;
  selectedKeys?: string[];
  addTargetKey?: string | null;
  insertAfterKey?: string | null;
  showGuides?: boolean;
  dropTarget: DesignerDropTarget | null;
  mode: "design" | "preview";
  previewFields: FormFieldSchema[];
  previewState: Record<string, unknown>;
  activeTabs?: Record<string, string>;
}>();

const emit = defineEmits<{
  select: [key: string, additive?: boolean];
  remove: [key: string];
  duplicate: [key: string];
  "preview-reset": [];
  "drag-start": [payload: DesignerDragPayload];
  "drag-end": [];
  "drop-index": [target: DesignerDropTarget];
  "drop-at": [target: DesignerDropTarget];
  "tab-change": [key: string, tab: string];
  "resize-span": [key: string, span: number, coalesce: boolean];
}>();

const designState = computed(() => createFormState(props.fields));

const previewMessage = ref("");

type PreviewDevice = "desktop" | "tablet" | "mobile";

const PREVIEW_DEVICES: Array<{
  key: PreviewDevice;
  label: string;
  icon: string;
  width: string;
}> = [
  { key: "desktop", label: "桌面", icon: "i-lucide-monitor", width: "max-w-3xl" },
  { key: "tablet", label: "平板", icon: "i-lucide-tablet", width: "max-w-xl" },
  { key: "mobile", label: "手机", icon: "i-lucide-smartphone", width: "max-w-sm" },
];

const previewDevice = ref<PreviewDevice>("desktop");
const previewWidth = computed(
  () => PREVIEW_DEVICES.find((item) => item.key === previewDevice.value)?.width ?? "max-w-3xl",
);

const submitted = ref("");
const copied = ref(false);
let copiedTimer: number | undefined;

onBeforeUnmount(() => {
  if (copiedTimer !== undefined) window.clearTimeout(copiedTimer);
});

function onPreviewSubmit(): void {
  previewMessage.value = "校验通过，表单可以提交";
  submitted.value = JSON.stringify(
    toSubmitData({ fields: props.fields }, props.previewState),
    null,
    2,
  );
}

function onPreviewError(): void {
  previewMessage.value = "存在未通过的字段，请检查提示";
  submitted.value = "";
}

function resetPreview(): void {
  previewMessage.value = "";
  submitted.value = "";
  emit("preview-reset");
}

async function copySubmitted(): Promise<void> {
  if (!submitted.value) return;
  try {
    await navigator.clipboard?.writeText(submitted.value);
    copied.value = true;
    if (copiedTimer !== undefined) window.clearTimeout(copiedTimer);
    copiedTimer = window.setTimeout(() => {
      copied.value = false;
      copiedTimer = undefined;
    }, 1500);
  } catch {
    copied.value = false;
  }
}

function onRootDragOver(): void {
  if (props.mode !== "design") return;
  emit("drop-index", { parentKey: null, index: props.fields.length });
}

function onRootDrop(): void {
  if (props.mode !== "design") return;
  emit("drop-at", { parentKey: null, index: props.fields.length });
}

const dotGrid = {
  backgroundImage: "radial-gradient(circle, var(--ui-border-accented) 0.75px, transparent 0.75px)",
  backgroundSize: "20px 20px",
};

const isRootDrop = computed(
  () =>
    props.dropTarget?.parentKey === null &&
    props.dropTarget.index === props.fields.length &&
    props.fields.length > 0,
);
</script>

<template>
  <div v-if="mode === 'preview'" class="flex justify-center px-1 py-2 sm:px-4 sm:py-6">
    <div
      class="w-full overflow-hidden rounded-2xl border border-default bg-default shadow-card transition-[max-width] duration-slow"
      :class="previewWidth"
    >
      <div class="flex items-center gap-2 border-b border-default/70 bg-elevated/40 px-5 py-3">
        <span class="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <UIcon name="i-lucide-scan-eye" class="size-4" />
        </span>
        <div class="min-w-0">
          <p class="text-sm font-semibold text-highlighted">实时预览</p>
          <p class="truncate text-11 text-dimmed">
            {{ previewMessage || "容器与字段均按真实布局渲染，可直接点击校验" }}
          </p>
        </div>
        <div class="ml-auto flex items-center gap-1.5">
          <div class="flex rounded-lg bg-elevated/70 p-0.5">
            <button
              v-for="device in PREVIEW_DEVICES"
              :key="device.key"
              type="button"
              class="flex items-center gap-1 rounded-md px-1.5 py-1 text-11 font-medium transition"
              :class="
                previewDevice === device.key
                  ? 'bg-default text-highlighted shadow-xs'
                  : 'text-muted hover:text-highlighted'
              "
              :aria-pressed="previewDevice === device.key"
              :title="`${device.label}预览`"
              @click="previewDevice = device.key"
            >
              <UIcon :name="device.icon" class="size-3.5" />
              <span class="hidden sm:inline">{{ device.label }}</span>
            </button>
          </div>
          <UButton
            icon="i-lucide-rotate-ccw"
            label="重置"
            color="neutral"
            variant="soft"
            size="xs"
            @click="resetPreview"
          />
        </div>
      </div>
      <div class="p-5">
        <SchemaForm
          :state="previewState"
          :fields="previewFields"
          :columns="FORM_GRID_COLUMNS"
          submit-label="校验预览"
          :show-cancel="false"
          @submit="onPreviewSubmit"
          @error="onPreviewError"
        />

        <div v-if="submitted" class="mt-4 overflow-hidden rounded-xl border border-default">
          <div
            class="flex items-center gap-1.5 border-b border-default/70 bg-elevated/40 px-3 py-2"
          >
            <UIcon name="i-lucide-braces" class="size-3.5 text-dimmed" />
            <span class="text-11 font-medium text-muted">提交数据</span>
            <span v-if="copied" class="text-10 text-success">已复制</span>
            <UButton
              class="ml-auto"
              icon="i-lucide-copy"
              label="复制"
              color="neutral"
              variant="ghost"
              size="xs"
              @click="copySubmitted"
            />
          </div>
          <pre
            class="max-h-64 overflow-auto bg-default p-3 font-mono text-11 leading-5 text-muted"
            >{{ submitted }}</pre>
        </div>
      </div>
    </div>
  </div>

  <div
    v-else
    class="relative min-h-110 rounded-2xl p-3 ring-1 ring-inset ring-default/60 transition-colors sm:p-4"
    :class="isRootDrop ? 'bg-primary/5 ring-primary/30' : 'bg-default'"
    :style="dotGrid"
    @dragover.prevent="onRootDragOver"
    @drop.prevent="onRootDrop"
  >
    <div
      v-if="showGuides"
      data-testid="grid-guides"
      class="pointer-events-none absolute inset-3 z-0 grid sm:inset-4"
      :style="{ gridTemplateColumns: `repeat(${FORM_GRID_COLUMNS}, minmax(0, 1fr))` }"
      aria-hidden="true"
    >
      <span
        v-for="column in FORM_GRID_COLUMNS"
        :key="column"
        class="border-r border-dashed border-primary/15 last:border-r-0"
      />
    </div>

    <div
      v-if="fields.length === 0"
      class="relative z-10 flex min-h-100 flex-col items-center justify-center gap-6 px-4 text-center"
    >
      <span
        class="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary/10 to-primary/5 text-primary shadow-well ring-1 ring-primary/15"
      >
        <UIcon name="i-lucide-layout-template" class="size-6" />
      </span>
      <div class="space-y-1">
        <p class="text-base font-semibold text-highlighted">先搭结构，再填字段</p>
        <p class="text-xs text-muted">布局容器决定排版，字段只负责收集数据。</p>
      </div>
      <ol class="grid w-full max-w-lg gap-2 text-left sm:grid-cols-3">
        <li
          v-for="(step, index) in [
            { title: '放入容器', tip: '分组 / 分栏 / 标签页' },
            { title: '拖入字段', tip: '拖到容器内部' },
            { title: '右侧调参', tip: '拖右缘调宽，右侧改属性' },
          ]"
          :key="step.title"
          class="flex items-center gap-2 rounded-xl border border-default bg-default/80 px-3 py-2.5"
        >
          <span
            class="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-10 font-semibold text-primary"
          >
            {{ index + 1 }}
          </span>
          <span class="min-w-0">
            <span class="block text-11 font-medium text-highlighted">{{ step.title }}</span>
            <span class="block truncate text-10 text-dimmed">{{ step.tip }}</span>
          </span>
        </li>
      </ol>
    </div>

    <div
      v-else
      class="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-[repeat(var(--cols,1),minmax(0,1fr))]"
      :style="{ '--cols': FORM_GRID_COLUMNS }"
    >
      <DesignerNode
        v-for="(field, index) in fields"
        :key="field.key"
        :field="field"
        :index="index"
        :parent-key="null"
        :depth="0"
        :selected-key="selectedKey"
        :selected-keys="selectedKeys"
        :add-target-key="addTargetKey ?? null"
        :insert-after-key="insertAfterKey ?? null"
        :drop-target="dropTarget"
        :state="designState"
        :active-tabs="activeTabs"
        @select="(key, additive) => emit('select', key, additive)"
        @remove="emit('remove', $event)"
        @duplicate="emit('duplicate', $event)"
        @drag-start="emit('drag-start', $event)"
        @drag-end="emit('drag-end')"
        @drop-index="emit('drop-index', $event)"
        @drop-at="emit('drop-at', $event)"
        @tab-change="(key, tab) => emit('tab-change', key, tab)"
        @resize-span="(key, span, coalesce) => emit('resize-span', key, span, coalesce)"
      />
    </div>

    <div
      v-if="isRootDrop"
      class="pointer-events-none relative z-10 mt-2 flex items-center gap-1.5 px-2"
    >
      <span class="size-1.5 rounded-full bg-primary" />
      <span class="h-0.5 flex-1 rounded-full bg-primary" />
      <span class="rounded-full bg-primary/10 px-2 py-0.5 text-10 font-medium text-primary">
        放在末尾
      </span>
    </div>
  </div>
</template>
