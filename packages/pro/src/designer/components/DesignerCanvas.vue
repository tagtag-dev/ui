<script setup lang="ts">
import { computed, ref } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import { SchemaForm } from "@tagjs/ui/form";
import { createFormState, toFormField } from "../rules";
import type { DesignField, DesignerDragPayload, FormColumns } from "../types";

const props = defineProps<{
  fields: DesignField[];
  columns: FormColumns;
  selectedKey: string | null;
  dropIndex: number | null;
  mode: "design" | "preview";
  previewFields: FormFieldSchema[];
  previewState: Record<string, unknown>;
}>();

const emit = defineEmits<{
  select: [key: string];
  remove: [key: string];
  duplicate: [key: string];
  shift: [key: string, delta: number];
  "preview-reset": [];
  "drag-start": [payload: DesignerDragPayload];
  "drag-end": [];
  "drop-index": [index: number];
  "drop-at": [index: number];
}>();

const previewColumns = computed(() => Math.min(props.columns, 3) as 1 | 2 | 3);

/** 设计态预览：真实控件，但去掉标题与校验，避免与卡片头重复。 */
const designState = computed(() => createFormState(props.fields));

function previewField(field: DesignField): FormFieldSchema {
  const compiled = toFormField(field);
  return {
    ...compiled,
    label: undefined,
    description: undefined,
    help: undefined,
    hint: undefined,
    required: false,
    span: 1,
  };
}

const previewMessage = ref("");

function onPreviewSubmit(): void {
  previewMessage.value = "校验通过，表单可以提交";
}

function onPreviewError(): void {
  previewMessage.value = "存在未通过的字段，请检查提示";
}

function resetPreview(): void {
  previewMessage.value = "";
  emit("preview-reset");
}

function gridSpan(field: DesignField): string {
  if (field.span === "full") return `span ${props.columns}`;
  const span = typeof field.span === "number" ? field.span : 1;
  return `span ${Math.max(1, Math.min(span, props.columns))}`;
}

function resolveDropIndex(event: DragEvent, index: number): number {
  const target = event.currentTarget as HTMLElement | null;
  if (!target) return index;
  const rect = target.getBoundingClientRect();
  return event.clientY < rect.top + rect.height / 2 ? index : index + 1;
}

function onFieldDragStart(event: DragEvent, key: string): void {
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", key);
  }
  emit("drag-start", { type: "move", key });
}

function onFieldDragOver(event: DragEvent, index: number): void {
  if (props.mode !== "design") return;
  const resolved = resolveDropIndex(event, index);
  if (props.dropIndex !== resolved) emit("drop-index", resolved);
}

function onFieldDrop(event: DragEvent, index: number): void {
  if (props.mode !== "design") return;
  emit("drop-at", resolveDropIndex(event, index));
}

function onRootDragOver(): void {
  if (props.mode !== "design") return;
  if (props.dropIndex !== props.fields.length) emit("drop-index", props.fields.length);
}

function onRootDrop(): void {
  if (props.mode !== "design") return;
  emit("drop-at", props.fields.length);
}
</script>

<template>
  <div v-if="mode === 'preview'" class="space-y-3 p-1">
    <div class="flex items-center justify-between gap-2">
      <p class="text-xs" :class="previewMessage ? 'text-primary' : 'text-dimmed'">
        {{ previewMessage || "预览态使用真实 SchemaForm 渲染，可直接校验字段" }}
      </p>
      <UButton
        icon="i-lucide-rotate-ccw"
        label="重置"
        color="neutral"
        variant="ghost"
        size="xs"
        @click="resetPreview"
      />
    </div>
    <SchemaForm
      :state="previewState"
      :fields="previewFields"
      :columns="previewColumns"
      submit-label="校验预览"
      :show-cancel="false"
      @submit="onPreviewSubmit"
      @error="onPreviewError"
    />
  </div>
  <div
    v-else
    class="min-h-64 rounded-xl border border-dashed p-3 transition-colors"
    :class="
      dropIndex === fields.length && fields.length > 0
        ? 'border-primary bg-primary/5'
        : 'border-default bg-elevated/30'
    "
    @dragover.prevent="onRootDragOver"
    @drop.prevent="onRootDrop"
  >
    <p v-if="fields.length === 0" class="py-12 text-center text-sm text-muted">
      从左侧拖入或点击组件添加字段
    </p>
    <div
      v-else
      class="grid gap-3"
      :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }"
    >
      <div
        v-for="(field, index) in fields"
        :key="field.key"
        class="group relative cursor-grab rounded-lg border bg-default p-3 transition-colors focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:outline-none active:cursor-grabbing"
        :class="
          selectedKey === field.key
            ? 'border-primary ring-2 ring-primary/20'
            : 'border-default hover:border-primary/40'
        "
        :style="{ gridColumn: gridSpan(field) }"
        draggable="true"
        tabindex="0"
        role="group"
        :aria-current="selectedKey === field.key ? 'true' : undefined"
        :aria-label="`字段：${field.label || field.name}`"
        @click="emit('select', field.key)"
        @keydown.enter.prevent="emit('select', field.key)"
        @keydown.delete.prevent="emit('remove', field.key)"
        @keydown.backspace.prevent="emit('remove', field.key)"
        @dragstart="onFieldDragStart($event, field.key)"
        @dragend="emit('drag-end')"
        @dragover.prevent.stop="onFieldDragOver($event, index)"
        @drop.prevent.stop="onFieldDrop($event, index)"
      >
        <span
          v-if="dropIndex === index"
          class="pointer-events-none absolute inset-x-0 -top-2 h-0.5 rounded bg-primary"
        />
        <div class="flex items-start gap-2">
          <UIcon name="i-lucide-grip-vertical" class="mt-0.5 size-4 shrink-0 text-dimmed" />
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1 text-sm font-medium text-highlighted">
              <span class="truncate">{{ field.label || field.name || "未命名字段" }}</span>
              <span v-if="field.required" class="text-error">*</span>
            </div>
            <div class="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
              <span class="rounded bg-elevated px-1.5 py-0.5 font-mono text-[11px]">
                {{ field.widget }}
              </span>
              <span class="truncate font-mono text-[11px] text-dimmed">{{ field.name }}</span>
              <span
                v-if="field.span === 'full' || (typeof field.span === 'number' && field.span > 1)"
                class="rounded bg-elevated px-1.5 py-0.5 text-[11px]"
              >
                跨 {{ field.span === "full" ? columns : field.span }} 列
              </span>
              <span
                v-if="field.visible && typeof field.visible === 'object'"
                class="rounded bg-primary/10 px-1.5 py-0.5 text-[11px] text-primary"
              >
                条件字段
              </span>
            </div>
          </div>
          <div v-if="selectedKey === field.key" class="flex shrink-0 items-center gap-0.5">
            <UButton
              icon="i-lucide-arrow-up"
              color="neutral"
              variant="ghost"
              size="xs"
              aria-label="上移"
              tabindex="-1"
              draggable="false"
              @click.stop="emit('shift', field.key, -1)"
              @keydown.stop
            />
            <UButton
              icon="i-lucide-arrow-down"
              color="neutral"
              variant="ghost"
              size="xs"
              aria-label="下移"
              tabindex="-1"
              draggable="false"
              @click.stop="emit('shift', field.key, 1)"
              @keydown.stop
            />
            <UButton
              icon="i-lucide-copy"
              color="neutral"
              variant="ghost"
              size="xs"
              aria-label="复制"
              tabindex="-1"
              draggable="false"
              @click.stop="emit('duplicate', field.key)"
              @keydown.stop
            />
            <UButton
              icon="i-lucide-trash-2"
              color="error"
              variant="ghost"
              size="xs"
              aria-label="删除"
              tabindex="-1"
              draggable="false"
              @click.stop="emit('remove', field.key)"
              @keydown.stop
            />
          </div>
        </div>
        <div class="pointer-events-none mt-2" inert>
          <SchemaForm :state="designState" :fields="[previewField(field)]" :show-footer="false" />
        </div>
      </div>
    </div>
    <div
      v-if="dropIndex === fields.length && fields.length > 0"
      class="mt-2 h-0.5 rounded bg-primary"
    />
  </div>
</template>
