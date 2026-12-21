import { describe, expect, it } from "vite-plus/test";
import { computed, ref } from "vue";
import { useDataTableData } from "../composables/useDataTableData";
import type { DataTableProps } from "../props";
import type { DataTableColumn } from "../ui";

const columns: DataTableColumn[] = [{ key: "name", label: "名称" }];

function setup(overrides: Partial<DataTableProps> = {}) {
  const props = {
    columns,
    data: [{ name: "A" }, { name: "B" }, { name: "C" }],
    ...overrides,
  } as DataTableProps;
  const page = ref(1);
  const pageSize = ref(10);
  const rowSelection = ref<Record<string, boolean>>({});
  const columnFilters = ref<Record<string, string>>({});
  const visibleColumns = computed(() => columns);
  const api = useDataTableData({
    props,
    page,
    pageSize,
    rowSelection,
    columnFilters,
    visibleColumns,
  });
  return { api, props };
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
});
