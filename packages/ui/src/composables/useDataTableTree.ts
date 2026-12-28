/**
 * 数据表树形能力：懒加载子行、展开态策略、展开全部 / 收起全部与树节点遍历。
 *
 * <p>子行读取通过 getter 延迟到数据层就绪；编辑与渲染仍在 DataTable 中完成。
 */
import { ref, type Ref } from "vue";
import type { DataTableProps } from "../props";
import type { DataTableExpanded } from "../ui";
import { rowIsExpanded, toggleRowExpanded } from "../components/ui/dataTableModel";

export interface ExpandableRowLike {
  id?: string;
  index?: number;
  original?: unknown;
  depth?: number;
  subRows?: unknown[];
  getCanExpand?: () => boolean;
  getIsExpanded?: () => boolean;
  toggleExpanded?: () => void;
}

export interface TreeRowEntry {
  row: Record<string, unknown>;
  id: string;
  hasChildren: boolean;
  lazy: boolean;
}

interface LazyRowState {
  status: "loading" | "error";
  error?: unknown;
}

export function useDataTableTree(options: {
  props: Pick<
    DataTableProps,
    "loadChildren" | "getSubRows" | "expandable" | "rowExpandable" | "expandStrategy"
  >;
  expanded: Ref<DataTableExpanded>;
  /** 当前页 / 当前筛选结果的行（数据层就绪后由组件提供）。 */
  rows: () => unknown[];
  /** 数据层生成的行主键解析器（数据层就绪后由组件提供）。 */
  rowIdResolver: () => ((row: Record<string, unknown>) => string) | undefined;
}) {
  const { props, expanded, rows, rowIdResolver } = options;

  const lazyStates = ref<Record<string, LazyRowState>>({});
  /** 异步加载得到的子行按原始行对象缓存；`lazyVersion` 让读取它的响应式计算重新求值。 */
  const loadedChildren = new WeakMap<object, unknown[]>();
  const lazyVersion = ref(0);

  /** 读取 lazyVersion 以建立响应式依赖。 */
  function trackLazyVersion(): number {
    return lazyVersion.value;
  }

  /** 统一子行解析：优先返回异步加载后的子行，其次读取 `getSubRows`。 */
  function resolveSubRows(row: Record<string, unknown>): unknown[] | undefined {
    trackLazyVersion();
    if (row && typeof row === "object") {
      const loaded = loadedChildren.get(row);
      if (loaded !== undefined) return loaded;
    }
    return props.getSubRows?.(row);
  }

  function rowKeyOf(row: ExpandableRowLike | undefined): string {
    if (!row) return "";
    if (row.id !== undefined && row.id !== null && row.id !== "") return String(row.id);
    if (typeof row.index === "number") return String(row.index);
    return "";
  }

  function isLazyLeafRow(row: Record<string, unknown>): boolean {
    trackLazyVersion();
    if (row && typeof row === "object" && loadedChildren.has(row)) {
      return (loadedChildren.get(row)?.length ?? 0) === 0;
    }
    const native = props.getSubRows?.(row);
    return Array.isArray(native) && native.length === 0;
  }

  function hasLoadedChildren(row: Record<string, unknown>): boolean {
    trackLazyVersion();
    if (row && typeof row === "object" && loadedChildren.has(row)) {
      return (loadedChildren.get(row)?.length ?? 0) > 0;
    }
    const native = props.getSubRows?.(row);
    return Array.isArray(native) && native.length > 0;
  }

  /** 是否还需要通过 `loadChildren` 拉取子行：已加载子行或显式叶子节点不触发。 */
  function canLazyLoad(row: ExpandableRowLike | Record<string, unknown> | undefined): boolean {
    if (typeof props.loadChildren !== "function" || !row || typeof row !== "object") return false;
    const candidate = row as ExpandableRowLike;
    if (Array.isArray(candidate.subRows) && candidate.subRows.length > 0) return false;
    const original = candidate.original;
    const target = original && typeof original === "object" ? original : row;
    const record = target as Record<string, unknown>;
    return !hasLoadedChildren(record) && !isLazyLeafRow(record);
  }

  /** 行是否可展开：`rowExpandable` 优先，其次 `expandable`，最后按子行 / 懒加载能力判断。 */
  function rowExpandableByConfig(row: unknown, hasChildren: boolean, lazy: boolean): boolean {
    const option = props.rowExpandable;
    if (typeof option === "function") return Boolean(option(row as Record<string, unknown>));
    if (option !== undefined) return option;
    if (props.expandable) return true;
    return hasChildren || lazy;
  }

  const expandedOptions = {
    getRowCanExpand: (row: ExpandableRowLike) => {
      const original = row?.original;
      const record =
        original && typeof original === "object"
          ? (original as Record<string, unknown>)
          : undefined;
      const hasChildren =
        Boolean(Array.isArray(row?.subRows) && row.subRows.length > 0) ||
        (record ? hasLoadedChildren(record) : false);
      return rowExpandableByConfig(original, hasChildren, canLazyLoad(row));
    },
  };

  /** 解析行在当前表格中的 id，与 TanStack 的 `getRowId` / 默认路径规则保持一致。 */
  function resolveRowId(row: Record<string, unknown>, index: number, parentId?: string): string {
    const custom = rowIdResolver();
    if (custom) {
      const id = custom(row);
      if (id !== undefined && id !== null && (id as unknown) !== "") return String(id);
    }
    return parentId ? `${parentId}.${index}` : String(index);
  }

  /** 遍历当前页 / 当前筛选结果的树形行（含已异步加载的子行）。 */
  function collectTreeEntries(): TreeRowEntry[] {
    const entries: TreeRowEntry[] = [];
    const visit = (
      row: unknown,
      index: number,
      parentId: string | undefined,
      ancestors: Set<object>,
    ): void => {
      if (!row || typeof row !== "object") return;
      const record = row as Record<string, unknown>;
      if (ancestors.has(record)) return;
      const id = resolveRowId(record, index, parentId);
      const children = resolveSubRows(record);
      const hasChildren = Array.isArray(children) && children.length > 0;
      const lazy =
        typeof props.loadChildren === "function" && !hasChildren && !isLazyLeafRow(record);
      entries.push({ row: record, id, hasChildren, lazy });
      if (hasChildren) {
        const nextAncestors = new Set(ancestors);
        nextAncestors.add(record);
        children.forEach((child, childIndex) => visit(child, childIndex, id, nextAncestors));
      }
    };
    const source = rows() as unknown[];
    source.forEach((row, index) => visit(row, index, undefined, new Set()));
    return entries;
  }

  /** 异步加载某行子行：设置行级加载态，失败保留错误态供重试，返回是否得到子行。 */
  async function loadChildrenForRow(
    original: Record<string, unknown> | undefined,
    key: string,
  ): Promise<boolean> {
    const loader = props.loadChildren;
    if (!loader || !original || typeof original !== "object" || !key) return false;
    if (lazyStates.value[key]?.status === "loading") return false;
    lazyStates.value = { ...lazyStates.value, [key]: { status: "loading" } };
    try {
      const result = await loader(original);
      const children = Array.isArray(result) ? result : [];
      loadedChildren.set(original, children);
      lazyVersion.value += 1;
      const next = { ...lazyStates.value };
      delete next[key];
      lazyStates.value = next;
      return children.length > 0;
    } catch (error) {
      lazyStates.value = { ...lazyStates.value, [key]: { status: "error", error } };
      return false;
    }
  }

  /** 写入某行的展开状态；手风琴模式下只保留当前展开行。 */
  function applyExpanded(key: string, value: boolean): void {
    if (!key) return;
    if (props.expandStrategy === "accordion") {
      expanded.value = value ? { [key]: true } : {};
      return;
    }
    const current = expanded.value;
    if (current === true) {
      if (value) return;
      const next: Record<string, boolean> = {};
      for (const entry of collectTreeEntries()) {
        if (rowExpandableByConfig(entry.row, entry.hasChildren, entry.lazy)) {
          next[entry.id] = entry.id !== key;
        }
      }
      expanded.value = next;
      return;
    }
    if (current === false) {
      expanded.value = value ? { [key]: true } : {};
      return;
    }
    expanded.value = { ...current, [key]: value };
  }

  /** 点击展开控件：懒加载节点先拉取子行（失败可重试），再按策略更新展开态。 */
  async function handleToggleExpand(row: ExpandableRowLike | undefined): Promise<void> {
    if (!row) return;
    const key = rowKeyOf(row);
    if (key && lazyStates.value[key]?.status === "loading") return;
    const expandedNow = rowIsExpanded(row);
    const original =
      row.original && typeof row.original === "object"
        ? (row.original as Record<string, unknown>)
        : undefined;
    if (!expandedNow && key && (lazyStates.value[key]?.status === "error" || canLazyLoad(row))) {
      const ok = await loadChildrenForRow(original, key);
      if (!ok) return;
      applyExpanded(key, true);
      return;
    }
    if (props.expandStrategy === "accordion") {
      applyExpanded(key, !expandedNow);
      return;
    }
    toggleRowExpanded(row);
  }

  /** 展开当前树形行中全部可展开节点；未加载的懒节点会并发拉取子行。 */
  async function expandAll(): Promise<void> {
    const entries = collectTreeEntries();
    const ids: string[] = [];
    const pending: Promise<void>[] = [];
    for (const entry of entries) {
      if (!rowExpandableByConfig(entry.row, entry.hasChildren, entry.lazy)) continue;
      if (entry.hasChildren) {
        ids.push(entry.id);
        continue;
      }
      if (entry.lazy) {
        pending.push(
          loadChildrenForRow(entry.row, entry.id).then((ok) => {
            if (ok) ids.push(entry.id);
          }),
        );
      }
    }
    if (pending.length) await Promise.all(pending);
    if (!ids.length) return;
    const next: Record<string, boolean> = {};
    for (const id of ids) next[id] = true;
    expanded.value = next;
  }

  /** 收起全部展开行。 */
  function collapseAll(): void {
    expanded.value = {};
  }

  return {
    lazyStates,
    lazyVersion,
    resolveSubRows,
    rowKeyOf,
    canLazyLoad,
    rowExpandableByConfig,
    expandedOptions,
    collectTreeEntries,
    handleToggleExpand,
    expandAll,
    collapseAll,
  };
}
