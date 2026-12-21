import type { DataTableCellEditor, DataTableColumn, DataTableEditOption } from "../../ui";

/** 单元格编辑提交值。 */
export type DataTableEditValue = string | number | boolean | null;

/**
 * 解析列的内联编辑控件。
 *
 * <p>`true` / 缺省 / `false` 都回退为文本；只有显式字符串才切换控件类型。
 * `false` 的实际含义是「不进入编辑」，由表格层过滤，不在这里表达。
 */
export function resolveEditorKind(column: DataTableColumn | undefined): DataTableCellEditor {
  if (!column || column.editable === undefined || typeof column.editable === "boolean") {
    return "text";
  }
  return column.editable;
}

/** 下拉编辑选项；未配置时为空数组。 */
export function resolveEditOptions(column: DataTableColumn | undefined): DataTableEditOption[] {
  return column?.editOptions ?? [];
}

/** 数字编辑值归一化：空值与非法数字统一为 `null`。 */
export function toEditNumber(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

/** 打开编辑器时的初始状态：文本保留原类型，数字单独持有 `number | null`。 */
export interface DataTableEditState {
  value: unknown;
  number: number | null;
}

/** 根据控件类型和单元格原值构造初始编辑状态。 */
export function createEditState(kind: DataTableCellEditor, value: unknown): DataTableEditState {
  return {
    value: value ?? "",
    number: kind === "number" ? toEditNumber(value) : null,
  };
}

/** 提交时按控件类型取最新值。 */
export function resolveEditValue(
  kind: DataTableCellEditor,
  state: DataTableEditState,
): DataTableEditValue {
  return kind === "number" ? state.number : (state.value as DataTableEditValue);
}

function editText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
    return String(value);
  }
  try {
    return JSON.stringify(value) ?? "";
  } catch {
    return "";
  }
}

/** 新旧值比较；`null` 与空串视为相同，避免无意义提交。 */
export function isSameEditValue(previous: unknown, next: unknown): boolean {
  return editText(previous) === editText(next);
}
