<script setup lang="ts">
/**
 * 表头筛选控件：文本包含 / 下拉精确匹配 / 数字区间 / 日期 / 日期区间五种形态。
 *
 * <p>直接读取外部传入的筛选 Ref，而不是快照值，因此「清空全部筛选」等
 * 外部变更无需父级重渲染就能同步回控件。值变更与键盘事件交由
 * `useDataTableHeader` 统一处理。
 */
import { computed, type Ref } from "vue";
import type { DataTableColumn } from "../../ui";
import { uiConfig } from "../../config";
import { toNullableNumber } from "../form/number";
import DateInput from "../form/DateInput.vue";
import DateRangeInput from "../form/DateRangeInput.vue";
import { resolveFilterKind } from "./tableFiltering";

/** Nuxt UI 的 Select 不接受空字符串 value，用哨兵值代表「全部」。 */
const ALL_FILTER_VALUE = "__tagtag_all__";

const props = defineProps<{
  column: DataTableColumn;
  filters: Ref<Record<string, string>>;
}>();

const emit = defineEmits<{
  change: [key: string, value: string];
  keydown: [event: KeyboardEvent, key: string];
}>();

const key = computed(() => props.column.key);
const value = computed(() => props.filters.value[key.value] ?? "");
const kind = computed(() => resolveFilterKind(props.column));
const label = computed(() =>
  uiConfig.dataTable.filterLabel.replace("{label}", props.column.label ?? props.column.key),
);
const columnLabel = computed(() => props.column.label ?? props.column.key);

const minText = computed(() => value.value.split("~")[0] ?? "");
const maxText = computed(() => value.value.split("~")[1] ?? "");
const minValue = computed(() => toNullableNumber(minText.value));
const maxValue = computed(() => toNullableNumber(maxText.value));

const dateRange = computed(() => {
  const [start = "", end = ""] = value.value.split("~");
  return { start: start.trim(), end: end.trim() };
});

function setDateRange(next: { start: string; end: string }): void {
  const start = next.start.trim();
  const end = next.end.trim();
  emit("change", key.value, start || end ? `${start}~${end}` : "");
}

const selectItems = computed(() => [
  { label: uiConfig.dataTable.filterAll, value: ALL_FILTER_VALUE },
  ...(props.column.filterOptions ?? []).map((option) => ({
    label: option.label,
    value: String(option.value),
  })),
]);

function setText(next: unknown): void {
  emit("change", key.value, String(next ?? ""));
}

function setSelect(next: unknown): void {
  emit("change", key.value, next === ALL_FILTER_VALUE ? "" : String(next ?? ""));
}

function setNumber(part: "min" | "max", next: unknown): void {
  const text = String(next ?? "").trim();
  const min = part === "min" ? text : minText.value.trim();
  const max = part === "max" ? text : maxText.value.trim();
  emit("change", key.value, min || max ? `${min}~${max}` : "");
}

function forwardKeydown(event: KeyboardEvent): void {
  emit("keydown", event, key.value);
}
</script>

<template>
  <div v-if="kind === 'number'" class="flex items-center gap-1">
    <UInputNumber
      :model-value="minValue"
      :increment="false"
      :decrement="false"
      size="sm"
      variant="outline"
      class="w-20"
      :placeholder="uiConfig.dataTable.filterMin"
      :aria-label="uiConfig.dataTable.filterMinLabel.replace('{label}', columnLabel)"
      @update:model-value="setNumber('min', $event)"
      @keydown="forwardKeydown"
    />
    <span class="text-xs text-dimmed">~</span>
    <UInputNumber
      :model-value="maxValue"
      :increment="false"
      :decrement="false"
      size="sm"
      variant="outline"
      class="w-20"
      :placeholder="uiConfig.dataTable.filterMax"
      :aria-label="uiConfig.dataTable.filterMaxLabel.replace('{label}', columnLabel)"
      @update:model-value="setNumber('max', $event)"
      @keydown="forwardKeydown"
    />
  </div>

  <DateRangeInput
    v-else-if="kind === 'dateRange'"
    :model-value="dateRange"
    size="sm"
    class="min-w-64"
    @update:model-value="setDateRange"
  />

  <DateInput
    v-else-if="kind === 'date'"
    :model-value="value"
    size="sm"
    class="w-full min-w-32"
    :aria-label="label"
    @update:model-value="setText"
  />

  <USelect
    v-else-if="kind === 'select'"
    :model-value="value || ALL_FILTER_VALUE"
    :items="selectItems"
    size="sm"
    variant="outline"
    class="w-full min-w-24"
    :aria-label="label"
    @update:model-value="setSelect"
  />

  <UInput
    v-else
    :model-value="value"
    size="sm"
    variant="outline"
    icon="i-lucide-search"
    :placeholder="column.filterPlaceholder ?? uiConfig.dataTable.filterPlaceholder"
    class="w-full min-w-24"
    :aria-label="label"
    @update:model-value="setText"
    @keydown="forwardKeydown"
  >
    <template v-if="value" #trailing>
      <button
        type="button"
        class="inline-flex size-4 items-center justify-center rounded text-dimmed transition-colors hover:text-highlighted"
        :aria-label="uiConfig.dataTable.clearFilter"
        @mousedown.prevent
        @click="setText('')"
      >
        <UIcon name="i-lucide-x" class="size-3.5" aria-hidden="true" />
      </button>
    </template>
  </UInput>
</template>
