<script setup lang="ts">
/**
 * 树形选择：`UTree` 的增强封装。
 *
 * <p>在保留原语多选、级联与键盘交互的基础上，补齐搜索过滤、勾选框展示与异步加载：
 * 传入 `searchable` 显示搜索框并自动展开命中分支；`checkable` 渲染勾选框并启用多选；
 * 传入 `loadData` 后，标记 `lazy: true`（或 `leaf: false`）的节点展开时按需加载子节点。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type TreeDropEvent,
  type TreeDropPosition,
  type TreeNode,
  type UIProp,
} from "../../ui";
import { uiConfig } from "../../config";
import { containsTreeNode, moveTreeNode } from "./tree";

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
    /** 显示搜索框，按 `labelKey` 过滤节点并自动展开命中分支。 */
    searchable?: boolean;
    searchPlaceholder?: string;
    /** 勾选框展示，并自动启用多选。 */
    checkable?: boolean;
    /** 异步加载子节点；节点需标记 `lazy: true` 或 `leaf: false`。 */
    loadData?: (item: TreeNode) => Promise<TreeNode[]>;
    /** 开启节点拖拽排序：拖拽节点可放到目标前、内、后，拖放后抛 `drop` 与 `reorder`。 */
    draggable?: boolean;
    /** 落点守卫：返回 false 禁止该次放置。 */
    canDrop?: (event: { item: TreeNode; target: TreeNode; position: TreeDropPosition }) => boolean;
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
    searchable: false,
    searchPlaceholder: undefined,
    checkable: false,
    loadData: undefined,
    draggable: false,
    canDrop: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  search: [query: string];
  load: [item: TreeNode, children: TreeNode[]];
  "load-error": [item: TreeNode, error: unknown];
  "drag-start": [item: TreeNode];
  "drag-over": [item: TreeNode, position: TreeDropPosition];
  "drag-end": [];
  drop: [event: TreeDropEvent];
  reorder: [items: TreeNode[]];
}>();

const query = ref("");
const keyword = computed(() => query.value.trim().toLowerCase());
watch(keyword, (value) => emit("search", value));

const resolvedUi = computed(() => resolveUi({}, props.ui, props.class));

const loadedChildren = reactive<Record<string, TreeNode[]>>({});
const loadingKeys = reactive(new Set<string>());

function labelOf(item: TreeNode): string {
  const raw = props.labelKey.split(".").reduce<unknown>((current, part) => {
    if (current && typeof current === "object") {
      return (current as Record<string, unknown>)[part];
    }
    return undefined;
  }, item);
  return raw === undefined || raw === null ? "" : String(raw);
}

function keyOf(item: TreeNode): string {
  return props.getKey?.(item) || labelOf(item);
}

function isLazy(item: TreeNode): boolean {
  if (!props.loadData) return false;
  const key = keyOf(item);
  if (loadedChildren[key] !== undefined) return false;
  if (item.children?.length) return false;
  return (
    item.lazy === true || item.leaf === false || item.isLeaf === false || item.hasChildren === true
  );
}

function mergeLoaded(nodes: TreeNode[]): TreeNode[] {
  return nodes.map((item) => {
    const key = keyOf(item);
    const children = loadedChildren[key] ?? item.children;
    return children ? { ...item, children: mergeLoaded(children) } : item;
  });
}

function placeholderItem(): TreeNode {
  const placeholder: TreeNode = { disabled: true };
  const parts = props.labelKey.split(".");
  let cursor = placeholder as Record<string, unknown>;
  parts.forEach((part, index) => {
    if (index === parts.length - 1) {
      cursor[part] = uiConfig.tree.loading;
      return;
    }
    const next: Record<string, unknown> = {};
    cursor[part] = next;
    cursor = next;
  });
  return placeholder;
}

function filterNodes(nodes: TreeNode[], needle: string): TreeNode[] {
  const result: TreeNode[] = [];
  for (const item of nodes) {
    if (labelOf(item).toLowerCase().includes(needle)) {
      result.push(item);
      continue;
    }
    const children = item.children ? filterNodes(item.children, needle) : [];
    if (children.length) result.push({ ...item, children });
  }
  return result;
}

function renderNodes(nodes: TreeNode[]): TreeNode[] {
  return nodes.map((item) => {
    if (item.children?.length) return { ...item, children: renderNodes(item.children) };
    if (isLazy(item)) return { ...item, children: [placeholderItem()] };
    return item;
  });
}

const baseItems = computed(() => mergeLoaded(props.items));
const filteredItems = computed(() =>
  keyword.value ? filterNodes(baseItems.value, keyword.value) : baseItems.value,
);
const displayItems = computed(() => renderNodes(filteredItems.value));

function collectBranchKeys(nodes: TreeNode[]): string[] {
  const keys: string[] = [];
  for (const item of nodes) {
    if (!item.children?.length) continue;
    keys.push(keyOf(item));
    keys.push(...collectBranchKeys(item.children));
  }
  return keys;
}

const searchExpanded = computed(() => collectBranchKeys(filteredItems.value));
const currentExpanded = computed(() => (keyword.value ? searchExpanded.value : expanded.value));

function handleExpandedUpdate(value: unknown[]): void {
  if (!keyword.value) expanded.value = value;
}

let loadEpoch = 0;
let disposed = false;

function loadExpandedLazy(): void {
  if (disposed || !props.loadData || !currentExpanded.value?.length) return;
  const openKeys = new Set<unknown>(currentExpanded.value);
  for (const item of findLazyNodes(baseItems.value, openKeys)) {
    void loadNode(item);
  }
}

watch(
  () => props.loadData,
  () => {
    loadEpoch += 1;
    loadingKeys.clear();
    for (const key of Object.keys(loadedChildren)) delete loadedChildren[key];
    void nextTick(loadExpandedLazy);
  },
);

async function loadNode(item: TreeNode): Promise<void> {
  if (disposed || !props.loadData) return;
  const key = keyOf(item);
  if (loadingKeys.has(key) || loadedChildren[key] !== undefined) return;
  const epoch = loadEpoch;
  loadingKeys.add(key);
  try {
    const children = await props.loadData(item);
    // 加载期间数据源已切换或组件已卸载：丢弃过期结果
    if (disposed || epoch !== loadEpoch) return;
    const list = Array.isArray(children) ? children : [];
    loadedChildren[key] = list;
    emit("load", item, list);
  } catch (error) {
    if (!disposed && epoch === loadEpoch) emit("load-error", item, error);
  } finally {
    if (epoch === loadEpoch) loadingKeys.delete(key);
  }
}

function findLazyNodes(nodes: TreeNode[], openKeys: Set<unknown>): TreeNode[] {
  const result: TreeNode[] = [];
  for (const item of nodes) {
    if (openKeys.has(keyOf(item)) && isLazy(item)) result.push(item);
    if (item.children?.length) result.push(...findLazyNodes(item.children, openKeys));
  }
  return result;
}

watch(currentExpanded, loadExpandedLazy, { immediate: true });

const root = ref<HTMLElement | null>(null);

interface VisibleNode {
  item: TreeNode;
  el: HTMLElement;
}

interface DropOverlay {
  top: number;
  left: number;
  width: number;
  height: number;
  inside: boolean;
}

const dropOverlay = ref<DropOverlay | null>(null);
let dragItem: TreeNode | undefined;
let dragElement: HTMLElement | undefined;
let dragActive = false;
let dropTarget: { item: TreeNode; el: HTMLElement; position: TreeDropPosition } | undefined;
let hoverSignature = "";

const dropOverlayStyle = computed(() => {
  const overlay = dropOverlay.value;
  if (!overlay) return undefined;
  return {
    top: `${overlay.top}px`,
    left: `${overlay.left}px`,
    width: `${overlay.width}px`,
    height: `${overlay.height}px`,
  };
});

function treeItemElements(): HTMLElement[] {
  if (!root.value) return [];
  return Array.from(root.value.querySelectorAll<HTMLElement>('[role="treeitem"]'));
}

function visibleNodes(): VisibleNode[] {
  const elements = treeItemElements();
  const result: VisibleNode[] = [];

  // 收集当前展示树内的节点索引，用于按数据键映射 DOM，避免虚拟化只渲染部分行时按文档顺序错配。
  const byKey = new Map<string, TreeNode>();
  const byLabel = new Map<string, TreeNode[]>();
  const collect = (nodes: readonly TreeNode[]) => {
    for (const item of nodes) {
      const key = keyOf(item);
      if (!byKey.has(key)) byKey.set(key, item);
      const label = labelOf(item);
      const bucket = byLabel.get(label);
      if (bucket) bucket.push(item);
      else byLabel.set(label, [item]);
      if (item.children?.length) collect(item.children);
    }
  };
  collect(displayItems.value);

  const unmatched: HTMLElement[] = [];
  for (const el of elements) {
    const key = el.querySelector<HTMLElement>("[data-tree-key]")?.dataset.treeKey;
    const item = key === undefined ? undefined : byKey.get(key);
    if (item) result.push({ item, el });
    else unmatched.push(el);
  }

  // 自定义节点 slot 未带数据键时，按唯一标签文本回退匹配，仍匹配不到则跳过。
  if (unmatched.length) {
    const used = new Set(result.map((entry) => keyOf(entry.item)));
    for (const el of unmatched) {
      const text = (el.querySelector('[data-slot="linkLabel"]')?.textContent ?? "").trim();
      const candidates = (byLabel.get(text) ?? []).filter((item) => !used.has(keyOf(item)));
      if (candidates.length !== 1) continue;
      used.add(keyOf(candidates[0]));
      result.push({ item: candidates[0], el });
    }
  }
  return result;
}

function nodeFromEvent(event: Event): VisibleNode | undefined {
  const target = event.target;
  if (!(target instanceof Element)) return undefined;
  const treeitem = target.closest<HTMLElement>('[role="treeitem"]');
  if (!treeitem || !root.value?.contains(treeitem)) return undefined;
  return visibleNodes().find((entry) => entry.el === treeitem);
}

function syncDraggable(): void {
  if (!root.value) return;
  if (!props.draggable || props.disabled) {
    for (const el of treeItemElements()) {
      el.removeAttribute("draggable");
      el.classList.remove("cursor-grab");
    }
    return;
  }
  for (const { item, el } of visibleNodes()) {
    const enabled = !item.disabled;
    if (enabled) el.setAttribute("draggable", "true");
    else el.removeAttribute("draggable");
    el.classList.toggle("cursor-grab", enabled);
  }
}

function scheduleDraggableSync(): void {
  void nextTick(syncDraggable);
}

function clearDropTarget(): void {
  dropTarget = undefined;
  dropOverlay.value = null;
  hoverSignature = "";
}

function finishDrag(emitEnd: boolean): void {
  dragElement?.removeAttribute("data-dragging");
  dragElement = undefined;
  dragItem = undefined;
  dragActive = false;
  clearDropTarget();
  if (emitEnd) emit("drag-end");
}

function positionFromEvent(event: DragEvent, el: HTMLElement): TreeDropPosition {
  const rect = el.getBoundingClientRect();
  const ratio = rect.height > 0 ? (event.clientY - rect.top) / rect.height : 0.5;
  if (ratio < 0.3) return "before";
  if (ratio > 0.7) return "after";
  return "inside";
}

function resolveDropTarget(event: DragEvent, entry: VisibleNode): TreeDropPosition | undefined {
  if (!dragItem) return undefined;
  if (entry.item.disabled) return undefined;
  const targetKey = keyOf(entry.item);
  if (targetKey === keyOf(dragItem)) return undefined;
  if (containsTreeNode(dragItem, targetKey, keyOf)) return undefined;
  const position = positionFromEvent(event, entry.el);
  if (props.canDrop && !props.canDrop({ item: dragItem, target: entry.item, position })) {
    return undefined;
  }
  return position;
}

function updateDropOverlay(el: HTMLElement, position: TreeDropPosition): void {
  if (!root.value) return;
  const targetRect = el.getBoundingClientRect();
  const hostRect = root.value.getBoundingClientRect();
  if (!targetRect.width && !targetRect.height) {
    dropOverlay.value = null;
    return;
  }
  if (position === "inside") {
    dropOverlay.value = {
      top: targetRect.top - hostRect.top,
      left: targetRect.left - hostRect.left,
      width: targetRect.width,
      height: targetRect.height,
      inside: true,
    };
    return;
  }
  dropOverlay.value = {
    top: (position === "before" ? targetRect.top : targetRect.bottom) - hostRect.top - 1,
    left: targetRect.left - hostRect.left,
    width: targetRect.width,
    height: 2,
    inside: false,
  };
}

function handleDragStart(event: DragEvent): void {
  if (!props.draggable || props.disabled) return;
  const entry = nodeFromEvent(event);
  if (!entry || entry.item.disabled) {
    event.preventDefault();
    return;
  }
  dragActive = true;
  dragItem = entry.item;
  dragElement = entry.el;
  entry.el.setAttribute("data-dragging", "true");
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", keyOf(entry.item));
  }
  emit("drag-start", entry.item);
}

function handleDragOver(event: DragEvent): void {
  if (!dragActive || !dragItem) return;
  const entry = nodeFromEvent(event);
  if (!entry) {
    clearDropTarget();
    return;
  }
  const position = resolveDropTarget(event, entry);
  if (!position) {
    clearDropTarget();
    return;
  }
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  dropTarget = { item: entry.item, el: entry.el, position };
  updateDropOverlay(entry.el, position);
  const signature = `${keyOf(entry.item)}:${position}`;
  if (signature !== hoverSignature) {
    hoverSignature = signature;
    emit("drag-over", entry.item, position);
  }
}

function handleDragLeave(event: DragEvent): void {
  const next = event.relatedTarget;
  if (next instanceof Node && root.value?.contains(next)) return;
  clearDropTarget();
}

function handleDrop(event: DragEvent): void {
  if (!dragActive || !dragItem || !dropTarget) return;
  const entry = nodeFromEvent(event);
  let targetItem = dropTarget.item;
  let position = dropTarget.position;
  if (entry) {
    const resolved = resolveDropTarget(event, entry);
    if (!resolved) {
      finishDrag(true);
      return;
    }
    targetItem = entry.item;
    position = resolved;
  }
  event.preventDefault();
  const current = baseItems.value;
  const dragged = dragItem;
  const next = moveTreeNode(current, keyOf(dragged), keyOf(targetItem), position, keyOf);
  const detail: TreeDropEvent = { item: dragged, target: targetItem, position, items: next };
  finishDrag(true);
  emit("drop", detail);
  emit("reorder", next);
}

function handleDragEnd(): void {
  if (!dragActive) return;
  finishDrag(true);
}

onMounted(scheduleDraggableSync);
onBeforeUnmount(() => {
  disposed = true;
  loadEpoch += 1;
  finishDrag(false);
});
watch(
  [displayItems, currentExpanded, () => props.draggable, () => props.disabled],
  scheduleDraggableSync,
  { deep: true },
);
</script>

<template>
  <div
    ref="root"
    class="relative space-y-2"
    :data-draggable="draggable ? 'true' : 'false'"
    @dragstart="handleDragStart"
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
    @dragend="handleDragEnd"
    @click="scheduleDraggableSync"
    @keyup="scheduleDraggableSync"
  >
    <div v-if="searchable" data-slot="search" class="relative">
      <UIcon
        name="i-lucide-search"
        class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-dimmed"
      />
      <input
        v-model="query"
        type="search"
        data-slot="search-input"
        :placeholder="searchPlaceholder ?? uiConfig.tree.searchPlaceholder"
        :aria-label="uiConfig.tree.search"
        class="w-full rounded-md border border-default bg-default py-1.5 pr-2.5 pl-8 text-sm text-highlighted outline-none placeholder:text-dimmed focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </div>

    <p
      v-if="searchable && keyword && !filteredItems.length"
      data-slot="empty"
      class="py-4 text-center text-xs text-dimmed"
    >
      {{ uiConfig.tree.empty }}
    </p>

    <UTree
      v-else
      v-bind="$attrs"
      v-model="model"
      :expanded="currentExpanded"
      :items="displayItems"
      :multiple="multiple || checkable"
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
      @update:expanded="handleExpandedUpdate"
    >
      <template v-if="$slots['item-wrapper']" #item-wrapper="slotProps">
        <slot name="item-wrapper" v-bind="slotProps" />
      </template>
      <template v-if="$slots.item" #item="slotProps">
        <slot name="item" v-bind="slotProps" />
      </template>
      <template v-if="$slots['item-leading'] || checkable" #item-leading="slotProps">
        <slot v-if="$slots['item-leading']" name="item-leading" v-bind="slotProps" />
        <span
          v-else
          aria-hidden="true"
          data-slot="checkbox"
          class="grid size-4 shrink-0 place-items-center rounded border transition-colors"
          :class="
            slotProps.selected || slotProps.indeterminate
              ? 'border-primary bg-primary text-white'
              : 'border-default bg-default'
          "
        >
          <UIcon v-if="slotProps.indeterminate" name="i-lucide-minus" class="size-2.5" />
          <UIcon v-else-if="slotProps.selected" name="i-lucide-check" class="size-2.5" />
        </span>
      </template>
      <template #item-label="slotProps">
        <span :data-tree-key="keyOf(slotProps.item)" class="contents">
          <slot v-if="$slots['item-label']" name="item-label" v-bind="slotProps" />
          <template v-else>{{ labelOf(slotProps.item) }}</template>
        </span>
      </template>
      <template v-if="$slots['item-trailing']" #item-trailing="slotProps">
        <slot name="item-trailing" v-bind="slotProps" />
      </template>
    </UTree>

    <div
      v-if="dropOverlay"
      data-slot="drop-indicator"
      aria-hidden="true"
      class="pointer-events-none absolute z-10"
      :class="
        dropOverlay.inside
          ? 'rounded-md border-2 border-primary bg-primary/10'
          : 'rounded-full bg-primary'
      "
      :style="dropOverlayStyle"
    />
  </div>
</template>
