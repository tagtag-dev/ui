<script setup lang="ts">
/**
 * 图表：ECharts 的可选封装（`@tagjs/ui/chart` 子入口）。
 *
 * <p>`echarts` 是可选 peer 依赖，仅在组件挂载时动态导入，主入口与首屏不受影响；
 * 宿主需自行 `use()` 注册图表与组件。主题跟随 `html.dark` 与 Nuxt UI 语义令牌，
 * 不 import 任何 store，保持业务无关。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import type { ECharts, EChartsOption } from "echarts";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { uiConfig } from "../../config";
import EmptyState from "../ui/EmptyState.vue";
import { chartThemeName, toEchartsTheme, type ChartThemeTokens } from "./theme";
import { takeChartModules } from "./registry";
import { useChartTheme } from "../../composables/useChartTheme";

type EChartsCore = typeof import("echarts/core");

let corePromise: Promise<EChartsCore> | undefined;

/** 全局只加载一次 ECharts 内核，多个图表实例共享。 */
function loadCore(): Promise<EChartsCore> {
  corePromise ??= import("echarts/core");
  return corePromise;
}

const props = withDefaults(
  defineProps<{
    /** ECharts 配置。 */
    option: EChartsOption;
    /** 容器高度，数字按 px 处理，默认 320。 */
    height?: string | number;
    /** 容器宽度，默认撑满父级。 */
    width?: string | number;
    renderer?: "canvas" | "svg";
    /** 是否显示加载态。 */
    loading?: boolean;
    /** 无数据：渲染空态并暂停图表实例。 */
    empty?: boolean;
    emptyText?: string;
    emptyDescription?: string;
    errorText?: string;
    retryText?: string;
    loadingText?: string;
    /** 容器尺寸变化时自动 `resize`，默认开启。 */
    autoresize?: boolean;
    /** 进入可视区后再初始化，适合长页面。 */
    lazy?: boolean;
    /** `setOption` 时是否不合并旧配置。 */
    notMerge?: boolean;
    /** 显式指定明暗模式；缺省跟随 `html.dark`。 */
    dark?: boolean;
    /** 是否监听 `html.dark` 变化，默认开启。 */
    followDocumentTheme?: boolean;
    locale?: string;
    devicePixelRatio?: number;
    /** 覆盖从 CSS 变量读取的主题令牌。 */
    themeTokens?: ChartThemeTokens;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    height: 320,
    width: undefined,
    renderer: "canvas",
    loading: false,
    empty: false,
    emptyText: undefined,
    emptyDescription: undefined,
    errorText: undefined,
    retryText: undefined,
    loadingText: undefined,
    autoresize: true,
    lazy: false,
    notMerge: false,
    dark: undefined,
    followDocumentTheme: true,
    locale: undefined,
    devicePixelRatio: undefined,
    themeTokens: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  ready: [instance: ECharts];
  click: [params: unknown];
  finished: [];
  error: [error: unknown];
}>();

const container = ref<HTMLDivElement | null>(null);
const instance = shallowRef<ECharts>();
const initialized = ref(false);
const loadError = ref<unknown>(null);

const { theme, createTheme, cancelThemeSync } = useChartTheme({
  container,
  dark: () => props.dark,
  followDocumentTheme: () => props.followDocumentTheme,
  themeTokens: () => props.themeTokens,
  initialized: () => initialized.value,
  rebuild: () => rebuild(),
});

let resizeObserver: ResizeObserver | undefined;
let sizeObserver: ResizeObserver | undefined;
let cancelSizeWait: (() => void) | undefined;
let intersectionObserver: IntersectionObserver | undefined;
let frameId = 0;
let starting = false;
let generation = 0;

function cssSize(value: string | number | undefined): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
  }
  const text = value.trim();
  if (!text) return undefined;
  return /^\d+(?:\.\d+)?$/.test(text) ? `${text}px` : value;
}

const rootStyle = computed(() => ({
  height: cssSize(props.height),
  width: cssSize(props.width),
}));

const emptyTitle = computed(() => props.emptyText ?? uiConfig.chart.empty);
const emptyHint = computed(() => props.emptyDescription ?? uiConfig.chart.emptyDescription);
const errorText = computed(() => props.errorText ?? uiConfig.chart.error);
const retryText = computed(() => props.retryText ?? uiConfig.chart.retry);
const loadingText = computed(() => props.loadingText ?? uiConfig.chart.loading);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "relative flex min-w-0 flex-col",
      toolbar: "flex items-center justify-end gap-2 pb-1",
      canvas: "min-h-0 w-full flex-1",
      overlay: "absolute inset-0 z-10 flex items-center justify-center",
      empty: "flex h-full items-center justify-center",
    },
    props.ui,
    props.class,
  ),
);

function applyLoading(loading: boolean): void {
  const chart = instance.value;
  if (!chart) return;
  if (!loading) {
    chart.hideLoading();
    return;
  }
  const current = theme.value;
  chart.showLoading("default", {
    text: loadingText.value,
    color: current.color[0],
    textColor: current.textMuted,
    maskColor: current.mode === "dark" ? "rgba(15, 23, 42, 0.6)" : "rgba(255, 255, 255, 0.7)",
  });
}

/** 等待容器出现非零尺寸后再初始化，避免 ECharts 在 0×0 画布上渲染。 */
function waitForSize(el: HTMLElement): Promise<void> {
  if (el.clientWidth > 0 && el.clientHeight > 0) return Promise.resolve();
  if (typeof ResizeObserver === "undefined") {
    if (typeof requestAnimationFrame === "undefined") return Promise.resolve();
    return new Promise((resolve) => requestAnimationFrame(() => resolve()));
  }
  return new Promise((resolve) => {
    cancelSizeWait?.();
    sizeObserver?.disconnect();
    const finish = () => {
      sizeObserver?.disconnect();
      sizeObserver = undefined;
      cancelSizeWait = undefined;
      resolve();
    };
    cancelSizeWait = finish;
    sizeObserver = new ResizeObserver(() => {
      if (el.clientWidth > 0 && el.clientHeight > 0) finish();
    });
    sizeObserver.observe(el);
  });
}

async function setup(): Promise<void> {
  const el = container.value;
  if (!el || instance.value || starting) return;
  const token = ++generation;
  starting = true;
  loadError.value = null;
  try {
    const core = await loadCore();
    // ECharts 的 use() 只接收一个参数（单个扩展或扩展数组）；模块列表可能嵌套，先拍平。
    core.use(takeChartModules().flat() as Parameters<typeof core.use>[0]);
    await waitForSize(el);
    if (token !== generation || !el.isConnected || instance.value || props.empty) return;
    const nextTheme = createTheme();
    theme.value = nextTheme;
    const name = chartThemeName(nextTheme);
    core.registerTheme(name, toEchartsTheme(nextTheme));
    const initOptions: NonNullable<Parameters<typeof core.init>[2]> = { renderer: props.renderer };
    if (props.locale) initOptions.locale = props.locale;
    if (props.devicePixelRatio !== undefined) initOptions.devicePixelRatio = props.devicePixelRatio;
    const chart = core.init(container.value, name, initOptions) as unknown as ECharts;
    instance.value = chart;
    chart.setOption(props.option, { notMerge: true });
    chart.on("click", handleClick);
    chart.on("finished", handleFinished);
    initialized.value = true;
    if (props.loading) applyLoading(true);
    emit("ready", chart);
    bindResize();
  } catch (error) {
    if (token !== generation) return;
    loadError.value = error;
    emit("error", error);
  } finally {
    if (token === generation) starting = false;
  }
}

function dispose(): void {
  generation += 1;
  starting = false;
  cancelThemeSync();
  intersectionObserver?.disconnect();
  intersectionObserver = undefined;
  cancelSizeWait?.();
  sizeObserver?.disconnect();
  sizeObserver = undefined;
  unbindResize();
  if (frameId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(frameId);
  frameId = 0;
  const chart = instance.value;
  if (chart) {
    chart.off("click", handleClick);
    chart.off("finished", handleFinished);
    chart.dispose();
  }
  instance.value = undefined;
  initialized.value = false;
}

function rebuild(): void {
  dispose();
  if (props.empty) return;
  void nextTick(() => setup());
}

function retry(): void {
  loadError.value = null;
  void setup();
}

function scheduleResize(): void {
  if (frameId) return;
  if (typeof requestAnimationFrame === "undefined") {
    instance.value?.resize();
    return;
  }
  frameId = requestAnimationFrame(() => {
    frameId = 0;
    instance.value?.resize();
  });
}

function bindResize(): void {
  if (!props.autoresize || typeof ResizeObserver === "undefined" || !container.value) return;
  resizeObserver?.disconnect();
  resizeObserver = new ResizeObserver(() => scheduleResize());
  resizeObserver.observe(container.value);
}

function unbindResize(): void {
  resizeObserver?.disconnect();
  resizeObserver = undefined;
}

function handleClick(params: unknown): void {
  emit("click", params);
}

function handleFinished(): void {
  emit("finished");
}

function mountChart(): void {
  if (props.empty) return;
  if (props.lazy && typeof IntersectionObserver !== "undefined" && container.value) {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        intersectionObserver?.disconnect();
        intersectionObserver = undefined;
        void setup();
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(container.value);
    return;
  }
  void setup();
}

/** 外部配置变化时合并到现有实例；实例未就绪时由 `setup` 使用最新配置初始化。 */
function applyOption(): void {
  instance.value?.setOption(props.option, { notMerge: props.notMerge });
}

watch(() => props.option, applyOption, { deep: true });

watch(() => props.loading, applyLoading);

watch(
  () => props.empty,
  (empty) => {
    if (empty) dispose();
    else void nextTick(() => setup());
  },
);

watch(
  () => props.autoresize,
  (autoresize) => {
    if (autoresize) bindResize();
    else unbindResize();
  },
);

onMounted(() => {
  mountChart();
});

onBeforeUnmount(() => {
  unbindResize();
  intersectionObserver?.disconnect();
  intersectionObserver = undefined;
  dispose();
});
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root" :style="rootStyle">
    <div v-if="$slots.toolbar" data-slot="toolbar" :class="resolvedUi.toolbar">
      <slot name="toolbar" />
    </div>

    <div v-show="!empty" ref="container" data-slot="canvas" :class="resolvedUi.canvas" />

    <div v-if="loading && !initialized" data-slot="overlay" :class="resolvedUi.overlay">
      <slot name="loading">
        <UIcon name="i-lucide-loader-circle" class="size-5 animate-spin text-primary" />
      </slot>
    </div>

    <div v-if="empty" data-slot="empty" :class="[resolvedUi.empty, 'absolute inset-0']">
      <slot name="empty">
        <EmptyState
          inline
          :title="emptyTitle"
          :description="emptyHint"
          icon="i-lucide-chart-line"
        />
      </slot>
    </div>

    <div v-if="loadError" data-slot="overlay" :class="resolvedUi.overlay">
      <slot name="error" :error="loadError" :retry="retry">
        <div class="flex flex-col items-center gap-2 text-sm text-muted">
          <UIcon name="i-lucide-triangle-alert" class="size-5 text-error" />
          <span>{{ errorText }}</span>
          <UButton size="xs" color="neutral" variant="soft" :label="retryText" @click="retry" />
        </div>
      </slot>
    </div>
  </div>
</template>
