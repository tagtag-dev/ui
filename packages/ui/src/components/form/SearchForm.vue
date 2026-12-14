<script setup lang="ts">
/**
 * 查询表单：行内筛选条 / 标签化栅格 + 展开收起 + 统一查询与重置。
 *
 * <p>默认 `layout="inline"`，容器、间距与控件密度对齐列表页顶部搜索栏；
 * 需要带标签的多字段表单时切到 `layout="grid"`。不持有查询条件（由宿主
 * `v-model`），提交与重置只抛事件；额外条件放进 `#advanced`，收起时隐藏。
 * 实时过滤的列表用 `live`，隐藏提交、仅保留重置。
 */
import { computed, ref, useId, useSlots } from "vue";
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

const gridClass = computed(() => {
  if (props.columns === 4) return "sm:grid-cols-2 lg:grid-cols-4";
  if (props.columns === 2) return "sm:grid-cols-2";
  return "sm:grid-cols-2 lg:grid-cols-3";
});

const isInline = computed(() => props.layout === "inline");

const actionsStyle = computed(() =>
  !isInline.value && expanded.value ? { gridColumn: "1 / -1" } : undefined,
);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        isInline.value ? "flex flex-wrap items-center gap-2" : "flex flex-col gap-3",
        props.bordered
          ? isInline.value
            ? "rounded-lg border border-default bg-default px-3 py-2"
            : "rounded-lg border border-default bg-default p-4"
          : "",
      ],
      grid: isInline.value ? "contents" : ["grid gap-3", gridClass.value],
      actions: isInline.value
        ? "ms-auto flex flex-wrap items-center gap-2"
        : "col-span-full flex flex-wrap items-center justify-end gap-2 self-end sm:col-span-1 sm:col-start-[-2] sm:col-end-[-1]",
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
    <div data-slot="grid" :class="resolvedUi.grid">
      <slot />
      <div v-if="hasAdvanced && expanded" :id="advancedId" class="contents">
        <slot name="advanced" />
      </div>

      <div
        v-if="hasAdvanced || $slots.actions || (showSubmit && !live) || showReset"
        data-slot="actions"
        :class="resolvedUi.actions"
        :style="actionsStyle"
      >
        <div
          v-if="$slots.actions"
          class="flex flex-wrap items-center gap-2"
          :class="{ 'me-auto': !isInline }"
        >
          <slot name="actions" />
        </div>

        <UButton
          v-if="hasAdvanced"
          type="button"
          color="neutral"
          variant="link"
          size="sm"
          :icon="expanded ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
          :label="expanded ? collapseText : expandText"
          :aria-expanded="expanded"
          :aria-controls="expanded ? advancedId : undefined"
          @click="toggleExpanded"
        />
        <UButton
          v-if="showSubmit && !live"
          type="submit"
          :color="isInline ? 'neutral' : 'primary'"
          :variant="isInline ? 'soft' : 'solid'"
          size="sm"
          :icon="isInline ? 'i-lucide-sliders-horizontal' : 'i-lucide-search'"
          :loading="loading"
        >
          {{ submitText }}
        </UButton>
        <UButton
          v-if="showReset"
          type="button"
          color="neutral"
          variant="ghost"
          size="sm"
          :disabled="loading"
          @click="handleReset"
        >
          {{ resetText }}
        </UButton>
      </div>
    </div>
  </form>
</template>
