<script setup lang="ts">
/**
 * 查询表单：行内筛选条 / 标签化栅格 + 展开收起 + 统一查询与重置。
 *
 * <p>默认 `layout="inline"`，字段按自适应栅格等宽排列（桌面最多 4 列）；首行放
 * 不下的字段自动折叠进展开区，点击展开后常显与进阶字段在同一栅格内连续排成
 * 多行。操作区固定在首行右侧，不随字段数量被挤到下一行。进阶字段放在
 * `#advanced` 中，与常显字段保持同一列宽与样式。需要带标签的多字段表单时切到
 * `layout="grid"`。不持有查询条件（由宿主 `v-model`），提交与重置只抛事件。
 * 实时过滤的列表用 `live`，隐藏提交、仅保留重置。
 */
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  useId,
  useSlots,
  watch,
} from "vue";
import { resolveUi } from "../../ui";
import type { SearchFormProps } from "../../props";
import { uiConfig } from "../../config";

const props = withDefaults(defineProps<SearchFormProps>(), {
  layout: "inline",
  columns: 3,
  bordered: true,
  loading: false,
  live: false,
  showSubmit: true,
  showReset: true,
  submitLabel: undefined,
  resetLabel: undefined,
  expandLabel: undefined,
  collapseLabel: undefined,
  defaultExpanded: false,
  ui: undefined,
});

const submitText = computed(() => props.submitLabel ?? uiConfig.searchForm.submit);
const resetText = computed(() => props.resetLabel ?? uiConfig.searchForm.reset);
const expandText = computed(() => props.expandLabel ?? uiConfig.searchForm.expand);
const collapseText = computed(() => props.collapseLabel ?? uiConfig.searchForm.collapse);

const emit = defineEmits<{
  submit: [];
  reset: [];
}>();

defineSlots<{
  /** 始终显示的查询字段。 */
  default?: () => unknown;
  /** 展开后显示的进阶字段。 */
  advanced?: () => unknown;
  /** 操作区左侧的附加控件。 */
  actions?: () => unknown;
}>();

const slots = useSlots();
/** 受控展开状态：传 `v-model:expanded` 时以外部为准，否则回落到 `defaultExpanded`。 */
const expandedModel = defineModel<boolean | undefined>("expanded", { default: undefined });
const internalExpanded = ref(props.defaultExpanded);
const expanded = computed<boolean>({
  get: () => expandedModel.value ?? internalExpanded.value,
  set: (value: boolean) => {
    if (expandedModel.value === undefined) internalExpanded.value = value;
    else expandedModel.value = value;
  },
});
const hasAdvanced = computed(() => Boolean(slots.advanced));
const advancedId = useId();
const gridId = useId();
const isInline = computed(() => props.layout === "inline");

/** 首行放不下、被自动折叠的字段数量。 */
const overflowCount = ref(0);
const hasExpandable = computed(() => hasAdvanced.value || overflowCount.value > 0);

const fieldsRef = ref<HTMLElement | null>(null);
/** 记录被折叠字段原来的行内 display，展开或重新测量时还原。 */
const hiddenDisplay = new WeakMap<HTMLElement, string>();
let resizeObserver: ResizeObserver | undefined;
let measuring = false;

function restoreFields(el: HTMLElement): HTMLElement[] {
  const items = collectItems(el);
  for (const item of items) {
    const saved = hiddenDisplay.get(item);
    if (saved === undefined) continue;
    item.style.display = saved;
    hiddenDisplay.delete(item);
  }
  return items;
}

function hideField(item: HTMLElement): void {
  if (!hiddenDisplay.has(item)) hiddenDisplay.set(item, item.style.display);
  item.style.display = "none";
}

/** 收集参与排布的字段：行内模式下进阶区为 `display: contents`，其子项与常显字段同栅格流动。 */
function collectItems(el: HTMLElement): HTMLElement[] {
  const items: HTMLElement[] = [];
  for (const child of Array.from(el.children)) {
    if (!(child instanceof HTMLElement)) continue;
    if (child.dataset.slot === "advanced" && child.classList.contains("contents")) {
      for (const inner of Array.from(child.children)) {
        if (inner instanceof HTMLElement) items.push(inner);
      }
    } else {
      items.push(child);
    }
  }
  return items;
}

/** 行内栅格：每列至少 8rem、最多 14rem，桌面最多 4 列；展开时把多出的字段排成多行。 */
function applyColumns(el: HTMLElement, count: number): void {
  if (!count) return;
  const width = el.clientWidth;
  if (!width) return;
  const styles = getComputedStyle(el);
  const gap = parseFloat(styles.columnGap) || 8;
  const rootFont = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const minWidth = 8 * rootFont;
  const maxWidth = 14 * rootFont;
  const maxCols = Math.max(1, Math.min(count, 4, Math.floor((width + gap) / (minWidth + gap))));
  let cols = maxCols;
  if (expanded.value) {
    const rows = Math.ceil(count / maxCols);
    cols = Math.ceil(count / rows);
  }
  const template = `repeat(${cols}, minmax(0, ${maxWidth}px))`;
  if (el.style.gridTemplateColumns !== template) el.style.gridTemplateColumns = template;
}

/** 先还原全部字段再测量换行位置，把超出首行的字段折叠（展开态不隐藏）。 */
function measureFields(): void {
  const el = fieldsRef.value;
  if (!el || !isInline.value || measuring) return;
  measuring = true;
  try {
    const all = collectItems(el);
    const items = restoreFields(el);
    if (!items.length) {
      overflowCount.value = 0;
      return;
    }
    applyColumns(el, all.length);
    const firstTop = items[0].getBoundingClientRect().top;
    let visible = items.length;
    for (let index = 1; index < items.length; index++) {
      if (items[index].getBoundingClientRect().top > firstTop + 1) {
        visible = index;
        break;
      }
    }
    const nextOverflow = items.length - visible;
    if (overflowCount.value !== nextOverflow) overflowCount.value = nextOverflow;
    if (!expanded.value) {
      for (let index = visible; index < items.length; index++) hideField(items[index]);
    }
  } finally {
    measuring = false;
  }
}

watch(expanded, () => {
  void nextTick(measureFields);
});

onMounted(() => {
  void nextTick(measureFields);
  if (typeof ResizeObserver !== "undefined" && fieldsRef.value) {
    resizeObserver = new ResizeObserver(() => measureFields());
    resizeObserver.observe(fieldsRef.value);
  }
});

onUpdated(() => {
  void nextTick(measureFields);
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = undefined;
});

const gridClass = computed(() => {
  if (props.columns === 4) return "sm:grid-cols-2 lg:grid-cols-4";
  if (props.columns === 2) return "sm:grid-cols-2";
  return "sm:grid-cols-2 lg:grid-cols-3";
});

/** 行内字段栅格：运行时按容器宽度计算列数（最多 4 列、列宽 8rem–14rem），此处为无脚本兜底。 */
const inlineGridClass =
  "grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),14rem))] gap-2 [&>*]:w-full [&>*]:min-w-0";
const gridGridClass = computed(() => [
  "grid min-w-0 gap-3 [&>*]:w-full [&>*]:min-w-0",
  gridClass.value,
]);

const showActions = computed(
  () =>
    hasExpandable.value ||
    Boolean(slots.actions) ||
    (props.showSubmit && !props.live) ||
    props.showReset,
);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        "flex w-full min-w-0 flex-col",
        isInline.value ? "gap-2" : "gap-3",
        props.bordered
          ? isInline.value
            ? "rounded-lg border border-default bg-default px-3 py-2"
            : "rounded-lg border border-default bg-default p-4"
          : "",
      ],
      grid: isInline.value ? inlineGridClass : gridGridClass.value,
      actions: isInline.value
        ? "flex shrink-0 flex-nowrap items-center justify-end gap-1 sm:gap-2"
        : "flex flex-wrap items-center justify-end gap-2",
      advanced: isInline.value
        ? "contents [&>*]:w-full [&>*]:min-w-0"
        : ["col-span-full grid gap-3 [&>*]:w-full [&>*]:min-w-0", gridClass.value],
    },
    props.ui,
    props.class,
  ),
);

function handleSubmit(): void {
  emit("submit");
}

function toggleExpanded(): void {
  expanded.value = !expanded.value;
}

function handleReset(): void {
  emit("reset");
}
</script>

<template>
  <form
    data-slot="root"
    :class="resolvedUi.root"
    role="search"
    :aria-busy="loading || undefined"
    @submit.prevent="handleSubmit"
  >
    <div :class="isInline ? 'grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2' : 'contents'">
      <div
        :id="expanded && overflowCount > 0 ? gridId : undefined"
        ref="fieldsRef"
        data-slot="grid"
        :class="resolvedUi.grid"
      >
        <slot />

        <div
          v-if="hasAdvanced && expanded"
          :id="advancedId"
          data-slot="advanced"
          :class="resolvedUi.advanced"
        >
          <slot name="advanced" />
        </div>
      </div>

      <div v-if="showActions" data-slot="actions" :class="resolvedUi.actions">
        <div
          v-if="$slots.actions"
          class="flex flex-wrap items-center gap-2"
          :class="{ 'me-auto': !isInline }"
        >
          <slot name="actions" />
        </div>

        <UButton
          v-if="hasExpandable"
          type="button"
          color="neutral"
          variant="link"
          size="sm"
          :icon="expanded ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
          :aria-label="expanded ? collapseText : expandText"
          :aria-expanded="expanded"
          :aria-controls="expanded ? (hasAdvanced ? advancedId : gridId) : undefined"
          @click="toggleExpanded"
        >
          <span class="hidden sm:inline">{{ expanded ? collapseText : expandText }}</span>
        </UButton>
        <UButton
          v-if="showSubmit && !live"
          type="submit"
          :color="isInline ? 'neutral' : 'primary'"
          :variant="isInline ? 'soft' : 'solid'"
          size="sm"
          :icon="'i-lucide-search'"
          :loading="loading"
          :aria-label="submitText"
        >
          <span class="hidden sm:inline">{{ submitText }}</span>
        </UButton>
        <UButton
          v-if="showReset"
          type="button"
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-lucide-rotate-ccw"
          :disabled="loading"
          :aria-label="resetText"
          @click="handleReset"
        >
          <span class="hidden sm:inline">{{ resetText }}</span>
        </UButton>
      </div>
    </div>
  </form>
</template>
