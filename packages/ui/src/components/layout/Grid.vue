<script setup lang="ts">
/**
 * 栅格容器：CSS Grid 的响应式列数 + 间距 + 对齐。
 *
 * <p>`columns` 为基准列数，`sm` / `md` / `lg` 按断点覆盖；间距可用 `gap` 统一，
 * 或用 `colGap` / `rowGap` 分别控制。列数与间距均走字面量映射，避免 PurgeCSS 漏产。
 */
import { computed } from "vue";
import {
  resolveUi,
  type ClassValue,
  type GridAlign,
  type GridColumns,
  type SpaceSize,
  type UIProp,
} from "../../ui";
import { colGapClass, gapClass, gridAlignClass, gridColumnsClass, rowGapClass } from "./spacing";

const {
  columns = 1,
  sm,
  md,
  lg,
  gap = 4,
  colGap,
  rowGap,
  align = "stretch",
  as = "div",
  ui,
  class: klass,
} = defineProps<{
  columns?: GridColumns;
  sm?: GridColumns;
  md?: GridColumns;
  lg?: GridColumns;
  gap?: SpaceSize;
  colGap?: SpaceSize;
  rowGap?: SpaceSize;
  align?: GridAlign;
  as?: string;
  ui?: UIProp;
  class?: ClassValue;
}>();

defineSlots<{
  /** 栅格单元。 */
  default?: () => unknown;
}>();

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        "grid",
        gridColumnsClass(columns),
        sm !== undefined && gridColumnsClass(sm, "sm:"),
        md !== undefined && gridColumnsClass(md, "md:"),
        lg !== undefined && gridColumnsClass(lg, "lg:"),
        gapClass(gap),
        colGap !== undefined && colGapClass(colGap),
        rowGap !== undefined && rowGapClass(rowGap),
        gridAlignClass(align),
      ],
    },
    ui,
    klass,
  ),
);
</script>

<template>
  <component :is="as" data-slot="root" :class="resolvedUi.root">
    <slot />
  </component>
</template>
