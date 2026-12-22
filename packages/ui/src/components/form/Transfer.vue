<script setup lang="ts">
/**
 * 穿梭框：左右两栏 + 勾选移动，对外用已选值数组双向绑定。
 *
 * <p>适用于角色成员、权限分配等「从待选列表挑选到已选列表」的场景；
 * 支持搜索、全选、禁用条目与自定义高度。
 */
import { computed, ref, watch } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type TransferItem,
  type TransferKey,
  type UIProp,
} from "../../ui";

const model = defineModel<TransferKey[]>({ default: () => [] });

const props = withDefaults(
  defineProps<{
    items: TransferItem[];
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

const keyText = (value: TransferKey): string => String(value);

const selectedSet = computed(() => new Set((model.value ?? []).map(keyText)));

const sourceItems = computed(() =>
  props.items.filter((item) => !selectedSet.value.has(keyText(item.value))),
);

const targetItems = computed(() =>
  (model.value ?? [])
    .map((value) => props.items.find((item) => keyText(item.value) === keyText(value)))
    .filter((item): item is TransferItem => Boolean(item)),
);

function filterItems(items: readonly TransferItem[], query: string): TransferItem[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...items];
  return items.filter((item) =>
    `${item.label} ${item.description ?? ""}`.toLowerCase().includes(needle),
  );
}

const filteredSource = computed(() => filterItems(sourceItems.value, sourceQuery.value));
const filteredTarget = computed(() => filterItems(targetItems.value, targetQuery.value));

/** 已勾选但已不在当前列表中的 key 自动剔除。 */
watch(
  sourceItems,
  (items) => {
    const available = new Set(items.map((item) => keyText(item.value)));
    sourceChecked.value = sourceChecked.value.filter((key) => available.has(key));
  },
  { immediate: true },
);

watch(
  targetItems,
  (items) => {
    const available = new Set(items.map((item) => keyText(item.value)));
    targetChecked.value = targetChecked.value.filter((key) => available.has(key));
  },
  { immediate: true },
);

const sourceSelectable = computed(() => filteredSource.value.filter((item) => !item.disabled));
const targetSelectable = computed(() => filteredTarget.value.filter((item) => !item.disabled));

const sourceAllChecked = computed(
  () =>
    sourceSelectable.value.length > 0 &&
    sourceSelectable.value.every((item) => sourceChecked.value.includes(keyText(item.value))),
);

const targetAllChecked = computed(
  () =>
    targetSelectable.value.length > 0 &&
    targetSelectable.value.every((item) => targetChecked.value.includes(keyText(item.value))),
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

function isChecked(side: "source" | "target", value: TransferKey): boolean {
  const list = side === "source" ? sourceChecked.value : targetChecked.value;
  return list.includes(keyText(value));
}

function toggle(side: "source" | "target", item: TransferItem): void {
  if (props.disabled || item.disabled) return;
  const key = keyText(item.value);
  const list = side === "source" ? sourceChecked : targetChecked;
  list.value = list.value.includes(key)
    ? list.value.filter((entry) => entry !== key)
    : [...list.value, key];
}

function toggleAll(side: "source" | "target"): void {
  if (props.disabled) return;
  if (side === "source") {
    const all = sourceAllChecked.value;
    const keys = sourceSelectable.value.map((item) => keyText(item.value));
    sourceChecked.value = all
      ? sourceChecked.value.filter((key) => !keys.includes(key))
      : Array.from(new Set([...sourceChecked.value, ...keys]));
    return;
  }
  const all = targetAllChecked.value;
  const keys = targetSelectable.value.map((item) => keyText(item.value));
  targetChecked.value = all
    ? targetChecked.value.filter((key) => !keys.includes(key))
    : Array.from(new Set([...targetChecked.value, ...keys]));
}

function commit(next: TransferKey[]): void {
  model.value = next;
  emit("change", next);
}

function moveRight(): void {
  if (!canMoveRight.value) return;
  const moving = sourceItems.value
    .filter((item) => !item.disabled && sourceChecked.value.includes(keyText(item.value)))
    .map((item) => item.value);
  if (!moving.length) return;
  const current = model.value ?? [];
  commit([...current, ...moving]);
  sourceChecked.value = [];
}

function moveLeft(): void {
  if (!canMoveLeft.value) return;
  const removing = new Set(targetChecked.value);
  commit((model.value ?? []).filter((value) => !removing.has(keyText(value))));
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
          >{{ sourceChecked.length }}/{{ sourceItems.length }}</span
        >
      </header>
      <div v-if="searchable" data-slot="search" :class="resolvedUi.search">
        <UInput
          v-model="sourceQuery"
          icon="i-lucide-search"
          size="sm"
          class="w-full"
          :placeholder="uiConfig.transfer.searchPlaceholder"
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
          v-for="item in filteredSource"
          :key="keyText(item.value)"
          data-slot="item"
          :class="[
            resolvedUi.item,
            item.disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          ]"
          role="option"
          :aria-selected="isChecked('source', item.value)"
        >
          <input
            type="checkbox"
            class="mt-0.5 size-3.5 accent-primary"
            :checked="isChecked('source', item.value)"
            :disabled="disabled || item.disabled"
            @change="toggle('source', item)"
          />
          <span class="min-w-0 flex-1">
            <span class="block truncate">{{ item.label }}</span>
            <span v-if="item.description" class="block truncate text-xs text-dimmed">
              {{ item.description }}
            </span>
          </span>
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
          >{{ targetChecked.length }}/{{ targetItems.length }}</span
        >
      </header>
      <div v-if="searchable" data-slot="search" :class="resolvedUi.search">
        <UInput
          v-model="targetQuery"
          icon="i-lucide-search"
          size="sm"
          class="w-full"
          :placeholder="uiConfig.transfer.searchPlaceholder"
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
          v-for="item in filteredTarget"
          :key="keyText(item.value)"
          data-slot="item"
          :class="[
            resolvedUi.item,
            item.disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          ]"
          role="option"
          :aria-selected="isChecked('target', item.value)"
        >
          <input
            type="checkbox"
            class="mt-0.5 size-3.5 accent-primary"
            :checked="isChecked('target', item.value)"
            :disabled="disabled || item.disabled"
            @change="toggle('target', item)"
          />
          <span class="min-w-0 flex-1">
            <span class="block truncate">{{ item.label }}</span>
            <span v-if="item.description" class="block truncate text-xs text-dimmed">
              {{ item.description }}
            </span>
          </span>
        </label>
        <p v-if="!filteredTarget.length" data-slot="empty" :class="resolvedUi.empty">
          {{ uiConfig.transfer.empty }}
        </p>
      </div>
    </section>
  </div>
</template>
