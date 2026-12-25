/**
 * 数据表数据层：列筛选、本地分页、行主键与选中行派生。
 *
 * <p>与渲染解耦：只读 props / 模型，输出表格需要的切片与派生状态。
 * 服务端筛选 / 排序 / 分页时把 `manualFiltering` 打开，本层原样透传。
 */
import { computed, watch, type ComputedRef, type Ref } from "vue";
import type { DataTableProps } from "../props";
import type { DataTableColumn, DataTableFilterState, DataTableSubRows } from "../ui";
import { uiConfig } from "../config";
import { clampPage, slicePage } from "../components/ui/tablePaging";
import { applyColumnFilters } from "../components/ui/tableFiltering";

export function useDataTableData(options: {
  props: DataTableProps;
  page: Ref<number>;
  pageSize: Ref<number>;
  rowSelection: Ref<Record<string, boolean>>;
  columnFilters: Ref<DataTableFilterState>;
  visibleColumns: ComputedRef<DataTableColumn[]>;
  /** 解析子行访问器（可包含异步加载后的子行）；缺省读取 `props.getSubRows`。 */
  resolveSubRows?: DataTableSubRows;
}) {
  const { props, page, pageSize, rowSelection, columnFilters, visibleColumns } = options;
  const getSubRows = options.resolveSubRows ?? props.getSubRows;

  /** 本地列筛选结果；`manualFiltering` 时原样返回，由服务端处理。 */
  const filteredData = computed(() => {
    const rows = props.data as Record<string, unknown>[];
    if (props.manualFiltering) return rows;
    return applyColumnFilters(rows, visibleColumns.value, columnFilters.value);
  });

  /** 筛选后的总条数：服务端筛选取 `total`，本地筛选取结果长度。 */
  const filteredTotal = computed(() =>
    props.manualFiltering ? props.total : filteredData.value.length,
  );

  const tableData = computed(
    () =>
      (props.paginate
        ? slicePage(filteredData.value, page.value, pageSize.value)
        : filteredData.value) as never,
  );

  const resolvedTotal = computed(() => props.total ?? filteredData.value.length);
  /** 页码归位 / 越界收敛仅在启用分页（本地分页或服务端 total）时生效。 */
  const paginationActive = computed(() => props.paginate || props.total !== undefined);

  /**
   * 每页条数变化统一回到第一页；通过筛选桥接（`applyFilters`）更新条件时
   * 由查询层原子处理页码，这里不抢写，避免先用旧条件发出请求。
   */
  watch(
    pageSize,
    () => {
      if (props.applyFilters || !paginationActive.value) return;
      if (page.value !== 1) page.value = 1;
    },
    { flush: "sync" },
  );

  /** 筛选条件变化后回到第一页；有服务端桥接时交给 `applyFilters`。 */
  watch(
    columnFilters,
    () => {
      if (props.applyFilters || !paginationActive.value) return;
      if (page.value !== 1) page.value = 1;
    },
    { deep: true },
  );

  /** 本地分页时，数据 / 总数 / 页码变化后把页码收敛到有效范围。 */
  watch(
    [page, resolvedTotal, pageSize],
    () => {
      if (!props.paginate) return;
      const next = clampPage(page.value, resolvedTotal.value, pageSize.value);
      if (next !== page.value) page.value = next;
    },
    { immediate: true },
  );

  interface FlatRowEntry {
    row: unknown;
    id: string;
  }

  /**
   * 展开树形后全部行的路径主键：顶层按筛选后的全局序号（跨页不重复），
   * 子行追加 `.子序号`；同时建立行对象到主键的映射，修复未传 `rowId` 时
   * 子行主键为空串互相碰撞的问题。
   */
  const filteredEntries = computed(() => {
    const entries: FlatRowEntry[] = [];
    const idByRow = new WeakMap<object, string>();
    const visit = (row: unknown, id: string, ancestors: Set<object>): void => {
      if (row && typeof row === "object" && ancestors.has(row)) return;
      entries.push({ row, id });
      if (!row || typeof row !== "object") return;
      const target = row as object;
      idByRow.set(target, id);
      if (!getSubRows) return;
      const children = getSubRows(row as Record<string, unknown>);
      if (!Array.isArray(children) || !children.length) return;
      const nextAncestors = new Set(ancestors);
      nextAncestors.add(target);
      children.forEach((child, index) => visit(child, `${id}.${index}`, nextAncestors));
    };
    filteredData.value.forEach((row, index) => visit(row, String(index), new Set()));
    return { entries, idByRow };
  });

  /** 行对象 → 筛选后的稳定主键（含子行）。 */
  const rowOrder = computed(() => filteredEntries.value.idByRow);

  const getRowId = computed(() => {
    const key = props.rowId;
    if (key) {
      return (row: Record<string, unknown>) =>
        row && typeof row === "object" ? String(row[key]) : "";
    }
    // 本地分页时 UTable 只看到当页切片，索引会跨页重复；用全局路径序号兜底。
    if (!props.paginate) return undefined;
    return (row: Record<string, unknown>) => {
      if (!row || typeof row !== "object") return "";
      return rowOrder.value.get(row) ?? "";
    };
  });

  /** 根据行对象与兜底路径读取主键（未配置 `rowId` 时走路径主键）。 */
  function entryKey(row: unknown, fallbackId: string): string {
    if (props.rowId && row && typeof row === "object") {
      return String((row as Record<string, unknown>)[props.rowId]);
    }
    if (row && typeof row === "object") {
      const mapped = rowOrder.value.get(row);
      if (mapped !== undefined) return mapped;
    }
    return fallbackId;
  }

  /** 当前筛选结果的全部行主键（含树形子行），用于「选择全部筛选结果」。 */
  const filteredRowKeys = computed(() =>
    filteredEntries.value.entries.map((entry) => entryKey(entry.row, entry.id)),
  );

  /** 选择状态里全部为真的行键：包含跨页 / 服务端未加载的行。 */
  const selectedRowKeys = computed(() =>
    Object.keys(rowSelection.value).filter((key) => Boolean(rowSelection.value[key])),
  );

  const selectedRows = computed(() => {
    const selected = rowSelection.value;
    const rows: (typeof props.data)[number][] = [];
    for (const entry of filteredEntries.value.entries) {
      if (selected[entryKey(entry.row, entry.id)]) {
        rows.push(entry.row as (typeof props.data)[number]);
      }
    }
    return rows;
  });

  const selectedCount = computed(() => selectedRowKeys.value.length);
  const selectedCountText = computed(() =>
    uiConfig.dataTable.selectedCount.replace("{count}", String(selectedCount.value)),
  );

  function clearSelection(): void {
    rowSelection.value = {};
  }

  return {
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
  };
}
