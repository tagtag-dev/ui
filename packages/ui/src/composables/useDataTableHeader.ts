import { computed, h, type Ref, type VNodeChild } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";

import type {
  DataTableColumn,
  DataTableFilterChangeEvent,
  DataTableFilterState,
  DataTableFilterValue,
} from "../ui";
import { uiConfig } from "../config";
import DataTableFilterControl from "../components/ui/DataTableFilterControl.vue";
import { isFilterValueEmpty, normalizeFilterValue } from "../components/ui/tableFiltering";

interface SortableColumnApi {
  getIsSorted?: () => false | "asc" | "desc";
  getToggleSortingHandler?: () => ((event: unknown) => void) | undefined;
}

const EMPTY_FILTERS: DataTableFilterState = {};

export interface UseDataTableHeaderOptions {
  /** 当前可见列（已应用列显隐）。 */
  visibleColumns: Readonly<Ref<DataTableColumn[]>>;
  /** 列筛选状态（`key -> 结构化筛选值`）。 */
  columnFilters: Ref<DataTableFilterState>;
  /** 筛选变化回调（供表格组件桥接服务端取数与事件）。 */
  onFilterChange?: (event: DataTableFilterChangeEvent) => void;
}

/**
 * 表头交互：可排序列标题、列筛选控件与筛选状态管理。
 *
 * <p>筛选控件在独立组件的 render 中读取 `columnFilters`，让「清空全部筛选」
 * 等外部变更也能同步回输入框 / 下拉选择。页码归位不在这里处理，统一交给
 * 数据层或服务端查询层，避免筛选与页码分别写入导致旧条件先发请求。
 */
export function useDataTableHeader(options: UseDataTableHeaderOptions) {
  const { visibleColumns, columnFilters, onFilterChange } = options;

  const filterableColumns = computed(() => visibleColumns.value.filter((column) => column.filter));
  const activeFilters = computed(
    () =>
      filterableColumns.value.filter(
        (column) => !isFilterValueEmpty(columnFilters.value[column.key]),
      ).length,
  );
  const hasActiveFilters = computed(() => activeFilters.value > 0);

  function findColumn(key: string): DataTableColumn | undefined {
    return visibleColumns.value.find((column) => column.key === key);
  }

  function filterValuesEqual(a: DataTableFilterValue, b: DataTableFilterValue): boolean {
    const emptyA = isFilterValueEmpty(a);
    const emptyB = isFilterValueEmpty(b);
    if (emptyA || emptyB) return emptyA === emptyB;
    return JSON.stringify(a) === JSON.stringify(b);
  }

  function setColumnFilter(key: string, value: unknown): void {
    const column = findColumn(key);
    const normalized = normalizeFilterValue(column, value);
    const current = normalizeFilterValue(column, columnFilters.value[key]);
    if (filterValuesEqual(current, normalized)) return;

    const updated: DataTableFilterState = { ...columnFilters.value };
    if (isFilterValueEmpty(normalized)) delete updated[key];
    else updated[key] = normalized;
    columnFilters.value = updated;
    onFilterChange?.({
      key,
      value: isFilterValueEmpty(normalized) ? null : normalized,
      filters: updated,
    });
  }

  function clearColumnFilters(): void {
    const current = columnFilters.value ?? EMPTY_FILTERS;
    if (!Object.values(current).some((value) => !isFilterValueEmpty(value))) return;
    columnFilters.value = {};
    onFilterChange?.({ key: null, value: null, filters: {} });
  }

  /** 表头筛选键盘：Esc 清空当前列，Enter 收起输入框（失去焦点）。 */
  function handleFilterKeydown(event: KeyboardEvent, key: string): void {
    if (event.key === "Escape") {
      event.stopPropagation();
      setColumnFilter(key, null);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (event.target instanceof HTMLInputElement) event.target.blur();
    }
  }

  /** 表头筛选控件：读取列声明，值与键盘事件交回本组合式函数处理。 */
  function renderFilterControl(column: DataTableColumn) {
    if (!column.filter) return null;
    return h(DataTableFilterControl, {
      column,
      filters: columnFilters,
      onChange: (key: string, value: DataTableFilterValue | null) => setColumnFilter(key, value),
      onKeydown: (event: KeyboardEvent, key: string) => handleFilterKeydown(event, key),
    });
  }

  /** 可排序列的标题按钮：点击切换升/降序，箭头反映当前状态。 */
  function renderSortButton(
    column: DataTableColumn,
    columnApi: SortableColumnApi,
    content: VNodeChild,
  ) {
    const label = column.label ?? column.key;
    const sorted = columnApi.getIsSorted?.() ?? false;
    const icon =
      sorted === "asc"
        ? "i-lucide-chevron-up"
        : sorted === "desc"
          ? "i-lucide-chevron-down"
          : "i-lucide-chevrons-up-down";
    const action =
      sorted === "asc"
        ? uiConfig.dataTable.sortDesc
        : sorted === "desc"
          ? uiConfig.dataTable.sortClear
          : uiConfig.dataTable.sortAsc;
    const ariaLabel = action.replace("{label}", label);
    return h(
      "button",
      {
        type: "button",
        class: "inline-flex items-center gap-1 transition-colors hover:text-highlighted",
        "aria-label": ariaLabel,
        title: ariaLabel,
        onClick: (event: MouseEvent) => {
          columnApi.getToggleSortingHandler?.()?.(event);
        },
      },
      [
        content,
        h(UIcon, {
          name: icon,
          class: ["size-3", sorted ? "text-highlighted" : "text-dimmed"],
          "aria-hidden": "true",
        }),
      ],
    );
  }

  /** 表头：可选排序标题 + 可选筛选控件；不需要任何交互时回退为纯文本 / 自定义标题。 */
  function columnHeader(column: DataTableColumn) {
    const label = column.label ?? column.key;
    const content: VNodeChild =
      typeof column.headerRender === "function" ? column.headerRender({ column, label }) : label;
    if (!column.sortable && !column.filter) return content;
    return ({ column: columnApi }: { column: SortableColumnApi }) => {
      const title = column.sortable
        ? renderSortButton(column, columnApi, content)
        : h("span", { class: "inline-flex items-center" }, [content]);
      const control = renderFilterControl(column);
      if (!control) return title;
      return h("div", { class: "flex flex-col gap-1.5 py-0.5" }, [title, control]);
    };
  }

  return {
    filterableColumns,
    activeFilters,
    hasActiveFilters,
    setColumnFilter,
    clearColumnFilters,
    handleFilterKeydown,
    columnHeader,
  };
}
