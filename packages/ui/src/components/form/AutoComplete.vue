<script setup lang="ts">
/**
 * 自动补全：封装 `UInputMenu`，支持本地建议与远程搜索。
 *
 * <p>本地模式用 `items` 内置过滤；远程模式把搜索词抽出、按 `debounce` 调
 * `loader(query)`，并用请求序号丢弃过期响应。键盘上下选择与回车确认由
 * `UInputMenu` 原生提供。
 */
import { computed, onMounted, onScopeDispose, ref, watch } from "vue";
import type { InputMenuItem } from "@nuxt/ui";
import { uiConfig } from "../../config";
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
const options = ref<AutoCompleteItem[]>(props.items ?? []);
const internalLoading = ref(false);
const busy = computed(() => props.loading || internalLoading.value);
const resolvedDebounce = computed(() =>
  Number.isFinite(props.debounce) && props.debounce >= 0 ? props.debounce : 300,
);
const resolvedMinChars = computed(() =>
  Number.isFinite(props.minChars) && props.minChars > 0 ? Math.floor(props.minChars) : 0,
);
const resolvedUi = computed(() => resolveUi({}, props.ui));

let timer: ReturnType<typeof setTimeout> | null = null;
let requestId = 0;
let mounted = false;
let disposed = false;

watch(
  () => props.items,
  (items) => {
    if (!props.loader) options.value = items ?? [];
  },
  { deep: true },
);

async function runLoader(search: string): Promise<void> {
  if (!props.loader) return;
  const currentId = ++requestId;
  internalLoading.value = true;
  try {
    const result = await props.loader(search);
    if (disposed || currentId !== requestId) return;
    const list = Array.isArray(result) ? result : [];
    options.value = list;
    emit("load", list);
  } catch (error) {
    if (disposed || currentId !== requestId) return;
    options.value = [];
    emit("error", error);
  } finally {
    if (!disposed && currentId === requestId) internalLoading.value = false;
  }
}

function cancelPendingLoad(): void {
  if (timer) clearTimeout(timer);
  timer = null;
}

function scheduleLoad(search: string): void {
  cancelPendingLoad();
  timer = setTimeout(() => {
    timer = null;
    void runLoader(search);
  }, resolvedDebounce.value);
}

watch(query, (value) => {
  emit("search", value);
  if (!mounted || !props.loader) return;
  if (value.length < resolvedMinChars.value) {
    cancelPendingLoad();
    requestId += 1;
    internalLoading.value = false;
    return;
  }
  scheduleLoad(value);
});

function handleOpen(open: boolean): void {
  if (!open) return;
  if (!props.loader) return;
  if (options.value.length > 0) return;
  cancelPendingLoad();
  const search = query.value.length >= resolvedMinChars.value ? query.value : "";
  void runLoader(search);
}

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

onMounted(() => {
  mounted = true;
  if (props.immediate && props.loader && resolvedMinChars.value === 0) {
    void runLoader("");
  }
});

onScopeDispose(() => {
  disposed = true;
  cancelPendingLoad();
});

defineExpose({
  refresh: () => runLoader(query.value),
  options,
});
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
