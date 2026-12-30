<script setup lang="ts">
/**
 * 通用分页：左侧统计 / 区间 / 每页条数，右侧页码器；支持简洁模式。
 *
 * <p>与 `TablePagination` 同源（共用页码收敛逻辑），但不依赖表格，
 * 可用于卡片列表、搜索结果等任意分页场景。
 */
import { computed, watch } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { uiConfig } from "../../config";
import { clampPage, pageCount } from "./tablePaging";

const page = defineModel<number>("page", { default: 1 });
const pageSize = defineModel<number>("pageSize", { default: 10 });

const {
  unitLabel,
  pageSizes,
  showTotal = true,
  showRange = true,
  simple = false,
  disabled = false,
  ui,
  total,
  class: klass,
} = defineProps<{
  total: number;
  unitLabel?: string;
  /** 提供后显示每页条数选择器。 */
  pageSizes?: number[];
  showTotal?: boolean;
  showRange?: boolean;
  /** 简洁模式：只显示上一页 / 页码文本 / 下一页。 */
  simple?: boolean;
  disabled?: boolean;
  ui?: UIProp;
  class?: ClassValue;
}>();

const safeTotal = computed(() => {
  const t = Math.trunc(total);
  return Number.isFinite(t) && t > 0 ? t : 0;
});

const safePage = computed(() => {
  const current = Math.trunc(page.value);
  return Number.isFinite(page.value) && current >= 1 ? current : 1;
});

const safePageSize = computed(() => {
  const size = Math.trunc(pageSize.value);
  return Number.isFinite(pageSize.value) && size >= 1 ? size : 10;
});

const totalPages = computed(() => Math.max(1, pageCount(safeTotal.value, safePageSize.value)));

const rangeText = computed(() => {
  const total = safeTotal.value;
  if (total <= 0) return "";
  const size = safePageSize.value;
  const from = (safePage.value - 1) * size + 1;
  if (from > total) return "";
  const to = Math.min(safePage.value * size, total);
  const { rangePrefix, rangeDash } = uiConfig.pagination;
  const unit = unitLabel ?? uiConfig.pagination.unit;
  return `${rangePrefix} ${from}${rangeDash}${to} ${unit}`;
});

watch(
  () => pageSize.value,
  () => {
    if (page.value !== 1) page.value = 1;
  },
);

watch(totalPages, () => {
  const next = clampPage(page.value, safeTotal.value, safePageSize.value);
  if (next !== page.value) page.value = next;
});

function setPageSize(value: number | string): void {
  const next = Number(value);
  if (Number.isFinite(next) && next > 0) pageSize.value = next;
}

function step(delta: number): void {
  if (disabled) return;
  const next = Math.min(totalPages.value, Math.max(1, safePage.value + delta));
  if (next !== page.value) page.value = next;
}

const resolvedUi = computed(() =>
  resolveUi({ root: "flex flex-wrap items-center justify-between gap-x-4 gap-y-2" }, ui, klass),
);
const slotMap = (value: ClassValue): UIProp | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as UIProp)
    : undefined;
const selectUi = computed(() => slotMap(ui?.select));
const paginationUi = computed(() => slotMap(ui?.pagination));
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <div
      v-if="showTotal"
      class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tabular-nums"
    >
      <span class="font-medium text-highlighted">
        {{ uiConfig.pagination.totalPrefix }} {{ safeTotal }}
        {{ unitLabel ?? uiConfig.pagination.unit }}
      </span>
      <span v-if="showRange && rangeText" class="text-dimmed">{{ rangeText }}</span>
      <USelect
        v-if="pageSizes?.length"
        :model-value="pageSize"
        :items="pageSizes.map((n) => ({ label: `${n} ${uiConfig.pagination.perPage}`, value: n }))"
        :disabled="disabled"
        :ui="selectUi"
        size="xs"
        class="w-24"
        :aria-label="uiConfig.pagination.perPageLabel"
        @update:model-value="setPageSize"
      />
    </div>

    <div v-if="simple" class="flex items-center gap-2 text-xs tabular-nums text-muted">
      <UButton
        icon="i-lucide-chevron-left"
        color="neutral"
        variant="ghost"
        size="xs"
        :disabled="disabled || safePage <= 1"
        :aria-label="uiConfig.pagination.previous"
        @click="step(-1)"
      />
      <span data-slot="simple-info">{{ safePage }} / {{ totalPages }}</span>
      <UButton
        icon="i-lucide-chevron-right"
        color="neutral"
        variant="ghost"
        size="xs"
        :disabled="disabled || safePage >= totalPages"
        :aria-label="uiConfig.pagination.next"
        @click="step(1)"
      />
    </div>

    <UPagination
      v-else
      v-model:page="page"
      :total="safeTotal"
      :items-per-page="safePageSize"
      :disabled="disabled"
      :ui="paginationUi"
      color="neutral"
      variant="soft"
      size="sm"
      show-controls
    />
  </div>
</template>
