/**
 * 数据表内联编辑：编辑态、控件类型与提交值解析。
 *
 * <p>只负责“当前正在编辑哪个单元格 + 如何读值/提交”，不渲染控件，
 * 单元格模板仍由 `DataTable` 决定，便于宿主通过 `editProps` 透传。
 */
import { computed, ref, type ComputedRef } from "vue";
import type { DataTableProps } from "../props";
import type { DataTableColumn } from "../ui";
import {
  createEditState,
  isSameEditValue,
  resolveEditOptions,
  resolveEditValue,
  resolveEditorKind,
} from "../components/ui/dataTableEdit";

/** 表格单元格上下文（与 UTable 单元格插槽保持结构兼容）。 */
export interface DataTableEditCell {
  row: { id?: string | number; index?: number; original?: unknown };
  column: { id: string };
  getValue: () => unknown;
}

/** `cellEdit` 事件载荷。 */
export interface DataTableEditCommit {
  row: unknown;
  key: string;
  value: string | number | boolean | null;
}

interface EditingCell {
  rowId: string;
  key: string;
}

export function useDataTableEditing(options: {
  props: DataTableProps;
  visibleColumns: ComputedRef<DataTableColumn[]>;
  onCommit: (payload: DataTableEditCommit) => void;
}) {
  const { props, visibleColumns, onCommit } = options;

  const columnByKey = computed(
    () => new Map(visibleColumns.value.map((column) => [column.key, column])),
  );
  const editableColumnKeys = computed(
    () =>
      new Set(
        props.editable
          ? visibleColumns.value
              .filter(
                (column) =>
                  column.editable !== false &&
                  column.type !== "selection" &&
                  column.type !== "expand",
              )
              .map((column) => column.key)
          : [],
      ),
  );

  const editingCell = ref<EditingCell | null>(null);
  const editValue = ref<string | number | boolean | undefined>("");
  const editNumber = ref<number | null>(null);

  function isEditableColumn(column: DataTableColumn): boolean {
    return (
      Boolean(props.editable) &&
      column.editable !== false &&
      column.type !== "selection" &&
      column.type !== "expand"
    );
  }

  function isEditableColumnKey(key: string): boolean {
    return editableColumnKeys.value.has(key);
  }

  function editorKind(key: string) {
    return resolveEditorKind(columnByKey.value.get(key));
  }

  function editOptionsFor(key: string) {
    return resolveEditOptions(columnByKey.value.get(key));
  }

  function editPropsFor(key: string): Record<string, unknown> {
    return columnByKey.value.get(key)?.editProps ?? {};
  }

  function cellRowId(cell: DataTableEditCell): string {
    const id = cell.row.id;
    return id === undefined || id === null ? String(cell.row.index ?? "") : String(id);
  }

  function isEditingCell(cell: DataTableEditCell): boolean {
    return (
      editingCell.value !== null &&
      editingCell.value.rowId === cellRowId(cell) &&
      editingCell.value.key === cell.column.id
    );
  }

  function beginEdit(cell: DataTableEditCell): void {
    if (!isEditableColumnKey(cell.column.id) || isEditingCell(cell)) return;
    const state = createEditState(editorKind(cell.column.id), cell.getValue());
    editingCell.value = { rowId: cellRowId(cell), key: cell.column.id };
    editValue.value = state.value as string | number | boolean | undefined;
    editNumber.value = state.number;
  }

  function commitEdit(cell: DataTableEditCell): void {
    if (!isEditingCell(cell)) return;
    const previous = cell.getValue();
    const next = resolveEditValue(editorKind(cell.column.id), {
      value: editValue.value,
      number: editNumber.value,
    });
    editingCell.value = null;
    if (isSameEditValue(previous, next)) return;
    onCommit({ row: cell.row.original ?? cell.row, key: cell.column.id, value: next });
  }

  function cancelEdit(): void {
    editingCell.value = null;
  }

  function focusEditor(el: unknown): void {
    const node = el as { $el?: HTMLElement; focus?: () => void; select?: () => void } | null;
    const host = (node?.$el as HTMLElement | undefined) ?? (node as HTMLElement | undefined);
    const input = (host?.querySelector?.("input") ?? host) as HTMLInputElement | null;
    input?.focus?.();
    input?.select?.();
  }

  return {
    editableColumnKeys,
    isEditableColumn,
    isEditableColumnKey,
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
  };
}
