import { describe, expect, it, vi } from "vite-plus/test";
import { computed, ref, type VNode } from "vue";
import { useDataTableHeader } from "../composables/useDataTableHeader";
import type { DataTableColumn, DataTableFilterChangeEvent, DataTableFilterState } from "../ui";
import { uiConfig } from "../config";

const columns: DataTableColumn[] = [
  { key: "name", label: "名称", sortable: true, filter: true },
  { key: "age", label: "年龄", filter: "number" },
  { key: "status", label: "状态" },
];

function setup(list: DataTableColumn[] = columns) {
  const columnFilters = ref<DataTableFilterState>({});
  const visibleColumns = computed(() => list);
  const changes: DataTableFilterChangeEvent[] = [];
  const api = useDataTableHeader({
    visibleColumns,
    columnFilters,
    onFilterChange: (event) => changes.push(event),
  });
  return { api, columnFilters, changes };
}

function keyEvent(key: string, target?: EventTarget) {
  const preventDefault = vi.fn();
  const stopPropagation = vi.fn();
  const event = { key, preventDefault, stopPropagation, target } as unknown as KeyboardEvent;
  return { event, preventDefault, stopPropagation };
}

describe("useDataTableHeader", () => {
  it("筛选列只包含声明 filter 的可见列，并统计激活数量", () => {
    const { api, columnFilters } = setup();

    expect(api.filterableColumns.value.map((column) => column.key)).toEqual(["name", "age"]);
    expect(api.activeFilters.value).toBe(0);
    expect(api.hasActiveFilters.value).toBe(false);

    columnFilters.value = { name: "张", age: { min: null, max: null } };
    expect(api.activeFilters.value).toBe(1);
    expect(api.hasActiveFilters.value).toBe(true);
  });

  it("setColumnFilter 归一化取值、去重并抛出结构化变更事件", () => {
    const { api, columnFilters, changes } = setup();

    api.setColumnFilter("age", 18);
    expect(columnFilters.value).toEqual({ age: { min: 18, max: null } });
    expect(changes.at(-1)).toEqual({
      key: "age",
      value: { min: 18, max: null },
      filters: { age: { min: 18, max: null } },
    });

    api.setColumnFilter("age", { min: "18", max: null });
    expect(changes).toHaveLength(1);

    api.setColumnFilter("age", { min: 10, max: 20 });
    expect(columnFilters.value).toEqual({ age: { min: 10, max: 20 } });

    api.setColumnFilter("age", { invalid: true });
    expect(columnFilters.value).toEqual({});
    expect(changes.at(-1)).toEqual({ key: "age", value: null, filters: {} });

    api.setColumnFilter("age", null);
    expect(columnFilters.value).toEqual({});
    expect(changes).toHaveLength(3);
  });

  it("clearColumnFilters 清空非空条件并抛出清空事件，空条件保持不动", () => {
    const { api, columnFilters, changes } = setup();

    api.clearColumnFilters();
    expect(changes).toHaveLength(0);

    columnFilters.value = { name: "张" };
    api.clearColumnFilters();
    expect(columnFilters.value).toEqual({});
    expect(changes.at(-1)).toEqual({ key: null, value: null, filters: {} });
  });

  it("Esc 清空当前列并阻止冒泡", () => {
    const { api, columnFilters, changes } = setup();
    columnFilters.value = { name: "张" };
    const { event, preventDefault, stopPropagation } = keyEvent("Escape");
    api.handleFilterKeydown(event, "name");

    expect(stopPropagation).toHaveBeenCalled();
    expect(preventDefault).not.toHaveBeenCalled();
    expect(columnFilters.value).toEqual({});
    expect(changes.at(-1)).toEqual({ key: "name", value: null, filters: {} });
  });

  it("Enter 阻止默认并让输入框失焦", () => {
    const { api } = setup();
    const input = document.createElement("input");
    const blur = vi.spyOn(input, "blur").mockImplementation(() => {});

    const { event, preventDefault } = keyEvent("Enter", input);
    api.handleFilterKeydown(event, "name");

    expect(preventDefault).toHaveBeenCalled();
    expect(blur).toHaveBeenCalled();

    const other = keyEvent("Enter");
    api.handleFilterKeydown(other.event, "name");
    expect(other.preventDefault).toHaveBeenCalled();

    blur.mockRestore();
  });

  it("无可排序/筛选的列头回退为纯文本", () => {
    const { api } = setup();

    expect(api.columnHeader({ key: "plain" })).toBe("plain");
    expect(api.columnHeader({ key: "label", label: "标签" })).toBe("标签");
  });

  it("可排序列生成标题按钮并按状态切换图标与文案", () => {
    const { api } = setup();
    const toggle = vi.fn();
    const render = api.columnHeader(columns[0]!) as (ctx: {
      column: { getIsSorted: () => "asc" | "desc" | false; getToggleSortingHandler: () => unknown };
    }) => VNode;

    const asc = render({
      column: { getIsSorted: () => "asc", getToggleSortingHandler: () => toggle },
    });
    const ascChildren = asc.children as VNode[];
    const ascProps = ascChildren[0]?.props as Record<string, unknown>;
    expect(ascProps["aria-label"]).toBe(uiConfig.dataTable.sortDesc.replace("{label}", "名称"));
    expect((ascChildren[0]!.children as VNode[])[1]!.props).toMatchObject({
      name: "i-lucide-chevron-up",
    });

    (ascProps.onClick as (event: MouseEvent) => void)({} as MouseEvent);
    expect(toggle).toHaveBeenCalled();

    const desc = render({
      column: { getIsSorted: () => "desc", getToggleSortingHandler: () => undefined },
    });
    const descChildren = desc.children as VNode[];
    expect((descChildren[0]!.props as Record<string, unknown>)["aria-label"]).toBe(
      uiConfig.dataTable.sortClear.replace("{label}", "名称"),
    );
    expect((descChildren[0]!.children as VNode[])[1]!.props).toMatchObject({
      name: "i-lucide-chevron-down",
    });

    const none = render({
      column: { getIsSorted: () => false, getToggleSortingHandler: () => undefined },
    });
    const noneChildren = none.children as VNode[];
    expect((noneChildren[0]!.props as Record<string, unknown>)["aria-label"]).toBe(
      uiConfig.dataTable.sortAsc.replace("{label}", "名称"),
    );
    expect((noneChildren[0]!.children as VNode[])[1]!.props).toMatchObject({
      name: "i-lucide-chevrons-up-down",
    });
  });

  it("仅筛选列渲染筛选控件，仅排序列不渲染控件", () => {
    const { api } = setup();

    const filterOnly = api.columnHeader({ key: "age", filter: true }) as (ctx: unknown) => VNode;
    const filterVNode = filterOnly({ column: {} });
    expect((filterVNode.children as VNode[]).length).toBe(2);

    const sortOnly = api.columnHeader({ key: "name", sortable: true }) as (ctx: unknown) => VNode;
    const sortVNode = sortOnly({ column: {} });
    expect(sortVNode.type).toBe("button");

    const renderFilter = api.columnHeader(columns[1]!) as (ctx: { column: object }) => VNode;
    const vnode = renderFilter({ column: {} });
    const children = vnode.children as VNode[];
    expect(children[0]?.type).toBe("span");
    expect(children[1]?.type).toBeTruthy();
  });
});
