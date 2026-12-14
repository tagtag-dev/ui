<script setup lang="ts">
/**
 * 滚动区域：统一溢出方向与滚动条外观的轻量容器。
 *
 * <p>无对应原语，用 Tailwind 组合；只负责滚动行为与最大尺寸，
 * 内容、边框与底色仍由使用者通过默认插槽和 `class` 决定。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{
    /** 滚动方向，默认纵向。 */
    direction?: "vertical" | "horizontal" | "both";
    /** 滚动条外观：细滚动条（默认）/ 默认 / 隐藏。 */
    scrollbar?: "thin" | "default" | "hidden";
    /** 最大高度（CSS 值，如 `24rem`）。 */
    maxHeight?: string;
    /** 最大宽度（CSS 值）。 */
    maxWidth?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    direction: "vertical",
    scrollbar: "thin",
    maxHeight: undefined,
    maxWidth: undefined,
    ui: undefined,
  },
);

const overflowClass = computed(() => {
  if (props.direction === "horizontal") return "overflow-x-auto overflow-y-hidden";
  if (props.direction === "both") return "overflow-auto";
  return "overflow-x-hidden overflow-y-auto";
});

const scrollbarClass = computed(() => {
  if (props.scrollbar === "hidden") return "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
  if (props.scrollbar === "default") return "";
  return [
    "[scrollbar-width:thin]",
    "[&::-webkit-scrollbar]:size-1.5",
    "[&::-webkit-scrollbar-thumb]:rounded-full",
    "[&::-webkit-scrollbar-thumb]:bg-accented",
  ].join(" ");
});

const resolvedUi = computed(() =>
  resolveUi(
    { root: ["relative min-h-0", overflowClass.value, scrollbarClass.value] },
    props.ui,
    props.class,
  ),
);

const sizeStyle = computed(() => ({
  maxHeight: props.maxHeight,
  maxWidth: props.maxWidth,
}));

const viewportClass = computed(() =>
  props.direction === "horizontal" ? "w-max min-h-0" : "min-h-0 min-w-0",
);
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root" :style="sizeStyle">
    <div data-slot="viewport" :class="viewportClass">
      <slot />
    </div>
  </div>
</template>
