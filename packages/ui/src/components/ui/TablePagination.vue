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

const rangeText = computed(() => {
  if (props.total <= 0) return "";
  const from = (page.value - 1) * pageSize.value + 1;
  if (from > props.total) return "";
  const to = Math.min(page.value * pageSize.value, props.total);
  const { rangePrefix, rangeDash } = uiConfig.pagination;
  const unit = props.unitLabel ?? uiConfig.pagination.unit;
  return `${rangePrefix} ${from}${rangeDash}${to} ${unit}`;
});

const totalPages = computed(() => Math.max(1, pageCount(props.total, pageSize.value)));

/** 每页条数变化时回到第一页，避免停留在新条数下不存在的页码。 */
watch(
  () => pageSize.value,
  () => {
    if (page.value !== 1) page.value = 1;
  },
);

/** 总数收缩或页码越界时自动收敛到有效范围。 */
watch(totalPages, () => {
  const next = clampPage(page.value, props.total, pageSize.value);
  if (next !== page.value) page.value = next;
});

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
        {{ uiConfig.pagination.totalPrefix }} {{ total }}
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
        @update:model-value="(v: number | string) => (pageSize = Number(v))"
      />
    </div>

    <UPagination
      v-model:page="page"
      :total="total"
      :items-per-page="pageSize"
      :ui="resolvedUi.pagination"
      color="neutral"
      variant="soft"
      size="sm"
      show-controls
    />
  </div>
</template>
