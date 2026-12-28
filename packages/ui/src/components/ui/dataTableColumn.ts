import type { DataTableColumn, DataTablePinning } from "../../ui";
import { widthToSize, type WidthToSizeOptions } from "./dataTableModel";

export const DEFAULT_COLUMN_SIZE = 150;

/** 把列宽入参（像素数字或 CSS 长度）换算为像素值。 */
export function widthValueToPx(
  value: number | string | undefined,
  options: WidthToSizeOptions,
): number | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? Math.round(value) : undefined;
  }
  if (typeof value === "string") return widthToSize(value, options);
  return undefined;
}

/** 解析列宽上下界；`maxWidth` 小于 `minWidth` 时以最小宽度为准。 */
export function resolveColumnBounds(
  column: DataTableColumn,
  options: WidthToSizeOptions,
): { min?: number; max?: number } {
  const min = widthValueToPx(column.minWidth, options);
  let max = widthValueToPx(column.maxWidth, options);
  if (min !== undefined && max !== undefined && max < min) max = min;
  return { min, max };
}

export function clampColumnSize(
  size: number | undefined,
  bounds: { min?: number; max?: number },
): number | undefined {
  if (size === undefined) return undefined;
  let result = size;
  if (bounds.min !== undefined) result = Math.max(bounds.min, result);
  if (bounds.max !== undefined) result = Math.min(bounds.max, result);
  return result;
}

export function cssWidthValue(value: number | string): string {
  return typeof value === "number" ? `${value}px` : value;
}

/** 列对齐 → flex 主轴对齐：包裹层改为 flex 后仍与列 `align` 保持一致。 */
export function alignJustifyClass(align?: DataTableColumn["align"]): string {
  if (align === "right") return "justify-end";
  if (align === "center") return "justify-center";
  return "justify-start";
}

export function isPinnedColumn(column: DataTableColumn, pinning: DataTablePinning): boolean {
  if (column.pinned === "left" || column.pinned === "right") return true;
  return Boolean(pinning.left?.includes(column.key) || pinning.right?.includes(column.key));
}

/**
 * 解析列宽：固定列统一收敛成与 TanStack `size` 一致的像素宽度，
 * 避免 `%` / `vw` / `minmax` 等写法导致固定列偏移与实际宽度错位。
 */
export function resolveColumnWidth(
  column: DataTableColumn,
  sized: number | undefined,
  options: WidthToSizeOptions,
  pinning: DataTablePinning,
): { width?: string; size?: number } {
  const rawWidth = sized !== undefined ? `${sized}px` : column.width;
  const bounds = resolveColumnBounds(column, options);
  const measured = sized !== undefined ? Math.round(sized) : widthToSize(rawWidth, options);
  const clamped = clampColumnSize(measured, bounds);
  if (isPinnedColumn(column, pinning) && rawWidth !== undefined) {
    const size =
      (sized !== undefined ? Math.round(sized) : widthToSize(rawWidth, options)) ??
      DEFAULT_COLUMN_SIZE;
    const bounded = clampColumnSize(size, bounds) ?? size;
    return { width: `${bounded}px`, size: bounded };
  }
  const hasBounds = bounds.min !== undefined || bounds.max !== undefined;
  const width =
    sized !== undefined
      ? clamped !== undefined
        ? `${clamped}px`
        : undefined
      : rawWidth !== undefined && (!hasBounds || measured === undefined || clamped === measured)
        ? rawWidth
        : clamped !== undefined
          ? `${clamped}px`
          : rawWidth;
  return {
    ...(width ? { width } : {}),
    ...(clamped !== undefined ? { size: clamped } : {}),
  };
}
