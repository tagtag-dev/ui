/**
 * 数据表数据层：列筛选、本地分页、行主键与选中行派生。
 *
 * <p>与渲染解耦：只读 props / 模型，输出表格需要的切片与派生状态。
 * 服务端筛选 / 排序 / 分页时把 `manualFiltering` 打开，本层原样透传。
 */
import { computed, watch, type ComputedRef, type Ref } from "vue";
import type { DataTableProps } from "../props";
import type { DataTableColumn } from "../ui";
import { uiConfig } from "../config";
import { clampPage, slicePage } from "../components/ui/tablePaging";
import { applyColumnFilters } from "../components/ui/tableFiltering";

export function useDataTableData(options: {
  props: DataTableProps;
  page: Ref<number>;
  pageSize: Ref<number>;
  rowSelection: Ref<Record<string, boolean>>;
  columnFilters: Ref<Record<string, string>>;
  visibleColumns: ComputedRef<DataTableColumn[]>;
}) {
  const { props, page, pageSize, rowSelection, columnFilters, visibleColumns } = options;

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

  const resolvedTotal = computed(() =>
    props.total !== undefined ? props.total : props.paginate ? filteredData.value.length : 0,
  );

  /** 本地分页时，筛选结果或页大小变化后把页码收敛到有效范围。 */
  watch(
    [() => filteredData.value.length, pageSize],
    () => {
      if (!props.paginate) return;
      const next = clampPage(page.value, filteredData.value.length, pageSize.value);
      if (next !== page.value) page.value = next;
    },
    { immediate: true },
  );

  /** 行对象 → 筛选后的全局序号，本地分页时为无 `rowId` 的行提供稳定主键。 */
  const rowOrder = computed(() => {
    const map = new WeakMap<object, number>();
    filteredData.value.forEach((row, index) => {
      if (row && typeof row === "object") map.set(row as object, index);
    });
    return map;
  });

  const getRowId = computed(() => {
    const key = props.rowId;
    if (key) return (row: Record<string, unknown>) => String(row[key]);
    // 本地分页时 UTable 只看到当页切片，索引会跨页重复；用全局序号兜底。
    if (!props.paginate) return undefined;
    return (row: Record<string, unknown>) => String(rowOrder.value.get(row) ?? "");
  });

  /** 与 UTable 一致的行主键（未配置 `rowId` 时回退筛选后的序号）。 */
  function rowKey(row: unknown, index: number): string {
    const key = props.rowId;
    if (key && row && typeof row === "object") {
      return String((row as Record<string, unknown>)[key]);
    }
    if (props.paginate && row && typeof row === "object") {
      const order = rowOrder.value.get(row as object);
      if (order !== undefined) return String(order);
    }
    return String(index);
  }

  const selectedRows = computed(() => {
    const selected = rowSelection.value;
    const rows: (typeof props.data)[number][] = [];
    filteredData.value.forEach((row, index) => {
      if (selected[rowKey(row, index)]) rows.push(row as (typeof props.data)[number]);
    });
    return rows;
  });

  const selectedCount = computed(() => selectedRows.value.length);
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
    selectedRows,
    selectedCount,
    selectedCountText,
    clearSelection,
  };
}
