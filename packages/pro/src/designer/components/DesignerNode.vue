<script setup lang="ts">
/**
 * 画布节点：递归渲染字段卡片与布局容器。
 *
 * <p>容器本身不取数，只承担分组 / 分栏 / 标签页 / 折叠的排版；
 * 拖拽落点用 `{ parentKey, index, tab }` 描述，因此可以把字段放到任意层级。
 */
import { computed, ref, watch } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UButton from "@nuxt/ui/components/Button.vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import { SchemaForm } from "@tagjs/ui/form";
import { normalizeSpanValue } from "../grid";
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
  addTargetKey?: string | null;
  dropTarget: DesignerDropTarget | null;
  state: Record<string, unknown>;
  activeTabs?: Record<string, string>;
  parentTab?: string;
}>();

const emit = defineEmits<{
  select: [key: string];
  remove: [key: string];
  duplicate: [key: string];
  "drag-start": [payload: DesignerDragPayload];
  "drag-end": [];
  "drop-index": [target: DesignerDropTarget];
  "drop-at": [target: DesignerDropTarget];
  "tab-change": [key: string, tab: string];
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
const isSelected = computed(() => props.selectedKey === props.field.key);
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

const nodeSpan = computed(() => normalizeSpanValue(props.field.span, FORM_GRID_COLUMNS));

function childrenSpan(field: DesignField): number {
  return normalizeSpanValue(field.span, FORM_GRID_COLUMNS);
}

const SPAN_LABELS: Record<number, string> = {
  24: "整行",
  18: "3/4",
  16: "2/3",
  12: "1/2",
  8: "1/3",
  6: "1/4",
};

function spanLabel(field: DesignField): string {
  const span = normalizeSpanValue(field.span, FORM_GRID_COLUMNS);
  return SPAN_LABELS[span] ?? `${span}/${FORM_GRID_COLUMNS}`;
}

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
  emit("drag-start", { type: "move", key: props.field.key });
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

function onTabClick(key: string): void {
  localTab.value = key;
  emit("tab-change", props.field.key, key);
  emit("select", props.field.key);
}

const isDropBefore = computed(
  () => props.dropTarget?.parentKey === props.parentKey && props.dropTarget.index === props.index,
);
</script>

<template>
  <div
    v-if="isContainer"
    :data-field-key="field.key"
    class="node-span group/container min-w-0 rounded-2xl border bg-default transition-all"
    :class="
      isSelected
        ? 'border-primary/60 shadow-md ring-4 ring-primary/10'
        : 'border-default shadow-xs hover:border-primary/30'
    "
    :style="{ '--span': nodeSpan }"
    @click.stop="emit('select', field.key)"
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
          <span class="rounded bg-elevated px-1 py-px text-[9px] font-medium text-dimmed">
            {{ meta?.label }}
          </span>
          <span
            v-if="addTargetKey === field.key"
            class="inline-flex items-center gap-0.5 rounded bg-primary/10 px-1 py-px text-[9px] font-medium text-primary"
          >
            <UIcon name="i-lucide-corner-down-right" class="size-2.5" />
            新增到此
          </span>
        </p>
        <p class="truncate text-[10px] text-dimmed">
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
        class="rounded-md px-2 py-1 text-[11px] font-medium transition-colors"
        :class="
          currentTabKey === tab.key ? 'bg-primary/10 text-primary' : 'text-muted hover:bg-elevated'
        "
        @click.stop="onTabClick(tab.key)"
      >
        {{ tab.label }}
      </button>
      <span class="ml-auto pr-1 text-[10px] text-dimmed">拖入字段会加入当前标签页</span>
    </div>

    <div
      v-show="expanded"
      class="node-grid gap-2.5 rounded-b-2xl bg-elevated/10 p-2.5"
      :style="{ '--cols': FORM_GRID_COLUMNS }"
      @dragover.prevent.stop="onContainerDragOver"
      @drop="onContainerDrop"
    >
      <div
        v-for="child in field.container === 'tabs' ? visibleTabFields : children"
        :key="child.key"
        :style="{ '--span': childrenSpan(child) }"
        class="node-span min-w-0"
      >
        <DesignerNode
          :field="child"
          :index="childIndex(child)"
          :parent-key="field.key"
          :depth="depth + 1"
          :selected-key="selectedKey"
          :add-target-key="addTargetKey ?? null"
          :drop-target="dropTarget"
          :state="state"
          :active-tabs="activeTabs"
          :parent-tab="field.container === 'tabs' ? currentTabKey : undefined"
          @select="emit('select', $event)"
          @remove="emit('remove', $event)"
          @duplicate="emit('duplicate', $event)"
          @drag-start="emit('drag-start', $event)"
          @drag-end="emit('drag-end')"
          @drop-index="emit('drop-index', $event)"
          @drop-at="emit('drop-at', $event)"
          @tab-change="(key, tab) => emit('tab-change', key, tab)"
        />
      </div>

      <button
        v-if="(field.container === 'tabs' ? visibleTabFields : children).length === 0"
        type="button"
        class="col-span-full flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-default/80 bg-default/40 px-3 py-4 text-center transition-colors hover:border-primary/40 hover:bg-primary/[0.03]"
        :class="dropTarget?.parentKey === field.key ? 'border-primary/60 bg-primary/[0.05]' : ''"
        @click.stop="emit('select', field.key)"
      >
        <UIcon name="i-lucide-corner-down-left" class="size-4 text-dimmed" />
        <span class="text-[11px] font-medium text-muted">拖入字段到「{{ field.label }}」</span>
        <span class="text-[10px] text-dimmed">先放容器，再往里拖物料</span>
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
        <span class="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
          放入末尾
        </span>
      </div>
    </div>
  </div>

  <div
    v-else
    :data-field-key="field.key"
    class="node-span group relative min-w-0 cursor-grab rounded-xl border bg-default transition-all duration-150 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none active:cursor-grabbing"
    :class="[
      depth > 0 ? 'p-2.5' : 'p-3',
      isSelected
        ? 'border-primary/60 shadow-md ring-4 ring-primary/10'
        : 'border-default shadow-xs hover:-translate-y-px hover:border-primary/30 hover:shadow-sm',
    ]"
    :style="{ '--span': nodeSpan }"
    draggable="true"
    tabindex="0"
    role="group"
    :aria-current="isSelected ? 'true' : undefined"
    :aria-label="`字段：${field.label || field.name}`"
    @click.stop="emit('select', field.key)"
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
        class="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-elevated font-mono text-[10px] font-semibold text-dimmed transition-colors group-hover:bg-primary/10 group-hover:text-primary"
        :class="isSelected ? 'bg-primary/10 text-primary' : ''"
      >
        {{ index + 1 }}
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5 text-sm font-medium text-highlighted">
          <span class="truncate">{{ field.label || field.name || "未命名字段" }}</span>
          <span v-if="field.required" class="text-error" aria-label="必填">*</span>
        </div>
        <div class="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-muted">
          <span class="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted">
            {{ field.widget }}
          </span>
          <span class="truncate font-mono text-[10px] text-dimmed">{{ field.name }}</span>
          <span
            v-if="spanLabel(field)"
            class="inline-flex items-center gap-0.5 rounded-md bg-elevated px-1.5 py-0.5 text-[10px] text-dimmed"
          >
            <UIcon name="i-lucide-columns-3" class="size-2.5" />
            {{ spanLabel(field) }}
          </span>
          <span
            v-if="field.visible && typeof field.visible === 'object'"
            class="inline-flex items-center gap-0.5 rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary"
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
  </div>
</template>

<style scoped>
.node-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
}

.node-span {
  min-width: 0;
}

@media (min-width: 640px) {
  .node-grid {
    grid-template-columns: repeat(var(--cols, 1), minmax(0, 1fr));
  }

  .node-span {
    grid-column: span var(--span, 1) / span var(--span, 1);
  }
}
</style>
