import { describe, expect, it, vi } from "vite-plus/test";
import UTable from "@nuxt/ui/components/Table.vue";
import DataTable from "../../components/ui/DataTable.vue";
import type { DataTableColumn } from "../../ui";
import { mountComponent, settle } from "../helpers/mount";

const columns: DataTableColumn[] = [
  { key: "name", label: "姓名", sortable: true, filter: true },
  { key: "age", label: "年龄" },
];

const data = [
  { id: 1, name: "张三", age: 28 },
  { id: 2, name: "李四", age: 34 },
];

function mountTable(props: Record<string, unknown> = {}) {
  return mountComponent(DataTable, {
    props: { columns, data, rowId: "id", ...props },
  });
}

describe("DataTable", () => {
  it("渲染标题、列头与单元格", async () => {
    const wrapper = mountTable({ title: "用户列表", description: "共两名用户" });
    await settle();

    expect(wrapper.text()).toContain("用户列表");
    expect(wrapper.text()).toContain("共两名用户");
    expect(wrapper.text()).toContain("姓名");
    expect(wrapper.text()).toContain("张三");
    expect(wrapper.text()).toContain("李四");
  });

  it("无数据时展示空状态文案", async () => {
    const wrapper = mountTable({
      data: [],
      emptyTitle: "还没有用户",
      emptyDescription: "先添加一位",
    });
    await settle();

    expect(wrapper.text()).toContain("还没有用户");
    expect(wrapper.text()).toContain("先添加一位");
  });

  it("错误态展示错误信息并可重试", async () => {
    const wrapper = mountTable({ error: "网络异常", retryable: true });
    await settle();

    expect(wrapper.text()).toContain("网络异常");
    const retry = wrapper.findAll("button").find((button) => button.text() === "重试");
    await retry?.trigger("click");

    expect(wrapper.emitted("retry")).toHaveLength(1);
  });

  it("分页展示总数并抛出页码变更", async () => {
    const wrapper = mountTable({ paginate: true, total: 25, page: 1, pageSize: 10 });
    await settle();

    expect(wrapper.text()).toContain("共 25 条");

    const pageTwo = wrapper.findAll("button").find((button) => button.text() === "2");
    await pageTwo?.trigger("click");

    expect(wrapper.emitted("update:page")).toEqual([[2]]);
  });

  it("勾选行时抛出 rowSelection", async () => {
    const wrapper = mountTable({ selectable: true });
    await settle();

    const rowCheckbox = wrapper.findAll('[aria-label="选择该行"]')[0];
    await rowCheckbox?.trigger("click");

    const emitted = wrapper.emitted("update:rowSelection") as [{ "1"?: boolean }][] | undefined;
    expect(emitted?.[0]?.[0]?.["1"]).toBe(true);
  });

  it("选择列固定宽度，后续左侧固定列偏移与之对齐", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名", pinned: "left", width: "10rem" },
          { key: "age", label: "年龄" },
        ],
        data,
        rowId: "id",
        selectable: true,
      },
    });
    await settle();

    const headers = wrapper.findAll("th");
    expect(headers[0]?.attributes("style") ?? "").toContain("width: 3rem");
    expect(headers[1]?.attributes("style") ?? "").toContain("left: 48px");
  });

  it("点击可排序列抛出 sorting", async () => {
    const wrapper = mountTable();
    await settle();

    const header = wrapper.findAll("button").find((button) => button.text() === "姓名");
    await header?.trigger("click");

    const emitted = wrapper.emitted("update:sorting") as
      | [{ id: string; desc: boolean }[]][]
      | undefined;
    expect(emitted?.[0]?.[0]).toEqual([{ id: "name", desc: false }]);
  });

  it("可排序表头提供排序动作语义", async () => {
    const wrapper = mountTable();
    await settle();

    const header = wrapper.findAll("button").find((button) => button.text() === "姓名");
    expect(header?.attributes("aria-label")).toBe("按 姓名 升序排序");
    expect(header?.attributes("title")).toBe("按 姓名 升序排序");
    expect(header?.find('[aria-hidden="true"]').exists()).toBe(true);
  });

  it("文本筛选即时过滤本地数据", async () => {
    const wrapper = mountTable();
    await settle();

    const input = wrapper.find('input[aria-label="姓名筛选"]');
    await input.setValue("张");
    await settle(1);

    expect(wrapper.text()).toContain("张三");
    expect(wrapper.text()).not.toContain("李四");
    expect(wrapper.emitted("update:columnFilters")).toEqual([[{ name: "张" }]]);
  });

  it("columnVisibility 隐藏指定列", async () => {
    const wrapper = mountTable({ columnVisibility: { age: false } });
    await settle();

    expect(wrapper.text()).toContain("姓名");
    expect(wrapper.text()).not.toContain("年龄");
  });

  it("树形数据可展开子行", async () => {
    const treeData = [{ id: 1, name: "父级", children: [{ id: 11, name: "子级" }] }];
    const wrapper = mountComponent(DataTable, {
      props: {
        columns,
        data: treeData,
        rowId: "id",
        getSubRows: (row: { children?: unknown[] }) => row.children,
      },
    });
    await settle();

    const expand = wrapper.findAll('[aria-label="展开"]')[0];
    await expand?.trigger("click");

    const emitted = wrapper.emitted("update:expanded") as [Record<string, boolean>][] | undefined;
    expect(emitted?.[0]?.[0]).toEqual({ "1": true });
  });

  it("双击可编辑单元格并提交 cellEdit", async () => {
    const wrapper = mountTable({ editable: true });
    await settle();

    const firstCell = wrapper.findAll("td")[0];
    await firstCell.find("span").trigger("dblclick");
    await settle(1);

    const input = firstCell.find("input");
    expect(input.exists()).toBe(true);

    await input.setValue("王五");
    await input.trigger("keydown", { key: "Enter" });

    const emitted = wrapper.emitted("cellEdit") as
      | [{ row: unknown; key: string; value: unknown }][]
      | undefined;
    expect(emitted?.[0]?.[0]).toEqual({ row: data[0], key: "name", value: "王五" });
  });

  it("列配置 summary 时渲染合计行与自定义统计函数", async () => {
    const summaryColumns: DataTableColumn[] = [
      { key: "name", label: "姓名" },
      { key: "amount", label: "金额", summary: "sum" },
      { key: "age", label: "年龄", summary: "avg" },
      { key: "note", label: "备注", summary: (rows) => `${rows.length} 条` },
    ];
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: summaryColumns,
        data: [
          { id: 1, name: "张三", age: 28, amount: 100, note: "" },
          { id: 2, name: "李四", age: 34, amount: 200, note: "" },
        ],
        rowId: "id",
        summaryLabel: "合计",
      },
    });
    await settle();

    const footer = wrapper.find('[data-slot="tfoot"]');
    expect(footer.exists()).toBe(true);
    expect(footer.find('[data-slot="summary-label"]').text()).toBe("合计");
    expect(footer.findAll('[data-slot="summary-cell"]').map((cell) => cell.text())).toEqual([
      "300",
      "31",
      "2 条",
    ]);
  });

  it("默认 summary 首列显示合计文案，且不启用 summary 时不渲染 tfoot", async () => {
    const plain = mountTable();
    await settle();
    expect(plain.find('[data-slot="tfoot"]').exists()).toBe(false);

    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "amount", label: "金额", summary: "sum" },
        ],
        data: [{ id: 1, name: "张三", amount: 100 }],
        rowId: "id",
      },
    });
    await settle();
    expect(wrapper.find('[data-slot="summary-label"]').text()).toBe("合计");
  });

  it("选择列存在时合计行不重复渲染首列文案", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "amount", label: "金额", summary: "sum" },
        ],
        data: [{ id: 1, name: "张三", amount: 100 }],
        rowId: "id",
        selectable: true,
        summaryLabel: "总计",
      },
    });
    await settle();

    const footer = wrapper.find('[data-slot="tfoot"]');
    expect(footer.findAll('[data-slot="summary-label"]')).toHaveLength(1);
  });

  it("columnResize 为可调整列添加列宽拖拽手柄，并支持单列关闭", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "age", label: "年龄", resizable: false },
        ],
        data,
        rowId: "id",
        columnResize: true,
      },
    });
    await settle();

    expect(wrapper.find('th [data-slot="column-resizer"][data-column="name"]').exists()).toBe(true);
    expect(wrapper.find('th [data-slot="column-resizer"][data-column="age"]').exists()).toBe(false);
    const props = wrapper.findComponent(UTable).props() as Record<string, unknown>;
    expect(props.columnSizingOptions).toEqual({
      enableColumnResizing: true,
      columnResizeMode: "onChange",
    });
  });

  it("未开启 columnResize 时列可单独开启拖拽，无需全局开关", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名", resizable: true },
          { key: "age", label: "年龄" },
        ],
        data,
        rowId: "id",
      },
    });
    await settle();

    expect(wrapper.find('th [data-slot="column-resizer"][data-column="name"]').exists()).toBe(true);
    expect(wrapper.find('th [data-slot="column-resizer"][data-column="age"]').exists()).toBe(false);
    const props = wrapper.findComponent(UTable).props() as Record<string, unknown>;
    expect(props.columnSizingOptions).toBeUndefined();
  });

  it("行拖拽排序抛出 rowReorder 并附带重排后的行数组", async () => {
    const dragData = [
      { id: 1, name: "甲", age: 1 },
      { id: 2, name: "乙", age: 2 },
      { id: 3, name: "丙", age: 3 },
    ];
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "age", label: "年龄" },
        ],
        data: dragData,
        rowId: "id",
        rowDraggable: true,
      },
    });
    await settle();

    const handles = wrapper.findAll('[data-slot="drag-handle"]');
    expect(handles).toHaveLength(3);
    expect(handles[0]!.attributes("aria-label")).toBe("拖动调整行顺序");

    const rows = wrapper.findAll("tbody tr.data-table-row");
    expect(rows).toHaveLength(3);
    rows.forEach((row, index) => {
      vi.spyOn(row.element as HTMLElement, "getBoundingClientRect").mockReturnValue({
        top: index * 30,
        bottom: index * 30 + 30,
        height: 30,
        left: 0,
        right: 0,
        width: 0,
        x: 0,
        y: index * 30,
        toJSON: () => ({}),
      } as DOMRect);
    });

    handles[0]!.element.dispatchEvent(
      new MouseEvent("pointerdown", { button: 0, bubbles: true, cancelable: true }),
    );
    await settle(1);
    window.dispatchEvent(new MouseEvent("pointermove", { clientY: 70, bubbles: true }));
    await settle(1);
    window.dispatchEvent(new MouseEvent("pointerup", { bubbles: true }));
    await settle(1);

    expect(wrapper.emitted("rowReorder")?.at(-1)).toEqual([
      {
        from: 0,
        to: 2,
        row: dragData[0],
        rows: [dragData[1], dragData[2], dragData[0]],
      },
    ]);

    handles[0]!.element.dispatchEvent(
      new MouseEvent("pointerdown", { button: 0, bubbles: true, cancelable: true }),
    );
    await settle(1);
    window.dispatchEvent(new MouseEvent("pointercancel", { bubbles: true }));
    await settle(1);
    expect(wrapper.emitted("rowReorder")).toHaveLength(1);
  });

  it("exportFormat=xlsx 时导出 Excel 文件名与 MIME", async () => {
    const wrapper = mountTable({ title: "用户列表", showExport: true, exportFormat: "xlsx" });
    await settle();

    const button = wrapper.find('button[aria-label="导出 Excel"]');
    expect(button.exists()).toBe(true);

    const anchor = document.createElement("a");
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const createElement = vi.spyOn(document, "createElement").mockReturnValue(anchor);
    const createObjectURL = vi.fn((blob: Blob) => {
      expect(blob.type).toBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      expect(blob.size).toBeGreaterThan(0);
      return "blob:xlsx";
    });
    const revokeObjectURL = vi.fn();
    const originalCreate = URL.createObjectURL.bind(URL);
    const originalRevoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;

    try {
      await button.trigger("click");

      expect(wrapper.emitted("export")).toHaveLength(1);
      expect(createObjectURL).toHaveBeenCalledTimes(1);
      expect(anchor.getAttribute("download")).toBe("用户列表.xlsx");
      expect(anchor.getAttribute("href")).toBe("blob:xlsx");
      expect(click).toHaveBeenCalledTimes(1);
    } finally {
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
      click.mockRestore();
      createElement.mockRestore();
    }
  });
});
