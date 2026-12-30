<script setup lang="ts">
/**
 * 虚拟列表：固定行高，仅渲染视口附近条目。
 *
 * <p>适合日志、消息、长清单等大数据量场景；提供受控选中、三态、
 * 插槽自定义，并通过 `scrollToIndex` 暴露滚动定位。
 */
import { computed, nextTick, onBeforeUnmount, ref, watch, useTemplateRef } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { uiConfig } from "../../config";
import { createVirtualWindow, resolveListKey, selectionKeys, type ListKey } from "./list";

const model = defineModel<unknown>();

const {
  itemHeight = 44,
  height = 320,
  overscan = 3,
  itemKey,
  loading = false,
  loadingText,
  error = null,
  errorText,
  retryable = true,
  retryText,
  emptyText,
  emptyDescription,
  emptyIcon = "i-lucide-inbox",
  selectable = false,
  multiple = false,
  disabled = false,
  ui,
  class: klass,
  items,
} = defineProps<{
  items: readonly unknown[];
  /** 固定行高（像素），默认 44。 */
  itemHeight?: number;
  /** 视口高度：数字按 px，字符串原样作为 CSS 值。 */
  height?: number | string;
  /** 视口上下额外渲染的条目数，默认 3。 */
  overscan?: number;
  /** 列表项主键：字段路径或函数；缺省用索引。 */
  itemKey?: ListKey;
  loading?: boolean;
  loadingText?: string;
  error?: string | Error | boolean | null;
  errorText?: string;
  retryable?: boolean;
  retryText?: string;
  emptyText?: string;
  emptyDescription?: string;
  emptyIcon?: string;
  selectable?: boolean;
  multiple?: boolean;
  disabled?: boolean;
  ui?: UIProp;
  class?: ClassValue;
}>();

const emit = defineEmits<{
  select: [item: unknown, index: number];
  retry: [];
  scroll: [scrollTop: number];
}>();

defineSlots<{
  /** 列表项内容，作用域含 item / index / selected / toggle。 */
  default?: (props: {
    item: unknown;
    index: number;
    selected: boolean;
    toggle: () => void;
  }) => unknown;
  header?: (props: { total: number }) => unknown;
  footer?: (props: { total: number }) => unknown;
  loading?: () => unknown;
  error?: (props: { message: string; retry: () => void }) => unknown;
  empty?: () => unknown;
}>();

const viewport = useTemplateRef<HTMLElement | null>("viewport");
const scrollTop = ref(0);
const measuredHeight = ref(0);
let observer: ResizeObserver | undefined;

/** 视口随加载 / 错误 / 空态条件渲染，元素出现或替换时重新挂观察器。 */
function bindViewport(el: HTMLElement | null): void {
  observer?.disconnect();
  observer = undefined;
  if (!el) {
    measuredHeight.value = 0;
    return;
  }
  observer = new ResizeObserver(measure);
  observer.observe(el);
  measure();
}

const fallbackHeight = computed(() =>
  typeof height === "number" && Number.isFinite(height) && height > 0 ? height : 320,
);

const cssHeight = computed(() =>
  typeof height === "number" ? `${fallbackHeight.value}px` : height,
);

/** 行高：非有限数回退 44，避免 NaN 传染到总高度与偏移。 */
const rowHeight = computed(() => (Number.isFinite(itemHeight) && itemHeight > 0 ? itemHeight : 44));

const viewportHeight = computed(() =>
  measuredHeight.value > 0 ? measuredHeight.value : fallbackHeight.value,
);

function measure(): void {
  const height = viewport.value?.clientHeight ?? 0;
  measuredHeight.value = height > 0 ? height : 0;
}

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "overflow-hidden rounded-lg border border-default bg-default",
      header: "border-b border-default px-4 py-3",
      viewport: "relative overflow-y-auto overscroll-contain",
      item: [
        "flex items-center gap-3 px-4 text-sm text-default transition-colors",
        selectable && !disabled ? "cursor-pointer hover:bg-elevated focus-visible:bg-elevated" : "",
        disabled ? "cursor-not-allowed opacity-60" : "",
      ],
      loading: "flex flex-col gap-2 p-4",
      error: "flex flex-col items-center gap-3 px-4 py-10 text-center",
      empty: "flex flex-col items-center gap-1.5 px-4 py-10 text-center",
      footer: "border-t border-default px-4 py-3 text-xs text-muted",
    },
    ui,
    klass,
  ),
);

const selectedKeys = computed(() => selectionKeys(model.value, multiple));

const errorMessage = computed(() => {
  if (!error) return "";
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message || uiConfig.list.error;
  return uiConfig.list.error;
});

const errorVisible = computed(() => Boolean(error));

const virtualWindow = computed(() =>
  createVirtualWindow({
    scrollTop: scrollTop.value,
    viewportHeight: viewportHeight.value,
    itemHeight: rowHeight.value,
    total: items.length,
    overscan: overscan,
  }),
);

const visibleRows = computed(() => {
  const rows: Array<{ index: number; item: unknown; key: string | number; top: number }> = [];
  const { start, end } = virtualWindow.value;
  for (let index = start; index < end; index += 1) {
    const item = items[index];
    rows.push({
      index,
      item,
      key: resolveListKey(item, index, itemKey),
      top: index * rowHeight.value,
    });
  }
  return rows;
});

function isSelected(item: unknown, index: number): boolean {
  return selectedKeys.value.includes(resolveListKey(item, index, itemKey));
}

function handleSelect(item: unknown, index: number): void {
  if (!selectable || disabled) return;
  const key = resolveListKey(item, index, itemKey);
  if (multiple) {
    const next = [...selectedKeys.value];
    const position = next.indexOf(key);
    if (position >= 0) next.splice(position, 1);
    else next.push(key);
    model.value = next;
  } else {
    model.value = key;
  }
  emit("select", item, index);
}

function handleScroll(event: Event): void {
  const next = (event.target as HTMLElement).scrollTop ?? 0;
  scrollTop.value = next;
  emit("scroll", next);
}

function clampScroll(): void {
  const element = viewport.value;
  if (!element) return;
  const max = Math.max(0, virtualWindow.value.totalHeight - viewportHeight.value);
  if (element.scrollTop > max) {
    element.scrollTop = max;
    scrollTop.value = max;
  }
}

/** 滚动到指定下标；`align` 缺省时仅在条目不在视口内时滚动。 */
function scrollToIndex(index: number, align: "auto" | "start" | "center" | "end" = "auto"): void {
  const element = viewport.value;
  if (!element || !items.length || !Number.isFinite(index)) return;
  const target = Math.max(0, Math.min(items.length - 1, Math.floor(index)));
  const height = viewportHeight.value;
  const itemHeight = rowHeight.value;
  const top = target * itemHeight;
  let next = element.scrollTop;
  if (align === "start") next = top;
  else if (align === "center") next = top - (height - itemHeight) / 2;
  else if (align === "end") next = top + itemHeight - height;
  else if (top < element.scrollTop) next = top;
  else if (top + itemHeight > element.scrollTop + height) next = top + itemHeight - height;
  const max = Math.max(0, items.length * itemHeight - height);
  next = Math.max(0, Math.min(max, next));
  element.scrollTop = next;
  scrollTop.value = next;
}

function scrollToTop(): void {
  const element = viewport.value;
  if (!element) return;
  element.scrollTop = 0;
  scrollTop.value = 0;
}

defineExpose({ scrollToIndex, scrollToTop, viewport });

watch(viewport, bindViewport, { flush: "post" });

onBeforeUnmount(() => {
  observer?.disconnect();
  observer = undefined;
});

watch([() => items.length, () => itemHeight, () => height], () => {
  void nextTick(clampScroll);
});

watch(
  () => loading,
  (value) => {
    if (!value) void nextTick(measure);
  },
);
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <header v-if="$slots.header" data-slot="header" :class="resolvedUi.header">
      <slot name="header" :total="items.length" />
    </header>

    <div
      v-if="loading"
      data-slot="loading"
      role="status"
      :class="resolvedUi.loading"
      :style="{ minHeight: cssHeight }"
    >
      <slot name="loading">
        <p v-if="loadingText" class="text-xs text-muted">{{ loadingText }}</p>
        <div
          v-for="row in 4"
          :key="row"
          class="flex items-center gap-3"
          :style="{ height: `${Math.max(24, rowHeight - 12)}px` }"
        >
          <div class="size-7 shrink-0 animate-pulse rounded-full bg-elevated" />
          <div class="h-3 w-1/2 animate-pulse rounded-sm bg-elevated" />
        </div>
      </slot>
    </div>

    <div
      v-else-if="errorVisible"
      data-slot="error"
      role="alert"
      :class="resolvedUi.error"
      :style="{ minHeight: cssHeight }"
    >
      <slot name="error" :message="errorMessage" :retry="() => emit('retry')">
        <span class="grid size-10 place-items-center rounded-full bg-error/10 text-error">
          <UIcon name="i-lucide-triangle-alert" class="size-5" />
        </span>
        <p class="text-sm text-highlighted">{{ errorText ?? errorMessage }}</p>
        <UButton
          v-if="retryable"
          size="xs"
          color="neutral"
          variant="soft"
          :label="retryText ?? uiConfig.list.retry"
          @click="emit('retry')"
        />
      </slot>
    </div>

    <div
      v-else-if="!items.length"
      data-slot="empty"
      :class="resolvedUi.empty"
      :style="{ minHeight: cssHeight }"
    >
      <slot name="empty">
        <span class="grid size-10 place-items-center rounded-full bg-elevated text-muted">
          <UIcon :name="emptyIcon" class="size-5" />
        </span>
        <p class="text-sm font-medium text-highlighted">{{ emptyText ?? uiConfig.list.empty }}</p>
        <p class="max-w-xs text-xs text-muted">
          {{ emptyDescription ?? uiConfig.list.emptyDescription }}
        </p>
      </slot>
    </div>

    <div
      v-else
      ref="viewport"
      data-slot="viewport"
      role="list"
      :class="resolvedUi.viewport"
      :style="{ height: cssHeight }"
      @scroll="handleScroll"
    >
      <div
        data-slot="spacer"
        class="relative w-full"
        :style="{ height: `${virtualWindow.totalHeight}px` }"
      >
        <div
          v-for="row in visibleRows"
          :key="row.key"
          data-slot="item"
          :role="selectable ? 'option' : undefined"
          :aria-selected="selectable ? isSelected(row.item, row.index) : undefined"
          :aria-disabled="selectable && disabled ? 'true' : undefined"
          :aria-posinset="row.index + 1"
          :aria-setsize="items.length"
          :tabindex="selectable && !disabled ? 0 : undefined"
          :class="[resolvedUi.item, isSelected(row.item, row.index) ? 'bg-primary/5' : '']"
          :style="{
            position: 'absolute',
            top: '0',
            left: '0',
            right: '0',
            height: `${rowHeight}px`,
            transform: `translateY(${row.top}px)`,
          }"
          @click="handleSelect(row.item, row.index)"
          @keydown.enter.prevent="handleSelect(row.item, row.index)"
          @keydown.space.prevent="handleSelect(row.item, row.index)"
        >
          <slot
            :item="row.item"
            :index="row.index"
            :selected="isSelected(row.item, row.index)"
            :toggle="() => handleSelect(row.item, row.index)"
          />
        </div>
      </div>
    </div>

    <footer v-if="$slots.footer" data-slot="footer" :class="resolvedUi.footer">
      <slot name="footer" :total="items.length" />
    </footer>
  </div>
</template>
