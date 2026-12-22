<script setup lang="ts">
/**
 * 树形选择：`UPopover` + `Tree` 的组合，支持搜索、多选与清空。
 *
 * <p>用于部门、菜单、分类等层级数据；对外只暴露选中的 key（单选为标量，多选为数组），
 * 触发区展示选中节点的标签。
 */
import { computed, ref } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type TreeNode,
  type UIProp,
} from "../../ui";
import Tree from "../data/Tree.vue";
import { findTreeNode, type TreeKeyGetter } from "../data/tree";

const model = defineModel<unknown>();

const props = withDefaults(
  defineProps<{
    items: TreeNode[];
    labelKey?: string;
    getKey?: (item: TreeNode) => string;
    placeholder?: string;
    multiple?: boolean;
    /** 勾选框展示，并自动启用多选。 */
    checkable?: boolean;
    searchable?: boolean;
    clearable?: boolean;
    disabled?: boolean;
    size?: ControlSize;
    color?: ControlColor;
    emptyText?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    labelKey: "label",
    getKey: undefined,
    placeholder: undefined,
    multiple: false,
    checkable: false,
    searchable: true,
    clearable: true,
    disabled: false,
    size: "md",
    color: "primary",
    emptyText: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  change: [value: unknown];
  clear: [];
}>();

const open = ref(false);

const keyOf = computed<TreeKeyGetter>(() => {
  if (props.getKey) return props.getKey;
  return (item) => {
    const raw = item.key ?? item.value ?? item.id ?? item[props.labelKey];
    return raw === undefined || raw === null ? "" : String(raw);
  };
});

const labelOf = computed(() => (item: TreeNode) => {
  const raw = item[props.labelKey];
  return raw === undefined || raw === null ? "" : String(raw);
});

const isMultiple = computed(() => props.multiple || props.checkable);

const selectedKeys = computed<string[]>(() => {
  if (Array.isArray(model.value)) return model.value.map((value) => String(value));
  if (model.value === undefined || model.value === null || model.value === "") return [];
  return [String(model.value)];
});

const selectedLabels = computed(() =>
  selectedKeys.value
    .map((key) => {
      const node = findTreeNode(props.items, key, keyOf.value);
      return node ? labelOf.value(node) : "";
    })
    .filter(Boolean),
);

const displayText = computed(() => selectedLabels.value.join(uiConfig.common.listSeparator));
const showClear = computed(
  () => props.clearable && !props.disabled && selectedKeys.value.length > 0,
);

const triggerSize = computed(() => {
  if (props.size === "sm") return "h-8 px-2.5 text-xs";
  if (props.size === "lg") return "h-10 px-3.5 text-sm";
  return "h-9 px-3 text-sm";
});

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "relative",
      trigger:
        "flex w-full items-center justify-between gap-2 rounded-md border border-default bg-default text-left text-highlighted outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60",
      value: "min-w-0 flex-1 truncate",
      placeholder: "min-w-0 flex-1 truncate text-dimmed",
      actions: "flex shrink-0 items-center gap-1",
      content: "w-64 p-2",
    },
    props.ui,
    props.class,
  ),
);

function handleUpdate(value: unknown): void {
  if (props.disabled) return;
  const next = isMultiple.value ? (Array.isArray(value) ? value : []) : (value ?? "");
  model.value = next;
  emit("change", next);
  if (!isMultiple.value) open.value = false;
}

function handleClear(): void {
  if (!showClear.value) return;
  const next = isMultiple.value ? [] : "";
  model.value = next;
  emit("change", next);
  emit("clear");
}
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <UPopover v-model:open="open" :disabled="disabled">
      <button
        type="button"
        role="combobox"
        data-slot="trigger"
        :aria-expanded="open"
        :aria-label="placeholder ?? uiConfig.form.selectPlaceholder"
        :disabled="disabled"
        :class="[resolvedUi.trigger, triggerSize, showClear ? 'pe-9' : undefined]"
      >
        <span v-if="displayText" data-slot="value" :class="resolvedUi.value">
          {{ displayText }}
        </span>
        <span v-else data-slot="placeholder" :class="resolvedUi.placeholder">
          {{ placeholder ?? uiConfig.form.selectPlaceholder }}
        </span>
        <UIcon
          name="i-lucide-chevron-down"
          class="size-4 shrink-0 text-dimmed transition-transform"
          :class="open ? 'rotate-180' : undefined"
          aria-hidden="true"
        />
      </button>

      <template #content>
        <div data-slot="content" :class="resolvedUi.content">
          <Tree
            :items="items"
            :model-value="model"
            :multiple="isMultiple"
            :checkable="checkable"
            :searchable="searchable"
            :label-key="labelKey"
            :get-key="getKey ?? keyOf"
            :size="size"
            :color="color"
            :disabled="disabled"
            @update:model-value="handleUpdate"
          />
          <p v-if="!items.length" data-slot="empty" class="py-4 text-center text-xs text-dimmed">
            {{ emptyText ?? uiConfig.tree.empty }}
          </p>
        </div>
      </template>
    </UPopover>

    <UButton
      v-if="showClear"
      icon="i-lucide-x"
      color="neutral"
      variant="ghost"
      size="xs"
      class="absolute top-1/2 right-2 -translate-y-1/2"
      :aria-label="uiConfig.common.clear"
      :title="uiConfig.common.clear"
      data-slot="clear"
      @click.stop="handleClear"
    />
  </div>
</template>
