<script setup lang="ts">
/**
 * 图片：加载/错误状态、填充方式、圆角与可选灯箱预览。
 *
 * <p>统一 `object-fit`、懒加载与占位反馈；开启 `preview` 后点击进入 `ImagePreview`。
 * 图片加载失败回退到图标提示，避免空白破图。
 */
import { computed, ref, watch } from "vue";
import { resolveUi, type ClassValue, type ImageFit, type UIProp } from "../../ui";
import ImagePreview from "./ImagePreview.vue";

const props = withDefaults(
  defineProps<{
    src?: string;
    alt?: string;
    /** 对应 `object-fit`。 */
    fit?: ImageFit;
    /** 容器宽度：数字按 px，字符串原样作为 CSS 值。 */
    width?: number | string;
    /** 容器高度：数字按 px，字符串原样作为 CSS 值。 */
    height?: number | string;
    radius?: "none" | "sm" | "md" | "lg" | "full";
    lazy?: boolean;
    /** 点击是否打开灯箱预览。 */
    preview?: boolean;
    /** 加载中的占位图地址。 */
    placeholder?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    src: "",
    alt: "",
    fit: "cover",
    width: undefined,
    height: undefined,
    radius: "md",
    lazy: true,
    preview: false,
    placeholder: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  load: [event: Event];
  error: [event: Event];
  preview: [];
}>();

const status = ref<"loading" | "loaded" | "error">("loading");
const previewOpen = ref(false);

watch(
  () => props.src,
  () => {
    status.value = props.src ? "loading" : "error";
  },
  { immediate: true },
);

const FIT_CLASS: Record<ImageFit, string> = {
  cover: "object-cover",
  contain: "object-contain",
  fill: "object-fill",
  none: "object-none",
  "scale-down": "object-scale-down",
};

const RADIUS_CLASS: Record<"none" | "sm" | "md" | "lg" | "full", string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

function sizeValue(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value === "number") {
    return Number.isFinite(value) ? `${value}px` : undefined;
  }
  return value;
}

const rootStyle = computed(() => ({
  width: sizeValue(props.width),
  height: sizeValue(props.height),
  backgroundImage: props.placeholder ? `url(${props.placeholder})` : undefined,
  backgroundSize: props.placeholder ? "cover" : undefined,
  backgroundPosition: props.placeholder ? "center" : undefined,
}));

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        "relative overflow-hidden bg-elevated",
        RADIUS_CLASS[props.radius],
        props.preview ? "cursor-zoom-in" : "",
      ],
      image: ["size-full", FIT_CLASS[props.fit]],
      loading: "absolute inset-0 flex items-center justify-center",
      error: "absolute inset-0 flex items-center justify-center text-muted",
    },
    props.ui,
    props.class,
  ),
);

function handleLoad(event: Event): void {
  status.value = "loaded";
  emit("load", event);
}

function handleError(event: Event): void {
  status.value = "error";
  emit("error", event);
}

function handleClick(): void {
  if (!props.preview || status.value === "error") return;
  previewOpen.value = true;
  emit("preview");
}
</script>

<template>
  <figure data-slot="root" :class="resolvedUi.root" :style="rootStyle" @click="handleClick">
    <img
      v-if="src && status !== 'error'"
      data-slot="image"
      :src="src"
      :alt="alt"
      :loading="lazy ? 'lazy' : 'eager'"
      :class="resolvedUi.image"
      draggable="false"
      @load="handleLoad"
      @error="handleError"
    />

    <div v-if="status === 'loading'" data-slot="loading" :class="resolvedUi.loading">
      <UIcon name="i-lucide-loader-circle" class="size-5 animate-spin text-dimmed" />
    </div>

    <div v-else-if="status === 'error'" data-slot="error" :class="resolvedUi.error">
      <slot name="error">
        <UIcon name="i-lucide-image-off" class="size-6" />
      </slot>
    </div>

    <ImagePreview v-if="preview" v-model:open="previewOpen" :src="src" :alt="alt" />
  </figure>
</template>
