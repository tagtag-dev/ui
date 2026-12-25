import { describe, expect, it } from "vite-plus/test";
import { computed, nextTick, ref } from "vue";
import { useDataTableData } from "../composables/useDataTableData";
import type { DataTableProps } from "../props";
import type { DataTableColumn, DataTableFilterState } from "../ui";

const columns: DataTableColumn[] = [{ key: "name", label: "名称" }];

function setup(overrides: Partial<DataTableProps> = {}, filters: DataTableFilterState = {}) {
  const props = {
    columns,
    data: [{ name: "A" }, { name: "B" }, { name: "C" }],
    ...overrides,
  } as DataTableProps;
  const page = ref(1);
  const pageSize = ref(10);
  const rowSelection = ref<Record<string, boolean>>({});
  const columnFilters = ref<DataTableFilterState>(filters);
  const visibleColumns = computed(() => props.columns as DataTableColumn[]);
  const api = useDataTableData({
    props,
    page,
    pageSize,
    rowSelection,
    columnFilters,
    visibleColumns,
  });
  return { api, props, page, pageSize, rowSelection, columnFilters };
}

describe("useDataTableData", () => {
  it("未传 total 且不分页时以实际行数作为总数", () => {
    const { api } = setup({ paginate: false });
    expect(api.resolvedTotal.value).toBe(3);
  });

  it("显式 total 优先于本地行数", () => {
    const { api } = setup({ paginate: false, total: 99 });
    expect(api.resolvedTotal.value).toBe(99);
  });

  it("分页时 total 缺省取筛选后的行数", () => {
    const { api } = setup({ paginate: true });
    expect(api.resolvedTotal.value).toBe(3);
  });

  it("manualFiltering 原样透传行并采用服务端 total", () => {
    const rows = [{ name: "A" }, { name: "B" }];
    const { api } = setup({
      data: rows,
      manualFiltering: true,
      paginate: false,
      total: 42,
    });

    expect(api.filteredData.value).toBe(rows);
    expect(api.filteredTotal.value).toBe(42);
    expect(api.tableData.value).toBe(rows);
    expect(api.resolvedTotal.value).toBe(42);
  });

  it("本地列筛选后计算总数并按页切片", () => {
    const filterColumns: DataTableColumn[] = [{ key: "name", label: "名称", filter: true }];
    const { api, page, pageSize } = setup(
      {
        columns: filterColumns,
        data: [{ name: "A1" }, { name: "B" }, { name: "A2" }],
        paginate: true,
      },
      { name: "A" },
    );

    expect(api.filteredData.value).toEqual([{ name: "A1" }, { name: "A2" }]);
    expect(api.filteredTotal.value).toBe(2);
    expect(api.resolvedTotal.value).toBe(2);
    expect(api.tableData.value).toEqual([{ name: "A1" }, { name: "A2" }]);

    pageSize.value = 1;
    page.value = 2;
    expect(api.tableData.value).toEqual([{ name: "A2" }]);
  });

  it("分页时页码越界会自动收敛，不分页时不改动页码", async () => {
    const paged = setup({ paginate: true });
    paged.pageSize.value = 2;
    paged.page.value = 99;
    await nextTick();
    expect(paged.page.value).toBe(2);

    const plain = setup({ paginate: false });
    plain.page.value = 99;
    plain.pageSize.value = 1;
    await nextTick();
    expect(plain.page.value).toBe(99);
  });

  it("本地分页越界收敛采用显式 total，而不是当前页行数", async () => {
    const { api, page, pageSize } = setup({ paginate: true, total: 25 });
    pageSize.value = 10;
    page.value = 2;
    await nextTick();
    expect(page.value).toBe(2);
    expect(api.tableData.value).toEqual([]);

    page.value = 99;
    await nextTick();
    expect(page.value).toBe(3);
  });

  it("页大小或筛选变化时回到第一页，服务端桥接下交给查询层", async () => {
    const paged = setup({ paginate: true });
    paged.page.value = 2;
    paged.pageSize.value = 5;
    await nextTick();
    expect(paged.page.value).toBe(1);

    const filtered = setup(
      { paginate: true, columns: [{ key: "name", filter: true }] },
      { name: "A" },
    );
    filtered.page.value = 2;
    await nextTick();
    filtered.columnFilters.value = { name: "B" };
    await nextTick();
    expect(filtered.page.value).toBe(1);

    const bridged = setup({
      paginate: true,
      total: 100,
      applyFilters: () => {},
    });
    bridged.page.value = 4;
    bridged.pageSize.value = 20;
    bridged.columnFilters.value = { name: "A" };
    await nextTick();
    expect(bridged.page.value).toBe(4);
  });

  it("配置 rowId 时按字段取主键并派生选中行", () => {
    const { api, rowSelection } = setup({ rowId: "name", paginate: true });

    expect(api.getRowId.value).toBeTypeOf("function");
    expect(api.getRowId.value?.({ name: "B" })).toBe("B");

    rowSelection.value = { B: true };
    expect(api.selectedRows.value).toEqual([{ name: "B" }]);
    expect(api.selectedCount.value).toBe(1);
    expect(api.selectedCountText.value).toContain("1");

    api.clearSelection();
    expect(rowSelection.value).toEqual({});
    expect(api.selectedRows.value).toEqual([]);
  });

  it("未配置 rowId 时本地分页用全局序号兜底主键", () => {
    const { api, props, rowSelection } = setup({ paginate: true });
    const [first, second] = props.data as { name: string }[];

    expect(api.getRowId.value).toBeTypeOf("function");
    expect(api.getRowId.value?.(first!)).toBe("0");
    expect(api.getRowId.value?.(second!)).toBe("1");
    expect(api.getRowId.value?.({ name: "未知" })).toBe("");

    rowSelection.value = { "1": true };
    expect(api.selectedRows.value).toEqual([{ name: "B" }]);
  });

  it("未配置 rowId 且不分页时回退行索引主键", () => {
    const { api, rowSelection } = setup({ paginate: false });

    expect(api.getRowId.value).toBeUndefined();
    rowSelection.value = { "2": true };
    expect(api.selectedRows.value).toEqual([{ name: "C" }]);
  });

  it("空行与非对象行回退索引，不会污染主键映射", () => {
    const data = [null, { name: "A" }, "raw"];
    const { api, rowSelection } = setup({
      data: data as never,
      manualFiltering: true,
      paginate: true,
    });

    rowSelection.value = { "1": true, "2": true };
    expect(api.selectedRows.value).toEqual([{ name: "A" }, "raw"]);
    expect(api.getRowId.value?.(null as never)).toBe("");
    expect(api.getRowId.value?.("raw" as never)).toBe("");
  });

  it("树表本地分页未传 rowId 时为子行生成不碰撞的路径主键", () => {
    const childA = { name: "子1" };
    const childB = { name: "子2" };
    const childC = { name: "子3" };
    const tree = [
      { name: "父1", children: [childA, childB] },
      { name: "父2", children: [childC] },
    ];
    const { api, rowSelection } = setup({
      data: tree,
      paginate: true,
      getSubRows: (row) => (row as { children?: unknown[] }).children,
    });
    const [parentA, parentB] = tree;

    expect(api.getRowId.value?.(parentA!)).toBe("0");
    expect(api.getRowId.value?.(childA)).toBe("0.0");
    expect(api.getRowId.value?.(childB)).toBe("0.1");
    expect(api.getRowId.value?.(parentB!)).toBe("1");
    expect(api.getRowId.value?.(childC)).toBe("1.0");
    expect(api.filteredRowKeys.value).toEqual(["0", "0.0", "0.1", "1", "1.0"]);

    rowSelection.value = { "0.0": true, "1.0": true };
    expect(api.selectedRows.value).toEqual([childA, childC]);
    expect(api.selectedRowKeys.value).toEqual(["0.0", "1.0"]);
    expect(api.selectedCount.value).toBe(2);
  });

  it("树表不分页时选中子行也能派生选中行", () => {
    const child = { name: "子" };
    const tree = [{ name: "父", children: [child] }];
    const { api, rowSelection } = setup({
      data: tree,
      paginate: false,
      getSubRows: (row) => (row as { children?: unknown[] }).children,
    });

    expect(api.getRowId.value).toBeUndefined();
    rowSelection.value = { "0.0": true };
    expect(api.selectedRows.value).toEqual([child]);
  });

  it("selectedCount 统计跨页选中键，selectedRows 仅包含已加载行", () => {
    const { api, rowSelection } = setup({
      data: [{ id: 1 }, { id: 2 }],
      rowId: "id",
      manualFiltering: true,
      paginate: false,
      total: 50,
    });

    rowSelection.value = { "1": true, "50": true };
    expect(api.selectedRows.value).toEqual([{ id: 1 }]);
    expect(api.selectedRowKeys.value).toEqual(["1", "50"]);
    expect(api.selectedCount.value).toBe(2);
  });
});
