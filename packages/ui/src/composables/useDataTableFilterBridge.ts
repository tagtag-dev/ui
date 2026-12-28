/**
 * 数据表服务端筛选桥接：列筛选变化后按 `filterDebounce` 合并，
 * 同条件去重；待应用筛选期间翻页会先提交新条件，避免旧条件发请求。
 */
import { onBeforeUnmount, watch, type Ref } from "vue";
import type { DataTableProps } from "../props";
import type { DataTableColumn, DataTableFilterState } from "../ui";
import { filterStateToParams, normalizeFilterState } from "../components/ui/tableFiltering";

export function useDataTableFilterBridge(options: {
  props: Pick<DataTableProps, "applyFilters" | "filterDebounce">;
  visibleColumns: Ref<DataTableColumn[]>;
  columnFilters: Ref<DataTableFilterState>;
  page: Ref<number>;
}) {
  const { props, visibleColumns, columnFilters, page } = options;

  let filterTimer: ReturnType<typeof setTimeout> | null = null;
  let bridgePending = false;
  let lastAppliedSignature: string | null = null;

  function clearFilterTimer(): void {
    if (filterTimer !== null) {
      clearTimeout(filterTimer);
      filterTimer = null;
    }
  }

  function bridgedFilters(): DataTableFilterState {
    return filterStateToParams(normalizeFilterState(visibleColumns.value, columnFilters.value));
  }

  function filterSignature(filters: DataTableFilterState): string {
    return JSON.stringify(
      Object.keys(filters)
        .sort()
        .map((key) => [key, filters[key]]),
    );
  }

  function flushFilterBridge(): void {
    const apply = props.applyFilters;
    if (!apply) return;
    clearFilterTimer();
    bridgePending = false;
    const filters = bridgedFilters();
    lastAppliedSignature = filterSignature(filters);
    void apply(filters);
  }

  watch(
    columnFilters,
    () => {
      if (!props.applyFilters) return;
      const filters = bridgedFilters();
      if (lastAppliedSignature !== null && filterSignature(filters) === lastAppliedSignature) {
        clearFilterTimer();
        bridgePending = false;
        return;
      }
      bridgePending = true;
      clearFilterTimer();
      const delay = Number.isFinite(props.filterDebounce)
        ? Math.max(0, props.filterDebounce ?? 0)
        : 300;
      if (delay === 0) {
        flushFilterBridge();
        return;
      }
      filterTimer = setTimeout(flushFilterBridge, delay);
    },
    { deep: true, flush: "sync" },
  );

  watch(
    page,
    () => {
      if (!props.applyFilters || !bridgePending) return;
      flushFilterBridge();
    },
    { flush: "sync" },
  );

  onBeforeUnmount(clearFilterTimer);

  return { bridgedFilters };
}
