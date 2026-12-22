import { h } from "vue";
import UCheckbox from "@nuxt/ui/components/Checkbox.vue";
import { uiConfig } from "../../config";
import type { DataTableColumn, DataTableSummaryKind } from "../../ui";

/** 行选择列：表头全选与行勾选，尺寸与固定列偏移保持一致。 */
export function selectionColumn(): Record<string, unknown> {
  return {
    id: "__select",
    header: ({ table }: { table: Record<string, (...args: never[]) => unknown> }) =>
      h(UCheckbox, {
        modelValue: table.getIsAllPageRowsSelected() as boolean,
        indeterminate:
          (table.getIsSomePageRowsSelected() as boolean) &&
          !(table.getIsAllPageRowsSelected() as boolean),
        "onUpdate:modelValue": (value: unknown) =>
          (table.toggleAllPageRowsSelected as (value: boolean) => void)(Boolean(value)),
        "aria-label": uiConfig.dataTable.selectAll,
      }),
    cell: ({ row }: { row: Record<string, (...args: never[]) => unknown> }) =>
      h(UCheckbox, {
        modelValue: row.getIsSelected() as boolean,
        disabled: !(row.getCanSelect() as boolean),
        "onUpdate:modelValue": (value: unknown) =>
          (row.toggleSelected as (value: boolean) => void)(Boolean(value)),
        "aria-label": uiConfig.dataTable.selectRow,
      }),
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

/** 把 CSS 宽度换算成 TanStack 的像素尺寸，保持固定列偏移与实际宽度一致。 */
export function widthToSize(width?: string): number | undefined {
  if (!width) return undefined;
  const match = /^(\d+(?:\.\d+)?)(px|rem|em)?$/.exec(width.trim());
  if (!match) return undefined;
  const value = Number(match[1]);
  return Math.round((match[2] ?? "px") === "px" ? value : value * 16);
}

export function rowCanExpand(row: unknown, expandable: boolean): boolean {
  if (!row || typeof row !== "object") return false;
  if (expandable) return true;
  const fn = (row as { getCanExpand?: () => boolean }).getCanExpand;
  return typeof fn === "function" ? Boolean(fn.call(row)) : false;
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

export function resolveRowIndent(rowIndent: number): number {
  return Number.isFinite(rowIndent) ? Math.max(0, rowIndent) : 20;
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
