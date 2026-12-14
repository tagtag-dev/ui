<script setup lang="ts">
/**
 * 堆叠容器：一维 flex 排布，统一方向、间距、对齐与换行。
 *
 * <p>纯结构组件，无业务耦合；`as` 可切换渲染标签（默认 `div`），
 * `ui` / `class` 走统一的 `resolveUi` 覆盖根节点。
 */
import { computed } from "vue";
import {
  resolveUi,
  type ClassValue,
  type SpaceSize,
  type StackAlign,
  type StackDirection,
  type StackJustify,
  type UIProp,
} from "../../ui";
import { gapClass, stackAlignClass, stackJustifyClass } from "./spacing";

const props = withDefaults(
  defineProps<{
    direction?: StackDirection;
    gap?: SpaceSize;
    align?: StackAlign;
    justify?: StackJustify;
    wrap?: boolean;
    /** 渲染为 `inline-flex` 而非 `flex`。 */
    inline?: boolean;
    /** 渲染标签。 */
    as?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    direction: "vertical",
    gap: 4,
    align: "stretch",
    justify: "start",
    wrap: false,
    inline: false,
    as: "div",
    ui: undefined,
  },
);

defineSlots<{
  /** 堆叠内容。 */
  default?: () => unknown;
}>();

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        props.inline ? "inline-flex" : "flex",
        props.direction === "vertical" ? "flex-col" : "flex-row",
        gapClass(props.gap),
        stackAlignClass(props.align),
        stackJustifyClass(props.justify),
        props.wrap ? "flex-wrap" : "flex-nowrap",
      ],
    },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <component :is="as" data-slot="root" :class="resolvedUi.root">
    <slot />
  </component>
</template>
