<script setup lang="ts">
/**
 * 画布节点：递归渲染字段卡片与布局容器。
 *
 * <p>容器本身不取数，只承担分组 / 分栏 / 标签页 / 折叠的排版；
 * 拖拽落点用 `{ parentKey, index, tab }` 描述，因此可以把字段放到任意层级。
 */
import { computed, onBeforeUnmount, ref, shallowRef, watch } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UButton from "@nuxt/ui/components/Button.vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import { SchemaForm } from "@tagjs/ui/form";
import {
  clampSpanValue,
  normalizeSpanValue,
  resolveDragSpan,
  resolveGridTrackMetrics,
  spanAriaValueText,
  spanFractionLabel,
} from "../grid";
import { toFormField } from "../rules";
import {
  FORM_GRID_COLUMNS,
  type ContainerKind,
  type DesignField,
  type DesignerDragPayload,
  type DesignerDropTarget,
} from "../types";

const props = defineProps<{
  field: DesignField;
  index: number;
  parentKey: string | null;
  depth: number;
  selectedKey: string | null;
  selectedKeys?: string[];
  addTargetKey?: string | null;
  insertAfterKey?: string | null;
  dropTarget: DesignerDropTarget | null;
  state: Record<string, unknown>;
  activeTabs?: Record<string, string>;
  parentTab?: string;
}>();

const emit = defineEmits<{
  select: [key: string, additive?: boolean];
  remove: [key: string];
  duplicate: [key: string];
  "drag-start": [payload: DesignerDragPayload];
  "drag-end": [];
  "drop-index": [target: DesignerDropTarget];
  "drop-at": [target: DesignerDropTarget];
  "tab-change": [key: string, tab: string];
  "resize-span": [key: string, span: number, coalesce: boolean];
}>();

const KIND_META: Record<ContainerKind, { label: string; icon: string; tone: string }> = {
  group: { label: "分组", icon: "i-lucide-layout-panel-top", tone: "bg-primary/10 text-primary" },
  grid: { label: "分栏", icon: "i-lucide-columns-2", tone: "bg-info/10 text-info" },
  tabs: { label: "标签页", icon: "i-lucide-app-window", tone: "bg-warning/10 text-warning" },
  collapse: {
    label: "折叠面板",
    icon: "i-lucide-chevrons-up-down",
    tone: "bg-success/10 text-success",
  },
};

const isContainer = computed(() => Boolean(props.field.container));
const meta = computed(() => (props.field.container ? KIND_META[props.field.container] : null));
const children = computed(() => props.field.children ?? []);
const isSelected = computed(() =>
  props.selectedKeys && props.selectedKeys.length > 0
    ? props.selectedKeys.includes(props.field.key)
    : props.selectedKey === props.field.key,
);
const expanded = ref(true);
const localTab = ref("");

const tabs = computed(() =>
  props.field.tabs && props.field.tabs.length > 0
    ? props.field.tabs
    : [{ key: "default", label: "默认分组" }],
);

const currentTabKey = computed(() => {
  const available = tabs.value;
  const candidate = props.activeTabs?.[props.field.key] || localTab.value;
  if (candidate && available.some((tab) => tab.key === candidate)) return candidate;
  return available[0]!.key;
});

watch(
  () => props.field.key,
  () => {
    localTab.value = "";
  },
);

const visibleTabFields = computed(() => {
  const current = currentTabKey.value;
  return children.value.filter((child) => (child.tab ?? tabs.value[0]!.key) === current);
});

const designField = computed<FormFieldSchema>(() => {
  const compiled = toFormField(props.field);
  return {
    ...compiled,
    label: undefined,
    description: undefined,
    help: undefined,
    hint: undefined,
    required: false,
    span: FORM_GRID_COLUMNS,
  };
});

const nodeSpan = computed(() => normalizeSpanValue(props.field.span));
const resizePreview = shallowRef<number | null>(null);
const isResizing = shallowRef(false);
const displaySpan = computed(() => resizePreview.value ?? nodeSpan.value);
const resizeRatio = computed(() => Math.round((displaySpan.value / FORM_GRID_COLUMNS) * 100));

interface ActiveSpanResize {
  pointerId: number;
  startX: number;
  startSpan: number;
  stepPx: number;
  root: HTMLElement;
  grid: HTMLElement;
  hadDraggableAttr: boolean;
  rootDraggable: boolean;
  captureEl: HTMLElement | null;
}

let activeResize: ActiveSpanResize | null = null;
let bodyCursor = "";
let bodyUserSelect = "";
const resizePointer = shallowRef<{ x: number; y: number } | null>(null);
const resizeEdgeX = shallowRef(0);

const resizeGuideStyle = computed(() => ({ left: `${Math.round(resizeEdgeX.value)}px` }));

const resizeBadgeStyle = computed(() => {
  const point = resizePointer.value ?? { x: 0, y: 0 };
  if (typeof window === "undefined") return { left: "0px", top: "0px" };
  const width = 196;
  const height = 54;
  const left = Math.min(Math.max(8, point.x + 16), Math.max(8, window.innerWidth - width - 8));
  const top = Math.min(
    Math.max(8, point.y - height - 12),
    Math.max(8, window.innerHeight - height - 8),
  );
  return { left: `${Math.round(left)}px`, top: `${Math.round(top)}px` };
});

function measureGridMetrics(nodeRoot: HTMLElement): {
  grid: HTMLElement | null;
  trackPx: number;
  stepPx: number;
} {
  const grid = nodeRoot.parentElement;
  if (!grid || typeof window === "undefined") return { grid, trackPx: 0, stepPx: 0 };
  const style = window.getComputedStyle(grid);
  const gap = Number.parseFloat(style.columnGap) || 0;
  const paddingX =
    (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0);
  const metrics = resolveGridTrackMetrics(
    style.gridTemplateColumns,
    grid.getBoundingClientRect().width - paddingX,
    gap,
  );
  return { grid, ...metrics };
}

function restoreGridGuides(session: ActiveSpanResize): void {
  session.grid.classList.remove("designer-span-resize-grid");
  session.grid.style.removeProperty("--span-track-width");
  session.grid.style.removeProperty("--span-track-step");
}

function stopResizeTracking(): void {
  const session = activeResize;
  if (session) {
    if (session.captureEl) {
      try {
        if (session.captureEl.hasPointerCapture(session.pointerId)) {
          session.captureEl.releasePointerCapture(session.pointerId);
        }
      } catch {
        // 指针已释放或目标已卸载时忽略
      }
    }
    if (session.hadDraggableAttr) session.root.draggable = session.rootDraggable;
    else session.root.removeAttribute("draggable");
    restoreGridGuides(session);
  }
  if (typeof window !== "undefined") {
    window.removeEventListener("pointermove", onResizePointerMove);
    window.removeEventListener("pointerup", onResizePointerUp);
    window.removeEventListener("pointercancel", onResizePointerCancel);
    window.removeEventListener("blur", onResizeWindowBlur);
    window.removeEventListener("keydown", onResizeWindowKeydown, true);
  }
  if (typeof document !== "undefined") {
    document.body.style.cursor = bodyCursor;
    document.body.style.userSelect = bodyUserSelect;
  }
  resizePointer.value = null;
  isResizing.value = false;
  activeResize = null;
}

function finishSpanResize(commit: boolean): void {
  const session = activeResize;
  if (!session) return;
  const nextSpan = resizePreview.value ?? session.startSpan;
  resizePreview.value = null;
  stopResizeTracking();
  if (commit && nextSpan !== session.startSpan) {
    emit("resize-span", props.field.key, nextSpan, false);
  }
}

function onResizePointerMove(event: PointerEvent): void {
  if (!activeResize || event.pointerId !== activeResize.pointerId) return;
  resizePointer.value = { x: event.clientX, y: event.clientY };
  resizeEdgeX.value = activeResize.root.getBoundingClientRect().right;
  resizePreview.value = resolveDragSpan(
    activeResize.startSpan,
    event.clientX - activeResize.startX,
    activeResize.stepPx,
  );
}

function onResizePointerUp(event: PointerEvent): void {
  if (!activeResize || event.pointerId !== activeResize.pointerId) return;
  finishSpanResize(true);
}

function onResizePointerCancel(event: PointerEvent): void {
  if (!activeResize || event.pointerId !== activeResize.pointerId) return;
  finishSpanResize(false);
}

function onResizeWindowBlur(): void {
  finishSpanResize(false);
}

function onResizeWindowKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    finishSpanResize(false);
    return;
  }
  const modZ = (event.metaKey || event.ctrlKey) && ["z", "y"].includes(event.key.toLowerCase());
  if (["Delete", "Backspace", "ArrowUp", "ArrowDown"].includes(event.key) || modZ) {
    event.preventDefault();
    event.stopPropagation();
  }
}

function onResizePointerDown(event: PointerEvent): void {
  if (event.button !== 0 || activeResize) return;
  const target = event.currentTarget as HTMLElement | null;
  const root = target?.parentElement as HTMLElement | null;
  if (!target || !root) return;
  const { grid, trackPx, stepPx } = measureGridMetrics(root);
  if (!grid || stepPx <= 0) return;

  event.preventDefault();
  event.stopPropagation();
  const hadDraggableAttr = root.hasAttribute("draggable");
  const rootDraggable = root.draggable;
  root.draggable = false;
  emit("select", props.field.key);

  activeResize = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startSpan: nodeSpan.value,
    stepPx,
    root,
    grid,
    hadDraggableAttr,
    rootDraggable,
    captureEl: target,
  };
  try {
    target.setPointerCapture(event.pointerId);
  } catch {
    // 部分合成事件或旧浏览器不支持指针捕获时回退到 window 监听
  }
  resizePreview.value = nodeSpan.value;
  resizePointer.value = { x: event.clientX, y: event.clientY };
  resizeEdgeX.value = root.getBoundingClientRect().right;
  isResizing.value = true;

  grid.classList.add("designer-span-resize-grid");
  grid.style.setProperty("--span-track-width", `${trackPx}px`);
  grid.style.setProperty("--span-track-step", `${stepPx}px`);

  if (typeof document !== "undefined") {
    bodyCursor = document.body.style.cursor;
    bodyUserSelect = document.body.style.userSelect;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }
  window.addEventListener("pointermove", onResizePointerMove);
  window.addEventListener("pointerup", onResizePointerUp);
  window.addEventListener("pointercancel", onResizePointerCancel);
  window.addEventListener("blur", onResizeWindowBlur);
  window.addEventListener("keydown", onResizeWindowKeydown, true);
}

function onResizeHandleDblclick(): void {
  emit("select", props.field.key);
  if (nodeSpan.value !== FORM_GRID_COLUMNS) {
    emit("resize-span", props.field.key, FORM_GRID_COLUMNS, false);
  }
}

function onResizeHandleKeydown(event: KeyboardEvent): void {
  if (isResizing.value) return;
  let next: number | null = null;
  if (event.key === "ArrowLeft") next = clampSpanValue(displaySpan.value - 1);
  else if (event.key === "ArrowRight") next = clampSpanValue(displaySpan.value + 1);
  else if (event.key === "Home") next = 1;
  else if (event.key === "End") next = FORM_GRID_COLUMNS;
  if (next === null) return;
  event.preventDefault();
  if (next !== nodeSpan.value) emit("resize-span", props.field.key, next, true);
}

onBeforeUnmount(() => {
  if (activeResize) stopResizeTracking();
});

function resolveDropIndex(event: DragEvent, index: number): number {
  const target = event.currentTarget as HTMLElement | null;
  if (!target) return index;
  const rect = target.getBoundingClientRect();
  return event.clientY < rect.top + rect.height / 2 ? index : index + 1;
}

function onDragStart(event: DragEvent): void {
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", props.field.key);
  }
  const keys = props.selectedKeys?.includes(props.field.key) ? [...props.selectedKeys] : [];
  emit("drag-start", {
    type: "move",
    key: props.field.key,
    ...(keys.length > 1 ? { keys } : {}),
  });
}

function onSelectClick(event: MouseEvent): void {
  const additive = event.shiftKey || event.metaKey || event.ctrlKey;
  emit("select", props.field.key, additive);
}

function onTabClick(key: string): void {
  localTab.value = key;
  emit("tab-change", props.field.key, key);
  emit("select", props.field.key);
}

function tabOfDrop(): string | undefined {
  return props.parentTab;
}

function onDragOver(event: DragEvent, index: number): void {
  const resolved = resolveDropIndex(event, index);
  emit("drop-index", {
    parentKey: props.parentKey,
    index: resolved,
    ...(tabOfDrop() ? { tab: tabOfDrop() } : {}),
  });
}

function onDrop(event: DragEvent, index: number): void {
  emit("drop-at", {
    parentKey: props.parentKey,
    index: resolveDropIndex(event, index),
    ...(tabOfDrop() ? { tab: tabOfDrop() } : {}),
  });
}

function childIndex(child: DesignField): number {
  return children.value.findIndex((item) => item.key === child.key);
}

function onContainerDragOver(): void {
  if (props.field.container === "tabs") {
    emit("drop-index", {
      parentKey: props.field.key,
      index: children.value.length,
      tab: currentTabKey.value,
    });
    return;
  }
  if (children.value.length === 0) {
    emit("drop-index", { parentKey: props.field.key, index: 0 });
  }
}

function onContainerDrop(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();
  if (props.field.container === "tabs") {
    emit("drop-at", {
      parentKey: props.field.key,
      index: children.value.length,
      tab: currentTabKey.value,
    });
    return;
  }
  emit("drop-at", {
    parentKey: props.field.key,
    index: children.value.length,
  });
}

const isDropBefore = computed(
  () => props.dropTarget?.parentKey === props.parentKey && props.dropTarget.index === props.index,
);
</script>

<template>
  <div
    v-if="isContainer"
    :data-field-key="field.key"
    class="group/container relative min-w-0 rounded-2xl border bg-default sm:[grid-column:span_var(--span,1)/span_var(--span,1)]"
    :class="[
      isResizing ? 'cursor-col-resize transition-none select-none' : 'transition',
      isSelected || isResizing
        ? 'border-primary/60 shadow-card ring-4 ring-primary/10'
        : 'border-default shadow-xs hover:border-primary/30',
      isResizing ? 'ring-primary/20' : '',
    ]"
    :style="{ '--span': displaySpan }"
    @click.stop="onSelectClick"
  >
    <span
      v-if="isDropBefore"
      class="pointer-events-none absolute inset-x-3 -top-1.5 z-10 flex items-center gap-1.5"
    >
      <span class="size-1.5 rounded-full bg-primary" />
      <span class="h-0.5 flex-1 rounded-full bg-primary" />
    </span>

    <div
      class="flex items-center gap-2 rounded-t-2xl border-b border-default/60 bg-elevated/40 px-3 py-2"
      draggable="true"
      @dragstart.stop="onDragStart"
      @dragend="emit('drag-end')"
    >
      <span class="flex size-6 shrink-0 items-center justify-center rounded-lg" :class="meta?.tone">
        <UIcon :name="meta?.icon ?? 'i-lucide-box'" class="size-3.5" />
      </span>
      <div class="min-w-0">
        <p class="flex items-center gap-1.5 truncate text-xs font-semibold text-highlighted">
          {{ field.label || meta?.label }}
          <span class="rounded-sm bg-elevated px-1 py-px text-10 font-medium text-dimmed">
            {{ meta?.label }}
          </span>
          <span
            v-if="addTargetKey === field.key"
            class="inline-flex items-center gap-0.5 rounded-sm bg-primary/10 px-1 py-px text-10 font-medium text-primary"
          >
            <UIcon name="i-lucide-corner-down-right" class="size-2.5" />
            新增到此
          </span>
        </p>
        <p class="truncate text-10 text-dimmed">
          {{
            field.container === "grid"
              ? `24 栅格 · ${children.length} 个子项`
              : `${children.length} 个子项`
          }}
        </p>
      </div>

      <div class="ml-auto flex shrink-0 items-center gap-0.5">
        <UButton
          v-if="field.container === 'collapse'"
          :icon="expanded ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
          color="neutral"
          variant="ghost"
          size="xs"
          aria-label="展开或收起"
          @click.stop="expanded = !expanded"
        />
        <UButton
          icon="i-lucide-copy"
          color="neutral"
          variant="ghost"
          size="xs"
          aria-label="复制容器"
          @click.stop="emit('duplicate', field.key)"
        />
        <UButton
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          size="xs"
          aria-label="删除容器"
          @click.stop="emit('remove', field.key)"
        />
      </div>
    </div>

    <div v-if="field.container === 'tabs'" class="flex items-center gap-1 px-2 pt-2">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        class="rounded-md px-2 py-1 text-11 font-medium transition-colors"
        :class="
          currentTabKey === tab.key ? 'bg-primary/10 text-primary' : 'text-muted hover:bg-elevated'
        "
        @click.stop="onTabClick(tab.key)"
      >
        {{ tab.label }}
      </button>
      <span class="ml-auto pr-1 text-10 text-dimmed">拖入字段会加入当前标签页</span>
    </div>

    <div
      v-show="expanded"
      class="grid grid-cols-1 gap-2.5 rounded-b-2xl bg-elevated/10 p-2.5 sm:grid-cols-[repeat(var(--cols,1),minmax(0,1fr))]"
      :style="{ '--cols': FORM_GRID_COLUMNS }"
      @dragover.prevent.stop="onContainerDragOver"
      @drop="onContainerDrop"
    >
      <DesignerNode
        v-for="child in field.container === 'tabs' ? visibleTabFields : children"
        :key="child.key"
        :field="child"
        :index="childIndex(child)"
        :parent-key="field.key"
        :depth="depth + 1"
        :selected-key="selectedKey"
        :selected-keys="selectedKeys"
        :add-target-key="addTargetKey ?? null"
        :insert-after-key="insertAfterKey ?? null"
        :drop-target="dropTarget"
        :state="state"
        :active-tabs="activeTabs"
        :parent-tab="field.container === 'tabs' ? currentTabKey : undefined"
        @select="(key, additive) => emit('select', key, additive)"
        @remove="emit('remove', $event)"
        @duplicate="emit('duplicate', $event)"
        @drag-start="emit('drag-start', $event)"
        @drag-end="emit('drag-end')"
        @drop-index="emit('drop-index', $event)"
        @drop-at="emit('drop-at', $event)"
        @tab-change="(key, tab) => emit('tab-change', key, tab)"
        @resize-span="(key, span, coalesce) => emit('resize-span', key, span, coalesce)"
      />

      <button
        v-if="(field.container === 'tabs' ? visibleTabFields : children).length === 0"
        type="button"
        class="col-span-full flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-default/80 bg-default/40 px-3 py-4 text-center transition-colors hover:border-primary/40 hover:bg-primary/5"
        :class="dropTarget?.parentKey === field.key ? 'border-primary/60 bg-primary/5' : ''"
        @click.stop="onSelectClick"
      >
        <UIcon name="i-lucide-corner-down-left" class="size-4 text-dimmed" />
        <span class="text-11 font-medium text-muted">拖入字段到「{{ field.label }}」</span>
        <span class="text-10 text-dimmed">先放容器，再往里拖物料</span>
      </button>

      <div
        v-else-if="
          dropTarget?.parentKey === field.key &&
          dropTarget.index === children.length &&
          field.container !== 'tabs'
        "
        class="pointer-events-none col-span-full flex items-center gap-1.5 px-1"
      >
        <span class="size-1.5 rounded-full bg-primary" />
        <span class="h-0.5 flex-1 rounded-full bg-primary" />
        <span class="rounded-full bg-primary/10 px-2 py-0.5 text-10 font-medium text-primary">
          放入末尾
        </span>
      </div>
    </div>

    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="拖拽调整容器列宽"
      :aria-valuenow="displaySpan"
      :aria-valuemin="1"
      :aria-valuemax="FORM_GRID_COLUMNS"
      :aria-valuetext="spanAriaValueText(displaySpan)"
      title="拖拽调整列宽（双击恢复整行；聚焦后 ←/→ 微调，Home/End 跳首尾）"
      data-testid="span-resize-handle"
      tabindex="0"
      draggable="false"
      class="group/handle absolute top-0 -right-2 z-20 hidden h-full w-4 cursor-col-resize touch-none items-center justify-center rounded-md select-none focus-inset sm:flex"
      @pointerdown="onResizePointerDown"
      @mousedown.prevent
      @click.stop
      @dblclick.stop.prevent="onResizeHandleDblclick"
      @keydown.stop="onResizeHandleKeydown"
      @dragstart.stop.prevent
    >
      <span
        class="flex h-11 w-2.5 items-center justify-center rounded-full border bg-default shadow-sm transition-opacity group-focus-visible/handle:border-primary group-focus-visible/handle:opacity-100"
        :class="
          isResizing || isSelected
            ? 'border-primary/60 text-primary opacity-100'
            : 'border-primary/30 text-primary opacity-40 group-hover/container:opacity-100'
        "
      >
        <UIcon name="i-lucide-grip-vertical" class="size-2.5" />
      </span>
    </div>
  </div>

  <div
    v-else
    :data-field-key="field.key"
    class="group relative min-w-0 rounded-xl border bg-default sm:[grid-column:span_var(--span,1)/span_var(--span,1)]"
    :class="[
      depth > 0 ? 'p-2.5' : 'p-3',
      isResizing
        ? 'cursor-col-resize transition-none select-none border-primary/60 shadow-card ring-4 ring-primary/15'
        : isSelected
          ? 'cursor-grab border-primary/60 shadow-card ring-4 ring-primary/10 transition duration-fast active:cursor-grabbing'
          : 'cursor-grab border-default shadow-xs transition duration-fast hover:-translate-y-px hover:border-primary/30 hover:shadow-sm active:cursor-grabbing',
    ]"
    :style="{ '--span': displaySpan }"
    :draggable="!isResizing"
    tabindex="0"
    role="group"
    :aria-current="isSelected ? 'true' : undefined"
    :aria-label="`字段：${field.label || field.name}`"
    @click.stop="onSelectClick"
    @keydown.enter.prevent="emit('select', field.key)"
    @keydown.delete.prevent="emit('remove', field.key)"
    @keydown.backspace.prevent="emit('remove', field.key)"
    @dragstart.stop="onDragStart"
    @dragend="emit('drag-end')"
    @dragover.prevent.stop="onDragOver($event, index)"
    @drop.prevent.stop="onDrop($event, index)"
  >
    <span
      v-if="isDropBefore"
      class="pointer-events-none absolute inset-x-2 -top-1.5 flex items-center gap-1.5"
    >
      <span class="size-1.5 rounded-full bg-primary" />
      <span class="h-0.5 flex-1 rounded-full bg-primary" />
    </span>

    <div class="flex items-start gap-2">
      <span
        class="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-elevated font-mono text-10 font-semibold text-dimmed transition-colors group-hover:bg-primary/10 group-hover:text-primary"
        :class="isSelected ? 'bg-primary/10 text-primary' : ''"
      >
        {{ index + 1 }}
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5 text-sm font-medium text-highlighted">
          <span class="truncate">{{ field.label || field.name || "未命名字段" }}</span>
          <span v-if="field.required" class="text-error" aria-label="必填">*</span>
          <span
            v-if="insertAfterKey === field.key"
            class="inline-flex shrink-0 items-center gap-0.5 rounded-sm bg-primary/10 px-1 py-px text-10 font-medium text-primary"
          >
            <UIcon name="i-lucide-corner-down-right" class="size-2.5" />
            插入到此之后
          </span>
        </div>
        <div class="mt-1 flex flex-wrap items-center gap-1.5 text-10 text-muted">
          <span class="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-10 text-muted">
            {{ field.widget }}
          </span>
          <span class="truncate font-mono text-10 text-dimmed">{{ field.name }}</span>
          <span
            class="inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-10"
            :class="
              isResizing ? 'bg-primary/10 font-medium text-primary' : 'bg-elevated text-dimmed'
            "
          >
            <UIcon name="i-lucide-columns-3" class="size-2.5" />
            {{ spanFractionLabel(displaySpan) }}
          </span>
          <span
            v-if="field.visible && typeof field.visible === 'object'"
            class="inline-flex items-center gap-0.5 rounded-md bg-primary/10 px-1.5 py-0.5 text-10 text-primary"
          >
            <UIcon name="i-lucide-git-branch" class="size-2.5" />
            条件显示
          </span>
        </div>
      </div>

      <div
        class="pointer-events-none flex shrink-0 items-center gap-0.5 rounded-lg border border-default bg-default/95 p-0.5 opacity-0 shadow-sm backdrop-blur transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100"
        :class="isSelected ? 'pointer-events-auto opacity-100' : ''"
      >
        <UButton
          icon="i-lucide-copy"
          color="neutral"
          variant="ghost"
          size="xs"
          aria-label="复制"
          tabindex="-1"
          draggable="false"
          @click.stop="emit('duplicate', field.key)"
          @keydown.stop
        />
        <UButton
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          size="xs"
          aria-label="删除"
          tabindex="-1"
          draggable="false"
          @click.stop="emit('remove', field.key)"
          @keydown.stop
        />
      </div>
    </div>

    <div
      class="pointer-events-none mt-2 rounded-lg bg-elevated/25 p-2 ring-1 ring-inset ring-default/50"
      inert
    >
      <SchemaForm :state="state" :fields="[designField]" :show-footer="false" />
    </div>

    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="拖拽调整字段列宽"
      :aria-valuenow="displaySpan"
      :aria-valuemin="1"
      :aria-valuemax="FORM_GRID_COLUMNS"
      :aria-valuetext="spanAriaValueText(displaySpan)"
      title="拖拽调整列宽（双击恢复整行；聚焦后 ←/→ 微调，Home/End 跳首尾）"
      data-testid="span-resize-handle"
      tabindex="0"
      draggable="false"
      class="group/handle absolute top-0 -right-2 z-20 hidden h-full w-4 cursor-col-resize touch-none items-center justify-center rounded-md select-none focus-inset sm:flex"
      @pointerdown="onResizePointerDown"
      @mousedown.prevent
      @click.stop
      @dblclick.stop.prevent="onResizeHandleDblclick"
      @keydown.stop="onResizeHandleKeydown"
      @dragstart.stop.prevent
    >
      <span
        class="flex h-11 w-2.5 items-center justify-center rounded-full border bg-default shadow-sm transition-opacity group-focus-visible/handle:border-primary group-focus-visible/handle:opacity-100"
        :class="
          isResizing || isSelected
            ? 'border-primary/60 text-primary opacity-100'
            : 'border-primary/30 text-primary opacity-40 group-hover:opacity-100'
        "
      >
        <UIcon name="i-lucide-grip-vertical" class="size-2.5" />
      </span>
    </div>
  </div>

  <Teleport v-if="isResizing" to="body">
    <div
      data-testid="span-resize-guide"
      aria-hidden="true"
      class="pointer-events-none fixed inset-y-0 z-modal w-px border-l border-dashed border-primary/70"
      :style="resizeGuideStyle"
    />
    <div
      data-testid="span-resize-badge"
      aria-hidden="true"
      class="pointer-events-none fixed z-modal rounded-lg border border-primary/30 bg-default/95 px-2.5 py-1.5 text-primary shadow-card backdrop-blur"
      :style="resizeBadgeStyle"
    >
      <p class="text-xs font-semibold whitespace-nowrap">
        <span class="font-mono">{{ displaySpan }}/{{ FORM_GRID_COLUMNS }}</span>
        <span class="ml-1 font-sans text-11 font-medium"
          >· {{ spanFractionLabel(displaySpan) }}</span
        >
        <span class="ml-1 text-10 font-normal text-muted">· {{ resizeRatio }}%</span>
      </p>
      <p class="mt-0.5 text-10 whitespace-nowrap text-dimmed">松手完成 · Esc 取消 · 双击手柄还原</p>
    </div>
  </Teleport>
</template>

<style>
/* 拖拽列宽时在所在网格的 content-box 上绘制精确到轨道的栅格底色，嵌套容器同样生效。 */
.designer-span-resize-grid {
  background-image: repeating-linear-gradient(
    to right,
    color-mix(in oklab, var(--ui-primary) 9%, transparent) 0,
    color-mix(in oklab, var(--ui-primary) 9%, transparent) var(--span-track-width, 20px),
    transparent var(--span-track-width, 20px),
    transparent var(--span-track-step, 20px)
  );
  background-origin: content-box;
  background-clip: content-box;
}
</style>
