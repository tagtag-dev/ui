<script setup lang="ts">
/**
 * 居中容器：按轴向把内容居中，支持行内与自定义最小高度。
 *
 * <p>纯布局组件，无业务耦合；`as` 可切换渲染标签，`ui` / `class` 覆盖根节点。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

const {
  axis = "both",
  inline = false,
  minHeight,
  as = "div",
  ui,
  class: klass,
} = defineProps<{
  /** 居中轴向：both 水平+垂直，horizontal 仅水平，vertical 仅垂直。 */
  axis?: "both" | "horizontal" | "vertical";
  /** 渲染为 `inline-flex`。 */
  inline?: boolean;
  /** 最小高度（CSS 值），例如 `16rem` 或 `100vh`。 */
  minHeight?: string;
  /** 渲染标签。 */
  as?: string;
  ui?: UIProp;
  class?: ClassValue;
}>();

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        inline ? "inline-flex" : "flex",
        axis !== "vertical" ? "justify-center" : undefined,
        axis !== "horizontal" ? "items-center" : undefined,
      ],
    },
    ui,
    klass,
  ),
);

const rootStyle = computed(() => (minHeight ? { minHeight: minHeight } : undefined));
</script>

<template>
  <component :is="as" data-slot="root" :class="resolvedUi.root" :style="rootStyle">
    <slot />
  </component>
</template>
