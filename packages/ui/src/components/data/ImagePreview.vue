<script setup lang="ts">
/**
 * 图片预览灯箱：缩放、旋转、重置与下载。
 *
 * <p>通过 `v-model:open` 控制，渲染时 Teleport 到 body；支持遮罩点击与 Esc 关闭。
 * 不依赖手势库，缩放/旋转状态由按钮维护。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { uiConfig } from "../../config";

const open = defineModel<boolean>("open", { default: false });

const props = withDefaults(
  defineProps<{
    src?: string;
    alt?: string;
    minScale?: number;
    maxScale?: number;
    zoomStep?: number;
    rotateStep?: number;
    /** 是否提供下载按钮。 */
    downloadable?: boolean;
    /** 点击遮罩是否关闭。 */
    closeOnOverlay?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    src: "",
    alt: "",
    minScale: 0.5,
    maxScale: 4,
    zoomStep: 0.25,
    rotateStep: 90,
    downloadable: true,
    closeOnOverlay: true,
    ui: undefined,
  },
);

const emit = defineEmits<{ close: [] }>();

const scale = ref(1);
const rotation = ref(0);

const scaleBounds = computed(() => {
  const min = Number.isFinite(props.minScale) && props.minScale > 0 ? props.minScale : 0.5;
  const max = Number.isFinite(props.maxScale) && props.maxScale > 0 ? props.maxScale : 4;
  return { min: Math.min(min, max), max: Math.max(min, max) };
});
const zoomStepValue = computed(() =>
  Number.isFinite(props.zoomStep) && props.zoomStep > 0 ? props.zoomStep : 0.25,
);
const rotateStepValue = computed(() => (Number.isFinite(props.rotateStep) ? props.rotateStep : 90));

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "fixed inset-0 z-50 flex flex-col bg-black/80 backdrop-blur-sm",
      toolbar:
        "flex items-center justify-end gap-1 px-4 py-3 text-white [&_button]:grid [&_button]:size-9 [&_button]:place-items-center [&_button]:rounded-md [&_button]:transition-colors [&_button:hover]:bg-white/15 [&_button:focus-visible]:outline-none [&_button:focus-visible]:ring-2 [&_button:focus-visible]:ring-white/50 [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-40",
      stage: "flex flex-1 items-center justify-center overflow-hidden px-4 pb-6",
      image: "max-h-full max-w-full select-none object-contain transition-transform duration-200",
    },
    props.ui,
    props.class,
  ),
);

const imageStyle = computed(() => ({
  transform: `scale(${scale.value}) rotate(${rotation.value}deg)`,
}));

function reset(): void {
  scale.value = 1;
  rotation.value = 0;
}

function zoom(direction: 1 | -1): void {
  const { min, max } = scaleBounds.value;
  const next = scale.value + direction * zoomStepValue.value;
  scale.value = Math.min(max, Math.max(min, Number(next.toFixed(3))));
}

function rotate(): void {
  rotation.value = (rotation.value + rotateStepValue.value) % 360;
}

function close(): void {
  open.value = false;
  emit("close");
}

function handleOverlay(): void {
  if (props.closeOnOverlay) close();
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") close();
}

function download(): void {
  if (!props.src || typeof document === "undefined") return;
  const link = document.createElement("a");
  link.href = props.src;
  link.download = props.alt || "image";
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function bindKeydown(): void {
  if (typeof window !== "undefined") window.addEventListener("keydown", handleKeydown);
}

function unbindKeydown(): void {
  if (typeof window !== "undefined") window.removeEventListener("keydown", handleKeydown);
}

watch(open, (visible) => {
  if (visible) {
    reset();
    bindKeydown();
  } else {
    unbindKeydown();
  }
});

onMounted(() => {
  if (open.value) bindKeydown();
});

onBeforeUnmount(unbindKeydown);
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      data-slot="root"
      role="dialog"
      aria-modal="true"
      :aria-label="alt || uiConfig.imagePreview.label"
      :class="resolvedUi.root"
      @click.self="handleOverlay"
    >
      <div data-slot="toolbar" :class="resolvedUi.toolbar">
        <button
          type="button"
          data-slot="zoom-out"
          :aria-label="uiConfig.imagePreview.zoomOut"
          :disabled="scale <= scaleBounds.min"
          @click="zoom(-1)"
        >
          <UIcon name="i-lucide-zoom-out" class="size-4" />
        </button>
        <button
          type="button"
          data-slot="zoom-in"
          :aria-label="uiConfig.imagePreview.zoomIn"
          :disabled="scale >= scaleBounds.max"
          @click="zoom(1)"
        >
          <UIcon name="i-lucide-zoom-in" class="size-4" />
        </button>
        <button
          type="button"
          data-slot="rotate"
          :aria-label="uiConfig.imagePreview.rotate"
          @click="rotate"
        >
          <UIcon name="i-lucide-rotate-cw" class="size-4" />
        </button>
        <button
          type="button"
          data-slot="reset"
          :aria-label="uiConfig.imagePreview.reset"
          @click="reset"
        >
          <UIcon name="i-lucide-rotate-ccw" class="size-4" />
        </button>
        <button
          v-if="downloadable"
          type="button"
          data-slot="download"
          :aria-label="uiConfig.imagePreview.download"
          :disabled="!src"
          @click="download"
        >
          <UIcon name="i-lucide-download" class="size-4" />
        </button>
        <button
          type="button"
          data-slot="close"
          :aria-label="uiConfig.imagePreview.close"
          @click="close"
        >
          <UIcon name="i-lucide-x" class="size-4" />
        </button>
      </div>

      <div data-slot="stage" :class="resolvedUi.stage" @click.self="handleOverlay">
        <img
          v-if="src"
          data-slot="image"
          :src="src"
          :alt="alt"
          :style="imageStyle"
          :class="resolvedUi.image"
          draggable="false"
        />
      </div>
    </div>
  </Teleport>
</template>
