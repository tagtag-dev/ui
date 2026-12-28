<script setup lang="ts">
/**
 * 自动补全：封装 `UInputMenu`，支持本地建议与远程搜索。
 *
 * <p>本地模式用 `items` 内置过滤；远程模式把搜索词抽出、按 `debounce` 调
 * `loader(query)`，并用请求序号丢弃过期响应。键盘上下选择与回车确认由
 * `UInputMenu` 原生提供。
 */
import { computed, ref } from "vue";
import type { InputMenuItem } from "@nuxt/ui";
import { uiConfig } from "../../config";
import { useRemoteOptions } from "../../composables/useRemoteOptions";
import {
  resolveUi,
  type AutoCompleteItem,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type InputVariant,
  type UIProp,
} from "../../ui";

type AutoCompleteLoader = (query: string) => Promise<AutoCompleteItem[]> | AutoCompleteItem[];

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    /** 本地建议列表。 */
    items?: AutoCompleteItem[];
    /** 远程加载器：入参为搜索词，返回建议数组。 */
    loader?: AutoCompleteLoader;
    /** 防抖毫秒数，默认 300。 */
    debounce?: number;
    /** 触发远程搜索的最少字符数，默认 0。 */
    minChars?: number;
    /** 挂载时是否立即加载一次空查询，默认 false。 */
    immediate?: boolean;
    labelKey?: string;
    valueKey?: string;
    by?: string | ((a: unknown, b: unknown) => boolean);
    placeholder?: string;
    clearable?: boolean;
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
    debounce: 300,
    minChars: 0,
    immediate: false,
    labelKey: "label",
    valueKey: "value",
    by: undefined,
    placeholder: undefined,
    clearable: false,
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
  load: [items: AutoCompleteItem[]];
  select: [value: unknown];
  error: [error: unknown];
}>();

const query = ref("");
const {
  options,
  loading: internalLoading,
  handleOpen,
  refresh,
} = useRemoteOptions<AutoCompleteItem>({
  query,
  loader: () => props.loader,
  items: () => props.items,
  debounce: () => props.debounce,
  minChars: () => props.minChars,
  immediate: () => props.immediate,
  deepItems: true,
  onSearch: (value) => emit("search", value),
  onLoad: (items) => emit("load", items),
  onError: (error) => emit("error", error),
});
const busy = computed(() => props.loading || internalLoading.value);
const resolvedUi = computed(() => resolveUi({}, props.ui));

function handleModel(value: unknown): void {
  const next =
    value === null || value === undefined
      ? ""
      : typeof value === "string"
        ? value
        : typeof value === "object" && "value" in value
          ? String((value as { value?: unknown }).value ?? "")
          : String(value);
  model.value = next;
  emit("select", value);
}

defineExpose({ refresh, options });
</script>

<template>
  <UInputMenu
    :model-value="model"
    v-model:search-term="query"
    :items="(props.loader ? options : props.items) as InputMenuItem[]"
    :label-key="labelKey"
    :value-key="valueKey"
    :by="by"
    :placeholder="placeholder ?? uiConfig.form.autoCompletePlaceholder"
    :clear="clearable ? true : undefined"
    :loading="busy"
    :disabled="disabled"
    :size="size"
    :color="color"
    :variant="variant"
    :ignore-filter="!!props.loader"
    :ui="resolvedUi"
    :class="props.class"
    @update:model-value="handleModel"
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
    <template #empty>
      <slot name="empty">
        {{ busy ? uiConfig.autoComplete.loading : uiConfig.autoComplete.empty }}
      </slot>
    </template>
  </UInputMenu>
</template>
