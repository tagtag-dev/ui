<script setup lang="ts">
/**
 * 文件上传：包装 `UFileUpload`，补齐大小/数量/类型约束、拖拽粘贴与上传进度重试。
 *
 * <p>类型校验（`accept`）同时覆盖原生选择与粘贴；超出 `maxSize` / `maxFiles` 的文件
 * 会被过滤并通过 `reject` 抛回。启用 `upload` 后对每个文件执行上传，暴露进度与结果，
 * 失败项可点击重试。`value` 在单选时是 `File | null`，多选时是 `File[]`。
 */
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  shallowRef,
  watch,
} from "vue";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type CropLayout,
  type FileRejectReason,
  type FileUploadCrop,
  type UIProp,
} from "../../ui";
import { uiConfig } from "../../config";
import Dialog from "../feedback/Dialog.vue";
import {
  centerCropOffset,
  createCropLayout,
  cropImageFile,
  loadCropImage,
  resolveCropOptions,
} from "./crop";
import { describeFileReject, validateFiles } from "./file";

defineOptions({ inheritAttrs: false });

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
    variant?: "area" | "button";
    layout?: "grid" | "list";
    position?: "inside" | "outside";
    /** 允许粘贴文件（剪贴板图片/文件）上传，默认开启。 */
    paste?: boolean;
    /** 自定义上传执行器；传入后自动上传并展示进度与重试。 */
    upload?: (
      file: File,
      context: { onProgress: (percent: number) => void; signal: AbortSignal },
    ) => Promise<unknown>;
    /** 传入 `upload` 后是否自动开始上传，默认开启。 */
    autoUpload?: boolean;
    /** 选择图片后先裁剪：`true` 为默认正方形，或传入裁剪选项。 */
    crop?: FileUploadCrop;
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
    paste: true,
    upload: undefined,
    autoUpload: true,
    crop: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  reject: [files: File[], reason: FileRejectReason];
  change: [value: File | File[] | null];
  error: [message: string];
  paste: [files: File[]];
  "upload-start": [file: File];
  "upload-progress": [file: File, percent: number];
  "upload-success": [file: File, result: unknown];
  "upload-error": [file: File, error: unknown];
  /** 图片裁剪确认后抛出裁剪结果与原文件。 */
  crop: [file: File, source: File];
  /** 取消图片裁剪。 */
  "crop-cancel": [file: File];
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

interface UploadTask {
  id: number;
  file: File;
  status: "pending" | "uploading" | "success" | "error";
  progress: number;
  error?: string;
}

const tasks = ref<UploadTask[]>([]);
const controllers = new Map<number, AbortController>();
let nextTaskId = 1;

function syncTasks(value: File | File[] | null | undefined): void {
  const files = toFiles(value);
  const current = new Set(files);
  tasks.value = tasks.value.filter((task) => {
    if (current.has(task.file)) return true;
    controllers.get(task.id)?.abort();
    controllers.delete(task.id);
    return false;
  });

  if (!props.upload) return;
  for (const file of files) {
    if (tasks.value.some((task) => task.file === file)) continue;
    const task: UploadTask = reactive({ id: nextTaskId++, file, status: "pending", progress: 0 });
    tasks.value.push(task);
    if (props.autoUpload) void startUpload(task);
  }
}

async function startUpload(task: UploadTask): Promise<void> {
  if (!props.upload) return;
  const controller = new AbortController();
  controllers.set(task.id, controller);
  task.status = "uploading";
  task.progress = 0;
  task.error = undefined;
  emit("upload-start", task.file);

  try {
    const result = await props.upload(task.file, {
      signal: controller.signal,
      onProgress: (percent) => {
        if (controller.signal.aborted) return;
        const safe = Number.isFinite(percent) ? percent : 0;
        const next = Math.max(0, Math.min(100, Math.round(safe)));
        task.progress = next;
        emit("upload-progress", task.file, next);
      },
    });
    if (controller.signal.aborted) return;
    task.progress = 100;
    task.status = "success";
    emit("upload-success", task.file, result);
  } catch (error) {
    if (controller.signal.aborted) return;
    task.status = "error";
    task.error = error instanceof Error ? error.message : String(error);
    emit("upload-error", task.file, error);
  } finally {
    if (controllers.get(task.id) === controller) controllers.delete(task.id);
  }
}

function retry(task: UploadTask): void {
  if (task.status !== "error" || !props.upload) return;
  void startUpload(task);
}

function statusLabel(task: UploadTask): string {
  if (task.status === "error") return task.error || uiConfig.fileUpload.uploadFailed;
  if (task.status === "uploading") return `${uiConfig.fileUpload.uploading} ${task.progress}%`;
  if (task.status === "success") return uiConfig.fileUpload.uploaded;
  return uiConfig.fileUpload.pending;
}

onMounted(() => syncTasks(model.value));
onBeforeUnmount(() => {
  cropLoadToken += 1;
  const pending = cropPending;
  cropPending = null;
  pending?.resolve(null);
  for (const controller of controllers.values()) controller.abort();
  controllers.clear();
  handlePointerUp();
  revokeCropSrc();
});

watch(model, (value) => {
  const files = toFiles(value);
  if (!files.length) {
    syncTasks(value);
    return;
  }

  const limit = props.maxFiles ?? (props.multiple ? undefined : 1);
  const { accepted, rejected, reason } = validateFiles(files, {
    maxSize: props.maxSize,
    maxFiles: limit,
    accept: props.accept,
  });
  if (rejected.length) {
    commit(accepted);
    emit("reject", rejected, reason ?? "size");
    emit(
      "error",
      describeFileReject(reason, rejected, { maxSize: props.maxSize, maxFiles: limit }),
    );
    return;
  }
  syncTasks(value);
});

function handleNativeReject(files: File[]): void {
  emit("reject", files, "accept");
  emit("error", describeFileReject("accept", files));
}

function handleChange(): void {
  if (cropOptions.value) return;
  emit("change", model.value);
  syncTasks(model.value);
}

async function handlePaste(event: ClipboardEvent): Promise<void> {
  if (!props.paste || props.disabled) return;
  const pasted = Array.from(event.clipboardData?.files ?? []);
  if (!pasted.length) return;
  event.preventDefault();

  emit("paste", pasted);

  const current = toFiles(model.value);
  const results: File[] = [];
  for (const file of pasted) {
    if (cropOptions.value && isImageFile(file)) {
      const cropped = await requestCrop(file);
      if (!cropped) return;
      results.push(cropped);
    } else {
      results.push(file);
    }
  }

  model.value = props.multiple ? [...current, ...results] : (results[0] ?? null);
  await nextTick();
  emit("change", model.value);
  syncTasks(model.value);
}

const cropOptions = computed(() => resolveCropOptions(props.crop));
const cropFrameWidth = 320;
const cropOpen = ref(false);
const cropFile = shallowRef<File | null>(null);
const cropSrc = ref("");
const cropImage = shallowRef<HTMLImageElement | null>(null);
const cropZoom = ref(1);
const cropOffset = reactive({ x: 0, y: 0 });
const cropBusy = ref(false);
const cropError = ref("");
let cropPending: { resolve: (file: File | null) => void } | null = null;
let cropLoadToken = 0;
let dragState: { pointerId: number; x: number; y: number; ox: number; oy: number } | null = null;

const cropFrameHeight = computed(() =>
  Math.round(cropFrameWidth / (cropOptions.value?.aspectRatio ?? 1)),
);

const cropLayout = computed<CropLayout | null>(() => {
  const image = cropImage.value;
  const options = cropOptions.value;
  if (!image || !options) return null;
  return createCropLayout({
    naturalWidth: image.naturalWidth || image.width || 1,
    naturalHeight: image.naturalHeight || image.height || 1,
    frameWidth: cropFrameWidth,
    frameHeight: cropFrameHeight.value,
    zoom: cropZoom.value,
    offsetX: cropOffset.x,
    offsetY: cropOffset.y,
    outputWidth: options.outputWidth,
    outputHeight: options.outputHeight,
  });
});

const cropImageStyle = computed(() => {
  const layout = cropLayout.value;
  const image = cropImage.value;
  if (!layout || !image) return {};
  const width = image.naturalWidth || image.width || 1;
  const height = image.naturalHeight || image.height || 1;
  return {
    width: `${width * layout.scale}px`,
    height: `${height * layout.scale}px`,
    transform: `translate(${layout.offsetX}px, ${layout.offsetY}px)`,
  };
});

function isImageFile(file: File): boolean {
  return file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(file.name);
}

function revokeCropSrc(): void {
  if (cropSrc.value && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
    URL.revokeObjectURL(cropSrc.value);
  }
  cropSrc.value = "";
}

async function openCropImage(file: File): Promise<void> {
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
    cropError.value = uiConfig.fileUpload.cropFailed;
    return;
  }
  const token = ++cropLoadToken;
  cropImage.value = null;
  revokeCropSrc();
  cropSrc.value = URL.createObjectURL(file);
  try {
    const image = await loadCropImage(cropSrc.value);
    if (token !== cropLoadToken) return;
    cropImage.value = image;
    cropZoom.value = 1;
    await nextTick();
    if (token !== cropLoadToken) return;
    const layout = centerCropOffset({
      naturalWidth: image.naturalWidth || image.width || 1,
      naturalHeight: image.naturalHeight || image.height || 1,
      frameWidth: cropFrameWidth,
      frameHeight: cropFrameHeight.value,
      zoom: 1,
    });
    cropOffset.x = layout.offsetX;
    cropOffset.y = layout.offsetY;
  } catch {
    if (token !== cropLoadToken) return;
    revokeCropSrc();
    cropError.value = uiConfig.fileUpload.cropFailed;
  }
}

function requestCrop(file: File): Promise<File | null> {
  return new Promise((resolve) => {
    cropPending?.resolve(null);
    cropPending = { resolve };
    cropFile.value = file;
    cropError.value = "";
    cropOpen.value = true;
    void openCropImage(file);
  });
}

function finishCrop(result: File | null): void {
  cropLoadToken += 1;
  cropOpen.value = false;
  cropImage.value = null;
  revokeCropSrc();
  const pending = cropPending;
  cropPending = null;
  cropFile.value = null;
  cropBusy.value = false;
  cropError.value = "";
  pending?.resolve(result);
}

function cancelCrop(): void {
  const file = cropFile.value;
  if (file) emit("crop-cancel", file);
  finishCrop(null);
}

watch(cropOpen, (isOpen) => {
  if (!isOpen && cropPending) cancelCrop();
});

async function confirmCrop(): Promise<void> {
  const file = cropFile.value;
  const image = cropImage.value;
  const layout = cropLayout.value;
  const options = cropOptions.value;
  if (!file || !image || !layout || !options) {
    cancelCrop();
    return;
  }
  cropBusy.value = true;
  try {
    const result = await cropImageFile(file, image, layout, options);
    emit("crop", result, file);
    finishCrop(result);
  } catch {
    cropError.value = uiConfig.fileUpload.cropFailed;
    cropBusy.value = false;
  }
}

function handlePointerDown(event: PointerEvent): void {
  if (!cropImage.value || dragState) return;
  dragState = {
    pointerId: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    ox: cropOffset.x,
    oy: cropOffset.y,
  };
  if (typeof window !== "undefined") {
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  }
}

function handlePointerMove(event: PointerEvent): void {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  cropOffset.x = dragState.ox + (event.clientX - dragState.x);
  cropOffset.y = dragState.oy + (event.clientY - dragState.y);
}

function handlePointerUp(event?: PointerEvent): void {
  if (!dragState) return;
  if (event && event.pointerId !== dragState.pointerId) return;
  dragState = null;
  if (typeof window !== "undefined") {
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerUp);
    window.removeEventListener("pointercancel", handlePointerUp);
  }
}

async function handleNativeUpdate(value: File | File[] | null | undefined): Promise<void> {
  if (props.disabled) return;
  if (!cropOptions.value) {
    model.value = value ?? null;
    return;
  }
  const incoming = toFiles(value);
  const results: File[] = [];
  for (const file of incoming) {
    if (isImageFile(file)) {
      const cropped = await requestCrop(file);
      if (!cropped) return;
      results.push(cropped);
    } else {
      results.push(file);
    }
  }
  model.value = props.multiple ? results : (results[0] ?? null);
  emit("change", model.value);
}
</script>

<template>
  <div
    data-slot="upload-root"
    :class="
      paste && !disabled
        ? 'rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary/30'
        : ''
    "
    :tabindex="paste && !disabled ? 0 : undefined"
    @paste="handlePaste"
  >
    <UFileUpload
      v-bind="$attrs"
      :model-value="model"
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
      @update:model-value="handleNativeUpdate"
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

    <ul v-if="upload && tasks.length" data-slot="upload-status" class="mt-2 flex flex-col gap-1.5">
      <li
        v-for="task in tasks"
        :key="task.id"
        data-slot="upload-task"
        class="rounded-lg border border-default px-3 py-2 text-xs"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="min-w-0 flex-1 truncate text-default">{{ task.file.name }}</span>
          <span
            class="shrink-0 tabular-nums"
            :class="task.status === 'error' ? 'text-error' : 'text-dimmed'"
          >
            {{ statusLabel(task) }}
          </span>
          <UButton
            v-if="task.status === 'error'"
            size="xs"
            color="neutral"
            variant="soft"
            :label="uiConfig.fileUpload.retry"
            @click="retry(task)"
          />
        </div>
        <div
          v-if="task.status === 'uploading'"
          role="progressbar"
          :aria-label="uiConfig.fileUpload.progressLabel"
          :aria-valuemin="0"
          :aria-valuemax="100"
          :aria-valuenow="task.progress"
          class="mt-1.5 h-1 overflow-hidden rounded-full bg-elevated"
        >
          <div
            class="h-full rounded-full bg-primary transition-[width]"
            :style="{ width: `${task.progress}%` }"
          />
        </div>
      </li>
    </ul>

    <Dialog
      v-model:open="cropOpen"
      :title="uiConfig.fileUpload.cropTitle"
      :description="uiConfig.fileUpload.cropDescription"
      :confirm-label="uiConfig.fileUpload.cropConfirm"
      :cancel-label="uiConfig.fileUpload.cropCancel"
      :loading="cropBusy"
      :close-on-confirm="false"
      size="lg"
      @confirm="confirmCrop"
      @cancel="cancelCrop"
    >
      <div data-slot="crop" class="flex flex-col items-center gap-3">
        <div
          data-slot="crop-frame"
          class="relative touch-none overflow-hidden rounded-md bg-elevated"
          :style="{ width: `${cropFrameWidth}px`, height: `${cropFrameHeight}px` }"
          @pointerdown="handlePointerDown"
        >
          <img
            v-if="cropSrc"
            data-slot="crop-image"
            :src="cropSrc"
            alt=""
            class="absolute left-0 top-0 max-w-none select-none"
            :style="cropImageStyle"
            draggable="false"
          />
          <UIcon
            v-else
            name="i-lucide-loader-circle"
            class="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 animate-spin text-dimmed"
          />
        </div>
        <label class="flex w-full items-center gap-2 text-xs text-muted">
          <span class="shrink-0">{{ uiConfig.fileUpload.cropZoom }}</span>
          <input
            v-model.number="cropZoom"
            data-slot="crop-zoom"
            type="range"
            min="1"
            max="3"
            step="0.05"
            class="flex-1 accent-primary"
          />
        </label>
        <p v-if="cropError" data-slot="crop-error" role="alert" class="text-xs text-error">
          {{ cropError }}
        </p>
      </div>
    </Dialog>
  </div>
</template>
