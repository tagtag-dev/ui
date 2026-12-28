<script setup lang="ts">
/**
 * 虚拟选择：`USelectMenu` 的虚拟滚动封装，面向数千级选项的下拉。
 *
 * <p>支持本地选项、远程 `loader`（防抖 + 过期响应丢弃）与多选；内部开启
 * `UInputMenu` 的 `virtualize`，只渲染视口附近条目。
 */
import { computed, ref } from "vue";
import type { SelectMenuItem } from "@nuxt/ui";
import { uiConfig } from "../../config";
import { useRemoteOptions } from "../../composables/useRemoteOptions";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type InputVariant,
  type UIProp,
} from "../../ui";

type VirtualSelectLoader = (query: string) => Promise<unknown[]> | unknown[];

const model = defineModel<unknown>();

const props = withDefaults(
  defineProps<{
    /** 静态选项。 */
    items?: unknown[];
    /** 远程加载器：入参为搜索词，返回选项数组。 */
    loader?: VirtualSelectLoader;
    labelKey?: string;
    valueKey?: string;
    by?: string | ((a: unknown, b: unknown) => boolean);
    multiple?: boolean;
    placeholder?: string;
    /** 防抖毫秒数，默认 300。 */
    debounce?: number;
    /** 触发远程搜索的最少字符数，默认 0。 */
    minChars?: number;
    immediate?: boolean;
    /** 虚拟滚动配置，默认开启。 */
    virtualize?: boolean | Record<string, unknown>;
    disabled?: boolean;
    loading?: boolean;
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    items: () => [],
    loader: undefined,
    labelKey: "label",
    valueKey: "value",
    by: undefined,
    multiple: false,
    placeholder: undefined,
    debounce: 300,
    minChars: 0,
    immediate: true,
    virtualize: true,
    disabled: false,
    loading: false,
    size: "md",
    color: undefined,
    variant: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  search: [query: string];
  load: [items: unknown[]];
  error: [error: unknown];
}>();

const query = ref("");
const {
  options,
  loading: internalLoading,
  handleOpen,
  refresh,
} = useRemoteOptions({
  query,
  loader: () => props.loader,
  items: () => props.items,
  debounce: () => props.debounce,
  minChars: () => props.minChars,
  immediate: () => props.immediate,
  onSearch: (value) => emit("search", value),
  onLoad: (items) => emit("load", items),
  onError: (error) => emit("error", error),
});
const busy = computed(() => props.loading || internalLoading.value);
const resolvedUi = computed(() => resolveUi({}, props.ui));

defineExpose({ refresh, options });
</script>

<template>
  <USelectMenu
    v-model="model"
    v-model:search-term="query"
    :items="(props.loader ? options : props.items) as SelectMenuItem[]"
    :multiple="multiple"
    :placeholder="placeholder ?? uiConfig.form.selectPlaceholder"
    :label-key="labelKey"
    :value-key="valueKey"
    :by="by"
    :virtualize="virtualize"
    :loading="busy"
    :disabled="disabled"
    :size="size"
    :color="color"
    :variant="variant"
    :ignore-filter="!!props.loader"
    :ui="resolvedUi"
    :class="props.class"
    @update:open="handleOpen"
  >
    <template v-if="$slots.leading" #leading>
      <slot name="leading" />
    </template>
    <template v-if="$slots.trailing" #trailing>
      <slot name="trailing" />
    </template>
    <template v-if="$slots.item" #item="slotProps">
      <slot name="item" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-label']" #item-label="slotProps">
      <slot name="item-label" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-description']" #item-description="slotProps">
      <slot name="item-description" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-leading']" #item-leading="slotProps">
      <slot name="item-leading" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-trailing']" #item-trailing="slotProps">
      <slot name="item-trailing" v-bind="slotProps" />
    </template>
    <template v-if="$slots.empty" #empty="slotProps">
      <slot name="empty" v-bind="slotProps" />
    </template>
    <template v-if="$slots['content-top']" #content-top="slotProps">
      <slot name="content-top" v-bind="slotProps" />
    </template>
    <template v-if="$slots['content-bottom']" #content-bottom="slotProps">
      <slot name="content-bottom" v-bind="slotProps" />
    </template>
  </USelectMenu>
</template>
