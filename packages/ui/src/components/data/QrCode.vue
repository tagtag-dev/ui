<script setup lang="ts">
/**
 * 二维码：`uqr` 编码 + 自绘 SVG。
 *
 * <p>与业务无关，不依赖网络；默认黑白配色保证扫码识别率，允许覆盖。
 * 支持加载 / 过期 / 编码失败三种覆盖态，`downloadable` 时导出独立 SVG。
 */
import { computed, watch } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { uiConfig } from "../../config";
import {
  buildQrMatrix,
  buildQrPath,
  buildQrSvg,
  type QrCodeLevel,
  type QrCodeMatrix,
} from "./qrcode";

const props = withDefaults(
  defineProps<{
    /** 需要编码的文本（网址、文本片段等）。 */
    value: string;
    /** 展示尺寸，数字按 px 处理，默认 180。 */
    size?: number | string;
    /** 纠错等级，默认 `M`。 */
    level?: QrCodeLevel;
    /** 静区宽度（模块数），默认 2。 */
    margin?: number;
    minVersion?: number;
    maxVersion?: number;
    maskPattern?: number;
    boostEcc?: boolean;
    invert?: boolean;
    /** 深色模块颜色。 */
    foreground?: string;
    /** 浅色模块颜色。 */
    background?: string;
    /** 无障碍名称，缺省走 `uiConfig.qrcode.alt`。 */
    alt?: string;
    /** 生成中：覆盖二维码并显示加载态。 */
    loading?: boolean;
    /** 已过期：覆盖二维码并提供刷新操作。 */
    expired?: boolean;
    loadingText?: string;
    expiredText?: string;
    refreshText?: string;
    errorText?: string;
    /** 是否显示下载按钮。 */
    downloadable?: boolean;
    /** 下载文件名，默认 `qrcode.svg`。 */
    downloadName?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    size: 180,
    level: "M",
    margin: 2,
    minVersion: undefined,
    maxVersion: undefined,
    maskPattern: undefined,
    boostEcc: undefined,
    invert: false,
    foreground: "#000000",
    background: "#ffffff",
    alt: undefined,
    loading: false,
    expired: false,
    loadingText: undefined,
    expiredText: undefined,
    refreshText: undefined,
    errorText: undefined,
    downloadable: false,
    downloadName: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  refresh: [];
  download: [];
  error: [error: unknown];
}>();

type QrCodeState = "active" | "loading" | "expired" | "error";

const encoded = computed<{ matrix?: QrCodeMatrix; error?: unknown }>(() => {
  try {
    return {
      matrix: buildQrMatrix(props.value, {
        level: props.level,
        margin: props.margin,
        minVersion: props.minVersion,
        maxVersion: props.maxVersion,
        maskPattern: props.maskPattern,
        boostEcc: props.boostEcc,
        invert: props.invert,
      }),
    };
  } catch (error) {
    return { error };
  }
});

const matrix = computed(() => encoded.value.matrix);
const encodeError = computed(() => encoded.value.error);
const state = computed<QrCodeState>(() => {
  if (props.loading) return "loading";
  if (encodeError.value) return "error";
  if (props.expired) return "expired";
  return "active";
});

watch(
  encodeError,
  (error) => {
    if (error) emit("error", error);
  },
  { immediate: true },
);

const path = computed(() => (matrix.value ? buildQrPath(matrix.value.modules) : ""));
const ariaLabel = computed(() => props.alt ?? uiConfig.qrcode.alt);
const loadingText = computed(() => props.loadingText ?? uiConfig.qrcode.loading);
const expiredText = computed(() => props.expiredText ?? uiConfig.qrcode.expired);
const refreshText = computed(() => props.refreshText ?? uiConfig.qrcode.refresh);
const errorText = computed(() => props.errorText ?? uiConfig.qrcode.error);
const downloadText = computed(() => uiConfig.qrcode.download);

function cssSize(value: number | string): string {
  if (typeof value === "number") {
    return `${Number.isFinite(value) && value > 0 ? value : 180}px`;
  }
  const text = value.trim();
  if (!text) return "180px";
  return /^-?\d+(?:\.\d+)?$/.test(text) ? `${text}px` : value;
}

const rootStyle = computed(() => ({ width: cssSize(props.size), height: cssSize(props.size) }));

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "relative inline-flex items-center justify-center overflow-hidden",
      svg: "block size-full",
      overlay:
        "absolute inset-0 z-10 flex items-center justify-center bg-default/85 p-3 text-center backdrop-blur-[2px]",
      status: "flex flex-col items-center gap-1.5 text-xs text-muted",
      spinner: "size-5 animate-spin text-primary",
      download: "absolute bottom-1.5 right-1.5 z-20",
    },
    props.ui,
    props.class,
  ),
);

function refresh(): void {
  emit("refresh");
}

function download(): void {
  if (!matrix.value || typeof document === "undefined") return;
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return;
  const svg = buildQrSvg({
    size: matrix.value.size,
    path: path.value,
    foreground: props.foreground,
    background: props.background,
    title: ariaLabel.value,
  });
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = props.downloadName ?? "qrcode.svg";
  link.rel = "noopener";
  // 部分浏览器只响应已挂载锚点的点击（如 Firefox），挂载后立即移除。
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
  emit("download");
}
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root" :style="rootStyle">
    <svg
      v-if="matrix"
      data-slot="svg"
      :class="resolvedUi.svg"
      :viewBox="`0 0 ${matrix.size} ${matrix.size}`"
      role="img"
      :aria-label="ariaLabel"
      shape-rendering="crispEdges"
    >
      <title>{{ ariaLabel }}</title>
      <rect :width="matrix.size" :height="matrix.size" :fill="background" />
      <path :d="path" :fill="foreground" />
    </svg>

    <div v-if="state !== 'active'" data-slot="overlay" :class="resolvedUi.overlay">
      <slot name="status" :state="state" :error="encodeError" :refresh="refresh">
        <div :class="resolvedUi.status">
          <template v-if="state === 'loading'">
            <UIcon name="i-lucide-loader-circle" :class="resolvedUi.spinner" />
            <span>{{ loadingText }}</span>
          </template>
          <template v-else-if="state === 'error'">
            <UIcon name="i-lucide-triangle-alert" class="size-5 text-error" />
            <span>{{ errorText }}</span>
          </template>
          <template v-else>
            <UIcon name="i-lucide-refresh-cw" class="size-5" />
            <span>{{ expiredText }}</span>
            <UButton
              size="xs"
              color="primary"
              variant="soft"
              :label="refreshText"
              @click="refresh"
            />
          </template>
        </div>
      </slot>
    </div>

    <div
      v-if="downloadable && state === 'active'"
      data-slot="download"
      :class="resolvedUi.download"
    >
      <UButton
        icon="i-lucide-download"
        color="neutral"
        variant="soft"
        size="xs"
        square
        :aria-label="downloadText"
        :title="downloadText"
        @click="download"
      />
    </div>
  </div>
</template>
