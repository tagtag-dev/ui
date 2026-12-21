<script setup lang="ts">
/**
 * 分栏容器：左右 / 上下两栏，中间分隔条可拖拽、可键盘微调、可持久化。
 *
 * <p>复用 `@tagjs/core` 的 `clampPanelWidth` / `widthFromDrag` 纯函数做边界与拖拽
 * 计算，但尺寸上限按「容器实际大小 − 分隔条 − 第二栏最小宽度」动态收敛，
 * 因此可以嵌在卡片、抽屉等任意容器里，而不是只服务整页侧栏。
 *
 * <p>第一栏通过默认插槽渲染，第二栏通过 `#second` 渲染；`v-model:size` 可受控，
 * 不传时内部自管并按 `storageKey` 记忆。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { clampPanelWidth, readStorage, widthFromDrag, writeStorage } from "@tagjs/core";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

const DIVIDER_SIZE = 6;

const props = withDefaults(
  defineProps<{
    /** 分栏方向：horizontal = 左右，vertical = 上下。 */
    direction?: "horizontal" | "vertical";
    /** 初始尺寸（px）。 */
    defaultSize?: number;
    /** 第一栏最小尺寸（px）。 */
    min?: number;
    /** 第一栏最大尺寸（px），默认由容器与第二栏最小宽度决定。 */
    max?: number;
    /** 第二栏最小尺寸（px），保证拖动时不会把另一侧挤没。 */
    minSecond?: number;
    /** 是否可拖拽。 */
    resizable?: boolean;
    /** 宽度/高度持久化键；不传则不记忆。 */
    storageKey?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    direction: "horizontal",
    defaultSize: 280,
    min: 180,
    max: undefined,
    minSecond: 180,
    resizable: true,
    storageKey: undefined,
    ui: undefined,
  },
);

const size = defineModel<number>("size");

const emit = defineEmits<{ resize: [size: number] }>();

defineSlots<{
  /** 第一栏内容。 */
  default?: () => unknown;
  /** 第二栏内容。 */
  second?: () => unknown;
}>();

const rootRef = ref<HTMLElement | null>(null);
const containerSize = ref(0);
const dragging = ref(false);
const internal = ref(readStored() ?? props.defaultSize);

function readStored(): number | null {
  if (!props.storageKey) return null;
  const raw = readStorage(props.storageKey);
  const parsed = raw === null ? Number.NaN : Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function persist(value: number): void {
  if (!props.storageKey) return;
  writeStorage(props.storageKey, String(Math.round(value)));
}

function finiteMin(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function finiteMax(min: number, value: number | undefined): number | undefined {
  if (value === undefined || !Number.isFinite(value)) return undefined;
  return Math.max(min, value);
}

const available = computed(() =>
  Math.max(
    0,
    containerSize.value - (props.resizable ? DIVIDER_SIZE : 0) - finiteMin(props.minSecond),
  ),
);

const rawSize = computed(() => size.value ?? internal.value);

/** 容器尚未测量时按声明的 `[min, max]` 夹取，避免被视口兜底逻辑压到下限。 */
function clampUnmeasured(value: number): number {
  const min = finiteMin(props.min);
  const upper = finiteMax(min, props.max) ?? Number.POSITIVE_INFINITY;
  const normalized = Number.isFinite(value) ? value : min;
  return Math.min(Math.max(normalized, min), upper);
}

const effectiveSize = computed(() =>
  containerSize.value > 0
    ? clampPanelWidth(
        rawSize.value,
        available.value,
        finiteMin(props.min),
        finiteMax(finiteMin(props.min), props.max),
      )
    : clampUnmeasured(rawSize.value),
);

const firstStyle = computed(() =>
  props.direction === "horizontal"
    ? { width: `${effectiveSize.value}px`, flex: "0 0 auto" }
    : { height: `${effectiveSize.value}px`, flex: "0 0 auto" },
);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        "flex min-h-0 min-w-0 overflow-hidden",
        props.direction === "horizontal" ? "flex-row" : "flex-col",
      ],
      first: "min-h-0 min-w-0 overflow-auto",
      divider: [
        "group relative flex shrink-0 touch-none items-center justify-center outline-none",
        "focus-visible:z-10",
        props.direction === "horizontal" ? "w-1.5 cursor-col-resize" : "h-1.5 cursor-row-resize",
      ],
      dividerLine: [
        "rounded-full bg-default transition-colors group-hover:bg-primary group-focus-visible:bg-primary group-data-[dragging=true]:bg-primary",
        props.direction === "horizontal" ? "h-full w-px" : "h-px w-full",
      ],
      second: "min-h-0 min-w-0 flex-1 overflow-auto",
    },
    props.ui,
    props.class,
  ),
);

function applySize(next: number): void {
  const normalized =
    containerSize.value > 0
      ? clampPanelWidth(
          next,
          available.value,
          finiteMin(props.min),
          finiteMax(finiteMin(props.min), props.max),
        )
      : clampUnmeasured(next);
  internal.value = normalized;
  if (size.value !== undefined) size.value = normalized;
  emit("resize", normalized);
}

let dragStartCoord = 0;
let dragStartSize = 0;
let dragPointerId: number | null = null;

function onPointerMove(event: PointerEvent): void {
  if (!dragging.value || event.pointerId !== dragPointerId) return;
  event.preventDefault();
  const coord = props.direction === "horizontal" ? event.clientX : event.clientY;
  const next =
    props.direction === "horizontal"
      ? widthFromDrag(dragStartSize, dragStartCoord, coord, "right")
      : dragStartSize + (coord - dragStartCoord);
  applySize(next);
}

function stopDragging(event?: PointerEvent): void {
  if (!dragging.value) return;
  if (event && event.pointerId !== dragPointerId) return;
  dragPointerId = null;
  dragging.value = false;
  if (typeof document !== "undefined") {
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }
  persist(effectiveSize.value);
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerup", stopDragging);
  window.removeEventListener("pointercancel", stopDragging);
}

function onPointerDown(event: PointerEvent): void {
  if (!props.resizable || event.button !== 0 || dragging.value) return;
  event.preventDefault();
  dragPointerId = event.pointerId;
  dragStartCoord = props.direction === "horizontal" ? event.clientX : event.clientY;
  dragStartSize = effectiveSize.value;
  dragging.value = true;
  if (typeof document !== "undefined") {
    document.body.style.cursor = props.direction === "horizontal" ? "col-resize" : "row-resize";
    document.body.style.userSelect = "none";
  }
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", stopDragging);
  window.addEventListener("pointercancel", stopDragging);
}

function onKeyDown(event: KeyboardEvent): void {
  if (!props.resizable) return;
  const step = event.shiftKey ? 64 : 16;
  const [decreaseKey, increaseKey] =
    props.direction === "horizontal" ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
  let next: number | null = null;
  if (event.key === increaseKey) next = effectiveSize.value + step;
  else if (event.key === decreaseKey) next = effectiveSize.value - step;
  else if (event.key === "Home") next = props.defaultSize;
  if (next === null) return;
  event.preventDefault();
  applySize(next);
  persist(effectiveSize.value);
}

function reset(): void {
  applySize(props.defaultSize);
  persist(effectiveSize.value);
}

let observer: ResizeObserver | null = null;

function measure(): void {
  const el = rootRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  containerSize.value = props.direction === "horizontal" ? rect.width : rect.height;
}

onMounted(() => {
  measure();
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(measure);
    if (rootRef.value) observer.observe(rootRef.value);
  }
});

onBeforeUnmount(() => {
  stopDragging();
  observer?.disconnect();
  observer = null;
});

watch(
  () => props.direction,
  () => measure(),
);

watch(
  () => props.storageKey,
  () => {
    const stored = readStored();
    if (stored !== null) applySize(stored);
  },
);

defineExpose({
  size: effectiveSize,
  setSize: applySize,
  reset,
});
</script>

<template>
  <div ref="rootRef" data-slot="root" :class="resolvedUi.root">
    <div data-slot="first" :style="firstStyle" :class="resolvedUi.first">
      <slot />
    </div>

    <div
      v-if="resizable"
      data-slot="divider"
      role="separator"
      :aria-orientation="direction === 'horizontal' ? 'vertical' : 'horizontal'"
      :aria-valuenow="Math.round(effectiveSize)"
      :aria-valuetext="`${Math.round(effectiveSize)}px`"
      :aria-valuemin="min"
      :aria-valuemax="Math.round(Math.max(effectiveSize, available))"
      :data-dragging="dragging ? 'true' : undefined"
      :class="resolvedUi.divider"
      tabindex="0"
      @pointerdown="onPointerDown"
      @keydown="onKeyDown"
      @dblclick="reset"
    >
      <span data-slot="divider-line" :class="resolvedUi.dividerLine" />
    </div>

    <div data-slot="second" :class="resolvedUi.second">
      <slot name="second" />
    </div>
  </div>
</template>
