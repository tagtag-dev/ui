import { computed, h, type Ref } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";

import type { DataTableColumn } from "../ui";
import { uiConfig } from "../config";
import DataTableFilterControl from "../components/ui/DataTableFilterControl.vue";

interface SortableColumnApi {
  getIsSorted?: () => false | "asc" | "desc";
  getToggleSortingHandler?: () => ((event: unknown) => void) | undefined;
}

/** 把筛选控件的原始值归一为字符串；对象等无法安全序列化的值按空处理。 */
function toFilterText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "";
}

export interface UseDataTableHeaderOptions {
  /** 当前可见列（已应用列显隐）。 */
  visibleColumns: Readonly<Ref<DataTableColumn[]>>;
  /** 列筛选条件（`key -> query`）。 */
  columnFilters: Ref<Record<string, string>>;
  /** 当前页码，筛选变更时重置到第一页。 */
  page: Ref<number>;
}

/**
 * 表头交互：可排序列标题、列筛选控件与筛选状态管理。
 *
 * <p>筛选控件在独立组件的 render 中读取 `columnFilters`，让「清空全部筛选」
 * 等外部变更也能同步回输入框 / 下拉选择。
 */
export function useDataTableHeader(options: UseDataTableHeaderOptions) {
  const { visibleColumns, columnFilters, page } = options;

  const filterableColumns = computed(() => visibleColumns.value.filter((column) => column.filter));
  const activeFilters = computed(
    () =>
      filterableColumns.value.filter((column) => (columnFilters.value[column.key] ?? "") !== "")
        .length,
  );
  const hasActiveFilters = computed(() => activeFilters.value > 0);

  function setColumnFilter(key: string, value: unknown): void {
    const next = toFilterText(value);
    const current = columnFilters.value[key] ?? "";
    if (next === current) return;
    const updated = { ...columnFilters.value };
    if (next) updated[key] = next;
    else delete updated[key];
    columnFilters.value = updated;
    if (page.value !== 1) page.value = 1;
  }

  function clearColumnFilters(): void {
    if (!Object.keys(columnFilters.value).length) return;
    columnFilters.value = {};
    if (page.value !== 1) page.value = 1;
  }

  /** 表头筛选键盘：Esc 清空当前列，Enter 收起输入框（失去焦点）。 */
  function handleFilterKeydown(event: KeyboardEvent, key: string): void {
    if (event.key === "Escape") {
      event.stopPropagation();
      setColumnFilter(key, "");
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
      onChange: (key: string, value: string) => setColumnFilter(key, value),
      onKeydown: (event: KeyboardEvent, key: string) => handleFilterKeydown(event, key),
    });
  }

  /** 可排序列的标题按钮：点击切换升/降序，箭头反映当前状态。 */
  function renderSortButton(column: DataTableColumn, columnApi: SortableColumnApi) {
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
        label,
        h(UIcon, {
          name: icon,
          class: ["size-3", sorted ? "text-highlighted" : "text-dimmed"],
          "aria-hidden": "true",
        }),
      ],
    );
  }

  /** 表头：可选排序标题 + 可选筛选控件；不需要任何交互时回退为纯文本。 */
  function columnHeader(column: DataTableColumn) {
    const label = column.label ?? column.key;
    if (!column.sortable && !column.filter) return label;
    return ({ column: columnApi }: { column: SortableColumnApi }) => {
      const title = column.sortable
        ? renderSortButton(column, columnApi)
        : h("span", { class: "inline-flex items-center" }, label);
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
