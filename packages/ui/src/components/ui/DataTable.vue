<script setup lang="ts">
/**
 * 通用数据表：`UTable` + 工具栏 + 三态（loading / empty / error）+ 分页 + 行选择。
 *
 * <p>列用轻量 schema（`DataTableColumn`）描述，复杂单元格通过
 * `#<key>-cell="{ row, getValue }"` 插槽渲染；其余插槽原样转发给 `UTable`。
 * 不绑定任何业务字段或请求逻辑。
 */
import { computed, h, onBeforeUnmount, ref, useSlots } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import USelect from "@nuxt/ui/components/Select.vue";
import {
  resolveUi,
  type DataTableColumn,
  type DataTableDensity,
  type DataTableExpanded,
  type DataTablePinning,
  type DataTableRowReorderEvent,
  type DataTableSort,
} from "../../ui";
import type { DataTableProps } from "../../props";
import { uiConfig } from "../../config";
import { useFullscreen } from "../../composables/useFullscreen";
import { useTablePersistence } from "../../composables/useTablePersistence";
import { buildCsv, buildXlsx, downloadCsv, downloadXlsx } from "../../composables/useTableExport";
import { useDataTableData } from "../../composables/useDataTableData";
import { useDataTableEditing } from "../../composables/useDataTableEditing";
import { useDataTableHeader } from "../../composables/useDataTableHeader";
import EmptyState from "./EmptyState.vue";
import LoadingSkeleton from "./LoadingSkeleton.vue";
import Result from "../feedback/Result.vue";
import TablePagination from "./TablePagination.vue";
import DataTableToolbar from "./DataTableToolbar.vue";
import { buildFilterSummary } from "./tableFiltering";
import {
  computeColumnSummary,
  reorderRows,
  resolveRowIndent,
  rowCanExpand,
  rowDepth,
  rowIsExpanded,
  selectionColumn,
  toggleRowExpanded,
  widthToSize,
} from "./dataTableModel";

const page = defineModel<number>("page", { default: 1 });
const pageSize = defineModel<number>("pageSize", { default: 10 });
const rowSelection = defineModel<Record<string, boolean>>("rowSelection", {
  default: () => ({}),
});
const columnVisibility = defineModel<Record<string, boolean>>("columnVisibility", {
  default: () => ({}),
});
const density = defineModel<DataTableDensity>("density", { default: "default" });
const expanded = defineModel<DataTableExpanded>("expanded", { default: () => ({}) });
const sorting = defineModel<DataTableSort[]>("sorting", { default: () => [] });
const columnPinning = defineModel<DataTablePinning>("columnPinning", { default: () => ({}) });
const columnFilters = defineModel<Record<string, string>>("columnFilters", {
  default: () => ({}),
});
const columnSizing = defineModel<Record<string, number>>("columnSizing", {
  default: () => ({}),
});
const pinningTouched = ref(false);
const { isFullscreen } = useFullscreen();

const props = withDefaults(defineProps<DataTableProps>(), {
  rowId: undefined,
  loading: false,
  error: null,
  errorTitle: undefined,
  retryable: false,
  total: undefined,
  unitLabel: undefined,
  pageSizeOptions: undefined,
  paginate: false,
  title: "",
  description: "",
  emptyTitle: undefined,
  emptyDescription: undefined,
  emptyIcon: "i-lucide-inbox",
  selectable: false,
  sticky: false,
  expandable: false,
  getSubRows: undefined,
  rowIndent: 20,
  rotateExpandedIcon: true,
  editable: false,
  editTrigger: "dblclick",
  virtualize: false,
  maxHeight: "28rem",
  virtualRowHeight: undefined,
  manualSorting: false,
  manualFiltering: false,
  showFullscreen: false,
  storageKey: undefined,
  bordered: true,
  showSelectionBar: true,
  showSettings: false,
  showExport: false,
  exportFormat: "csv",
  exportFileName: undefined,
  summaryLabel: undefined,
  columnResize: false,
  rowDraggable: false,
  ui: undefined,
});

const emit = defineEmits<{
  retry: [];
  export: [];
  /** 单元格编辑提交（值有变化时触发），由调用方决定如何写回数据源。 */
  cellEdit: [{ row: unknown; key: string; value: string | number | boolean | null }];
  /** 行拖拽排序完成，`rows` 为按当前页 / 筛选结果重排后的新数组。 */
  rowReorder: [event: DataTableRowReorderEvent];
}>();

defineSlots<{
  /** 工具栏右侧自定义操作区。 */
  toolbar?: (props: {
    selectedRows: unknown[];
    selectedCount: number;
    clearSelection: () => void;
  }) => unknown;
  /** 选中行后的批量操作区。 */
  selection?: (props: { selectedRows: unknown[]; clearSelection: () => void }) => unknown;
  /** 错误态自定义内容。 */
  error?: (props: { error: DataTableProps["error"]; retry: () => void }) => unknown;
  /** 分页区。 */
  footer?: () => unknown;
  /** 空数据态。 */
  empty?: () => unknown;
  /** 加载态。 */
  loading?: () => unknown;
  /** 展开行内容，透传 `UTable` 的 `expanded` 插槽参数。 */
  expanded?: (props: Record<string, unknown>) => unknown;
  /** 单元格插槽：`#<列 key>-cell`，参数为表格单元格上下文。 */
  [key: `${string}-cell`]: (props: Record<string, any>) => unknown;
  /** 其余插槽原样转发给 `UTable`（如 `#caption`）。 */
  [key: string]: ((...args: never[]) => unknown) | undefined;
}>();

const slots = useSlots();
/**
 * `empty` / `loading` 由本组件接管，`expanded` 与「首列单元格」单独处理，
 * 其余（含 `<key>-cell`）原样转发给 UTable。
 */
const forwardedSlots = computed(() =>
  Object.keys(slots).filter(
    (name) =>
      name !== "empty" &&
      name !== "loading" &&
      name !== "expanded" &&
      name !== "toolbar" &&
      name !== "selection" &&
      name !== "error" &&
      name !== "footer" &&
      !cellSlotNames.value.has(name),
  ),
);

const schemaPinning = computed<DataTablePinning>(() => {
  const left = props.columns
    .filter((column) => column.pinned === "left")
    .map((column) => column.key);
  const right = props.columns
    .filter((column) => column.pinned === "right")
    .map((column) => column.key);
  return { ...(left.length ? { left } : {}), ...(right.length ? { right } : {}) };
});

const pinnedState = computed<DataTablePinning>({
  get: () => (pinningTouched.value ? columnPinning.value : schemaPinning.value),
  set: (value) => {
    pinningTouched.value = true;
    columnPinning.value = value;
  },
});

const effectivePinning = computed<DataTablePinning>(() => {
  if (!props.selectable) return pinnedState.value;
  const left = pinnedState.value.left ?? [];
  if (left.includes("__select")) return pinnedState.value;
  return { ...pinnedState.value, left: ["__select", ...left] };
});

useTablePersistence({
  storageKey: () => props.storageKey,
  density,
  columnVisibility,
  columnPinning: pinnedState,
  columnFilters,
});

const hasError = computed(() => Boolean(props.error));
const loadingRows = computed(() => {
  const size = Math.trunc(pageSize.value);
  const safeSize = Number.isFinite(pageSize.value) && size >= 1 ? size : 10;
  return Math.min(safeSize, 8);
});
const errorTitleText = computed(() => props.errorTitle ?? uiConfig.dataTable.errorTitle);
const errorMessage = computed(() => {
  if (typeof props.error === "string") return props.error;
  if (props.error instanceof Error) return props.error.message;
  return "";
});

const visibleColumns = computed(() =>
  props.columns.filter((column) => columnVisibility.value[column.key] !== false),
);

const hasTree = computed(() => typeof props.getSubRows === "function");
const expanderEnabled = computed(() => props.expandable || hasTree.value);
const firstColumnKey = computed(() => visibleColumns.value[0]?.key ?? "");

const {
  editableColumnKeys,
  isEditableColumn,
  editorKind,
  editOptionsFor,
  editPropsFor,
  editValue,
  editNumber,
  isEditingCell,
  beginEdit,
  commitEdit,
  cancelEdit,
  focusEditor,
} = useDataTableEditing({
  props,
  visibleColumns,
  onCommit: (payload) => emit("cellEdit", payload),
});

/** 需要由本组件自定义渲染的单元格列（首列折叠箭头 / 拖拽手柄 + 可编辑列）。 */
const cellSlotColumns = computed(() =>
  visibleColumns.value.filter(
    (column) =>
      (expanderEnabled.value && column.key === firstColumnKey.value) ||
      (props.rowDraggable && column.key === firstColumnKey.value) ||
      editableColumnKeys.value.has(column.key),
  ),
);
const cellSlotNames = computed(
  () => new Set(cellSlotColumns.value.map((column) => `${column.key}-cell`)),
);

const scrollEl = ref<HTMLElement | null>(null);
/** 统一虚拟滚动配置：以内容区为外部滚动元素，行高随密度变化。 */
const virtualizeConfig = computed(() => {
  if (!props.virtualize) return false;
  const base = typeof props.virtualize === "object" ? props.virtualize : {};
  return {
    estimateSize: props.virtualRowHeight ?? (density.value === "compact" ? 40 : 52),
    ...base,
    getScrollElement: () => scrollEl.value,
  };
});

const bodyClass = computed(() => [
  props.virtualize || isFullscreen.value ? "overflow-auto" : "overflow-x-auto",
  isFullscreen.value ? "min-h-0 flex-1" : "",
]);
const bodyStyle = computed(() =>
  props.virtualize && !isFullscreen.value ? { maxHeight: props.maxHeight } : undefined,
);

const densityOptions = computed<{ value: DataTableDensity; label: string }[]>(() => [
  { value: "default", label: uiConfig.dataTable.densityDefault },
  { value: "compact", label: uiConfig.dataTable.densityCompact },
]);

function setColumnVisible(key: string, visible: boolean): void {
  if (!visible && visibleColumns.value.length <= 1) return;
  columnVisibility.value = { ...columnVisibility.value, [key]: visible };
}

function exportData(): void {
  const columns = visibleColumns.value.filter((column) => column.exportable !== false);
  if (props.exportFormat === "xlsx") {
    const fileName = props.exportFileName ?? (props.title ? `${props.title}.xlsx` : "export.xlsx");
    downloadXlsx(buildXlsx(columns, props.data, props.title || "Sheet1"), fileName);
  } else {
    const fileName = props.exportFileName ?? (props.title ? `${props.title}.csv` : "export.csv");
    downloadCsv(buildCsv(columns, props.data), fileName);
  }
  emit("export");
}

const { activeFilters, hasActiveFilters, clearColumnFilters, columnHeader } = useDataTableHeader({
  visibleColumns,
  columnFilters,
  page,
});

const activeFiltersText = computed(() =>
  buildFilterSummary(activeFilters.value, filteredTotal.value, {
    active: uiConfig.dataTable.activeFilters,
    total: uiConfig.dataTable.filteredTotal,
  }),
);
const emptyTitleText = computed(() =>
  hasActiveFilters.value
    ? (props.filteredEmptyTitle ?? uiConfig.dataTable.filteredEmptyTitle)
    : (props.emptyTitle ?? uiConfig.dataTable.emptyTitle),
);
const emptyDescriptionText = computed(() =>
  hasActiveFilters.value
    ? (props.filteredEmptyDescription ?? uiConfig.dataTable.filteredEmptyDescription)
    : props.emptyDescription,
);
const emptyIconText = computed(() =>
  hasActiveFilters.value ? (props.filteredEmptyIcon ?? "i-lucide-filter-x") : props.emptyIcon,
);

const hasSummary = computed(() =>
  visibleColumns.value.some((column) => column.summary !== undefined),
);

function isColumnResizable(column: DataTableColumn): boolean {
  if (column.resizable !== undefined) return column.resizable;
  return props.columnResize;
}

interface HeaderRenderContext {
  header?: { getResizeHandler?: () => ((event: Event) => void) | undefined };
}

/** 表头单元格：可拖拽列宽时在右侧附加 resizer 手柄。 */
function renderHeader(column: DataTableColumn, ctx: HeaderRenderContext): unknown {
  const header = columnHeader(column);
  const content = typeof header === "function" ? header(ctx as never) : header;
  if (!isColumnResizable(column)) return content;
  const handler = ctx.header?.getResizeHandler?.();
  return h("div", { class: "relative flex min-w-0 items-center pe-2" }, [
    typeof content === "string" || typeof content === "number"
      ? h("span", { class: "min-w-0 truncate" }, content)
      : content,
    h("div", {
      role: "separator",
      "aria-orientation": "vertical",
      "aria-label": uiConfig.dataTable.resizeColumn,
      title: uiConfig.dataTable.resizeColumn,
      "data-slot": "column-resizer",
      "data-column": column.key,
      class:
        "absolute end-0 top-0 z-10 h-full w-1.5 cursor-col-resize touch-none select-none bg-transparent hover:bg-primary/40",
      onMousedown: (event: Event) => {
        event.stopPropagation();
        handler?.(event);
      },
      onTouchstart: (event: Event) => {
        event.stopPropagation();
        handler?.(event);
      },
      onClick: (event: Event) => event.stopPropagation(),
    }),
  ]);
}

const tableColumns = computed(() => {
  const rows = (tableData.value ?? []) as Record<string, unknown>[];
  const columns = visibleColumns.value.map((column, index) => {
    const resizable = isColumnResizable(column);
    const sized = columnSizing.value[column.key];
    const effectiveWidth = sized !== undefined ? `${sized}px` : column.width;
    const styles: Record<string, string> = {};
    if (effectiveWidth) styles.width = effectiveWidth;
    if (column.align) styles.textAlign = column.align;
    const style = Object.keys(styles).length ? styles : undefined;
    const size = widthToSize(effectiveWidth) ?? (resizable ? 150 : undefined);
    return {
      id: column.key,
      accessorKey: column.key,
      ...(size !== undefined ? { size } : {}),
      header: resizable
        ? (ctx: HeaderRenderContext) => renderHeader(column, ctx)
        : columnHeader(column),
      ...(hasSummary.value
        ? {
            footer: () => {
              if (column.summary !== undefined) {
                const value = computeColumnSummary(column, rows);
                return h(
                  "span",
                  { class: "tabular-nums", "data-slot": "summary-cell" },
                  value === null || value === undefined ? "" : String(value),
                );
              }
              if (index === 0) {
                return h(
                  "span",
                  { "data-slot": "summary-label" },
                  props.summaryLabel ?? uiConfig.dataTable.summary,
                );
              }
              return "";
            },
          }
        : {}),
      enableSorting: column.sortable ?? false,
      enableResizing: resizable,
      meta: {
        class: { th: column.headerClass, td: column.cellClass },
        ...(style ? { style: { th: style, td: style } } : {}),
      },
    };
  });
  if (props.selectable) {
    const selectColumn = selectionColumn() as Record<string, unknown>;
    if (hasSummary.value) selectColumn.footer = () => "";
    columns.unshift(selectColumn as never);
  }
  return columns as never;
});

const {
  filteredTotal,
  tableData,
  resolvedTotal,
  getRowId,
  selectedRows,
  selectedCount,
  selectedCountText,
  clearSelection,
} = useDataTableData({
  props,
  page,
  pageSize,
  rowSelection,
  columnFilters,
  visibleColumns,
});

/* ---------- 行拖拽排序 ---------- */

const dragFrom = ref<number | null>(null);
const dragOver = ref<number | null>(null);

const tableMeta = computed(() => ({
  class: {
    tr: (row: { index: number }) => {
      if (!props.rowDraggable) return "";
      const parts = ["data-table-row"];
      if (dragFrom.value === row.index) parts.push("opacity-40");
      else if (dragFrom.value !== null && dragOver.value === row.index) parts.push("bg-primary/10");
      return parts.join(" ");
    },
  },
}));

function rowElements(): HTMLElement[] {
  const root = scrollEl.value;
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>("tbody tr.data-table-row"));
}

function onRowDragMove(event: PointerEvent): void {
  if (dragFrom.value === null) return;
  const rows = rowElements();
  if (!rows.length) {
    dragOver.value = dragFrom.value;
    return;
  }
  let target = rows.length - 1;
  for (let index = 0; index < rows.length; index += 1) {
    const rect = rows[index].getBoundingClientRect();
    if (event.clientY < rect.top + rect.height / 2) {
      target = index;
      break;
    }
  }
  dragOver.value = target;
}

function stopRowDrag(): void {
  if (typeof window !== "undefined") {
    window.removeEventListener("pointermove", onRowDragMove);
    window.removeEventListener("pointerup", finishRowDrag);
    window.removeEventListener("pointercancel", stopRowDrag);
  }
  dragFrom.value = null;
  dragOver.value = null;
}

function finishRowDrag(): void {
  const from = dragFrom.value;
  const to = dragOver.value;
  if (from !== null && to !== null && from !== to) {
    const current = (tableData.value ?? []) as unknown[];
    const rows = reorderRows(current, from, to);
    if (rows !== current) emit("rowReorder", { from, to, row: current[from], rows });
  }
  stopRowDrag();
}

function startRowDrag(event: PointerEvent, cellRow: { index?: number } | null | undefined): void {
  if (!props.rowDraggable || typeof window === "undefined") return;
  if (event.button !== 0 && event.pointerType === "mouse") return;
  const from = typeof cellRow?.index === "number" ? cellRow.index : -1;
  if (from < 0) return;
  event.preventDefault();
  event.stopPropagation();
  dragFrom.value = from;
  dragOver.value = from;
  window.addEventListener("pointermove", onRowDragMove);
  window.addEventListener("pointerup", finishRowDrag);
  window.addEventListener("pointercancel", stopRowDrag);
}

onBeforeUnmount(stopRowDrag);

const resolvedUi = computed(() =>
  resolveUi(
    {
      base: "w-full",
      th:
        density.value === "compact"
          ? "px-3 py-2 text-xs font-medium text-muted"
          : "px-5 py-3 text-xs font-medium text-muted",
      td: density.value === "compact" ? "px-3 py-1.5" : "px-5 py-3",
      tr: "border-b border-default/60 last:border-0 [[data-expanded=true]+&]:[&>td]:py-0",
      separator: "hidden",
      empty: "p-0",
      loading: "p-0",
      tfoot: "bg-elevated/40 text-highlighted",
    },
    props.ui,
  ),
);

const rootClass = computed(
  () =>
    resolveUi(
      {
        root: [
          "overflow-hidden rounded-lg",
          props.bordered ? "border border-default bg-default" : "",
          isFullscreen.value
            ? "fixed inset-0 z-50 flex flex-col rounded-none border-0 bg-default p-4"
            : "",
        ],
      },
      undefined,
      props.class,
    ).root,
);
</script>

<template>
  <section data-slot="root" :class="rootClass">
    <DataTableToolbar
      v-if="
        title ||
        description ||
        $slots.toolbar ||
        showSettings ||
        showExport ||
        showFullscreen ||
        hasActiveFilters
      "
      :title="title"
      :description="description"
      :show-settings="showSettings"
      :show-export="showExport"
      :export-format="exportFormat"
      :show-fullscreen="showFullscreen"
      :has-active-filters="hasActiveFilters"
      :active-filters-text="activeFiltersText"
      :is-fullscreen="isFullscreen"
      :density="density"
      :density-options="densityOptions"
      :columns="columns"
      :column-visibility="columnVisibility"
      :selected-rows="selectedRows"
      :selected-count="selectedCount"
      @update:density="density = $event"
      @clear-filters="clearColumnFilters"
      @clear-selection="clearSelection"
      @export="exportData"
      @toggle-fullscreen="isFullscreen = !isFullscreen"
      @toggle-column="setColumnVisible"
    >
      <template v-if="$slots.toolbar" #toolbar="slotProps">
        <slot name="toolbar" v-bind="slotProps" />
      </template>
    </DataTableToolbar>

    <div
      v-if="showSelectionBar && selectedCount > 0"
      data-slot="selection"
      class="flex flex-wrap items-center gap-2 border-b border-default/60 bg-elevated/40 px-5 py-2"
    >
      <span class="text-xs text-muted">{{ selectedCountText }}</span>
      <slot name="selection" :selected-rows="selectedRows" :clear-selection="clearSelection" />
      <UButton
        class="ms-auto"
        size="xs"
        color="neutral"
        variant="ghost"
        icon="i-lucide-x"
        :aria-label="uiConfig.dataTable.clearSelection"
        @click="clearSelection"
      >
        {{ uiConfig.dataTable.clearSelection }}
      </UButton>
    </div>

    <div v-if="hasError" data-slot="error" class="p-4">
      <slot name="error" :error="error" :retry="() => emit('retry')">
        <Result status="error" :title="errorTitleText" :description="errorMessage" bordered>
          <template v-if="retryable" #extra>
            <UButton
              type="button"
              color="primary"
              variant="soft"
              icon="i-lucide-rotate-ccw"
              @click="emit('retry')"
            >
              {{ uiConfig.dataTable.retry }}
            </UButton>
          </template>
        </Result>
      </slot>
    </div>

    <div v-else ref="scrollEl" data-slot="body" :class="bodyClass" :style="bodyStyle">
      <UTable
        v-model:row-selection="rowSelection"
        v-model:expanded="expanded"
        v-model:sorting="sorting"
        v-model:column-sizing="columnSizing"
        :data="tableData"
        :columns="tableColumns"
        :get-row-id="getRowId"
        :get-sub-rows="getSubRows"
        :loading="loading"
        :sticky="sticky"
        :virtualize="virtualizeConfig"
        :column-pinning="effectivePinning"
        :column-sizing-options="
          columnResize
            ? { enableColumnResizing: true, columnResizeMode: 'onChange' as const }
            : undefined
        "
        :meta="tableMeta"
        :sorting-options="manualSorting ? { manualSorting: true } : undefined"
        :ui="resolvedUi"
        @update:column-pinning="(value: DataTablePinning) => (pinnedState = value)"
      >
        <template v-for="name in forwardedSlots" :key="name" #[name]="slotProps">
          <slot :name="name" v-bind="slotProps ?? {}" />
        </template>

        <template
          v-for="column in cellSlotColumns"
          :key="column.key"
          #[`${column.key}-cell`]="cell"
        >
          <div
            class="flex items-center gap-1.5"
            :class="isEditableColumn(column) ? 'cursor-text' : ''"
            :style="
              expanderEnabled && column.key === firstColumnKey
                ? { paddingLeft: `${rowDepth(cell.row) * resolveRowIndent(rowIndent)}px` }
                : undefined
            "
            @click="editTrigger === 'click' ? beginEdit(cell) : undefined"
            @dblclick="editTrigger === 'dblclick' ? beginEdit(cell) : undefined"
          >
            <template v-if="expanderEnabled && column.key === firstColumnKey">
              <button
                v-if="rowCanExpand(cell.row, expandable)"
                type="button"
                class="relative grid size-5 shrink-0 place-items-center rounded text-muted transition after:absolute after:-inset-1 after:content-[''] hover:bg-elevated hover:text-default"
                :aria-label="
                  rowIsExpanded(cell.row) ? uiConfig.dataTable.collapse : uiConfig.dataTable.expand
                "
                :aria-expanded="rowIsExpanded(cell.row)"
                @click.stop="toggleRowExpanded(cell.row)"
              >
                <UIcon
                  name="i-lucide-chevron-right"
                  class="size-3.5 transition-transform"
                  :class="rotateExpandedIcon && rowIsExpanded(cell.row) ? 'rotate-90' : ''"
                />
              </button>
              <span v-else class="inline-block size-5 shrink-0" />
            </template>

            <button
              v-if="rowDraggable && column.key === firstColumnKey"
              type="button"
              data-slot="drag-handle"
              class="relative grid size-5 shrink-0 cursor-grab touch-none place-items-center rounded text-muted transition after:absolute after:-inset-1 after:content-[''] hover:bg-elevated hover:text-default active:cursor-grabbing"
              :aria-label="uiConfig.dataTable.dragRow"
              :title="uiConfig.dataTable.dragRow"
              @pointerdown="startRowDrag($event, cell.row)"
              @click.stop
            >
              <UIcon name="i-lucide-grip-vertical" class="size-3.5" aria-hidden="true" />
            </button>

            <UInput
              v-if="isEditingCell(cell) && editorKind(cell.column.id) === 'text'"
              :ref="focusEditor"
              v-bind="editPropsFor(cell.column.id)"
              v-model="editValue"
              size="sm"
              variant="outline"
              class="min-w-24"
              @click.stop
              @keydown.enter.prevent.stop="commitEdit(cell)"
              @keydown.esc.prevent.stop="cancelEdit"
              @blur="commitEdit(cell)"
            />
            <UInputNumber
              v-else-if="isEditingCell(cell) && editorKind(cell.column.id) === 'number'"
              :ref="focusEditor"
              v-bind="editPropsFor(cell.column.id)"
              v-model="editNumber"
              size="sm"
              variant="outline"
              class="min-w-24"
              @click.stop
              @keydown.enter.prevent.stop="commitEdit(cell)"
              @keydown.esc.prevent.stop="cancelEdit"
              @blur="commitEdit(cell)"
            />
            <USelect
              v-else-if="isEditingCell(cell) && editorKind(cell.column.id) === 'select'"
              :ref="focusEditor"
              v-bind="editPropsFor(cell.column.id)"
              v-model="editValue"
              :items="editOptionsFor(cell.column.id)"
              size="sm"
              variant="outline"
              class="min-w-24"
              @click.stop
              @keydown.enter.prevent.stop="commitEdit(cell)"
              @keydown.esc.prevent.stop="cancelEdit"
              @blur="commitEdit(cell)"
            />
            <template v-else>
              <slot
                v-if="slots[`${column.key}-cell`]"
                :name="`${column.key}-cell`"
                v-bind="cell ?? {}"
              />
              <span v-else class="min-w-0 truncate">{{ cell.getValue() }}</span>
            </template>
          </div>
        </template>

        <template v-if="$slots.expanded" #expanded="slotProps">
          <div class="px-5 py-3">
            <slot name="expanded" v-bind="slotProps ?? {}" />
          </div>
        </template>

        <template #empty>
          <slot name="empty">
            <EmptyState
              inline
              :icon="emptyIconText"
              :title="emptyTitleText"
              :description="emptyDescriptionText"
              :action-label="hasActiveFilters ? uiConfig.dataTable.clearFilters : undefined"
              @action="clearColumnFilters"
            />
          </slot>
        </template>

        <template #loading>
          <slot name="loading">
            <LoadingSkeleton variant="list" :rows="loadingRows" />
          </slot>
        </template>
      </UTable>
    </div>

    <footer
      v-if="total !== undefined || paginate || $slots.footer"
      data-slot="footer"
      class="border-t border-default px-5 py-3"
    >
      <slot name="footer">
        <TablePagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="resolvedTotal"
          :unit-label="unitLabel"
          :size-options="pageSizeOptions"
        />
      </slot>
    </footer>
  </section>
</template>
