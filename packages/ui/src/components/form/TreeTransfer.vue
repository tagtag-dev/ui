<script setup lang="ts">
/**
 * 树形穿梭：左侧树形待选、右侧已选，支持层级缩进、父子联动与搜索。
 *
 * <p>对外用已选节点 key 数组双向绑定；勾选父节点会同时带上其未禁用的后代，
 * 移动到右侧 / 移回左侧同样按子树生效，适合部门、菜单权限等层级分配场景。
 */
import { computed, ref, watch } from "vue";
import { uiConfig } from "../../config";
import { resolveUi, type ClassValue, type TransferKey, type TreeNode, type UIProp } from "../../ui";
import { flattenTreeNodes, type FlatTreeNode } from "../data/tree";

const model = defineModel<TransferKey[]>({ default: () => [] });

const props = withDefaults(
  defineProps<{
    /** 树形数据源。 */
    items: TreeNode[];
    /** 节点标签字段，默认 `label`。 */
    labelKey?: string;
    /** 自定义节点 key 读取；缺省依次回退 `value` / `key` / `id` / 标签。 */
    getKey?: (node: TreeNode) => TransferKey;
    /** 左右两栏标题，缺省读取 uiConfig。 */
    titles?: [string, string];
    searchable?: boolean;
    disabled?: boolean;
    /** 列表区域高度（CSS 值），默认 `16rem`。 */
    height?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    labelKey: "label",
    getKey: undefined,
    titles: undefined,
    searchable: true,
    disabled: false,
    height: "16rem",
    ui: undefined,
  },
);

const emit = defineEmits<{
  change: [value: TransferKey[]];
}>();

const sourceQuery = ref("");
const targetQuery = ref("");
const sourceChecked = ref<string[]>([]);
const targetChecked = ref<string[]>([]);

function keyOf(node: TreeNode): string {
  if (props.getKey) return String(props.getKey(node));
  const candidate = node.value ?? node.key ?? node.id ?? node[props.labelKey] ?? node.label ?? "";
  return String(candidate);
}

function labelOf(node: TreeNode): string {
  const label = node[props.labelKey] ?? node.label ?? keyOf(node);
  return String(label ?? "");
}

const entries = computed<FlatTreeNode[]>(() => flattenTreeNodes(props.items, keyOf));

const entryMap = computed(() => {
  const map = new Map<string, FlatTreeNode>();
  entries.value.forEach((entry) => map.set(entry.key, entry));
  return map;
});

const childrenByParent = computed(() => {
  const map = new Map<string | null, FlatTreeNode[]>();
  entries.value.forEach((entry) => {
    const siblings = map.get(entry.parentKey) ?? [];
    siblings.push(entry);
    map.set(entry.parentKey, siblings);
  });
  return map;
});

const selectedSet = computed(() => new Set((model.value ?? []).map((value) => String(value))));

const sourceEntries = computed(() =>
  entries.value.filter((entry) => !selectedSet.value.has(entry.key)),
);
const targetEntries = computed(() =>
  entries.value.filter((entry) => selectedSet.value.has(entry.key)),
);

/** 节点自身及全部后代的 key（不限于当前列表）。 */
function subtreeKeys(key: string): string[] {
  const keys = [key];
  const children = childrenByParent.value.get(key) ?? [];
  for (const child of children) keys.push(...subtreeKeys(child.key));
  return keys;
}

/** 过滤掉禁用节点后的可操作 key 列表。 */
function selectableSubtree(key: string): string[] {
  return subtreeKeys(key).filter((entryKey) => {
    const entry = entryMap.value.get(entryKey);
    return entry ? !entry.node.disabled : false;
  });
}

function filterEntries(list: FlatTreeNode[], query: string): FlatTreeNode[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return list;
  const matched = new Set<string>();
  for (const entry of list) {
    if (labelOf(entry.node).toLowerCase().includes(needle)) matched.add(entry.key);
  }
  const directMatches = Array.from(matched);
  for (const key of directMatches) {
    let current = entryMap.value.get(key);
    while (current?.parentKey) {
      matched.add(current.parentKey);
      current = entryMap.value.get(current.parentKey);
    }
  }
  for (const key of directMatches) {
    for (const child of childrenByParent.value.get(key) ?? []) {
      for (const childKey of subtreeKeys(child.key)) matched.add(childKey);
    }
  }
  return list.filter((entry) => matched.has(entry.key));
}

const filteredSource = computed(() => filterEntries(sourceEntries.value, sourceQuery.value));
const filteredTarget = computed(() => filterEntries(targetEntries.value, targetQuery.value));

watch(
  sourceEntries,
  (items) => {
    const available = new Set(items.map((entry) => entry.key));
    sourceChecked.value = sourceChecked.value.filter((key) => available.has(key));
  },
  { immediate: true },
);

watch(
  targetEntries,
  (items) => {
    const available = new Set(items.map((entry) => entry.key));
    targetChecked.value = targetChecked.value.filter((key) => available.has(key));
  },
  { immediate: true },
);

const sourceSelectable = computed(() =>
  filteredSource.value.filter((entry) => !entry.node.disabled),
);
const targetSelectable = computed(() =>
  filteredTarget.value.filter((entry) => !entry.node.disabled),
);

const sourceAllChecked = computed(
  () =>
    sourceSelectable.value.length > 0 &&
    sourceSelectable.value.every((entry) => sourceChecked.value.includes(entry.key)),
);
const targetAllChecked = computed(
  () =>
    targetSelectable.value.length > 0 &&
    targetSelectable.value.every((entry) => targetChecked.value.includes(entry.key)),
);

const canMoveRight = computed(() => !props.disabled && sourceChecked.value.length > 0);
const canMoveLeft = computed(() => !props.disabled && targetChecked.value.length > 0);

const leftTitle = computed(() => props.titles?.[0] ?? uiConfig.transfer.sourceTitle);
const rightTitle = computed(() => props.titles?.[1] ?? uiConfig.transfer.targetTitle);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "flex items-stretch gap-3",
      panel: "flex min-w-0 flex-1 flex-col rounded-lg border border-default bg-default",
      header:
        "flex items-center justify-between gap-2 border-b border-default px-3 py-2 text-xs font-medium text-highlighted",
      search: "border-b border-default p-2",
      list: "flex flex-col gap-0.5 overflow-y-auto p-1.5",
      item: "flex items-start gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-elevated",
      empty: "px-3 py-6 text-center text-xs text-dimmed",
      actions: "flex shrink-0 flex-col items-center justify-center gap-2",
    },
    props.ui,
    props.class,
  ),
);

function isChecked(side: "source" | "target", key: string): boolean {
  const list = side === "source" ? sourceChecked.value : targetChecked.value;
  return list.includes(key);
}

function toggle(side: "source" | "target", entry: FlatTreeNode): void {
  if (props.disabled || entry.node.disabled) return;
  const keys = selectableSubtree(entry.key);
  const list = side === "source" ? sourceChecked : targetChecked;
  const allChecked = keys.every((key) => list.value.includes(key));
  list.value = allChecked
    ? list.value.filter((key) => !keys.includes(key))
    : Array.from(new Set([...list.value, ...keys]));
}

function toggleAll(side: "source" | "target"): void {
  if (props.disabled) return;
  const entriesForSide = side === "source" ? sourceSelectable.value : targetSelectable.value;
  const keys = entriesForSide.map((entry) => entry.key);
  const list = side === "source" ? sourceChecked : targetChecked;
  const allChecked = side === "source" ? sourceAllChecked.value : targetAllChecked.value;
  list.value = allChecked
    ? list.value.filter((key) => !keys.includes(key))
    : Array.from(new Set([...list.value, ...keys]));
}

function commit(next: TransferKey[]): void {
  model.value = next;
  emit("change", next);
}

function moveRight(): void {
  if (!canMoveRight.value) return;
  const moving = new Set<string>();
  for (const key of sourceChecked.value) {
    for (const entryKey of selectableSubtree(key)) moving.add(entryKey);
  }
  if (!moving.size) return;
  const current = (model.value ?? []).map((value) => String(value));
  const additions = entries.value
    .filter((entry) => moving.has(entry.key) && !current.includes(entry.key))
    .map((entry) => entry.key as TransferKey);
  commit([...(model.value ?? []), ...additions]);
  sourceChecked.value = [];
}

function moveLeft(): void {
  if (!canMoveLeft.value) return;
  const removing = new Set<string>();
  for (const key of targetChecked.value) {
    for (const entryKey of subtreeKeys(key)) removing.add(entryKey);
  }
  commit((model.value ?? []).filter((value) => !removing.has(String(value))));
  targetChecked.value = [];
}
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <section data-slot="panel" data-side="source" :class="resolvedUi.panel">
      <header data-slot="header" :class="resolvedUi.header">
        <span class="flex items-center gap-1.5">
          <input
            type="checkbox"
            class="size-3.5 accent-primary"
            :checked="sourceAllChecked"
            :disabled="disabled || !sourceSelectable.length"
            :aria-label="leftTitle"
            @change="toggleAll('source')"
          />
          <span>{{ leftTitle }}</span>
        </span>
        <span class="text-dimmed tabular-nums"
          >{{ sourceChecked.length }}/{{ sourceEntries.length }}</span
        >
      </header>
      <div v-if="searchable" data-slot="search" :class="resolvedUi.search">
        <UInput
          v-model="sourceQuery"
          icon="i-lucide-search"
          size="sm"
          class="w-full"
          :placeholder="uiConfig.tree.searchPlaceholder"
          :aria-label="leftTitle"
        />
      </div>
      <div
        data-slot="list"
        :class="resolvedUi.list"
        :style="{ height }"
        role="listbox"
        aria-multiselectable="true"
        :aria-label="leftTitle"
      >
        <label
          v-for="entry in filteredSource"
          :key="entry.key"
          data-slot="item"
          :data-key="entry.key"
          :data-depth="entry.depth"
          :class="[
            resolvedUi.item,
            entry.node.disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          ]"
          :style="{ paddingLeft: `${entry.depth * 16 + 8}px` }"
          role="option"
          :aria-selected="isChecked('source', entry.key)"
        >
          <input
            type="checkbox"
            class="mt-0.5 size-3.5 accent-primary"
            :checked="isChecked('source', entry.key)"
            :disabled="disabled || entry.node.disabled"
            @change="toggle('source', entry)"
          />
          <span class="min-w-0 flex-1 truncate">{{ labelOf(entry.node) }}</span>
        </label>
        <p v-if="!filteredSource.length" data-slot="empty" :class="resolvedUi.empty">
          {{ uiConfig.transfer.empty }}
        </p>
      </div>
    </section>

    <div data-slot="actions" :class="resolvedUi.actions">
      <UButton
        icon="i-lucide-arrow-right"
        color="primary"
        variant="soft"
        size="sm"
        :disabled="!canMoveRight"
        :aria-label="uiConfig.transfer.moveRight"
        :title="uiConfig.transfer.moveRight"
        data-action="move-right"
        @click="moveRight"
      />
      <UButton
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="soft"
        size="sm"
        :disabled="!canMoveLeft"
        :aria-label="uiConfig.transfer.moveLeft"
        :title="uiConfig.transfer.moveLeft"
        data-action="move-left"
        @click="moveLeft"
      />
    </div>

    <section data-slot="panel" data-side="target" :class="resolvedUi.panel">
      <header data-slot="header" :class="resolvedUi.header">
        <span class="flex items-center gap-1.5">
          <input
            type="checkbox"
            class="size-3.5 accent-primary"
            :checked="targetAllChecked"
            :disabled="disabled || !targetSelectable.length"
            :aria-label="rightTitle"
            @change="toggleAll('target')"
          />
          <span>{{ rightTitle }}</span>
        </span>
        <span class="text-dimmed tabular-nums"
          >{{ targetChecked.length }}/{{ targetEntries.length }}</span
        >
      </header>
      <div v-if="searchable" data-slot="search" :class="resolvedUi.search">
        <UInput
          v-model="targetQuery"
          icon="i-lucide-search"
          size="sm"
          class="w-full"
          :placeholder="uiConfig.tree.searchPlaceholder"
          :aria-label="rightTitle"
        />
      </div>
      <div
        data-slot="list"
        :class="resolvedUi.list"
        :style="{ height }"
        role="listbox"
        aria-multiselectable="true"
        :aria-label="rightTitle"
      >
        <label
          v-for="entry in filteredTarget"
          :key="entry.key"
          data-slot="item"
          :data-key="entry.key"
          :data-depth="entry.depth"
          :class="[
            resolvedUi.item,
            entry.node.disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          ]"
          :style="{ paddingLeft: `${entry.depth * 16 + 8}px` }"
          role="option"
          :aria-selected="isChecked('target', entry.key)"
        >
          <input
            type="checkbox"
            class="mt-0.5 size-3.5 accent-primary"
            :checked="isChecked('target', entry.key)"
            :disabled="disabled || entry.node.disabled"
            @change="toggle('target', entry)"
          />
          <span class="min-w-0 flex-1 truncate">{{ labelOf(entry.node) }}</span>
        </label>
        <p v-if="!filteredTarget.length" data-slot="empty" :class="resolvedUi.empty">
          {{ uiConfig.transfer.empty }}
        </p>
      </div>
    </section>
  </div>
</template>
