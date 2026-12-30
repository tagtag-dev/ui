import { h } from "vue";
import UCheckbox from "@nuxt/ui/components/Checkbox.vue";
import { uiConfig } from "../../config";
import type {
  DataTableColumn,
  DataTableColumnGroup,
  DataTableColumnTree,
  DataTableSummaryKind,
} from "../../ui";

/** 判断列节点是否为多级表头分组列。 */
export function isDataTableColumnGroup<T = any>(
  column: DataTableColumnTree<T>,
): column is DataTableColumnGroup<T> {
  return Array.isArray((column as DataTableColumnGroup<T>).children);
}

/**
 * 按 `columnOrder`（叶列 key 序列）重排列树：叶列精确按序列排序，
 * 分组列保持成组并按子列最早出现的位置排序；未出现在序列中的列排在末尾并保留原顺序。
 */
export function orderColumnTree<T = any>(
  columns: DataTableColumnTree<T>[],
  order: string[],
): DataTableColumnTree<T>[] {
  if (!order.length || !columns.length) return columns;
  const positions = new Map<string, number>();
  order.forEach((key, index) => {
    if (!positions.has(key)) positions.set(key, index);
  });
  const rankOf = (column: DataTableColumnTree<T>): number => {
    if (isDataTableColumnGroup(column)) {
      const ranks = column.children
        .map((child) => rankOf(child))
        .filter((rank) => Number.isFinite(rank));
      return ranks.length ? Math.min(...ranks) : Number.POSITIVE_INFINITY;
    }
    return positions.get(column.key) ?? Number.POSITIVE_INFINITY;
  };
  return columns
    .map((column, index) => ({ column, index, rank: rankOf(column) }))
    .sort((a, b) => (a.rank === b.rank ? a.index - b.index : a.rank - b.rank))
    .map(({ column }) =>
      isDataTableColumnGroup(column)
        ? { ...column, children: orderColumnTree(column.children, order) }
        : column,
    );
}

/** 语义列（序号 / 勾选 / 展开 / 操作）默认不参与导出，除非显式 `exportable: true`。 */
export function isColumnExportable(column: DataTableColumn): boolean {
  if (column.exportable !== undefined) return column.exportable;
  return column.type === undefined;
}

/** 按列 `formatter` 格式化单元格值（界面展示与导出共用）；异常时回退原值。 */
export function formatColumnValue(column: DataTableColumn, value: unknown, row: unknown): unknown {
  if (typeof column.formatter !== "function") return value;
  try {
    return column.formatter(value, row);
  } catch {
    return value;
  }
}

/** 归一化后的单元格跨度；任一边为 `0` 表示该单元格被合并覆盖、应隐藏。 */
export interface CellSpan {
  rowspan: number;
  colspan: number;
}

function toSpanValue(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 1;
  const truncated = Math.trunc(num);
  return truncated <= 0 ? 0 : truncated;
}

/** 把 `spanMethod` 返回值统一成 `{ rowspan, colspan }`；无效输入回退 `1 x 1`。 */
export function normalizeCellSpan(result: unknown): CellSpan {
  if (result == null) return { rowspan: 1, colspan: 1 };
  if (Array.isArray(result)) {
    return { rowspan: toSpanValue(result[0]), colspan: toSpanValue(result[1]) };
  }
  if (typeof result === "object") {
    const span = result as { rowspan?: unknown; colspan?: unknown };
    return { rowspan: toSpanValue(span.rowspan), colspan: toSpanValue(span.colspan) };
  }
  return { rowspan: 1, colspan: 1 };
}

/** 单元格是否因被合并覆盖而隐藏（任一边为 0）。 */
export function isCellSpanHidden(span: CellSpan): boolean {
  return span.rowspan === 0 || span.colspan === 0;
}

/** 计算列在当前页/行下的展示值：序号列返回跨页续号。 */
export function resolveColumnCellValue(
  column: DataTableColumn,
  value: unknown,
  rowIndex: number,
  pageOffset: number,
): unknown {
  if (column.type === "index") return pageOffset + rowIndex + 1;
  return value;
}

/** 把任意值安全转换成可显示的文本（对象转 JSON，循环引用退化为空串）。 */
export function displayCellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
    return String(value);
  }
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  if (typeof value === "object") {
    try {
      return JSON.stringify(value) ?? "";
    } catch {
      return "";
    }
  }
  return typeof value === "symbol" ? value.toString() : "";
}

interface SelectionRowLike {
  getIsSelected?: () => boolean;
  getIsSomeSelected?: () => boolean;
  getIsAllSubRowsSelected?: () => boolean;
  getCanSelect?: () => boolean;
  toggleSelected?: (value?: boolean) => void;
}

interface SelectionTableLike {
  getIsAllPageRowsSelected?: () => boolean;
  getIsSomePageRowsSelected?: () => boolean;
  toggleAllPageRowsSelected?: (value?: boolean) => void;
  getRowModel?: () => { rows?: SelectionRowLike[] };
}

/** 树形行勾选态：全部子行选中视同父行选中，部分子行选中显示半选。 */
function rowSelectionState(row: SelectionRowLike): { checked: boolean; indeterminate: boolean } {
  const selected = Boolean(row.getIsSelected?.());
  const allSubRowsSelected = Boolean(row.getIsAllSubRowsSelected?.());
  const checked = selected || allSubRowsSelected;
  return {
    checked,
    indeterminate: !checked && Boolean(row.getIsSomeSelected?.()),
  };
}

function tableHasSelectableRows(table: SelectionTableLike): boolean {
  const getRowModel = table.getRowModel;
  if (typeof getRowModel !== "function") return true;
  const rows = getRowModel.call(table)?.rows ?? [];
  if (!rows.length) return true;
  return rows.some((row) => row.getCanSelect?.() ?? true);
}

/** 行选择列：表头全选与行勾选，支持按行禁用与树形父子级联。 */
export function selectionColumn(id = "__select"): Record<string, unknown> {
  return {
    id,
    header: ({ table }: { table: SelectionTableLike }) => {
      const allPageSelected = Boolean(table.getIsAllPageRowsSelected?.());
      return h(UCheckbox, {
        modelValue: allPageSelected,
        indeterminate: !allPageSelected && Boolean(table.getIsSomePageRowsSelected?.()),
        disabled: !tableHasSelectableRows(table),
        "onUpdate:modelValue": (value: unknown) =>
          table.toggleAllPageRowsSelected?.(Boolean(value)),
        "aria-label": uiConfig.dataTable.selectAll,
      });
    },
    cell: ({ row }: { row: SelectionRowLike }) => {
      const state = rowSelectionState(row);
      return h(UCheckbox, {
        modelValue: state.checked,
        indeterminate: state.indeterminate,
        disabled: !(row.getCanSelect?.() ?? true),
        "onUpdate:modelValue": (value: unknown) => row.toggleSelected?.(Boolean(value)),
        "aria-label": uiConfig.dataTable.selectRow,
      });
    },
    enableSorting: false,
    enableHiding: false,
    /**
     * 显式宽度必须与渲染宽度一致：`UTable` 用 TanStack 的 `column.getStart()`
     * 计算固定列偏移，尺寸不一致会让后续固定列错位。这里固定为 3rem，并同步写入
     * 表头 / 单元格的 `width`，三者对齐。
     */
    size: 48,
    meta: {
      class: { th: "px-3", td: "px-3" },
      style: { th: { width: "3rem" }, td: { width: "3rem" } },
    },
  };
}

export interface WidthToSizeOptions {
  /** 解析 `%` 时的容器宽度（px）；不传时百分比无法换算。 */
  containerWidth?: number;
  /** 解析 `vw` 时的视口宽度（px），默认取 `window.innerWidth`。 */
  viewportWidth?: number;
}

function parseWidthToken(width: string, options: WidthToSizeOptions): number | undefined {
  const match = /^(-?\d+(?:\.\d+)?)(px|rem|em|vw|%)?$/.exec(width);
  if (!match) return undefined;
  const value = Number(match[1]);
  if (!Number.isFinite(value) || value < 0) return undefined;
  const unit = match[2] ?? "px";
  if (unit === "px") return Math.round(value);
  if (unit === "rem" || unit === "em") return Math.round(value * 16);
  if (unit === "vw") {
    const viewport =
      options.viewportWidth ??
      (typeof window !== "undefined" && Number.isFinite(window.innerWidth)
        ? window.innerWidth
        : undefined);
    return viewport === undefined ? undefined : Math.round((value / 100) * viewport);
  }
  const container = options.containerWidth;
  if (container === undefined || !Number.isFinite(container)) return undefined;
  return Math.round((value / 100) * container);
}

/**
 * 把 CSS 宽度换算成 TanStack 的像素尺寸，保持固定列偏移与实际宽度一致。
 *
 * <p>支持 `px` / 无单位 / `rem` / `em` / `vw` / `%` 以及 `minmax(a, b)`
 * （优先取可换算的上界，退化到最小值）。`%` 需要传 `containerWidth`。
 */
export function widthToSize(width?: string, options: WidthToSizeOptions = {}): number | undefined {
  if (!width) return undefined;
  const trimmed = width.trim();
  if (!trimmed) return undefined;
  const minmax = /^minmax\((.+)\)$/i.exec(trimmed);
  if (minmax) {
    const candidates = minmax[1]
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    for (let index = candidates.length - 1; index >= 0; index -= 1) {
      const resolved = widthToSize(candidates[index], options);
      if (resolved !== undefined) return resolved;
    }
    return undefined;
  }
  return parseWidthToken(trimmed, options);
}

export function rowCanExpand(row: unknown, expandable: boolean): boolean {
  if (!row || typeof row !== "object") return false;
  const fn = (row as { getCanExpand?: () => boolean }).getCanExpand;
  if (typeof fn === "function") return Boolean(fn.call(row));
  return expandable;
}

export function rowIsExpanded(row: unknown): boolean {
  if (!row || typeof row !== "object") return false;
  const fn = (row as { getIsExpanded?: () => boolean }).getIsExpanded;
  return typeof fn === "function" ? Boolean(fn.call(row)) : false;
}

export function toggleRowExpanded(row: unknown): void {
  if (!row || typeof row !== "object") return;
  const fn = (row as { toggleExpanded?: () => void }).toggleExpanded;
  if (typeof fn === "function") fn.call(row);
}

export function rowDepth(row: unknown): number {
  const depth = Number((row as { depth?: number } | undefined)?.depth ?? 0);
  return Number.isFinite(depth) && depth > 0 ? depth : 0;
}

export function resolveRowIndent(rowIndent: number | undefined): number {
  return typeof rowIndent === "number" && Number.isFinite(rowIndent) ? Math.max(0, rowIndent) : 20;
}

function roundNumber(value: number): number {
  return Math.round(value * 1e6) / 1e6;
}

/** 按内置统计方式汇总某列：只统计有限数字，空集合返回空串。 */
export function computeSummary(
  kind: DataTableSummaryKind,
  rows: Record<string, unknown>[],
  key: string,
): unknown {
  if (kind === "count") return rows.length;
  const numbers: number[] = [];
  for (const row of rows) {
    const value = row?.[key];
    if (typeof value === "number" && Number.isFinite(value)) numbers.push(value);
  }
  if (!numbers.length) return "";
  if (kind === "sum") return roundNumber(numbers.reduce((sum, value) => sum + value, 0));
  if (kind === "avg") {
    const average = numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
    return Math.round(average * 1000) / 1000;
  }
  if (kind === "min") return Math.min(...numbers);
  return Math.max(...numbers);
}

/** 计算列合计值：支持内置统计方式与自定义函数。 */
export function computeColumnSummary(
  column: DataTableColumn,
  rows: Record<string, unknown>[],
): unknown {
  if (column.summary === undefined) return "";
  if (typeof column.summary === "function") return column.summary(rows, column);
  return computeSummary(column.summary, rows, column.key);
}

/** 返回把 `from` 行移动到 `to` 位置后的新数组；越界或原地移动返回原数组。 */
export function reorderRows(rows: unknown[], from: number, to: number): unknown[] {
  const length = rows.length;
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 ||
    to < 0 ||
    from >= length ||
    to >= length ||
    from === to
  ) {
    return rows;
  }
  const next = [...rows];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}
