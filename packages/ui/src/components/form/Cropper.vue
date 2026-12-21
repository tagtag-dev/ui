<script setup lang="ts">
/**
 * 图片裁剪：内联裁剪框，支持拖拽平移、滑块缩放、重置与导出。
 *
 * <p>传入图片地址（URL / data URL / blob URL），按 `aspectRatio` 与 `frameWidth`
 * 渲染裁剪框；`confirm` 方法 / 按钮通过 Canvas 导出 data URL、Blob 与尺寸，并通过
 * `confirm` 事件抛出。`ui` 可逐槽位覆写样式；服务端渲染时不加载图片。
 */
import { computed, onBeforeUnmount, reactive, ref, shallowRef, watch } from "vue";
import {
  resolveUi,
  type ClassValue,
  type CropLayout,
  type FileCropOptions,
  type UIProp,
} from "../../ui";
import { uiConfig } from "../../config";
import {
  centerCropOffset,
  createCropLayout,
  cropImageOutput,
  loadCropImage,
  resolveCropOptions,
  type CropImageOutput,
  type ResolvedCropOptions,
} from "./crop";

const props = withDefaults(
  defineProps<{
    /** 图片地址：URL、data URL 或 blob URL。 */
    src?: string;
    /** 图片替代文本，默认使用组件标题。 */
    alt?: string;
    /** 裁剪框宽高比（宽 / 高），默认 1。 */
    aspectRatio?: number;
    /** 输出宽度（像素）；缺省按选区原始像素。 */
    outputWidth?: number;
    /** 输出高度（像素）；缺省按宽度与比例推导。 */
    outputHeight?: number;
    /** 输出质量（0–1），默认 0.92。 */
    quality?: number;
    /** 输出 MIME 类型，默认 `image/png`。 */
    type?: string;
    /** 裁剪框显示宽度（像素），高度按宽高比推导，默认 320。 */
    frameWidth?: number;
    /** 最小缩放倍数，默认 1。 */
    minZoom?: number;
    /** 最大缩放倍数，默认 3。 */
    maxZoom?: number;
    /** 缩放滑块步进，默认 0.05。 */
    zoomStep?: number;
    disabled?: boolean;
    /** 是否显示缩放滑块与重置 / 确认按钮，默认开启。 */
    showControls?: boolean;
    zoomLabel?: string;
    resetLabel?: string;
    confirmLabel?: string;
    /** 覆盖加载失败与导出失败的提示文案。 */
    errorText?: string;
    /** 逐槽位覆写类名：root / frame / image / placeholder / controls / zoom / zoomInput / actions / error。 */
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    src: undefined,
    alt: undefined,
    aspectRatio: 1,
    outputWidth: undefined,
    outputHeight: undefined,
    quality: 0.92,
    type: undefined,
    frameWidth: 320,
    minZoom: 1,
    maxZoom: 3,
    zoomStep: 0.05,
    disabled: false,
    showControls: true,
    zoomLabel: undefined,
    resetLabel: undefined,
    confirmLabel: undefined,
    errorText: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  /** 图片加载完成。 */
  ready: [info: { naturalWidth: number; naturalHeight: number }];
  /** 缩放或平移导致裁剪布局变化。 */
  change: [layout: CropLayout];
  /** 确认裁剪后抛出导出结果与最终布局。 */
  confirm: [result: CropImageOutput, layout: CropLayout];
  /** 图片加载或导出失败。 */
  error: [message: string];
  /** 重置缩放与位置。 */
  reset: [];
}>();

defineSlots<{
  actions?: (props: {
    confirm: () => Promise<CropImageOutput | null>;
    reset: () => void;
    busy: boolean;
    disabled: boolean;
    loaded: boolean;
  }) => unknown;
}>();

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "flex flex-col items-center gap-3",
      frame:
        "relative touch-none select-none overflow-hidden rounded-lg border border-default bg-elevated",
      image: "pointer-events-none absolute left-0 top-0 max-w-none select-none",
      placeholder: "absolute inset-0 grid place-items-center text-dimmed",
      controls: "flex w-full items-center gap-3",
      zoom: "flex min-w-0 flex-1 items-center gap-2 text-xs text-muted",
      zoomInput: "min-w-0 flex-1 accent-primary",
      actions: "flex shrink-0 items-center gap-2",
      error: "text-xs text-error",
    },
    props.ui,
    props.class,
  ),
);

const DEFAULT_OPTIONS: ResolvedCropOptions = {
  aspectRatio: 1,
  quality: 0.92,
  outputWidth: undefined,
  outputHeight: undefined,
  type: undefined,
};

const options = computed<ResolvedCropOptions>(() => {
  const input: FileCropOptions = {
    aspectRatio: props.aspectRatio,
    quality: props.quality,
    outputWidth: props.outputWidth,
    outputHeight: props.outputHeight,
    type: props.type,
  };
  return resolveCropOptions(input) ?? DEFAULT_OPTIONS;
});

function finiteOr(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) ? value : fallback;
}

const frameWidth = computed(() => Math.max(1, Math.round(finiteOr(props.frameWidth, 320))));
const frameHeight = computed(() =>
  Math.max(1, Math.round(frameWidth.value / options.value.aspectRatio)),
);
const zoomMin = computed(() => Math.max(1, finiteOr(props.minZoom, 1)));
const zoomMax = computed(() => Math.max(zoomMin.value, finiteOr(props.maxZoom, 3)));
const zoomStepValue = computed(() => {
  const step = finiteOr(props.zoomStep, 0.05);
  return step > 0 ? step : 0.05;
});

const image = shallowRef<HTMLImageElement | null>(null);
const zoom = ref(zoomMin.value);
const offset = reactive({ x: 0, y: 0 });
const busy = ref(false);
const error = ref("");
let loadToken = 0;

function naturalSize(target: HTMLImageElement): { width: number; height: number } {
  return {
    width: target.naturalWidth || target.width || 1,
    height: target.naturalHeight || target.height || 1,
  };
}

const cropLayout = computed<CropLayout | null>(() => {
  const current = image.value;
  if (!current) return null;
  const size = naturalSize(current);
  return createCropLayout({
    naturalWidth: size.width,
    naturalHeight: size.height,
    frameWidth: frameWidth.value,
    frameHeight: frameHeight.value,
    zoom: zoom.value,
    offsetX: offset.x,
    offsetY: offset.y,
    outputWidth: options.value.outputWidth,
    outputHeight: options.value.outputHeight,
  });
});

const imageStyle = computed(() => {
  const layout = cropLayout.value;
  const current = image.value;
  if (!layout || !current) return {};
  const size = naturalSize(current);
  return {
    width: `${size.width * layout.scale}px`,
    height: `${size.height * layout.scale}px`,
    transform: `translate(${layout.offsetX}px, ${layout.offsetY}px)`,
  };
});

watch(cropLayout, (layout) => {
  if (layout) emit("change", layout);
});

function errorMessage(fallback: string): string {
  return props.errorText ?? fallback;
}

function centerCurrent(zoomValue: number): void {
  const current = image.value;
  if (!current) {
    offset.x = 0;
    offset.y = 0;
    return;
  }
  const size = naturalSize(current);
  const centered = centerCropOffset({
    naturalWidth: size.width,
    naturalHeight: size.height,
    frameWidth: frameWidth.value,
    frameHeight: frameHeight.value,
    zoom: zoomValue,
  });
  offset.x = centered.offsetX;
  offset.y = centered.offsetY;
}

async function loadSource(src: string | undefined): Promise<void> {
  const token = ++loadToken;
  image.value = null;
  error.value = "";
  zoom.value = zoomMin.value;
  offset.x = 0;
  offset.y = 0;
  if (!src) return;
  if (typeof window === "undefined" || typeof Image === "undefined") return;
  try {
    const loaded = await loadCropImage(src);
    if (token !== loadToken) return;
    image.value = loaded;
    const size = naturalSize(loaded);
    centerCurrent(zoomMin.value);
    emit("ready", { naturalWidth: size.width, naturalHeight: size.height });
  } catch {
    if (token !== loadToken) return;
    image.value = null;
    const message = errorMessage(uiConfig.cropper.failed);
    error.value = message;
    emit("error", message);
  }
}

watch(
  () => props.src,
  (src) => {
    void loadSource(src);
  },
  { immediate: true },
);

function reset(): void {
  if (props.disabled) return;
  zoom.value = zoomMin.value;
  centerCurrent(zoomMin.value);
  emit("reset");
}

async function confirm(): Promise<CropImageOutput | null> {
  if (props.disabled || busy.value) return null;
  const current = image.value;
  const layout = cropLayout.value;
  if (!current || !layout) return null;
  const token = loadToken;
  busy.value = true;
  error.value = "";
  try {
    const result = await cropImageOutput(current, layout, options.value);
    if (token !== loadToken) return null;
    emit("confirm", result, layout);
    return result;
  } catch {
    if (token !== loadToken) return null;
    const message = errorMessage(uiConfig.cropper.exportFailed);
    error.value = message;
    emit("error", message);
    return null;
  } finally {
    busy.value = false;
  }
}

interface DragState {
  pointerId: number;
  x: number;
  y: number;
  ox: number;
  oy: number;
}

let dragState: DragState | null = null;

function handlePointerDown(event: PointerEvent): void {
  if (props.disabled || !image.value || dragState) return;
  dragState = {
    pointerId: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    ox: offset.x,
    oy: offset.y,
  };
  if (typeof window !== "undefined") {
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  }
}

function handlePointerMove(event: PointerEvent): void {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  offset.x = dragState.ox + (event.clientX - dragState.x);
  offset.y = dragState.oy + (event.clientY - dragState.y);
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

onBeforeUnmount(() => {
  loadToken += 1;
  handlePointerUp();
});

defineExpose({
  reset,
  confirm,
  getLayout: () => cropLayout.value,
});
</script>

<template>
  <div data-slot="root" role="group" :aria-label="uiConfig.cropper.label" :class="resolvedUi.root">
    <div
      data-slot="frame"
      :class="resolvedUi.frame"
      :style="{ width: `${frameWidth}px`, height: `${frameHeight}px` }"
      @pointerdown="handlePointerDown"
    >
      <img
        v-if="src && image"
        data-slot="image"
        :src="src"
        :alt="alt ?? uiConfig.cropper.label"
        :class="resolvedUi.image"
        :style="imageStyle"
        draggable="false"
      />
      <div v-else data-slot="placeholder" :class="resolvedUi.placeholder">
        <span
          v-if="!error"
          data-slot="spinner"
          class="size-6 animate-spin rounded-full border-2 border-default border-t-primary"
        />
      </div>
    </div>

    <div v-if="showControls || $slots.actions" data-slot="controls" :class="resolvedUi.controls">
      <label v-if="showControls" data-slot="zoom" :class="resolvedUi.zoom">
        <span class="shrink-0">{{ zoomLabel ?? uiConfig.cropper.zoom }}</span>
        <input
          v-model.number="zoom"
          data-slot="zoom-input"
          type="range"
          :min="zoomMin"
          :max="zoomMax"
          :step="zoomStepValue"
          :disabled="disabled || !image"
          :class="resolvedUi.zoomInput"
        />
      </label>
      <div data-slot="actions" :class="resolvedUi.actions">
        <slot
          name="actions"
          :confirm="confirm"
          :reset="reset"
          :busy="busy"
          :disabled="disabled"
          :loaded="Boolean(image)"
        >
          <template v-if="showControls">
            <UButton
              data-slot="reset"
              size="xs"
              color="neutral"
              variant="soft"
              :label="resetLabel ?? uiConfig.cropper.reset"
              :disabled="disabled || !image"
              @click="reset"
            />
            <UButton
              data-slot="confirm"
              size="xs"
              color="primary"
              variant="solid"
              :label="confirmLabel ?? uiConfig.cropper.confirm"
              :loading="busy"
              :disabled="disabled || !image"
              @click="confirm"
            />
          </template>
        </slot>
      </div>
    </div>

    <p v-if="error" data-slot="error" role="alert" :class="resolvedUi.error">{{ error }}</p>
  </div>
</template>
