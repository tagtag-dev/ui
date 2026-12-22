<script setup lang="ts">
/**
 * 宽高比容器：按给定比例占位，内容撑满并由 `object-fit` / 布局自行适配。
 *
 * <p>常用于封面图、视频与嵌入内容；非法比例回退到 16:9。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{
    /** 宽高比，例如 `16 / 9`、`1`、`4 / 3`。 */
    ratio?: number;
    /** 渲染标签。 */
    as?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    ratio: 16 / 9,
    as: "div",
    ui: undefined,
  },
);

const safeRatio = computed(() => {
  const ratio = Number(props.ratio);
  return Number.isFinite(ratio) && ratio > 0 ? ratio : 16 / 9;
});

const resolvedUi = computed(() =>
  resolveUi({ root: "relative w-full overflow-hidden" }, props.ui, props.class),
);
</script>

<template>
  <component
    :is="as"
    data-slot="root"
    :class="resolvedUi.root"
    :style="{ aspectRatio: String(safeRatio) }"
  >
    <slot />
  </component>
</template>
