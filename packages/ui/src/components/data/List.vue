<script setup lang="ts">
/**
 * 通用列表：数据驱动 + 插槽自定义 + 三态 + 轻量单选/多选。
 *
 * <p>列表只负责结构、选择与反馈状态，不绑定请求或业务数据类型；
 * 大数据量场景改用 `VirtualList`。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { uiConfig } from "../../config";
import { resolveListKey, selectionKeys, type ListKey } from "./list";

const model = defineModel<unknown>();

const props = withDefaults(
  defineProps<{
    items: readonly unknown[];
    /** 列表项主键：字段路径或函数；缺省用索引。 */
    itemKey?: ListKey;
    title?: string;
    description?: string;
    loading?: boolean;
    loadingText?: string;
    loadingRows?: number;
    error?: string | Error | boolean | null;
    errorText?: string;
    retryable?: boolean;
    retryText?: string;
    emptyText?: string;
    emptyDescription?: string;
    emptyIcon?: string;
    bordered?: boolean;
    divided?: boolean;
    dense?: boolean;
    selectable?: boolean;
    multiple?: boolean;
    disabled?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    itemKey: undefined,
    title: undefined,
    description: undefined,
    loading: false,
    loadingText: undefined,
    loadingRows: 3,
    error: null,
    errorText: undefined,
    retryable: true,
    retryText: undefined,
    emptyText: undefined,
    emptyDescription: undefined,
    emptyIcon: "i-lucide-inbox",
    bordered: true,
    divided: true,
    dense: false,
    selectable: false,
    multiple: false,
    disabled: false,
    ui: undefined,
  },
);

const emit = defineEmits<{
  select: [item: unknown, index: number];
  retry: [];
}>();

defineSlots<{
  /** 列表项内容，作用域含 item / index / selected / toggle。 */
  default?: (props: {
    item: unknown;
    index: number;
    selected: boolean;
    toggle: () => void;
  }) => unknown;
  /** 列表头部整体替换。 */
  header?: (props: { total: number }) => unknown;
  /** 头部右侧操作区。 */
  actions?: (props: { total: number }) => unknown;
  /** 加载态替换。 */
  loading?: (props: { rows: number }) => unknown;
  /** 错误态替换。 */
  error?: (props: {
    message: string;
    error: string | Error | boolean | null | undefined;
    retry: () => void;
  }) => unknown;
  /** 空态替换。 */
  empty?: () => unknown;
  /** 列表底部。 */
  footer?: (props: { total: number }) => unknown;
}>();

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        "overflow-hidden rounded-lg bg-default",
        props.bordered ? "border border-default" : "",
      ],
      header: "border-b border-default px-4 py-3",
      list: "divide-y divide-default",
      item: [
        "flex items-center gap-3 px-4 text-sm text-default outline-none transition-colors",
        props.dense ? "py-2" : "py-3",
        props.selectable && !props.disabled
          ? "cursor-pointer hover:bg-elevated focus-visible:bg-elevated focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/30"
          : "",
        props.disabled ? "cursor-not-allowed opacity-60" : "",
      ],
      loading: "divide-y divide-default",
      error: "flex flex-col items-center gap-3 px-4 py-10 text-center",
      empty: "flex flex-col items-center gap-1.5 px-4 py-10 text-center",
      footer: "border-t border-default px-4 py-3 text-xs text-muted",
    },
    props.ui,
    props.class,
  ),
);

const selectedKeys = computed(() => selectionKeys(model.value, props.multiple));

const errorMessage = computed(() => {
  if (!props.error) return "";
  if (typeof props.error === "string") return props.error;
  if (props.error instanceof Error) return props.error.message || uiConfig.list.error;
  return uiConfig.list.error;
});

const errorVisible = computed(() => Boolean(props.error));

const resolvedLoadingRows = computed(() => {
  const rows = props.loadingRows;
  if (!Number.isFinite(rows)) return 3;
  if (rows <= 0) return 0;
  return Math.min(200, Math.floor(rows));
});

function keyAt(item: unknown, index: number): string | number {
  return resolveListKey(item, index, props.itemKey);
}

function isSelected(item: unknown, index: number): boolean {
  return selectedKeys.value.includes(keyAt(item, index));
}

function setSelected(item: unknown, index: number): void {
  if (!props.selectable || props.disabled) return;
  const key = keyAt(item, index);
  if (props.multiple) {
    const next = [...selectedKeys.value];
    const position = next.indexOf(key);
    if (position >= 0) next.splice(position, 1);
    else next.push(key);
    model.value = next;
  } else {
    model.value = key;
  }
  emit("select", item, index);
}

function handleItemClick(item: unknown, index: number): void {
  setSelected(item, index);
}

function itemClass(item: unknown, index: number): ClassValue {
  return [resolvedUi.value.item, isSelected(item, index) ? "bg-primary/5" : ""];
}
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <header
      v-if="title || description || $slots.header || $slots.actions"
      data-slot="header"
      :class="resolvedUi.header"
    >
      <slot name="header" :total="items.length">
        <div class="flex items-start justify-between gap-3">
          <div v-if="title || description" class="min-w-0">
            <p v-if="title" class="truncate text-sm font-medium text-highlighted">{{ title }}</p>
            <p v-if="description" class="mt-0.5 text-xs text-muted">{{ description }}</p>
          </div>
          <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2">
            <slot name="actions" :total="items.length" />
          </div>
        </div>
      </slot>
    </header>

    <div v-if="loading" data-slot="loading" role="status" :class="resolvedUi.loading">
      <slot name="loading" :rows="resolvedLoadingRows">
        <p v-if="loadingText" class="px-4 py-3 text-xs text-muted">{{ loadingText }}</p>
        <div
          v-for="row in resolvedLoadingRows"
          :key="row"
          class="flex items-center gap-3 px-4"
          :class="dense ? 'py-2' : 'py-3'"
        >
          <div class="size-8 shrink-0 animate-pulse rounded-full bg-elevated" />
          <div class="flex-1 space-y-1.5">
            <div class="h-3 w-1/3 animate-pulse rounded bg-elevated" />
            <div class="h-2.5 w-1/2 animate-pulse rounded bg-elevated" />
          </div>
        </div>
      </slot>
    </div>

    <div v-else-if="errorVisible" data-slot="error" role="alert" :class="resolvedUi.error">
      <slot name="error" :message="errorMessage" :error="error" :retry="() => emit('retry')">
        <span class="grid size-10 place-items-center rounded-full bg-error/10 text-error">
          <UIcon name="i-lucide-triangle-alert" class="size-5" />
        </span>
        <p class="text-sm text-highlighted">{{ errorText ?? errorMessage }}</p>
        <UButton
          v-if="retryable"
          size="xs"
          color="neutral"
          variant="soft"
          :label="retryText ?? uiConfig.list.retry"
          @click="emit('retry')"
        />
      </slot>
    </div>

    <div v-else-if="!items.length" data-slot="empty" :class="resolvedUi.empty">
      <slot name="empty">
        <span class="grid size-10 place-items-center rounded-full bg-elevated text-muted">
          <UIcon :name="emptyIcon" class="size-5" />
        </span>
        <p class="text-sm font-medium text-highlighted">{{ emptyText ?? uiConfig.list.empty }}</p>
        <p class="max-w-xs text-xs text-muted">
          {{ emptyDescription ?? uiConfig.list.emptyDescription }}
        </p>
      </slot>
    </div>

    <ul v-else data-slot="list" :class="resolvedUi.list">
      <li
        v-for="(item, index) in items"
        :key="keyAt(item, index)"
        data-slot="item"
        :role="selectable ? 'option' : undefined"
        :aria-selected="selectable ? isSelected(item, index) : undefined"
        :aria-disabled="selectable && disabled ? 'true' : undefined"
        :tabindex="selectable && !disabled ? 0 : undefined"
        :class="itemClass(item, index)"
        @click="handleItemClick(item, index)"
        @keydown.enter.prevent="handleItemClick(item, index)"
        @keydown.space.prevent="handleItemClick(item, index)"
      >
        <slot
          :item="item"
          :index="index"
          :selected="isSelected(item, index)"
          :toggle="() => handleItemClick(item, index)"
        />
      </li>
    </ul>

    <footer v-if="$slots.footer" data-slot="footer" :class="resolvedUi.footer">
      <slot name="footer" :total="items.length" />
    </footer>
  </div>
</template>
