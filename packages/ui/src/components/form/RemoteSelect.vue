<script setup lang="ts">
/**
 * 远程选择：`USelectMenu` 的远程数据版。
 *
 * <p>把 `search-term` 抽出为本地查询、按 `debounce` 调 `loader(query)`，并用请求序号
 * 丢弃过期响应；本地过滤关闭（`ignore-filter`），选项完全由 `loader` 决定。
 * 不传 `loader` 时退化为普通 `USelectMenu`，直接消费 `items`。
 */
import { computed, onMounted, onScopeDispose, ref, watch } from "vue";
import type { SelectMenuItem } from "@nuxt/ui";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type InputVariant,
  type UIProp,
} from "../../ui";

type RemoteLoader = (query: string) => Promise<unknown[]> | unknown[];

const model = defineModel<unknown>();

const props = withDefaults(
  defineProps<{
    /** 异步加载器：入参为搜索词，返回选项数组。 */
    loader?: RemoteLoader;
    /** 静态选项；不传 `loader` 时使用。 */
    items?: unknown[];
    multiple?: boolean;
    placeholder?: string;
    /** 防抖毫秒数，默认 300。 */
    debounce?: number;
    /** 触发搜索所需的最少字符数，默认 0。 */
    minChars?: number;
    /** 挂载时是否立即加载一次空查询，默认 true。 */
    immediate?: boolean;
    labelKey?: string;
    valueKey?: string;
    /** 选中值比较字段或函数。 */
    by?: string | ((a: unknown, b: unknown) => boolean);
    /** 外部叠加的 loading。 */
    loading?: boolean;
    disabled?: boolean;
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    loader: undefined,
    items: () => [],
    multiple: false,
    placeholder: undefined,
    debounce: 300,
    minChars: 0,
    immediate: true,
    labelKey: "label",
    valueKey: undefined,
    by: undefined,
    loading: false,
    disabled: false,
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
const options = ref<unknown[]>(props.items ?? []);
const internalLoading = ref(false);
const busy = computed(() => props.loading || internalLoading.value);
const resolvedDebounce = computed(() =>
  Number.isFinite(props.debounce) && props.debounce >= 0 ? props.debounce : 300,
);
const resolvedMinChars = computed(() =>
  Number.isFinite(props.minChars) && props.minChars > 0 ? Math.floor(props.minChars) : 0,
);
/** `USelectMenu` 没有 root 槽位，根节点即 `base`，宽度等类名需走 `class` 透传。 */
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
  if (!open || !props.loader || options.value.length > 0) return;
  cancelPendingLoad();
  const search = query.value.length >= resolvedMinChars.value ? query.value : "";
  void runLoader(search);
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
});
</script>

<template>
  <USelectMenu
    v-model="model"
    v-model:search-term="query"
    :items="options as SelectMenuItem[]"
    :multiple="multiple"
    :placeholder="placeholder ?? uiConfig.form.selectPlaceholder"
    :label-key="labelKey"
    :value-key="valueKey"
    :by="by"
    :loading="busy"
    :disabled="disabled"
    :size="size"
    :color="color"
    :variant="variant"
    :ui="resolvedUi"
    :class="props.class"
    ignore-filter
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
