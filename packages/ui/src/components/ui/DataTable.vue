<script setup lang="ts">
/**
 * 通用数据表：`UTable` + 工具栏 + 三态（loading / empty / error）+ 分页 + 行选择。
 *
 * <p>列用轻量 schema（`DataTableColumn`）描述，复杂单元格通过
 * `#<key>-cell="{ row, getValue }"` 插槽渲染；其余插槽原样转发给 `UTable`。
 * 不绑定任何业务字段或请求逻辑。
 */
import {
  computed,
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  useSlots,
  useTemplateRef,
  watch,
  type PropType,
  type VNodeChild,
} from "vue";
import { Teleport } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import USelect from "@nuxt/ui/components/Select.vue";
import {
  resolveUi,
  type DataTableCellRenderContext,
  type DataTableColumn,
  type DataTableColumnGroup,
  type DataTableColumnTree,
  type DataTableDensity,
  type DataTableExpanded,
  type DataTableExportContext,
  type DataTableExportScope,
  type DataTableFilterChangeEvent,
  type DataTableFilterState,
  type DataTablePinning,
  type DataTableRowClickEvent,
  type DataTableRowReorderEvent,
  type DataTableRowSelectionResult,
  type DataTableSort,
  type DataTableSummaryCellContext,
} from "../../ui";
import type { DataTableProps } from "../../props";
import { uiConfig } from "../../config";
import { useFullscreen } from "../../composables/useFullscreen";
import { useTablePersistence } from "../../composables/useTablePersistence";
import { buildCsv, downloadCsv } from "../../composables/useTableExport";
import { useDataTableData } from "../../composables/useDataTableData";
import { useDataTableEditing } from "../../composables/useDataTableEditing";
import { useDataTableFilterBridge } from "../../composables/useDataTableFilterBridge";
import { useDataTableHeader } from "../../composables/useDataTableHeader";
import { useDataTableRowDrag } from "../../composables/useDataTableRowDrag";
import { useDataTableTree, type ExpandableRowLike } from "../../composables/useDataTableTree";
import EmptyState from "./EmptyState.vue";
import LoadingSkeleton from "./LoadingSkeleton.vue";
import Result from "../feedback/Result.vue";
import TablePagination from "./TablePagination.vue";
import DataTableToolbar from "./DataTableToolbar.vue";
import { buildFilterSummary } from "./tableFiltering";
import { DEFAULT_PAGE_SIZE_OPTIONS, pageOffset } from "./tablePaging";
import {
  computeColumnSummary,
  displayCellText,
  formatColumnValue,
  isCellSpanHidden,
  isColumnExportable,
  isDataTableColumnGroup,
  normalizeCellSpan,
  orderColumnTree,
  resolveColumnCellValue,
  resolveRowIndent,
  rowCanExpand,
  rowDepth,
  rowIsExpanded,
  selectionColumn,
  widthToSize,
  type CellSpan,
} from "./dataTableModel";
import {
  alignJustifyClass,
  cssWidthValue,
  DEFAULT_COLUMN_SIZE,
  isPinnedColumn,
  resolveColumnBounds,
  resolveColumnWidth,
} from "./dataTableColumn";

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
/** TanStack 展开状态不含布尔 false；false（全部收起）映射为空表对象。 */
const tableExpanded = computed<true | Record<string, boolean>>({
  get: () => (expanded.value === false ? {} : expanded.value),
  set: (value) => {
    expanded.value = value ?? {};
  },
});
const sorting = defineModel<DataTableSort[]>("sorting", { default: () => [] });
const columnPinning = defineModel<DataTablePinning>("columnPinning", { default: () => ({}) });
const columnFilters = defineModel<DataTableFilterState>("columnFilters", {
  default: () => ({}),
});
const columnSizing = defineModel<Record<string, number>>("columnSizing", {
  default: () => ({}),
});
const columnOrder = defineModel<string[]>("columnOrder", {
  default: () => [],
});
const currentRowKey = defineModel<string | number | null>("currentRowKey", {
  default: null,
});
const pinningTouched = ref(false);
const { isFullscreen } = useFullscreen();

// 注意：此处刻意保留 withDefaults 与 props 对象——整体转发给组合式函数的
// props 必须保持响应式对象引用；若改为解构再打包成对象字面量传参，
// 字面量会在 setup 执行时求值一次，丢失响应性（事件处理器内读到过期快照）。
const props = withDefaults(defineProps<DataTableProps>(), {
  rowId: undefined,
  loading: false,
  loadingMode: "skeleton",
  loadingOverlayInteractive: true,
  error: null,
  errorTitle: undefined,
  retryable: false,
  total: undefined,
  unitLabel: undefined,
  pageSizeOptions: () => [...DEFAULT_PAGE_SIZE_OPTIONS],
  paginate: false,
  title: "",
  description: "",
  emptyTitle: undefined,
  emptyDescription: undefined,
  emptyIcon: "i-lucide-inbox",
  selectable: false,
  rowSelectable: undefined,
  sticky: false,
  expandable: false,
  rowExpandable: undefined,
  selectAllFiltered: undefined,
  getSubRows: undefined,
  loadChildren: undefined,
  expandStrategy: "default",
  showExpandControls: undefined,
  rowIndent: 20,
  rotateExpandedIcon: true,
  editable: false,
  editTrigger: "dblclick",
  virtualize: false,
  maxHeight: "28rem",
  virtualRowHeight: undefined,
  manualSorting: false,
  manualFiltering: false,
  applyFilters: undefined,
  filterDebounce: 300,
  showRefresh: false,
  showFullscreen: false,
  storageKey: undefined,
  bordered: true,
  showSelectionBar: true,
  showSettings: false,
  showExport: false,
  exportFormat: "csv",
  exportScope: "page",
  exportFileName: undefined,
  exportFn: undefined,
  exporting: false,
  summaryLabel: undefined,
  summaryScope: "page",
  columnResize: false,
  rowDraggable: false,
  canDrop: undefined,
  stripe: false,
  hover: true,
  highlightCurrentRow: false,
  spanMethod: undefined,
  ui: undefined,
});
const emit = defineEmits<{
  retry: [];
  /** 点击工具栏刷新入口（或调用 `refresh()`）时触发，可直接绑定 `useServerTable` 的 `reload`。 */
  refresh: [];
  /** 导出完成（内置下载或 `exportFn` 成功返回后触发），携带导出上下文。 */
  export: [event: DataTableExportContext];
  /** 单元格编辑提交（值有变化时触发），由调用方决定如何写回数据源。 */
  cellEdit: [{ row: unknown; key: string; value: string | number | boolean | null }];
  /** 行拖拽排序完成，`rows` 为按当前页 / 筛选结果重排后的新数组。 */
  rowReorder: [event: DataTableRowReorderEvent];
  /** 表头筛选变更（结构化值）；`key` 为 `null` 表示清空全部筛选。 */
  filterChange: [event: DataTableFilterChangeEvent];
  /** 行点击（交互控件内部的点击不触发）。 */
  rowClick: [event: DataTableRowClickEvent];
}>();

defineSlots<{
  /** 工具栏右侧自定义操作区。 */
  toolbar?: (props: {
    selectedRows: unknown[];
    selectedRowKeys: string[];
    selectedCount: number;
    clearSelection: () => void;
  }) => unknown;
  /** 选中行后的批量操作区。 */
  selection?: (props: {
    selectedRows: unknown[];
    selectedRowKeys: string[];
    selectedCount: number;
    clearSelection: () => void;
  }) => unknown;
  /** 错误态自定义内容。 */
  error?: (props: { error: DataTableProps["error"]; retry: () => void }) => unknown;
  /** 分页区。 */
  footer?: () => unknown;
  /** 空数据态。 */
  empty?: () => unknown;
  /** 加载态。 */
  loading?: () => unknown;
  /** 合计行单元格插槽：按单元格调用，可完全自定义汇总内容。 */
  summary?: (props: DataTableSummaryCellContext) => unknown;
  /** 指定列的合计单元格插槽：`#<列 key>-summary`。 */
  [key: `${string}-summary`]: ((props: DataTableSummaryCellContext) => unknown) | undefined;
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
      name !== "summary" &&
      !name.endsWith("-summary") &&
      !cellSlotNames.value.has(name),
  ),
);

/** 递归展开列树为叶列；`visibility` 传入时同时应用分组与叶列显隐。 */
function collectLeafColumns(
  columns: DataTableColumnTree[],
  visibility?: Record<string, boolean>,
): DataTableColumn[] {
  const leaves: DataTableColumn[] = [];
  for (const column of columns) {
    if (visibility && column.key && visibility[column.key] === false) continue;
    if (isDataTableColumnGroup(column)) {
      leaves.push(...collectLeafColumns(column.children, visibility));
    } else leaves.push(column);
  }
  return leaves;
}

const orderedColumns = computed(() => orderColumnTree(props.columns, columnOrder.value));
const allColumns = computed(() => collectLeafColumns(orderedColumns.value));

const schemaPinning = computed<DataTablePinning>(() => {
  const left: string[] = [];
  const right: string[] = [];
  const walk = (columns: DataTableColumnTree[], inherited?: "left" | "right"): void => {
    for (const column of columns) {
      const pinned = column.pinned ?? inherited;
      if (isDataTableColumnGroup(column)) {
        walk(column.children, pinned);
      } else if (pinned === "left") {
        left.push(column.key);
      } else if (pinned === "right") {
        right.push(column.key);
      }
    }
  };
  walk(orderedColumns.value);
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
  if (!props.selectable || allColumns.value.some((column) => column.type === "selection")) {
    return pinnedState.value;
  }
  const left = pinnedState.value.left ?? [];
  if (left.includes("__select")) return pinnedState.value;
  return { ...pinnedState.value, left: ["__select", ...left] };
});

/** 行级可选 / 可展开控制：通过闭包读取 props，随后续变更实时生效。 */
const rowSelectionOptions = {
  enableRowSelection: (row: { original?: unknown }) => {
    const option = props.rowSelectable;
    if (typeof option === "function") return Boolean(option(row.original));
    return option !== false;
  },
};

let treeRows = (): unknown[] => [];
let treeRowIdResolver = (): ((row: Record<string, unknown>) => string) | undefined => undefined;
const {
  lazyStates,
  lazyVersion,
  resolveSubRows,
  rowKeyOf,
  rowExpandableByConfig,
  expandedOptions,
  collectTreeEntries,
  handleToggleExpand,
  expandAll,
  collapseAll,
} = useDataTableTree({
  props,
  expanded,
  rows: () => treeRows(),
  rowIdResolver: () => treeRowIdResolver(),
});

useTablePersistence({
  storageKey: () => props.storageKey,
  density,
  columnVisibility,
  columnPinning: pinnedState,
  columnOrder,
  columnSizing,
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
  collectLeafColumns(orderedColumns.value, columnVisibility.value),
);

const hasTree = computed(
  () => typeof props.getSubRows === "function" || typeof props.loadChildren === "function",
);
const effectiveGetSubRows = computed(() => (hasTree.value ? resolveSubRows : undefined));
const tableGetRowId = computed(() => {
  const fn = getRowId.value;
  return fn ? (row: unknown) => fn(row as Record<string, unknown>) : undefined;
});
const tableGetSubRows = computed(() => {
  const fn = effectiveGetSubRows.value;
  return fn ? (row: unknown) => fn(row as Record<string, unknown>) : undefined;
});
const expandControlsVisible = computed(() => props.showExpandControls ?? hasTree.value);
const hasSelectionSchema = computed(() =>
  visibleColumns.value.some((column) => column.type === "selection"),
);
const hasExpandSchema = computed(() =>
  visibleColumns.value.some((column) => column.type === "expand"),
);
const expanderEnabled = computed(() => props.expandable || hasTree.value || hasExpandSchema.value);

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

/** 需要由本组件接管渲染的单元格列（仅内联编辑列；展开 / 拖拽为独立语义列）。 */
const cellSlotColumns = computed(() =>
  visibleColumns.value.filter((column) => editableColumnKeys.value.has(column.key)),
);
const cellSlotNames = computed(
  () => new Set(cellSlotColumns.value.map((column) => `${column.key}-cell`)),
);

const scrollEl = useTemplateRef<HTMLElement>("scrollEl");
const bodyWidth = ref(0);
let bodyResizeObserver: ResizeObserver | undefined;

function observeBodyWidth(el: HTMLElement | null): void {
  bodyResizeObserver?.disconnect();
  bodyResizeObserver = undefined;
  if (!el) {
    bodyWidth.value = 0;
    return;
  }
  bodyWidth.value = el.clientWidth;
  bodyResizeObserver = new ResizeObserver((entries) => {
    bodyWidth.value = entries[0]?.contentRect.width ?? el.clientWidth;
  });
  bodyResizeObserver.observe(el);
}

watch(scrollEl, (el) => observeBodyWidth(el), { flush: "post" });
onMounted(() => observeBodyWidth(scrollEl.value));
onBeforeUnmount(() => bodyResizeObserver?.disconnect());
const widthToSizeOptions = computed(() => ({
  containerWidth: bodyWidth.value > 0 ? bodyWidth.value : undefined,
}));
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

function setColumnOrder(keys: string[]): void {
  columnOrder.value = [...keys];
}

function setColumnPinned(key: string, pinned: "left" | "right" | undefined): void {
  const current = pinnedState.value;
  const left = (current.left ?? []).filter((item) => item !== key);
  const right = (current.right ?? []).filter((item) => item !== key);
  if (pinned === "left") left.push(key);
  else if (pinned === "right") right.push(key);
  pinnedState.value = {
    ...(left.length ? { left } : {}),
    ...(right.length ? { right } : {}),
  };
}

function resetSettings(): void {
  density.value = "default";
  columnVisibility.value = {};
  columnSizing.value = {};
  columnOrder.value = [];
  columnPinning.value = {};
  pinningTouched.value = false;
}

const exportingInternal = ref(false);
const exportBusy = computed(() => props.exporting || exportingInternal.value);

function exportFileNameFor(format: DataTableExportContext["format"]): string {
  if (props.exportFileName) return props.exportFileName;
  if (format === "xlsx") return props.title ? `${props.title}.xlsx` : "export.xlsx";
  return props.title ? `${props.title}.csv` : "export.csv";
}

function resolveExportRows(scope: DataTableExportScope): unknown[] {
  if (scope === "selected") return selectedRows.value;
  if (scope === "filtered") return filteredData.value;
  return (tableData.value ?? []) as unknown[];
}

/** 导出：本地按范围取行并复用列格式化；提供 `exportFn` 时交由外部/服务端处理。 */
async function exportData(scopeOverride?: DataTableExportScope): Promise<void> {
  if (exportingInternal.value) return;
  const scope = scopeOverride ?? props.exportScope;
  const format = props.exportFormat;
  const fileName = exportFileNameFor(format);
  const columns = visibleColumns.value.filter((column) => isColumnExportable(column));
  const rows = resolveExportRows(scope);
  const context: DataTableExportContext = {
    scope,
    format,
    fileName,
    columns,
    rows,
    filters: bridgedFilters(),
    selectedRowKeys: [...selectedRowKeys.value],
  };
  if (props.exportFn) {
    exportingInternal.value = true;
    try {
      await props.exportFn(context);
      emit("export", context);
    } catch {
      return;
    } finally {
      exportingInternal.value = false;
    }
    return;
  }
  if (format === "xlsx") {
    exportingInternal.value = true;
    try {
      const { buildXlsx, downloadXlsx } = await import("../../composables/tableXlsx");
      downloadXlsx(buildXlsx(columns, rows, props.title || "Sheet1"), fileName);
    } finally {
      exportingInternal.value = false;
    }
  } else {
    downloadCsv(buildCsv(columns, rows), fileName);
  }
  emit("export", context);
}

const { activeFilters, hasActiveFilters, clearColumnFilters, columnHeader } = useDataTableHeader({
  visibleColumns,
  columnFilters,
  onFilterChange: (event) => emit("filterChange", event),
});

const { bridgedFilters } = useDataTableFilterBridge({
  props,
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

interface TableCellRow {
  id?: string;
  original?: unknown;
  index?: number;
  depth?: number;
  subRows?: unknown[];
  getCanExpand?: () => boolean;
  getIsExpanded?: () => boolean;
  toggleExpanded?: () => void;
}

interface TableCellContext {
  row?: TableCellRow;
  getValue?: () => unknown;
}

const pageOffsetValue = computed(() => pageOffset(page.value, pageSize.value));

/** 列级或表格级 `spanMethod` 求值；异常或空返回回退 1x1。 */
function resolveCellSpan(
  column: DataTableColumn,
  cell: TableCellContext,
  columnIndex: number,
): CellSpan {
  const method = column.spanMethod ?? props.spanMethod;
  if (!method) return { rowspan: 1, colspan: 1 };
  const rowIndex = typeof cell.row?.index === "number" ? cell.row.index : 0;
  const rawValue = cell.getValue?.();
  try {
    return normalizeCellSpan(
      method({
        row: cell.row?.original,
        rowIndex,
        column,
        columnKey: column.key,
        columnIndex,
        value: rawValue,
        getValue: () => rawValue,
      }),
    );
  } catch {
    return { rowspan: 1, colspan: 1 };
  }
}

/** 溢出单元格：单行截断，悬停 / 聚焦时在 body 下显示完整内容提示，避免被表格滚动容器裁剪。 */
const EllipsisCell = defineComponent({
  name: "DataTableEllipsisCell",
  props: {
    text: { type: String, required: true },
    columnKey: { type: String, default: undefined },
  },
  setup(componentProps) {
    const open = ref(false);
    const anchor = ref<HTMLElement | null>(null);
    const position = ref({ left: 0, top: 0 });

    function show(): void {
      const el = anchor.value;
      if (el) {
        const rect = el.getBoundingClientRect();
        position.value = { left: rect.left, top: Math.max(4, rect.top - 6) };
      }
      open.value = true;
    }

    function hide(): void {
      open.value = false;
    }

    return () => {
      const content = h(
        "span",
        {
          ref: anchor,
          class: "block min-w-0 truncate",
          title: componentProps.text,
          onMouseenter: show,
          onMouseleave: hide,
        },
        [
          h(
            "span",
            componentProps.columnKey ? { "data-column": componentProps.columnKey } : {},
            componentProps.text,
          ),
        ],
      );
      if (!open.value) return content;
      return [
        content,
        h(Teleport, { to: "body" }, [
          h(
            "div",
            {
              role: "tooltip",
              "data-slot": "cell-tooltip",
              class:
                "pointer-events-none fixed z-tooltip max-w-xs break-words rounded-sm bg-elevated px-2 py-1 text-xs text-highlighted shadow-pop ring ring-default",
              style: {
                left: `${position.value.left}px`,
                top: `${position.value.top}px`,
                transform: "translateY(-100%)",
              },
            },
            componentProps.text,
          ),
        ]),
      ];
    };
  },
});

/** 单元格内容：`render` 优先，其次 `formatter`，最后按纯文本展示；溢出列附带 tooltip。 */
function renderCellContent(column: DataTableColumn, cell: TableCellContext): VNodeChild {
  const rowIndex = typeof cell.row?.index === "number" ? cell.row.index : 0;
  const original = cell.row?.original;
  const resolved = resolveColumnCellValue(
    column,
    cell.getValue?.(),
    rowIndex,
    pageOffsetValue.value,
  );
  const ellipsis = Boolean(column.ellipsis ?? column.showOverflowTooltip);
  if (typeof column.render === "function") {
    const rendered = column.render({
      row: original,
      value: resolved,
      column,
      rowIndex,
      getValue: () => resolved,
    } satisfies DataTableCellRenderContext);
    return h(
      "div",
      {
        class: [
          "min-w-0 max-w-full align-bottom",
          ellipsis ? "inline-block truncate" : "inline-block",
        ],
        "data-column": column.key,
        ...(ellipsis ? { "data-slot": "ellipsis" } : {}),
      },
      [rendered],
    );
  }
  const text = displayCellText(formatColumnValue(column, resolved, original));
  if (!ellipsis) {
    return h("span", { class: "block min-w-0 truncate" }, [
      h("span", { "data-column": column.key }, text),
    ]);
  }
  return h(EllipsisCell, { text, columnKey: column.key });
}

const TableCellContent = defineComponent({
  name: "DataTableCellContent",
  props: {
    column: { type: Object as PropType<DataTableColumn>, required: true },
    cell: { type: Object as PropType<TableCellContext>, required: true },
  },
  setup(componentProps) {
    return () => renderCellContent(componentProps.column, componentProps.cell);
  },
});

function renderExpandCell(cell: TableCellContext, column?: DataTableColumn): VNodeChild {
  const row = cell.row as ExpandableRowLike | undefined;
  const key = rowKeyOf(row);
  const lazyState = key ? lazyStates.value[key] : undefined;
  const loading = lazyState?.status === "loading";
  const failed = lazyState?.status === "error";
  const canExpand = rowCanExpand(row, props.expandable) || loading || failed;
  const expanded = rowIsExpanded(row);
  const indent = rowDepth(row) * resolveRowIndent(props.rowIndent);
  const stopClick = (event: MouseEvent) => event.stopPropagation();
  const content = loading
    ? h(
        "button",
        {
          type: "button",
          disabled: true,
          class:
            "relative grid size-5 shrink-0 cursor-wait place-items-center rounded-sm text-muted",
          "aria-label": uiConfig.dataTable.loadingChildren,
          "aria-busy": true,
          "data-slot": "expand-loading",
          onClick: stopClick,
        },
        [h(UIcon, { name: "i-lucide-loader-circle", class: "size-3.5 animate-spin" })],
      )
    : failed
      ? h(
          "button",
          {
            type: "button",
            class:
              "relative grid size-5 shrink-0 place-items-center rounded-sm text-error transition after:absolute after:-inset-1 after:content-[''] hover:bg-elevated",
            "aria-label": uiConfig.dataTable.loadChildrenFailed,
            title: uiConfig.dataTable.loadChildrenFailed,
            "data-slot": "expand-retry",
            onClick: (event: MouseEvent) => {
              event.stopPropagation();
              void handleToggleExpand(row);
            },
          },
          [h(UIcon, { name: "i-lucide-circle-alert", class: "size-3.5" })],
        )
      : canExpand
        ? h(
            "button",
            {
              type: "button",
              class:
                "relative grid size-5 shrink-0 place-items-center rounded-sm text-muted transition after:absolute after:-inset-1 after:content-[''] hover:bg-elevated hover:text-default",
              "aria-label": expanded ? uiConfig.dataTable.collapse : uiConfig.dataTable.expand,
              "aria-expanded": expanded,
              onClick: (event: MouseEvent) => {
                event.stopPropagation();
                void handleToggleExpand(row);
              },
            },
            [
              h(UIcon, {
                name: "i-lucide-chevron-right",
                class: [
                  "size-3.5 transition-transform",
                  props.rotateExpandedIcon && expanded ? "rotate-90" : "",
                ],
              }),
            ],
          )
        : h("span", { class: "inline-block size-5 shrink-0" });
  return h(
    "div",
    {
      class: ["flex items-center gap-1.5", alignJustifyClass(column?.align)],
      ...(indent ? { style: { paddingLeft: `${indent}px` } } : {}),
    },
    [content],
  );
}

/** 表格行的稳定 id：优先 UTable 行 id（由 `getRowId` 生成），其次原始行 `rowId` 字段 / 下标。 */
function tableRowId(row: TableCellContext["row"] | undefined): string {
  if (!row) return "";
  if (row.id !== undefined && row.id !== null && row.id !== "") return String(row.id);
  const original = row.original;
  if (original && typeof original === "object" && props.rowId) {
    const value = (original as Record<string, unknown>)[props.rowId];
    if (value !== undefined && value !== null && value !== "") return String(value);
  }
  return typeof row.index === "number" ? String(row.index) : "";
}

function renderDragHandle(cell: TableCellContext): VNodeChild {
  const rowId = tableRowId(cell.row);
  return h(
    "button",
    {
      type: "button",
      "data-slot": "drag-handle",
      "data-row-id": rowId,
      class:
        "relative grid size-5 shrink-0 cursor-grab touch-none place-items-center rounded-sm text-muted transition after:absolute after:-inset-1 after:content-[''] hover:bg-elevated hover:text-default active:cursor-grabbing",
      "aria-label": uiConfig.dataTable.dragRow,
      title: uiConfig.dataTable.dragRow,
      onPointerdown: (event: PointerEvent) => startRowDrag(event, cell),
      onClick: (event: MouseEvent) => event.stopPropagation(),
    },
    [h(UIcon, { name: "i-lucide-grip-vertical", class: "size-3.5", "aria-hidden": "true" })],
  );
}

function escapeColumnKey(key: string): string {
  return CSS.escape(key);
}

/** 双击列宽手柄：按表头与单元格内容的最大宽度自适应，并收敛到列宽上下界。 */
function autoFitColumn(column: DataTableColumn): void {
  const bounds = resolveColumnBounds(column, widthToSizeOptions.value);
  let contentWidth = 0;
  const root = scrollEl.value;
  if (root) {
    const nodes = root.querySelectorAll<HTMLElement>(
      `[data-column="${escapeColumnKey(column.key)}"]`,
    );
    nodes.forEach((node) => {
      if (node.getAttribute("data-slot") === "column-resizer") return;
      const measured = Math.max(
        node.scrollWidth || 0,
        Math.ceil(node.getBoundingClientRect().width || 0),
      );
      if (measured > contentWidth) contentWidth = measured;
    });
  }
  const horizontalPadding = density.value === "compact" ? 24 : 40;
  let width = contentWidth > 0 ? Math.ceil(contentWidth + horizontalPadding) : 80;
  if (bounds.min !== undefined) width = Math.max(width, bounds.min);
  if (bounds.max !== undefined) width = Math.min(width, bounds.max);
  width = Math.max(width, 1);
  columnSizing.value = { ...columnSizing.value, [column.key]: width };
}

/** 表头单元格：可拖拽列宽时在右侧附加 resizer 手柄。 */
function renderHeader(column: DataTableColumn, ctx: HeaderRenderContext): unknown {
  const header = columnHeader(column);
  const content = typeof header === "function" ? header(ctx as never) : header;
  if (!isColumnResizable(column)) return content;
  const handler = ctx.header?.getResizeHandler?.();
  return h(
    "div",
    {
      class: ["relative flex min-w-0 items-center pe-2", alignJustifyClass(column.align)],
    },
    [
      typeof content === "string" || typeof content === "number"
        ? h("span", { class: "min-w-0 truncate", "data-column": column.key }, content)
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
        onDblclick: (event: MouseEvent) => {
          event.preventDefault();
          event.stopPropagation();
          autoFitColumn(column);
        },
      }),
    ],
  );
}

const tableColumns = computed(() => {
  const rows = summarySourceRows.value;
  const leading: Record<string, unknown>[] = [];

  function renderDefaultSummary(
    column: DataTableColumn | undefined,
    dataIndex: number,
    value: unknown,
  ): VNodeChild {
    const labelText = props.summaryLabel ?? uiConfig.dataTable.summary;
    const showLabel = Boolean(column) && dataIndex === 0;
    const hasValue = column?.summary !== undefined;
    const label = showLabel
      ? h("span", { "data-slot": "summary-label", class: "text-muted" }, labelText)
      : null;
    const valueNode = hasValue
      ? h(
          "span",
          { class: "tabular-nums", "data-slot": "summary-cell" },
          value === null || value === undefined ? "" : String(value),
        )
      : null;
    if (label && valueNode)
      return h("span", { class: "inline-flex items-baseline gap-2" }, [label, valueNode]);
    return label ?? valueNode ?? "";
  }

  function summaryFooter(column: DataTableColumn | undefined, dataIndex: number) {
    if (!hasSummary.value) return undefined;
    return () => {
      const value = column?.summary !== undefined ? computeColumnSummary(column, rows) : undefined;
      const label = props.summaryLabel ?? uiConfig.dataTable.summary;
      const scoped = (column?.key ? slots[`${column.key}-summary`] : undefined) ?? slots.summary;
      if (scoped) {
        const context: DataTableSummaryCellContext = {
          column,
          value,
          rows,
          scope: props.summaryScope,
          isFirst: Boolean(column) && dataIndex === 0,
          label,
        };
        return scoped(context);
      }
      return renderDefaultSummary(column, dataIndex, value);
    };
  }

  function buildSelectionColumn(column?: DataTableColumn): Record<string, unknown> {
    const built = selectionColumn(column?.key) as Record<string, unknown>;
    if (hasSummary.value) built.footer = summaryFooter(undefined, -1);
    return built;
  }

  function buildExpandColumn(column?: DataTableColumn): Record<string, unknown> {
    const key = column?.key ?? "__expand";
    const rawWidth = column?.width ?? "2.5rem";
    const size = widthToSize(rawWidth, widthToSizeOptions.value) ?? 40;
    const pinned = Boolean(column && isPinnedColumn(column, effectivePinning.value));
    const width = pinned ? `${size}px` : rawWidth;
    const resizable = column ? isColumnResizable(column) : false;
    return {
      id: key,
      accessorKey: key,
      size,
      header:
        column && (column.label || column.headerRender)
          ? resizable
            ? (ctx: HeaderRenderContext) => renderHeader(column, ctx)
            : columnHeader(column)
          : "",
      cell: (cell: TableCellContext) => renderExpandCell(cell, column),
      ...(hasSummary.value ? { footer: summaryFooter(column, -1) } : {}),
      enableSorting: column?.sortable ?? false,
      enableResizing: resizable,
      meta: {
        class: { th: column?.headerClass, td: column?.cellClass },
        style: { th: { width }, td: { width } },
      },
    };
  }

  function buildDragColumn(): Record<string, unknown> {
    return {
      id: "__drag",
      accessorKey: "__drag",
      size: 40,
      header: "",
      cell: (cell: TableCellContext) => renderDragHandle(cell),
      ...(hasSummary.value ? { footer: summaryFooter(undefined, -1) } : {}),
      enableSorting: false,
      enableResizing: false,
      meta: {
        class: { th: "px-2", td: "px-2" },
        style: { th: { width: "2.5rem" }, td: { width: "2.5rem" } },
      },
    };
  }

  let dataIndex = 0;
  let groupIndex = 0;

  function buildLeafColumn(column: DataTableColumn): Record<string, unknown> {
    if (column.type === "selection") return buildSelectionColumn(column);
    if (column.type === "expand") return buildExpandColumn(column);

    const resizable = isColumnResizable(column);
    const sized = columnSizing.value[column.key];
    const bounds = resolveColumnBounds(column, widthToSizeOptions.value);
    const { width: effectiveWidth, size: resolvedSize } = resolveColumnWidth(
      column,
      sized,
      widthToSizeOptions.value,
      effectivePinning.value,
    );
    const styles: Record<string, string> = {};
    if (effectiveWidth) styles.width = effectiveWidth;
    if (column.minWidth !== undefined) styles.minWidth = cssWidthValue(column.minWidth);
    if (column.maxWidth !== undefined) styles.maxWidth = cssWidthValue(column.maxWidth);
    if (column.align) styles.textAlign = column.align;
    const style = Object.keys(styles).length ? styles : undefined;
    const size = resolvedSize ?? (resizable ? DEFAULT_COLUMN_SIZE : undefined);
    const currentIndex = dataIndex;
    dataIndex += 1;
    const ellipsis = Boolean(column.ellipsis ?? column.showOverflowTooltip);
    const hasSpan = Boolean(column.spanMethod || props.spanMethod);
    const spanOf = (cell: TableCellContext): CellSpan =>
      resolveCellSpan(column, cell, currentIndex);
    const tdClass =
      !ellipsis && !hasSpan
        ? column.cellClass
        : (cell: TableCellContext) => {
            const parts: unknown[] = [column.cellClass];
            if (ellipsis) parts.push("overflow-hidden");
            if (hasSpan && isCellSpanHidden(spanOf(cell))) parts.push("hidden");
            return parts;
          };
    return {
      id: column.key,
      accessorKey: column.key,
      ...(size !== undefined ? { size } : {}),
      ...(bounds.min !== undefined ? { minSize: bounds.min } : {}),
      ...(bounds.max !== undefined ? { maxSize: bounds.max } : {}),
      header: resizable
        ? (ctx: HeaderRenderContext) => renderHeader(column, ctx)
        : columnHeader(column),
      cell: (cell: TableCellContext) => renderCellContent(column, cell),
      ...(hasSummary.value ? { footer: summaryFooter(column, currentIndex) } : {}),
      enableSorting: column.sortable ?? false,
      enableResizing: resizable,
      meta: {
        class: { th: column.headerClass, td: tdClass },
        ...(hasSpan
          ? {
              rowspan: {
                td: (cell: TableCellContext) => {
                  const span = spanOf(cell);
                  return isCellSpanHidden(span) ? 1 : span.rowspan;
                },
              },
              colspan: {
                td: (cell: TableCellContext) => {
                  const span = spanOf(cell);
                  return isCellSpanHidden(span) ? 1 : span.colspan;
                },
              },
            }
          : {}),
        ...(style ? { style: { th: style, td: style } } : {}),
      },
    };
  }

  function buildGroupColumn(
    column: DataTableColumnGroup,
    children: Record<string, unknown>[],
  ): Record<string, unknown> {
    const label = column.label ?? column.key ?? "";
    const styles: Record<string, string> = {};
    if (column.align) styles.textAlign = column.align;
    const style = Object.keys(styles).length ? styles : undefined;
    const headerRender = column.headerRender;
    return {
      id: column.key ?? `__group_${groupIndex++}`,
      header: typeof headerRender === "function" ? () => headerRender({ column, label }) : label,
      columns: children,
      meta: {
        class: { th: column.headerClass },
        ...(style ? { style: { th: style } } : {}),
      },
    };
  }

  function buildColumnDefs(columns: DataTableColumnTree[]): Record<string, unknown>[] {
    const defs: Record<string, unknown>[] = [];
    for (const column of columns) {
      if (column.key && columnVisibility.value[column.key] === false) continue;
      if (isDataTableColumnGroup(column)) {
        const children = buildColumnDefs(column.children);
        if (children.length) defs.push(buildGroupColumn(column, children));
        continue;
      }
      defs.push(buildLeafColumn(column));
    }
    return defs;
  }

  const dataColumns = buildColumnDefs(orderedColumns.value);

  if (props.selectable && !hasSelectionSchema.value) leading.push(buildSelectionColumn());
  if (expanderEnabled.value && !hasExpandSchema.value) leading.push(buildExpandColumn());
  if (props.rowDraggable) leading.push(buildDragColumn());

  return [...leading, ...dataColumns] as never;
});

const {
  filteredData,
  filteredTotal,
  tableData,
  resolvedTotal,
  getRowId,
  filteredRowKeys,
  selectedRowKeys,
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
  resolveSubRows,
});

treeRows = () => (tableData.value ?? []) as unknown[];
treeRowIdResolver = () => getRowId.value;

/**
 * 传给表格的数据切片：异步加载子行后生成新数组引用，推动 TanStack 行模型重建，
 * 让 `getSubRows` 返回新加载的子行。
 */
const summarySourceRows = computed<Record<string, unknown>[]>(() => {
  const source = props.summaryScope === "all" ? filteredData.value : tableData.value;
  return (source ?? []) as Record<string, unknown>[];
});

const resolvedTableData = computed(() => {
  void lazyVersion.value;
  return [...((tableData.value ?? []) as unknown[])];
});

/** `overlay` 模式下有旧数据时保留表格并叠加遮罩；无数据仍回退骨架屏。 */
const showLoadingOverlay = computed(
  () => props.loading && props.loadingMode === "overlay" && resolvedTableData.value.length > 0,
);
const showLoadingSkeleton = computed(() => props.loading && !showLoadingOverlay.value);
/** 骨架屏模式隐藏旧数据以展示骨架；overlay 模式保留旧数据。 */
const tableDisplayData = computed(() => (showLoadingSkeleton.value ? [] : resolvedTableData.value));

function refresh(): void {
  emit("refresh");
}

/** 展开策略为 `all` 时，为当前数据中可展开的已加载节点默认写入展开态。 */
let lastSeededRows: unknown[] | null = null;
watch(
  [() => props.expandStrategy, () => tableData.value],
  ([strategy, rows]) => {
    if (strategy !== "all") {
      lastSeededRows = null;
      return;
    }
    if (lastSeededRows === rows) return;
    lastSeededRows = rows as unknown[];
    const ids = collectTreeEntries()
      .filter(
        (entry) =>
          entry.hasChildren && rowExpandableByConfig(entry.row, entry.hasChildren, entry.lazy),
      )
      .map((entry) => entry.id);
    if (!ids.length) return;
    const current = expanded.value;
    if (current === true) return;
    const next: Record<string, boolean> = { ...current };
    let changed = false;
    for (const id of ids) {
      if (next[id] === undefined) {
        next[id] = true;
        changed = true;
      }
    }
    if (changed) expanded.value = next;
  },
  { immediate: true },
);

/** 本地模式可直接判断是否已选中全部筛选结果；服务端模式每次都允许按当前条件重选。 */
const allFilteredSelected = computed(() => {
  const keys = filteredRowKeys.value;
  return keys.length > 0 && keys.every((key) => Boolean(rowSelection.value[key]));
});

const showSelectAllFiltered = computed(
  () => (filteredTotal.value ?? 0) > 0 && (props.manualFiltering || !allFilteredSelected.value),
);

const selectAllPending = ref(false);

function normalizeSelectionResult(
  result: DataTableRowSelectionResult | undefined,
): Record<string, boolean> {
  if (!result) return {};
  if (Array.isArray(result)) {
    const next: Record<string, boolean> = {};
    for (const key of result) next[String(key)] = true;
    return next;
  }
  const next: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(result)) {
    if (value) next[key] = true;
  }
  return next;
}

/** 选择全部筛选结果：本地直接选中全部筛选行；服务端由回调按筛选条件返回跨页选中态。 */
async function selectAllFilteredRows(): Promise<void> {
  if (selectAllPending.value) return;
  const filters = bridgedFilters();
  let result: DataTableRowSelectionResult | undefined;
  if (props.selectAllFiltered) {
    selectAllPending.value = true;
    try {
      result = await props.selectAllFiltered({ filters, total: filteredTotal.value ?? 0 });
    } catch {
      return;
    } finally {
      selectAllPending.value = false;
    }
  } else {
    result = filteredRowKeys.value;
  }
  const additions = normalizeSelectionResult(result);
  if (!Object.keys(additions).length) return;
  rowSelection.value = { ...rowSelection.value, ...additions };
}

defineExpose({
  exportData,
  refresh,
  clearSelection,
  selectAllFilteredRows,
  resetSettings,
  expandAll,
  collapseAll,
});

interface TableRowLike {
  id?: string;
  index?: number;
  original?: unknown;
}

/** 行点击（UTable 仅在非交互控件点击时触发）：同步当前行并发出 `rowClick`。 */
function onTableRowSelect(_event: Event, row: TableRowLike | undefined): void {
  if (!row) return;
  const key = String(row.id ?? row.index ?? "");
  if (props.highlightCurrentRow) currentRowKey.value = key;
  emit("rowClick", {
    row: row.original,
    key,
    index: typeof row.index === "number" ? row.index : 0,
  });
}

const { tableMeta, startRowDrag } = useDataTableRowDrag({
  props,
  scrollEl,
  rows: () => (tableData.value ?? []) as unknown[],
  rowIdResolver: () => getRowId.value,
  currentRowKey,
  onRowReorder: (event) => emit("rowReorder", event),
});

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
            ? "fixed inset-0 z-modal flex flex-col rounded-none border-0 bg-default p-4"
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
        showRefresh ||
        showExport ||
        showFullscreen ||
        expandControlsVisible ||
        hasActiveFilters
      "
      :title="title"
      :description="description"
      :show-settings="showSettings"
      :show-refresh="showRefresh"
      :refreshing="loading"
      :show-export="showExport"
      :export-format="exportFormat"
      :exporting="exportBusy"
      :show-fullscreen="showFullscreen"
      :show-expand-controls="expandControlsVisible"
      :has-active-filters="hasActiveFilters"
      :active-filters-text="activeFiltersText"
      :is-fullscreen="isFullscreen"
      :density="density"
      :density-options="densityOptions"
      :columns="allColumns"
      :column-visibility="columnVisibility"
      :column-pinning="pinnedState"
      :selected-rows="selectedRows"
      :selected-row-keys="selectedRowKeys"
      :selected-count="selectedCount"
      @update:density="density = $event"
      @clear-filters="clearColumnFilters"
      @clear-selection="clearSelection"
      @export="exportData"
      @refresh="refresh"
      @toggle-fullscreen="isFullscreen = !isFullscreen"
      @expand-all="expandAll"
      @collapse-all="collapseAll"
      @toggle-column="setColumnVisible"
      @reorder-columns="setColumnOrder"
      @pin-column="setColumnPinned"
      @reset="resetSettings"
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
      <UButton
        v-if="showSelectAllFiltered"
        size="xs"
        color="neutral"
        variant="ghost"
        :loading="selectAllPending"
        data-slot="select-all-filtered"
        @click="selectAllFilteredRows"
      >
        {{ uiConfig.dataTable.selectAllFiltered }}（{{ filteredTotal }}）
      </UButton>
      <slot
        name="selection"
        :selected-rows="selectedRows"
        :selected-row-keys="selectedRowKeys"
        :selected-count="selectedCount"
        :clear-selection="clearSelection"
      />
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

    <div
      v-else
      data-slot="body-wrap"
      class="relative"
      :class="isFullscreen ? 'flex min-h-0 flex-1 flex-col' : ''"
    >
      <div ref="scrollEl" data-slot="body" :class="bodyClass" :style="bodyStyle">
        <UTable
          v-model:row-selection="rowSelection"
          v-model:expanded="tableExpanded"
          v-model:sorting="sorting"
          v-model:column-sizing="columnSizing"
          :data="tableDisplayData"
          :columns="tableColumns"
          :get-row-id="tableGetRowId"
          :get-sub-rows="tableGetSubRows"
          :row-selection-options="rowSelectionOptions"
          :expanded-options="expandedOptions"
          :loading="showLoadingSkeleton"
          :sticky="sticky"
          :virtualize="virtualizeConfig"
          :column-pinning="effectivePinning"
          :column-sizing-options="
            columnResize
              ? { enableColumnResizing: true, columnResizeMode: 'onChange' as const }
              : undefined
          "
          :meta="tableMeta"
          :on-select="onTableRowSelect"
          :sorting-options="manualSorting ? { manualSorting: true } : undefined"
          :ui="resolvedUi"
          @update:column-pinning="
            (value: DataTablePinning | undefined) => (pinnedState = value ?? {})
          "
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
              class="flex min-w-0 w-full items-center gap-1.5"
              :class="[
                isEditableColumn(column) ? 'cursor-text' : '',
                column.align === 'right'
                  ? 'justify-end'
                  : column.align === 'center'
                    ? 'justify-center'
                    : 'justify-start',
              ]"
              @click="editTrigger === 'click' ? beginEdit(cell) : undefined"
              @dblclick="editTrigger === 'dblclick' ? beginEdit(cell) : undefined"
            >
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
                <TableCellContent v-else :column="column" :cell="cell" />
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

      <div
        v-if="showLoadingOverlay"
        data-slot="loading-overlay"
        role="status"
        aria-live="polite"
        aria-busy="true"
        class="absolute inset-0 z-20 flex items-center justify-center bg-default/40"
        :class="
          loadingOverlayInteractive ? 'pointer-events-none' : 'pointer-events-auto cursor-wait'
        "
      >
        <span
          class="inline-flex items-center gap-2 rounded-full border border-default bg-default px-3 py-1.5 text-xs text-muted shadow-sm"
        >
          <UIcon name="i-lucide-loader-circle" class="size-4 animate-spin" aria-hidden="true" />
          {{ uiConfig.skeleton.loading }}
        </span>
      </div>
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
