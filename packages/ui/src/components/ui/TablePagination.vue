<script setup lang="ts">
/** 表格分页行：左侧统计 + 区间 + 每页条数，右侧页码器。 */
import { computed, watch } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { uiConfig } from "../../config";
import { clampPage, pageCount } from "./tablePaging";

const page = defineModel<number>("page", { required: true });
const pageSize = defineModel<number>("pageSize", { required: true });

const props = defineProps<{
  total: number;
  unitLabel?: string;
  sizeOptions?: number[];
  /** 逐槽位覆写：root / select / pagination。 */
  ui?: UIProp;
  class?: ClassValue;
}>();

const safeTotal = computed(() => {
  const total = Math.trunc(props.total);
  return Number.isFinite(props.total) && total > 0 ? total : 0;
});

const safePage = computed(() => {
  const current = Math.trunc(page.value);
  return Number.isFinite(page.value) && current >= 1 ? current : 1;
});

const safePageSize = computed(() => {
  const size = Math.trunc(pageSize.value);
  return Number.isFinite(pageSize.value) && size >= 1 ? size : 10;
});

const rangeText = computed(() => {
  const total = safeTotal.value;
  if (total <= 0) return "";
  const size = safePageSize.value;
  const from = (safePage.value - 1) * size + 1;
  if (from > total) return "";
  const to = Math.min(safePage.value * size, total);
  const { rangePrefix, rangeDash } = uiConfig.pagination;
  const unit = props.unitLabel ?? uiConfig.pagination.unit;
  return `${rangePrefix} ${from}${rangeDash}${to} ${unit}`;
});

const totalPages = computed(() => Math.max(1, pageCount(safeTotal.value, safePageSize.value)));

/** 每页条数变化时回到第一页，避免停留在新条数下不存在的页码。 */
watch(
  () => pageSize.value,
  () => {
    if (page.value !== 1) page.value = 1;
  },
);

/** 总数收缩或页码越界时自动收敛到有效范围。 */
watch(totalPages, () => {
  const next = clampPage(page.value, safeTotal.value, safePageSize.value);
  if (next !== page.value) page.value = next;
});

function setPageSize(value: number | string): void {
  const next = Number(value);
  if (Number.isFinite(next) && next > 0) pageSize.value = next;
}

const resolvedUi = computed(() =>
  resolveUi(
    { root: "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-3" },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tabular-nums">
      <span class="font-medium text-highlighted">
        {{ uiConfig.pagination.totalPrefix }} {{ safeTotal }}
        {{ unitLabel ?? uiConfig.pagination.unit }}
      </span>
      <span v-if="rangeText" class="text-dimmed">{{ rangeText }}</span>
      <USelect
        v-if="sizeOptions?.length"
        :model-value="pageSize"
        :items="
          sizeOptions.map((n) => ({ label: `${n} ${uiConfig.pagination.perPage}`, value: n }))
        "
        :ui="resolvedUi.select"
        size="xs"
        class="w-24"
        :aria-label="uiConfig.pagination.perPageLabel"
        @update:model-value="setPageSize"
      />
    </div>

    <UPagination
      v-model:page="page"
      :total="safeTotal"
      :items-per-page="safePageSize"
      :ui="resolvedUi.pagination"
      color="neutral"
      variant="soft"
      size="sm"
      show-controls
    />
  </div>
</template>
