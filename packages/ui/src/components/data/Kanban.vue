<script setup lang="ts">
/**
 * 看板：按列展示卡片，支持原生拖拽跨列移动与列内排序。
 *
 * <p>通过 `v-model:columns` 双向绑定列数据；拖拽完成时抛出 `move`（含来源列、目标列与下标）
 * 与 `change`（新列数组），列可设置 `limit` 限制卡片数量。
 */
import { computed, ref } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type KanbanColumn,
  type KanbanItem,
  type KanbanMoveEvent,
  type UIProp,
} from "../../ui";

const columns = defineModel<KanbanColumn[]>("columns", { default: () => [] });

const props = withDefaults(
  defineProps<{
    disabled?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    disabled: false,
    ui: undefined,
  },
);

const emit = defineEmits<{
  move: [event: KanbanMoveEvent];
  change: [columns: KanbanColumn[]];
}>();

interface DragState {
  itemId: string;
  from: string;
}

const dragging = ref<DragState | null>(null);
const overColumn = ref<string | null>(null);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "flex items-start gap-3 overflow-x-auto pb-2",
      column: "flex w-72 shrink-0 flex-col gap-2 rounded-lg border border-default bg-elevated p-2",
      header: "flex items-center justify-between gap-2 px-1 text-xs font-medium text-highlighted",
      list: "flex min-h-16 flex-col gap-2 rounded-md p-0.5 transition-colors",
      card: "rounded-md border border-default bg-default p-3 text-sm shadow-xs transition-shadow hover:shadow-sm",
      cardTitle: "font-medium text-highlighted",
      cardDescription: "mt-1 text-xs leading-relaxed text-muted",
      empty:
        "rounded-md border border-dashed border-default px-3 py-6 text-center text-xs text-dimmed",
    },
    props.ui,
    props.class,
  ),
);

function locate(itemId: string): { column: KanbanColumn; index: number } | null {
  for (const column of columns.value) {
    const index = column.items.findIndex((item) => item.id === itemId);
    if (index >= 0) return { column, index };
  }
  return null;
}

function onDragStart(column: KanbanColumn, item: KanbanItem, event: DragEvent): void {
  if (props.disabled) {
    event.preventDefault();
    return;
  }
  dragging.value = { itemId: item.id, from: column.id };
  overColumn.value = column.id;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", item.id);
  }
}

function canDropInto(target: KanbanColumn): boolean {
  const state = dragging.value;
  if (!state || props.disabled) return false;
  if (target.id === state.from) return true;
  return target.limit === undefined || target.items.length < target.limit;
}

function onColumnDragOver(column: KanbanColumn, event: DragEvent): void {
  if (!canDropInto(column)) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  overColumn.value = column.id;
}

function onColumnDragLeave(column: KanbanColumn, event: DragEvent): void {
  const next = event.relatedTarget;
  if (next instanceof Node && (event.currentTarget as Node | null)?.contains(next)) return;
  if (overColumn.value === column.id) overColumn.value = null;
}

function onDrop(column: KanbanColumn, rawIndex: number, event: DragEvent): void {
  const state = dragging.value;
  if (!state || !canDropInto(column)) {
    clearDrag();
    return;
  }
  event.preventDefault();

  const source = locate(state.itemId);
  if (!source) {
    clearDrag();
    return;
  }
  const item = source.column.items[source.index];
  const sameColumn = source.column.id === column.id;
  const fromIndex = source.index;

  const next = columns.value.map((entry) => {
    if (entry.id === source.column.id) {
      return { ...entry, items: entry.items.filter((candidate) => candidate.id !== item.id) };
    }
    return { ...entry, items: [...entry.items] };
  });

  const target = next.find((entry) => entry.id === column.id);
  if (!target) {
    clearDrag();
    return;
  }

  let index = rawIndex;
  index = Math.max(0, Math.min(index, target.items.length));
  if (sameColumn && index === fromIndex) {
    clearDrag();
    return;
  }
  target.items.splice(index, 0, item);

  columns.value = next;
  emit("move", { item, from: source.column.id, to: column.id, index });
  emit("change", next);
  clearDrag();
}

function clearDrag(): void {
  dragging.value = null;
  overColumn.value = null;
}

function onDragEnd(): void {
  clearDrag();
}

function columnCount(column: KanbanColumn): string {
  return column.limit === undefined
    ? String(column.items.length)
    : `${column.items.length}/${column.limit}`;
}
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root" @dragend="onDragEnd">
    <section
      v-for="column in columns"
      :key="column.id"
      data-slot="column"
      :data-column="column.id"
      :class="[
        resolvedUi.column,
        overColumn === column.id && dragging ? 'ring-2 ring-primary/40 ring-inset' : undefined,
      ]"
    >
      <header data-slot="header" :class="resolvedUi.header">
        <slot name="column-header" :column="column" :count="column.items.length">
          <span class="flex min-w-0 items-center gap-2">
            <span
              v-if="column.color"
              class="size-2 shrink-0 rounded-full"
              :style="{ backgroundColor: column.color }"
              aria-hidden="true"
            />
            <span class="truncate">{{ column.title }}</span>
          </span>
          <span class="shrink-0 text-dimmed tabular-nums">{{ columnCount(column) }}</span>
        </slot>
      </header>

      <div
        data-slot="list"
        :class="resolvedUi.list"
        @dragover="onColumnDragOver(column, $event)"
        @dragleave="onColumnDragLeave(column, $event)"
        @drop="onDrop(column, column.items.length, $event)"
      >
        <article
          v-for="(item, index) in column.items"
          :key="item.id"
          data-slot="card"
          :data-card="item.id"
          :draggable="!disabled"
          :class="[
            resolvedUi.card,
            disabled ? undefined : 'cursor-grab active:cursor-grabbing',
            dragging?.itemId === item.id ? 'opacity-50' : undefined,
          ]"
          @dragstart="onDragStart(column, item, $event)"
          @dragover.stop="onColumnDragOver(column, $event)"
          @drop.stop="onDrop(column, index, $event)"
        >
          <slot name="card" :item="item" :column="column" :index="index">
            <p data-slot="card-title" :class="resolvedUi.cardTitle">{{ item.title }}</p>
            <p
              v-if="item.description"
              data-slot="card-description"
              :class="resolvedUi.cardDescription"
            >
              {{ item.description }}
            </p>
            <div v-if="item.tags?.length" class="mt-2 flex flex-wrap gap-1">
              <UBadge
                v-for="tag in item.tags"
                :key="tag"
                color="neutral"
                variant="soft"
                size="xs"
                :label="tag"
              />
            </div>
          </slot>
        </article>

        <p v-if="!column.items.length" data-slot="empty" :class="resolvedUi.empty">
          {{ uiConfig.kanban.empty }}
        </p>
      </div>
    </section>
  </div>
</template>
