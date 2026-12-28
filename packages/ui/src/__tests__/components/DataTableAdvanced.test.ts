import { describe, expect, it, vi } from "vite-plus/test";
import UTable from "@nuxt/ui/components/Table.vue";
import DataTable from "../../components/ui/DataTable.vue";
import DataTableToolbar from "../../components/ui/DataTableToolbar.vue";
import { uiConfig } from "../../config";
import type { DataTableExportContext } from "../../ui";
import { mountComponent, settle } from "../helpers/mount";
import { columns, componentProp, data, mountTable } from "./dataTableTestUtils";

describe("DataTable 选择与展开模型", () => {
  it("rowSelectable / rowExpandable 透传为行级判定", async () => {
    const wrapper = mountTable({
      selectable: true,
      rowSelectable: (row: unknown) => (row as { id: number }).id !== 2,
      expandable: true,
      rowExpandable: (row: unknown) => (row as { id: number }).id === 1,
    });
    await settle();

    const table = wrapper.findComponent(UTable);
    const selection = componentProp(table, "rowSelectionOptions") as {
      enableRowSelection: (row: { original: unknown }) => boolean;
    };
    expect(selection.enableRowSelection({ original: { id: 1 } })).toBe(true);
    expect(selection.enableRowSelection({ original: { id: 2 } })).toBe(false);

    const expanded = componentProp(table, "expandedOptions") as {
      getRowCanExpand: (row: { original?: unknown; subRows?: unknown[] }) => boolean;
    };
    expect(expanded.getRowCanExpand({ original: { id: 1 } })).toBe(true);
    expect(expanded.getRowCanExpand({ original: { id: 2 } })).toBe(false);
    expect(wrapper.findAll('[aria-label="展开"]')).toHaveLength(1);
  });

  it("树形父子勾选级联且未传 rowId 时子行主键不碰撞", async () => {
    const treeData = [{ name: "父级", children: [{ name: "子级1" }, { name: "子级2" }] }];
    const wrapper = mountComponent(DataTable, {
      props: {
        columns,
        data: treeData,
        selectable: true,
        expanded: { "0": true },
        getSubRows: (row: { children?: unknown[] }) => row.children,
      },
    });
    await settle();

    const rowCheckboxes = wrapper.findAll('[aria-label="选择该行"]');
    expect(rowCheckboxes.length).toBeGreaterThanOrEqual(3);
    await rowCheckboxes[0]!.trigger("click");
    await settle(1);

    const emitted = wrapper.emitted("update:rowSelection") as [Record<string, boolean>][];
    expect(emitted.at(-1)?.[0]).toEqual({ "0": true, "0.0": true, "0.1": true });
  });

  it("选择全部筛选结果会跨页选中本地全部筛选行", async () => {
    const rows = Array.from({ length: 25 }, (_, index) => ({
      id: index + 1,
      name: `用户${index + 1}`,
      age: 20 + index,
    }));
    const wrapper = mountComponent(DataTable, {
      props: {
        columns,
        data: rows,
        rowId: "id",
        selectable: true,
        paginate: true,
        pageSize: 10,
        page: 1,
      },
    });
    await settle();

    await wrapper.findAll('[aria-label="选择该行"]')[0]!.trigger("click");
    await settle(1);
    const selectAll = wrapper.find('[data-slot="select-all-filtered"]');
    expect(selectAll.exists()).toBe(true);
    await selectAll.trigger("click");
    await settle(1);

    const emitted = wrapper.emitted("update:rowSelection") as [Record<string, boolean>][];
    const last = emitted.at(-1)?.[0] ?? {};
    expect(Object.keys(last)).toHaveLength(25);
    expect(last["25"]).toBe(true);
    expect(wrapper.text()).toContain(uiConfig.dataTable.selectedCount.replace("{count}", "25"));
  });

  it("服务端模式选择全部筛选结果按条件回调并统计跨页选中数", async () => {
    const callback = vi.fn(() => ["1", "50", "99"]);
    const wrapper = mountTable({
      columns: [{ key: "name", label: "姓名", filter: true }],
      data: [{ id: 1, name: "张" }],
      rowId: "id",
      selectable: true,
      manualFiltering: true,
      total: 100,
      columnFilters: { name: "张" },
      selectAllFiltered: callback,
    });
    await settle();

    await wrapper.findAll('[aria-label="选择该行"]')[0]!.trigger("click");
    await settle(1);
    const selectAll = wrapper.find('[data-slot="select-all-filtered"]');
    expect(selectAll.exists()).toBe(true);
    await selectAll.trigger("click");
    await settle(1);

    expect(callback).toHaveBeenCalledWith({ filters: { name: "张" }, total: 100 });
    const emitted = wrapper.emitted("update:rowSelection") as [Record<string, boolean>][];
    const last = emitted.at(-1)?.[0] ?? {};
    expect(last["1"]).toBe(true);
    expect(last["50"]).toBe(true);
    expect(last["99"]).toBe(true);
    expect(wrapper.text()).toContain(uiConfig.dataTable.selectedCount.replace("{count}", "3"));
  });
});

describe("DataTable 导出管道", () => {
  it("导出范围支持当前页 / 全部筛选结果 / 选中行，并走 exportFn", async () => {
    const rows = Array.from({ length: 25 }, (_, index) => ({
      id: index + 1,
      name: `用户${index + 1}`,
      age: 20 + index,
    }));
    const contexts: DataTableExportContext[] = [];
    const exportFn = vi.fn((context: DataTableExportContext) => {
      contexts.push(context);
    });
    const createObjectURL = vi.fn();
    const originalCreate = URL.createObjectURL.bind(URL);
    URL.createObjectURL = createObjectURL;
    try {
      const wrapper = mountComponent(DataTable, {
        props: {
          columns,
          data: rows,
          rowId: "id",
          paginate: true,
          page: 1,
          pageSize: 10,
          showExport: true,
          exportFn,
        },
      });
      await settle();
      const button = wrapper.find(`button[aria-label="${uiConfig.dataTable.exportCsv}"]`);

      await button.trigger("click");
      await settle(1);
      expect(contexts[0]?.scope).toBe("page");
      expect(contexts[0]?.rows).toHaveLength(10);
      expect(contexts[0]?.fileName).toBe("export.csv");

      await wrapper.setProps({ exportScope: "filtered" });
      await settle(1);
      await button.trigger("click");
      await settle(1);
      expect(contexts[1]?.scope).toBe("filtered");
      expect(contexts[1]?.rows).toHaveLength(25);

      await wrapper.setProps({
        exportScope: "selected",
        rowSelection: { "2": true, "25": true },
      });
      await settle(1);
      await button.trigger("click");
      await settle(1);
      expect(contexts[2]?.scope).toBe("selected");
      expect((contexts[2]?.rows as { id: number }[] | undefined)?.map((row) => row.id)).toEqual([
        2, 25,
      ]);
      expect(contexts[2]?.selectedRowKeys).toEqual(["2", "25"]);
      expect(createObjectURL).not.toHaveBeenCalled();

      const emitted = wrapper.emitted("export") as [DataTableExportContext][];
      expect(emitted).toHaveLength(3);
      expect(emitted[2]?.[0]?.scope).toBe("selected");
    } finally {
      URL.createObjectURL = originalCreate;
    }
  });

  it("异步 exportFn 期间进入 exporting 加载态，完成后复位并抛出导出上下文", async () => {
    let resolveExport!: () => void;
    const gate = new Promise<void>((resolve) => {
      resolveExport = resolve;
    });
    const exportFn = vi.fn(() => gate);
    const wrapper = mountTable({ showExport: true, exportFn });
    await settle();

    const button = wrapper.find(`button[aria-label="${uiConfig.dataTable.exportCsv}"]`);
    await button.trigger("click");
    await settle(1);
    const toolbar = wrapper.findComponent(DataTableToolbar);
    expect(toolbar.props("exporting")).toBe(true);

    resolveExport();
    await settle(1);
    expect(toolbar.props("exporting")).toBe(false);
    expect(exportFn).toHaveBeenCalledTimes(1);
    const emitted = wrapper.emitted("export") as [DataTableExportContext][];
    expect(emitted).toHaveLength(1);
    expect(emitted[0]?.[0]?.scope).toBe("page");
  });

  it("外部 exporting 受控态透传到工具栏", async () => {
    const wrapper = mountTable({ showExport: true, exporting: true });
    await settle();
    expect(wrapper.findComponent(DataTableToolbar).props("exporting")).toBe(true);

    await wrapper.setProps({ exporting: false });
    await settle(1);
    expect(wrapper.findComponent(DataTableToolbar).props("exporting")).toBe(false);
  });

  it("children 分组列渲染多级表头，支持隐藏子列与整组", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          {
            key: "basic",
            label: "基本信息",
            children: [
              { key: "name", label: "姓名" },
              { key: "age", label: "年龄" },
            ],
          },
          { key: "city", label: "城市" },
        ],
        data,
        rowId: "id",
      },
    });
    await settle();

    const headRows = wrapper.findAll("thead tr");
    expect(headRows.length).toBeGreaterThanOrEqual(2);
    const groupHeader = headRows[0]!.findAll("th").find((cell) => cell.text() === "基本信息");
    expect(groupHeader?.attributes("colspan")).toBe("2");
    expect(wrapper.find("thead").text()).toContain("姓名");
    expect(wrapper.find("tbody").text()).toContain("张三");

    await wrapper.setProps({ columnVisibility: { name: false } });
    await settle();
    expect(wrapper.find("thead").text()).not.toContain("姓名");
    expect(wrapper.find("thead").text()).toContain("年龄");

    await wrapper.setProps({ columnVisibility: { basic: false } });
    await settle();
    expect(wrapper.find("thead").text()).not.toContain("年龄");
    expect(wrapper.find("thead").text()).toContain("城市");
  });

  it("序号列按分页续号", async () => {
    const rows = Array.from({ length: 25 }, (_, index) => ({
      id: index + 1,
      name: `用户 ${index + 1}`,
    }));
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "idx", type: "index", label: "序号", width: "4rem" },
          { key: "name", label: "姓名" },
        ],
        data: rows,
        rowId: "id",
        paginate: true,
        total: 25,
        page: 2,
        pageSize: 10,
      },
    });
    await settle();

    const firstRow = wrapper.findAll("tbody tr")[0]!.findAll("td");
    expect(firstRow[0]!.text()).toBe("11");
  });

  it("spanMethod 合并单元格并隐藏被覆盖的单元格", async () => {
    const spanMethod = vi.fn(({ rowIndex, columnIndex }) => {
      if (columnIndex === 0) {
        if (rowIndex === 0) return [2, 1] as const;
        if (rowIndex === 1) return [0, 0] as const;
      }
      return { rowspan: 1, colspan: 1 };
    });
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "age", label: "年龄" },
        ],
        data: [
          { id: 1, name: "华东", age: 20 },
          { id: 2, name: "华东", age: 30 },
        ],
        rowId: "id",
        spanMethod,
      },
    });
    await settle();

    const rows = wrapper.findAll("tbody tr");
    const firstCells = rows[0]!.findAll("td");
    expect(firstCells[0]!.attributes("rowspan")).toBe("2");
    const secondCells = rows[1]!.findAll("td");
    expect(secondCells[0]!.classes()).toContain("hidden");
    expect(spanMethod).toHaveBeenCalled();
  });

  it("列级 spanMethod 优先于表格级", async () => {
    const tableSpan = vi.fn(() => [2, 1] as const);
    const columnSpan = vi.fn(() => ({ rowspan: 1, colspan: 2 }));
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名", spanMethod: columnSpan },
          { key: "age", label: "年龄" },
        ],
        data,
        rowId: "id",
        spanMethod: tableSpan,
      },
    });
    await settle();

    const firstRow = wrapper.findAll("tbody tr")[0]!.findAll("td");
    expect(firstRow[0]!.attributes("colspan")).toBe("2");
    expect(columnSpan).toHaveBeenCalled();
    expect(tableSpan).not.toHaveBeenCalledWith(expect.objectContaining({ columnKey: "name" }));
    expect(tableSpan).toHaveBeenCalledWith(expect.objectContaining({ columnKey: "age" }));
  });

  it("支持斑马纹、悬停高亮与当前行高亮", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns,
        data,
        rowId: "id",
        stripe: true,
        hover: true,
        highlightCurrentRow: true,
      },
    });
    await settle();

    const initialRows = wrapper.findAll("tbody tr");
    expect(initialRows[0]!.classes()).toContain("hover:bg-elevated/40");
    expect(initialRows[1]!.classes()).toContain("bg-elevated/30");

    await initialRows[1]!.trigger("click");
    await settle(1);
    const emitted = wrapper.emitted("rowClick") as
      | [[{ row: unknown; key: string; index: number }]]
      | undefined;
    expect(emitted?.[0]?.[0]).toEqual({ row: data[1], key: "2", index: 1 });
    expect(wrapper.emitted("update:currentRowKey")?.at(-1)).toEqual(["2"]);

    const activeRow = wrapper.findAll("tbody tr")[1]!;
    expect(activeRow.classes()).toContain("bg-primary/10");
    expect(activeRow.classes()).not.toContain("bg-elevated/30");
  });

  it("ellipsis 与 showOverflowTooltip 截断单元格并附带完整内容提示", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名", width: "80px", ellipsis: true },
          { key: "age", label: "年龄", width: "80px", showOverflowTooltip: true },
        ],
        data,
        rowId: "id",
      },
    });
    await settle();

    const cells = wrapper.findAll("tbody tr")[0]!.findAll("td");
    expect(cells[0]!.classes()).toContain("overflow-hidden");
    const trigger = cells[0]!.find('[title="张三"]');
    expect(trigger.exists()).toBe(true);
    expect(cells[1]!.find('[title="28"]').exists()).toBe(true);

    await trigger.trigger("mouseenter");
    await settle(1);
    const tooltip = document.body.querySelector('[data-slot="cell-tooltip"][role="tooltip"]');
    expect(tooltip?.textContent).toBe("张三");
    await trigger.trigger("mouseleave");
    await settle(1);
    expect(document.body.querySelector('[data-slot="cell-tooltip"]')).toBeNull();
  });
});

describe("DataTable · 列设置与列宽", () => {
  it("minWidth / maxWidth 收敛初始列宽并传递尺寸上下界", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名", width: "100px", minWidth: 150 },
          { key: "age", label: "年龄", width: "300px", maxWidth: "12rem" },
        ],
        data,
        rowId: "id",
      },
    });
    await settle();

    const headers = wrapper.findAll("thead th");
    expect(headers[0]!.attributes("style")).toContain("width: 150px");
    expect(headers[1]!.attributes("style")).toContain("width: 192px");

    const table = wrapper.findComponent(UTable);
    const tableColumns = componentProp(table, "columns") as Array<Record<string, unknown>>;
    expect(tableColumns[0]).toMatchObject({ id: "name", size: 150, minSize: 150 });
    expect(tableColumns[1]).toMatchObject({ id: "age", size: 192, maxSize: 192 });
  });

  it("受控 columnSizing 超出上下界时按 minWidth / maxWidth 收敛", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名", width: "100px", minWidth: "10rem" },
          { key: "age", label: "年龄", width: "300px", maxWidth: 120 },
        ],
        data,
        rowId: "id",
        columnSizing: { name: 80, age: 260 },
      },
    });
    await settle();

    const headers = wrapper.findAll("thead th");
    expect(headers[0]!.attributes("style")).toContain("width: 160px");
    expect(headers[1]!.attributes("style")).toContain("width: 120px");
  });

  it("columnOrder 重排渲染列顺序", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns,
        data,
        rowId: "id",
        columnOrder: ["age", "name"],
      },
    });
    await settle();

    const headers = wrapper.findAll("thead th");
    expect(headers.map((header) => header.text())).toEqual(["年龄", "姓名"]);
    const firstRow = wrapper.findAll("tbody tr")[0]!.findAll("td");
    expect(firstRow.map((cell) => cell.text())).toEqual(["28", "张三"]);
  });

  it("双击列宽手柄按内容自适应并遵守 minWidth / maxWidth", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名", width: "100px", minWidth: 90 },
          { key: "age", label: "年龄", width: "100px", maxWidth: 120 },
        ],
        data,
        rowId: "id",
        columnResize: true,
      },
    });
    await settle();

    const mockContentWidth = (key: string, width: number): void => {
      const nodes = wrapper
        .findAll(`[data-column="${key}"]`)
        .filter((node) => node.attributes("data-slot") !== "column-resizer");
      expect(nodes.length).toBeGreaterThan(0);
      for (const node of nodes) {
        Object.defineProperty(node.element, "scrollWidth", { value: width, configurable: true });
      }
    };

    mockContentWidth("name", 30);
    await wrapper.find('[data-slot="column-resizer"][data-column="name"]').trigger("dblclick");
    await settle(1);
    expect(wrapper.emitted("update:columnSizing")?.at(-1)).toEqual([{ name: 90 }]);

    mockContentWidth("age", 200);
    await wrapper.find('[data-slot="column-resizer"][data-column="age"]').trigger("dblclick");
    await settle(1);
    expect(wrapper.emitted("update:columnSizing")?.at(-1)).toEqual([{ name: 90, age: 120 }]);
  });

  it("设置面板恢复默认会重置密度、显隐、顺序、列宽与固定列", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns,
        data,
        rowId: "id",
        showSettings: true,
        density: "compact",
        columnOrder: ["age", "name"],
        columnVisibility: { name: false },
        columnSizing: { name: 220 },
      },
    });
    await settle();
    await wrapper.find(`button[aria-label="${uiConfig.dataTable.settings}"]`).trigger("click");
    await settle(4);

    const reset = document.body.querySelector<HTMLButtonElement>('[data-slot="reset-settings"]');
    expect(reset).not.toBeNull();
    reset!.click();
    await settle(2);

    expect(wrapper.emitted("update:columnOrder")?.at(-1)).toEqual([[]]);
    expect(wrapper.emitted("update:columnVisibility")?.at(-1)).toEqual([{}]);
    expect(wrapper.emitted("update:columnSizing")?.at(-1)).toEqual([{}]);
    expect(wrapper.emitted("update:columnPinning")?.at(-1)).toEqual([{}]);
    expect(wrapper.emitted("update:density")?.at(-1)).toEqual(["default"]);
    const headers = wrapper.findAll("thead th");
    expect(headers.map((header) => header.text())).toEqual(["姓名", "年龄"]);
    expect(headers[0]!.attributes("style") ?? "").not.toContain("220px");
  });

  it("storageKey 恢复列顺序、列宽与固定列", async () => {
    const key = "tagtag:datatable-restore-test";
    window.localStorage.removeItem(key);
    window.localStorage.setItem(
      key,
      JSON.stringify({
        density: "default",
        columnVisibility: {},
        columnPinning: { left: ["age"] },
        columnOrder: ["age", "name"],
        columnSizing: { name: 240 },
      }),
    );
    try {
      const wrapper = mountComponent(DataTable, {
        props: {
          columns,
          data,
          rowId: "id",
          storageKey: key,
        },
      });
      await settle();

      const headers = wrapper.findAll("thead th");
      expect(headers.map((header) => header.text())).toEqual(["年龄", "姓名"]);
      expect(headers[1]!.attributes("style")).toContain("width: 240px");
      expect(componentProp(wrapper.findComponent(UTable), "columnPinning")).toEqual({
        left: ["age"],
      });
    } finally {
      window.localStorage.removeItem(key);
    }
  });
});
