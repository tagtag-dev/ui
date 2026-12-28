/**
 * 数据表行拖拽排序：指针事件、落点计算、`canDrop` 同步 / 异步校验与行样式。
 *
 * <p>只负责拖拽会话与落位语义；最终重排结果通过 `onRowReorder` 抛回组件。
 */
import { computed, onBeforeUnmount, ref, type Ref } from "vue";
import type { DataTableProps } from "../props";
import type { DataTableCanDropContext, DataTableRowReorderEvent } from "../ui";
import { reorderRows } from "../components/ui/dataTableModel";

export interface DragCellRow {
  id?: string;
  index?: number;
  original?: unknown;
}

export interface DragCellContext {
  row?: DragCellRow;
}

interface DragSourceInfo {
  id: string;
  row: unknown;
}

interface DragRowElement {
  el: HTMLElement;
  id: string;
  index: number;
}

interface DragTargetInfo {
  from: number;
  to: number;
  context: DataTableCanDropContext;
  rows: unknown[];
  pending?: Promise<boolean>;
}

export function useDataTableRowDrag(options: {
  props: Pick<
    DataTableProps,
    "rowDraggable" | "canDrop" | "rowId" | "highlightCurrentRow" | "stripe" | "hover"
  >;
  scrollEl: Ref<HTMLElement | null>;
  rows: () => unknown[];
  rowIdResolver: () => ((row: Record<string, unknown>) => string) | undefined;
  currentRowKey: Ref<string | number | null>;
  onRowReorder: (event: DataTableRowReorderEvent) => void;
}) {
  const { props, scrollEl, rows, rowIdResolver, currentRowKey, onRowReorder } = options;

  const dragFrom = ref<number | null>(null);
  const dragOver = ref<number | null>(null);
  const dragFromId = ref<string | null>(null);
  const dragOverId = ref<string | null>(null);
  const dragDropState = ref<"idle" | "checking" | "allowed" | "disabled">("idle");

  let dragSource: DragSourceInfo | null = null;
  let dragTarget: DragTargetInfo | null = null;
  let dragSession = 0;
  let dropCheckSequence = 0;
  let dropCheckCache = new Map<string, boolean | Promise<boolean>>();

  const tableMeta = computed(() => ({
    class: {
      tr: (row: { index: number; id?: string }) => {
        const parts: string[] = [];
        const isCurrent =
          props.highlightCurrentRow &&
          row.id !== undefined &&
          String(currentRowKey.value) === String(row.id);
        if (isCurrent) parts.push("bg-primary/10");
        else if (props.stripe && row.index % 2 === 1) parts.push("bg-elevated/30");
        if (props.hover) parts.push("hover:bg-elevated/40");
        if (props.rowDraggable) {
          parts.push("data-table-row");
          const rowKey =
            row.id !== undefined && row.id !== null ? String(row.id) : String(row.index);
          if (dragFromId.value !== null && dragFromId.value === rowKey) parts.push("opacity-40");
          else if (dragFromId.value !== null && dragOverId.value === rowKey) {
            if (dragDropState.value === "disabled") {
              parts.push(
                "bg-error/10",
                "ring-1",
                "ring-inset",
                "ring-error/40",
                "cursor-not-allowed",
              );
            } else if (dragDropState.value === "checking") {
              parts.push("bg-primary/5", "animate-pulse", "cursor-wait");
            } else {
              parts.push("bg-primary/10");
            }
          }
        }
        return parts.join(" ");
      },
    },
  }));

  function scalarRowId(value: unknown): string {
    if (typeof value === "string") return value;
    if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
      return String(value);
    }
    return "";
  }

  /** 与 UTable 行主键保持一致的稳定 id：优先 `rowId`，其次全局路径主键，最后下标。 */
  function rowIdentity(row: unknown, fallbackIndex: number): string {
    if (row && typeof row === "object") {
      if (props.rowId) {
        const value = scalarRowId((row as Record<string, unknown>)[props.rowId]);
        if (value !== "") return value;
      }
      const resolver = rowIdResolver();
      if (resolver) {
        const value = resolver(row as Record<string, unknown>);
        if (value !== undefined && value !== null && String(value) !== "") return String(value);
      }
    }
    return String(fallbackIndex);
  }

  /** 表格行的稳定 id：优先 UTable 行 id，其次原始行 `rowId` 字段 / 下标。 */
  function tableRowId(row: DragCellRow | undefined): string {
    if (!row) return "";
    if (row.id !== undefined && row.id !== null && row.id !== "") return String(row.id);
    const original = row.original;
    if (original && typeof original === "object" && props.rowId) {
      const value = scalarRowId((original as Record<string, unknown>)[props.rowId]);
      if (value !== "") return value;
    }
    return typeof row.index === "number" ? String(row.index) : "";
  }

  function dragRowLookup(): Map<string, unknown> {
    const map = new Map<string, unknown>();
    const currentRows = rows();
    currentRows.forEach((row, index) => map.set(rowIdentity(row, index), row));
    return map;
  }

  function dragRowElements(): DragRowElement[] {
    const root = scrollEl.value;
    if (!root) return [];
    return Array.from(root.querySelectorAll<HTMLElement>("tbody tr.data-table-row")).map(
      (el, index) => {
        const id =
          el.querySelector<HTMLElement>('[data-slot="drag-handle"]')?.getAttribute("data-row-id") ||
          String(index);
        return { el, id, index };
      },
    );
  }

  function buildDropTarget(
    fromIndex: number,
    toIndex: number,
    elements: DragRowElement[],
    lookup: Map<string, unknown>,
  ): DragTargetInfo | null {
    if (!dragSource || fromIndex === toIndex) return null;
    const anchor = elements[toIndex];
    if (!anchor) return null;
    const currentRows = rows();
    const ordered = elements.map(
      (entry, index) => lookup.get(entry.id) ?? currentRows[index] ?? entry.id,
    );
    const reordered = reorderRows(ordered, fromIndex, toIndex);
    if (reordered === ordered) return null;
    const targetRow = lookup.get(anchor.id) ?? ordered[toIndex];
    const position = toIndex > fromIndex ? "after" : "before";
    const context: DataTableCanDropContext = {
      row: dragSource.row,
      rowId: dragSource.id,
      targetRow,
      targetRowId: anchor.id,
      position,
      rows: reordered,
      from: fromIndex,
      to: toIndex,
    };
    return { from: fromIndex, to: toIndex, context, rows: reordered };
  }

  function applyDropTarget(target: DragTargetInfo | null): void {
    const token = ++dropCheckSequence;
    if (!target) {
      dragTarget = null;
      dragOverId.value = null;
      dragDropState.value = "idle";
      return;
    }
    dragTarget = target;
    dragOverId.value = target.context.targetRowId;
    const guard = props.canDrop;
    if (!guard) {
      dragDropState.value = "allowed";
      return;
    }
    const key = `${target.context.rowId}->${target.context.targetRowId}:${target.context.position}`;
    const cached = dropCheckCache.get(key);
    if (cached instanceof Promise) {
      target.pending = cached;
      dragDropState.value = "checking";
      void cached.then((allowed) => {
        if (token === dropCheckSequence) dragDropState.value = allowed ? "allowed" : "disabled";
      });
      return;
    }
    if (typeof cached === "boolean") {
      dragDropState.value = cached ? "allowed" : "disabled";
      return;
    }
    let outcome: boolean | Promise<boolean>;
    try {
      outcome = guard(target.context);
    } catch {
      outcome = false;
    }
    if (typeof outcome === "boolean") {
      dropCheckCache.set(key, outcome);
      dragDropState.value = outcome ? "allowed" : "disabled";
      return;
    }
    dragDropState.value = "checking";
    const promise = Promise.resolve(outcome)
      .then((value) => Boolean(value))
      .catch(() => false);
    void promise.then((allowed) => {
      dropCheckCache.set(key, allowed);
    });
    dropCheckCache.set(key, promise);
    target.pending = promise;
    void promise.then((allowed) => {
      if (token === dropCheckSequence) dragDropState.value = allowed ? "allowed" : "disabled";
    });
  }

  function onRowDragMove(event: PointerEvent): void {
    const from = dragFrom.value;
    if (from === null) return;
    const elements = dragRowElements();
    if (!elements.length) {
      dragOver.value = from;
      applyDropTarget(null);
      return;
    }
    let target = elements.length - 1;
    for (let index = 0; index < elements.length; index += 1) {
      const rect = elements[index]!.el.getBoundingClientRect();
      if (event.clientY < rect.top + rect.height / 2) {
        target = index;
        break;
      }
    }
    dragOver.value = target;
    if (target === from) {
      applyDropTarget(null);
      return;
    }
    applyDropTarget(buildDropTarget(from, target, elements, dragRowLookup()));
  }

  function removeRowDragListeners(): void {
    if (typeof window !== "undefined") {
      window.removeEventListener("pointermove", onRowDragMove);
      window.removeEventListener("pointerup", finishRowDrag);
      window.removeEventListener("pointercancel", stopRowDrag);
    }
  }

  function resetRowDragState(): void {
    dragFrom.value = null;
    dragOver.value = null;
    dragFromId.value = null;
    dragOverId.value = null;
    dragDropState.value = "idle";
    dragSource = null;
    dragTarget = null;
    dropCheckCache = new Map();
    dropCheckSequence += 1;
  }

  function stopRowDrag(): void {
    removeRowDragListeners();
    resetRowDragState();
  }

  async function finishRowDrag(): Promise<void> {
    removeRowDragListeners();
    const session = dragSession;
    const from = dragFrom.value;
    const to = dragOver.value;
    const target = dragTarget;
    if (
      from === null ||
      to === null ||
      from === to ||
      !target ||
      target.from !== from ||
      target.to !== to
    ) {
      if (session === dragSession) resetRowDragState();
      return;
    }
    let allowed = dragDropState.value === "allowed";
    if (dragDropState.value === "checking") {
      try {
        allowed = await (target.pending ?? Promise.resolve(false));
      } catch {
        allowed = false;
      }
    }
    if (session !== dragSession) return;
    const event: DataTableRowReorderEvent = {
      rowId: target.context.rowId,
      targetRowId: target.context.targetRowId,
      position: target.context.position,
      row: target.context.row,
      targetRow: target.context.targetRow,
      rows: target.rows,
      from,
      to,
    };
    resetRowDragState();
    if (allowed) onRowReorder(event);
  }

  function startRowDrag(event: PointerEvent, cell: DragCellContext): void {
    if (!props.rowDraggable || typeof window === "undefined") return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    const row = cell.row;
    const handle = event.currentTarget as HTMLElement | null;
    const tr = handle && typeof handle.closest === "function" ? handle.closest("tr") : null;
    const elements = dragRowElements();
    let fromIndex = tr ? elements.findIndex((entry) => entry.el === tr) : -1;
    if (fromIndex < 0) fromIndex = typeof row?.index === "number" ? row.index : -1;
    if (fromIndex < 0) return;
    event.preventDefault();
    event.stopPropagation();
    const id = tableRowId(row) || handle?.getAttribute("data-row-id") || String(fromIndex);
    const lookup = dragRowLookup();
    const original = row?.original ?? lookup.get(id);
    dragSession += 1;
    dragSource = { id, row: original };
    dragTarget = null;
    dropCheckCache = new Map();
    dropCheckSequence += 1;
    dragDropState.value = "idle";
    dragFromId.value = id;
    dragOverId.value = null;
    dragFrom.value = fromIndex;
    dragOver.value = fromIndex;
    window.addEventListener("pointermove", onRowDragMove);
    window.addEventListener("pointerup", finishRowDrag);
    window.addEventListener("pointercancel", stopRowDrag);
  }

  onBeforeUnmount(stopRowDrag);

  return { tableMeta, startRowDrag, stopRowDrag };
}
