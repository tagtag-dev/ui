<script setup lang="ts">
/**
 * 树形选择：`UTree` 的薄封装。
 *
 * <p>只补三件事：`ui` / `class` 收敛、选中与展开的双向绑定、常用插槽转发；
 * 层级数据结构、多选、级联与键盘交互仍由 `UTree` 承担。
 */
import { computed } from "vue";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type TreeNode,
  type UIProp,
} from "../../ui";

const model = defineModel<unknown>();
const expanded = defineModel<unknown[]>("expanded", { default: () => [] });

const props = withDefaults(
  defineProps<{
    items: TreeNode[];
    multiple?: boolean;
    /** 是否按 `children` 递归渲染，默认开启。 */
    nested?: boolean;
    labelKey?: string;
    getKey?: (item: TreeNode) => string;
    size?: ControlSize;
    color?: ControlColor;
    disabled?: boolean;
    selectionBehavior?: "toggle" | "replace";
    propagateSelect?: boolean;
    bubbleSelect?: boolean;
    loop?: boolean;
    virtualize?: boolean | Record<string, unknown>;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    multiple: false,
    nested: true,
    labelKey: "label",
    getKey: undefined,
    size: "md",
    color: "primary",
    disabled: false,
    selectionBehavior: undefined,
    propagateSelect: undefined,
    bubbleSelect: undefined,
    loop: false,
    virtualize: false,
    ui: undefined,
  },
);

const resolvedUi = computed(() => resolveUi({}, props.ui, props.class));
</script>

<template>
  <UTree
    v-model="model"
    v-model:expanded="expanded"
    :items="items"
    :multiple="multiple"
    :nested="nested"
    :label-key="labelKey"
    :get-key="getKey"
    :size="size"
    :color="color"
    :disabled="disabled"
    :selection-behavior="selectionBehavior"
    :propagate-select="propagateSelect"
    :bubble-select="bubbleSelect"
    :loop="loop"
    :virtualize="virtualize"
    :ui="resolvedUi"
  >
    <template v-if="$slots['item-wrapper']" #item-wrapper="slotProps">
      <slot name="item-wrapper" v-bind="slotProps" />
    </template>
    <template v-if="$slots.item" #item="slotProps">
      <slot name="item" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-leading']" #item-leading="slotProps">
      <slot name="item-leading" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-label']" #item-label="slotProps">
      <slot name="item-label" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-trailing']" #item-trailing="slotProps">
      <slot name="item-trailing" v-bind="slotProps" />
    </template>
  </UTree>
</template>
