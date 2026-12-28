<script setup lang="ts">
/**
 * 表头筛选控件：文本包含 / 下拉单选 / 下拉多选 / 数字区间 / 日期 / 日期区间六种形态。
 *
 * <p>直接读取外部传入的筛选 Ref，而不是快照值，因此「清空全部筛选」等
 * 外部变更无需父级重渲染就能同步回控件。值变更与键盘事件交由
 * `useDataTableHeader` 统一处理；对外统一读写结构化筛选值。
 */
import { computed, type Ref } from "vue";
import type { DataTableColumn, DataTableFilterState, DataTableFilterValue } from "../../ui";
import { uiConfig } from "../../config";
import DateInput from "../form/DateInput.vue";
import DateRangeInput from "../form/DateRangeInput.vue";
import {
  isDateRangeFilter,
  isMultipleSelectFilter,
  isNumberRangeFilter,
  normalizeDateValue,
  normalizeFilterValue,
  resolveFilterKind,
} from "./tableFiltering";

/** Nuxt UI 的 Select 不接受空字符串 value，用哨兵值代表「全部」。 */
const ALL_FILTER_VALUE = "__tagtag_all__";

const props = defineProps<{
  column: DataTableColumn;
  filters: Ref<DataTableFilterState> | Ref<Record<string, string>>;
}>();

const emit = defineEmits<{
  change: [key: string, value: DataTableFilterValue | null];
  keydown: [event: KeyboardEvent, key: string];
}>();

const key = computed(() => props.column.key);
const rawValue = computed<DataTableFilterValue | string>(
  () => props.filters.value[key.value] as DataTableFilterValue | string,
);
const normalizedValue = computed(() => normalizeFilterValue(props.column, rawValue.value));
const kind = computed(() => resolveFilterKind(props.column));
const multiple = computed(() => isMultipleSelectFilter(props.column));
const label = computed(() =>
  uiConfig.dataTable.filterLabel.replace("{label}", props.column.label ?? props.column.key),
);
const columnLabel = computed(() => props.column.label ?? props.column.key);

const textValue = computed(() => {
  const value = normalizedValue.value;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "";
});

const numberRange = computed(() => {
  const value = normalizedValue.value;
  return isNumberRangeFilter(value) ? value : { min: null, max: null };
});
const minValue = computed(() => numberRange.value.min);
const maxValue = computed(() => numberRange.value.max);

const dateRange = computed(() => {
  const value = normalizedValue.value;
  return isDateRangeFilter(value) ? value : { start: "", end: "" };
});

const dateValue = computed(() => {
  const value = normalizedValue.value;
  if (typeof value !== "string") return "";
  return normalizeDateValue(value) || value;
});

const selectItems = computed(() => [
  { label: uiConfig.dataTable.filterAll, value: ALL_FILTER_VALUE },
  ...(props.column.filterOptions ?? []).map((option) => ({
    label: option.label,
    value: String(option.value),
  })),
]);

const multiSelectItems = computed(() =>
  (props.column.filterOptions ?? []).map((option) => ({
    label: option.label,
    value: String(option.value),
  })),
);

const multiValue = computed<string[]>(() => {
  const value = normalizedValue.value;
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return [String(value)];
  }
  return [];
});

function emitNormalized(next: unknown): void {
  const normalized = normalizeFilterValue(props.column, next);
  emit("change", key.value, normalized === undefined ? null : normalized);
}

function setDateRange(next: { start: string; end: string }): void {
  emitNormalized({ start: next.start ?? "", end: next.end ?? "" });
}

function setText(next: unknown): void {
  emitNormalized(String(next ?? ""));
}

function setSelect(next: unknown): void {
  if (next === ALL_FILTER_VALUE || next === "" || next === null || next === undefined) {
    emit("change", key.value, null);
    return;
  }
  emitNormalized(String(next));
}

function setMulti(next: unknown): void {
  emitNormalized(Array.isArray(next) ? next : next ? [next] : []);
}

function setNumber(part: "min" | "max", next: unknown): void {
  const current = numberRange.value;
  const value = next === null || next === undefined || next === "" ? null : Number(next);
  const parsed = typeof value === "number" && Number.isFinite(value) ? value : null;
  const range = {
    min: part === "min" ? parsed : current.min,
    max: part === "max" ? parsed : current.max,
  };
  emitNormalized(range);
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
    :model-value="dateValue"
    size="sm"
    class="w-full min-w-32"
    :aria-label="label"
    @update:model-value="setText"
  />

  <USelect
    v-else-if="multiple"
    :model-value="multiValue"
    :items="multiSelectItems"
    multiple
    size="sm"
    variant="outline"
    class="w-full min-w-32"
    :placeholder="columnLabel"
    :aria-label="label"
    @update:model-value="setMulti"
  />

  <USelect
    v-else-if="kind === 'select'"
    :model-value="textValue || ALL_FILTER_VALUE"
    :items="selectItems"
    size="sm"
    variant="outline"
    class="w-full min-w-24"
    :aria-label="label"
    @update:model-value="setSelect"
  />

  <UInput
    v-else
    :model-value="textValue"
    size="sm"
    variant="outline"
    icon="i-lucide-search"
    :placeholder="column.filterPlaceholder ?? uiConfig.dataTable.filterPlaceholder"
    class="w-full min-w-24"
    :aria-label="label"
    @update:model-value="setText"
    @keydown="forwardKeydown"
  >
    <template v-if="textValue" #trailing>
      <button
        type="button"
        class="inline-flex size-4 items-center justify-center rounded-sm text-dimmed transition-colors hover:text-highlighted"
        :aria-label="uiConfig.dataTable.clearFilter"
        @mousedown.prevent
        @click="setText('')"
      >
        <UIcon name="i-lucide-x" class="size-3.5" aria-hidden="true" />
      </button>
    </template>
  </UInput>
</template>
