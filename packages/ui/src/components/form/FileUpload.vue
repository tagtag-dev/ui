<script setup lang="ts">
/**
 * 文件上传：包装 `UFileUpload`，补齐大小/数量约束与统一错误提示。
 *
 * <p>类型校验（`accept`）仍由原语处理；这里额外把超出 `maxSize` / `maxFiles` 的文件
 * 过滤掉，并通过 `reject` 抛回给宿主。`value` 在单选时是 `File | null`，多选时是
 * `File[]`，与原语保持一致。
 */
import { computed, watch } from "vue";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type FileRejectReason,
  type InputVariant,
  type UIProp,
} from "../../ui";
import { describeFileReject, validateFiles } from "./file";

const model = defineModel<File | File[] | null>({ default: null });

const props = withDefaults(
  defineProps<{
    accept?: string;
    multiple?: boolean;
    /** 单文件大小上限（字节）。 */
    maxSize?: number;
    /** 最大文件数；单选模式恒为 1。 */
    maxFiles?: number;
    dropzone?: boolean;
    preview?: boolean;
    fileDelete?: boolean | Record<string, unknown>;
    disabled?: boolean;
    label?: string;
    description?: string;
    icon?: string | boolean;
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    layout?: "grid" | "list";
    position?: "inside" | "outside";
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    accept: undefined,
    multiple: false,
    maxSize: undefined,
    maxFiles: undefined,
    dropzone: true,
    preview: true,
    fileDelete: true,
    disabled: false,
    label: undefined,
    description: undefined,
    icon: undefined,
    size: "md",
    color: undefined,
    variant: undefined,
    layout: "grid",
    position: "outside",
    ui: undefined,
  },
);

const emit = defineEmits<{
  reject: [files: File[], reason: FileRejectReason];
  change: [value: File | File[] | null];
  error: [message: string];
}>();

/** 与 `UFileUpload` 槽位一一对应，参数原样透传。 */
type FileSlot = (props: Record<string, unknown>) => unknown;

defineSlots<{
  default?: FileSlot;
  leading?: FileSlot;
  label?: FileSlot;
  description?: FileSlot;
  actions?: FileSlot;
  files?: FileSlot;
  "files-top"?: FileSlot;
  "files-bottom"?: FileSlot;
  file?: FileSlot;
  "file-leading"?: FileSlot;
  "file-name"?: FileSlot;
  "file-size"?: FileSlot;
  "file-trailing"?: FileSlot;
}>();

const resolvedUi = computed(() => resolveUi({}, props.ui, props.class));

function toFiles(value: File | File[] | null | undefined): File[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function commit(files: File[]): void {
  model.value = props.multiple ? files : (files[0] ?? null);
}

watch(model, (value) => {
  const files = toFiles(value);
  if (!files.length) return;

  const limit = props.maxFiles ?? (props.multiple ? undefined : 1);
  const { accepted, rejected, reason } = validateFiles(files, {
    maxSize: props.maxSize,
    maxFiles: limit,
  });
  if (!rejected.length) return;

  commit(accepted);
  emit("reject", rejected, reason ?? "size");
  emit("error", describeFileReject(reason, rejected, { maxSize: props.maxSize, maxFiles: limit }));
});

function handleNativeReject(files: File[]): void {
  emit("reject", files, "accept");
  emit("error", describeFileReject("accept", files));
}

function handleChange(): void {
  emit("change", model.value);
}
</script>

<template>
  <UFileUpload
    v-model="model"
    :accept="accept"
    :multiple="multiple"
    :dropzone="dropzone"
    :preview="preview"
    :file-delete="fileDelete"
    :disabled="disabled"
    :label="label"
    :description="description"
    :icon="icon"
    :size="size"
    :color="color"
    :variant="variant"
    :layout="layout"
    :position="position"
    :ui="resolvedUi"
    @change="handleChange"
    @reject="handleNativeReject"
  >
    <template v-if="$slots.default" #default="slotProps">
      <slot v-bind="slotProps" />
    </template>
    <template v-if="$slots.leading" #leading="slotProps">
      <slot name="leading" v-bind="slotProps" />
    </template>
    <template v-if="$slots.label" #label="slotProps">
      <slot name="label" v-bind="slotProps" />
    </template>
    <template v-if="$slots.description" #description="slotProps">
      <slot name="description" v-bind="slotProps" />
    </template>
    <template v-if="$slots.actions" #actions="slotProps">
      <slot name="actions" v-bind="slotProps" />
    </template>
    <template v-if="$slots.files" #files="slotProps">
      <slot name="files" v-bind="slotProps" />
    </template>
    <template v-if="$slots['files-top']" #files-top="slotProps">
      <slot name="files-top" v-bind="slotProps" />
    </template>
    <template v-if="$slots['files-bottom']" #files-bottom="slotProps">
      <slot name="files-bottom" v-bind="slotProps" />
    </template>
    <template v-if="$slots.file" #file="slotProps">
      <slot name="file" v-bind="slotProps" />
    </template>
    <template v-if="$slots['file-leading']" #file-leading="slotProps">
      <slot name="file-leading" v-bind="slotProps" />
    </template>
    <template v-if="$slots['file-name']" #file-name="slotProps">
      <slot name="file-name" v-bind="slotProps" />
    </template>
    <template v-if="$slots['file-size']" #file-size="slotProps">
      <slot name="file-size" v-bind="slotProps" />
    </template>
    <template v-if="$slots['file-trailing']" #file-trailing="slotProps">
      <slot name="file-trailing" v-bind="slotProps" />
    </template>
  </UFileUpload>
</template>
