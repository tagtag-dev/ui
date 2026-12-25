import { describe, expect, it, vi } from "vite-plus/test";
import { defineComponent, h, nextTick } from "vue";
import UInputNumber from "@nuxt/ui/components/InputNumber.vue";
import USelect from "@nuxt/ui/components/Select.vue";
import UTable from "@nuxt/ui/components/Table.vue";
import DataTable from "../../components/ui/DataTable.vue";
import DataTableToolbar from "../../components/ui/DataTableToolbar.vue";
import TablePagination from "../../components/ui/TablePagination.vue";
import { uiConfig } from "../../config";
import type {
  DataTableCanDropContext,
  DataTableColumn,
  DataTableExportContext,
  DataTableFilterState,
  DataTableSummaryCellContext,
} from "../../ui";
import { useServerTable, type ServerTableQuery } from "../../composables/useServerTable";
import { mountComponent, settle } from "../helpers/mount";

const columns: DataTableColumn[] = [
  { key: "name", label: "姓名", sortable: true, filter: true },
  { key: "age", label: "年龄" },
];

const data = [
  { id: 1, name: "张三", age: 28 },
  { id: 2, name: "李四", age: 34 },
];

function componentProp(component: { props: unknown }, name: string): unknown {
  return (component.props as (key: string) => unknown)(name);
}

function stubDragRowRects(elements: HTMLElement[], height = 30): void {
  elements.forEach((element, index) => {
    vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
      top: index * height,
      bottom: index * height + height,
      height,
      left: 0,
      right: 0,
      width: 0,
      x: 0,
      y: index * height,
      toJSON: () => ({}),
    } as DOMRect);
  });
}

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

  it("首列自身配置 summary 时仍保留合计文案", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名", summary: "count" },
          { key: "amount", label: "金额", summary: "sum" },
          { key: "note", label: "备注" },
        ],
        data: [
          { id: 1, name: "张三", amount: 100, note: "" },
          { id: 2, name: "李四", amount: 200, note: "" },
        ],
        rowId: "id",
        summaryLabel: "总计",
      },
    });
    await settle();

    const footer = wrapper.find('[data-slot="tfoot"]');
    expect(footer.find('[data-slot="summary-label"]').text()).toBe("总计");
    expect(footer.findAll('[data-slot="summary-cell"]').map((cell) => cell.text())).toEqual([
      "2",
      "300",
    ]);
  });

  it("summaryScope 支持本页合计与全部筛选结果合计", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "amount", label: "金额", summary: "sum" },
        ],
        data: [
          { id: 1, name: "张三", amount: 100 },
          { id: 2, name: "李四", amount: 200 },
          { id: 3, name: "王五", amount: 300 },
        ],
        rowId: "id",
        paginate: true,
        page: 1,
        pageSize: 1,
      },
    });
    await settle();

    expect(wrapper.find('[data-slot="summary-cell"]').text()).toBe("100");

    await wrapper.setProps({ summaryScope: "all" });
    await settle(1);

    expect(wrapper.find('[data-slot="summary-cell"]').text()).toBe("600");
  });

  it("summary 插槽与列级 summary 插槽可自定义合计单元格", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "amount", label: "金额", summary: "sum" },
        ],
        data: [
          { id: 1, name: "张三", amount: 100 },
          { id: 2, name: "李四", amount: 200 },
        ],
        rowId: "id",
        summaryScope: "all",
        summaryLabel: "合计",
      },
      slots: {
        summary: (context: DataTableSummaryCellContext) =>
          h(
            "span",
            { "data-test": "custom-summary" },
            context.isFirst
              ? `${context.label}（${context.rows.length}）`
              : String(context.value ?? ""),
          ),
        "amount-summary": (context: DataTableSummaryCellContext) =>
          h(
            "strong",
            { "data-test": "amount-summary" },
            `￥${String(context.value)} / ${context.scope}`,
          ),
      },
    });
    await settle();

    const footer = wrapper.find('[data-slot="tfoot"]');
    expect(footer.find('[data-test="custom-summary"]').text()).toBe("合计（2）");
    expect(footer.find('[data-test="amount-summary"]').text()).toBe("￥300 / all");
    expect(footer.findAll('[data-test="custom-summary"]')).toHaveLength(1);
  });

  it("summary 插槽可覆盖所有合计单元格（含无汇总列）", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "amount", label: "金额", summary: "sum" },
        ],
        data: [{ id: 1, name: "张三", amount: 100 }],
        rowId: "id",
      },
      slots: {
        summary: (context: DataTableSummaryCellContext) =>
          h(
            "span",
            { "data-test": "summary-slot" },
            context.value === undefined ? `共 ${context.rows.length} 条` : String(context.value),
          ),
      },
    });
    await settle();

    const cells = wrapper
      .findAll('[data-slot="tfoot"] [data-test="summary-slot"]')
      .map((cell) => cell.text());
    expect(cells).toEqual(["共 1 条", "100"]);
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
        rowId: "1",
        targetRowId: "3",
        position: "after",
        row: dragData[0],
        targetRow: dragData[2],
        from: 0,
        to: 2,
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

  it("分页下行拖拽以 rowId 语义回传落点", async () => {
    const dragData = [
      { id: 1, name: "甲", age: 1 },
      { id: 2, name: "乙", age: 2 },
      { id: 3, name: "丙", age: 3 },
      { id: 4, name: "丁", age: 4 },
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
        paginate: true,
        page: 2,
        pageSize: 2,
      },
    });
    await settle();

    const handles = wrapper.findAll('[data-slot="drag-handle"]');
    expect(handles).toHaveLength(2);
    expect(handles[0]!.attributes("data-row-id")).toBe("3");

    const rows = wrapper.findAll("tbody tr.data-table-row");
    stubDragRowRects(rows.map((row) => row.element as HTMLElement));
    handles[0]!.element.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerType: "mouse" }),
    );
    await settle(1);
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientY: 40, pointerType: "mouse" }),
    );
    await settle(1);
    window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));
    await settle(1);

    expect(wrapper.emitted("rowReorder")?.at(-1)).toEqual([
      {
        rowId: "3",
        targetRowId: "4",
        position: "after",
        row: dragData[2],
        targetRow: dragData[3],
        from: 0,
        to: 1,
        rows: [dragData[3], dragData[2]],
      },
    ]);
  });

  it("本地排序后行拖拽按显示顺序与 rowId 回传落点", async () => {
    const dragData = [
      { id: 1, name: "甲", age: 30 },
      { id: 2, name: "乙", age: 10 },
      { id: 3, name: "丙", age: 20 },
    ];
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "age", label: "年龄", sortable: true },
        ],
        data: dragData,
        rowId: "id",
        rowDraggable: true,
        sorting: [{ id: "age", desc: false }],
      },
    });
    await settle();

    const handles = wrapper.findAll('[data-slot="drag-handle"]');
    expect(handles.map((handle) => handle.attributes("data-row-id"))).toEqual(["2", "3", "1"]);

    const rows = wrapper.findAll("tbody tr.data-table-row");
    stubDragRowRects(rows.map((row) => row.element as HTMLElement));
    handles[0]!.element.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerType: "mouse" }),
    );
    await settle(1);
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientY: 70, pointerType: "mouse" }),
    );
    await settle(1);
    window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));
    await settle(1);

    expect(wrapper.emitted("rowReorder")?.at(-1)).toEqual([
      {
        rowId: "2",
        targetRowId: "1",
        position: "after",
        row: dragData[1],
        targetRow: dragData[0],
        from: 0,
        to: 2,
        rows: [dragData[2], dragData[0], dragData[1]],
      },
    ]);
  });

  it("canDrop 同步返回 false 时展示禁用态并阻止落位", async () => {
    const dragData = [
      { id: 1, name: "甲", age: 1 },
      { id: 2, name: "乙", age: 2 },
      { id: 3, name: "丙", age: 3 },
    ];
    const canDrop = vi.fn((context: DataTableCanDropContext) => context.targetRowId !== "3");
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "age", label: "年龄" },
        ],
        data: dragData,
        rowId: "id",
        rowDraggable: true,
        canDrop,
      },
    });
    await settle();

    const handles = wrapper.findAll('[data-slot="drag-handle"]');
    const rows = wrapper.findAll("tbody tr.data-table-row");
    stubDragRowRects(rows.map((row) => row.element as HTMLElement));
    handles[0]!.element.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerType: "mouse" }),
    );
    await settle(1);
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientY: 70, pointerType: "mouse" }),
    );
    await settle(1);

    expect(canDrop).toHaveBeenCalledTimes(1);
    expect(canDrop.mock.calls[0]![0]).toMatchObject({
      rowId: "1",
      targetRowId: "3",
      position: "after",
      from: 0,
      to: 2,
      row: dragData[0],
      targetRow: dragData[2],
    });
    const targetRow = wrapper.findAll("tbody tr.data-table-row")[2]!;
    expect(targetRow.classes()).toContain("bg-error/10");
    expect(targetRow.classes()).toContain("cursor-not-allowed");
    expect(targetRow.classes()).toContain("ring-error/40");

    window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));
    await settle(1);
    expect(wrapper.emitted("rowReorder")).toBeUndefined();
  });

  it("canDrop 异步确认期间展示等待态，resolve true 后触发重排", async () => {
    let resolveDrop!: (allowed: boolean) => void;
    const canDrop = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          resolveDrop = resolve;
        }),
    );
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
        canDrop,
      },
    });
    await settle();

    const handles = wrapper.findAll('[data-slot="drag-handle"]');
    const rows = wrapper.findAll("tbody tr.data-table-row");
    stubDragRowRects(rows.map((row) => row.element as HTMLElement));
    handles[0]!.element.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerType: "mouse" }),
    );
    await settle(1);
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientY: 70, pointerType: "mouse" }),
    );
    await settle(1);

    const checkingRow = wrapper.findAll("tbody tr.data-table-row")[2]!;
    expect(checkingRow.classes()).toContain("cursor-wait");
    expect(checkingRow.classes()).toContain("animate-pulse");

    window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));
    await settle(1);
    expect(wrapper.emitted("rowReorder")).toBeUndefined();

    resolveDrop(true);
    await settle(2);
    expect(wrapper.emitted("rowReorder")?.at(-1)).toMatchObject([
      { rowId: "1", targetRowId: "3", position: "after" },
    ]);
  });

  it("canDrop 异步 resolve false 后展示禁用态并阻止落位", async () => {
    let resolveDrop!: (allowed: boolean) => void;
    const canDrop = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          resolveDrop = resolve;
        }),
    );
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
        canDrop,
      },
    });
    await settle();

    const handles = wrapper.findAll('[data-slot="drag-handle"]');
    const rows = wrapper.findAll("tbody tr.data-table-row");
    stubDragRowRects(rows.map((row) => row.element as HTMLElement));
    handles[0]!.element.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerType: "mouse" }),
    );
    await settle(1);
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientY: 70, pointerType: "mouse" }),
    );
    await settle(1);

    resolveDrop(false);
    await settle(2);
    const targetRow = wrapper.findAll("tbody tr.data-table-row")[2]!;
    expect(targetRow.classes()).toContain("cursor-not-allowed");

    window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));
    await settle(2);
    expect(wrapper.emitted("rowReorder")).toBeUndefined();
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

  it("转发未接管插槽并渲染自定义单元格", async () => {
    const wrapper = mountComponent(DataTable, {
      props: { columns, data, rowId: "id" },
      slots: {
        caption: "<div data-test='caption'>说明</div>",
        "age-cell": "<span data-test='age-cell'>自定义</span>",
        toolbar: "<button data-test='toolbar'>工具</button>",
        footer: "<div data-test='footer'>底部</div>",
      },
    });
    await settle();

    expect(wrapper.find("[data-test='caption']").exists()).toBe(true);
    expect(wrapper.find("[data-test='age-cell']").text()).toBe("自定义");
    expect(wrapper.find("[data-test='toolbar']").exists()).toBe(true);
    expect(wrapper.find("[data-test='footer']").exists()).toBe(true);
  });

  it("支持空态、加载态、错误态、展开行与选中栏插槽", async () => {
    const empty = mountComponent(DataTable, {
      props: { columns, data: [], rowId: "id" },
      slots: { empty: "<div data-test='empty-slot'>空</div>" },
    });
    await settle();
    expect(empty.find("[data-test='empty-slot']").text()).toBe("空");

    const loading = mountComponent(DataTable, {
      props: { columns, data: [], rowId: "id", loading: true },
      slots: { loading: "<div data-test='loading-slot'>加载</div>" },
    });
    await settle();
    expect(loading.find("[data-test='loading-slot']").text()).toBe("加载");

    const error = mountComponent(DataTable, {
      props: { columns, data, rowId: "id", error: new Error("网络错误") },
      slots: { error: "<div data-test='error-slot'>失败</div>" },
    });
    await settle();
    expect(error.find("[data-test='error-slot']").text()).toBe("失败");

    const tree = mountComponent(DataTable, {
      props: {
        columns,
        data: [{ id: 1, name: "父", age: 1, children: [{ id: 11, name: "子", age: 2 }] }],
        rowId: "id",
        getSubRows: (row: { children?: unknown[] }) => row.children,
        expanded: { "1": true },
      },
      slots: { expanded: "<div data-test='expanded-slot'>详情</div>" },
    });
    await settle();
    expect(tree.find("[data-test='expanded-slot']").exists()).toBe(true);

    const selected = mountComponent(DataTable, {
      props: { columns, data, rowId: "id", selectable: true, rowSelection: { "1": true } },
      slots: { selection: "<div data-test='selection-slot'>已选</div>" },
    });
    await settle();
    expect(selected.find("[data-test='selection-slot']").exists()).toBe(true);
    expect(selected.text()).toContain(uiConfig.dataTable.selectedCount.replace("{count}", "1"));
    await selected
      .find(`button[aria-label="${uiConfig.dataTable.clearSelection}"]`)
      .trigger("click");
    await settle(1);
    expect(selected.emitted("update:rowSelection")?.at(-1)).toEqual([{}]);
  });

  it("错误信息支持字符串、Error 与布尔错误", async () => {
    const str = mountTable({ error: "网络异常" });
    await settle();
    expect(str.text()).toContain("网络异常");

    const err = mountTable({ error: new Error("超时") });
    await settle();
    expect(err.text()).toContain("超时");

    const unknown = mountTable({ error: true });
    await settle();
    expect(unknown.text()).toContain(uiConfig.dataTable.errorTitle);
  });

  it("加载骨架按页大小生成并限制在 8 行以内", async () => {
    const capped = mountTable({ data: [], loading: true, pageSize: 20 });
    await settle();
    expect(capped.findAll('[role="status"] .divide-y > div')).toHaveLength(8);

    const invalid = mountTable({ data: [], loading: true, pageSize: 0 });
    await settle();
    expect(invalid.findAll('[role="status"] .divide-y > div')).toHaveLength(8);

    const small = mountTable({ data: [], loading: true, pageSize: 3 });
    await settle();
    expect(small.findAll('[role="status"] .divide-y > div')).toHaveLength(3);
  });

  it("按列声明计算左右固定列，并在表格交互后接管固定状态", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名", pinned: "left" },
          { key: "age", label: "年龄", pinned: "right" },
          { key: "city", label: "城市" },
        ],
        data,
        rowId: "id",
      },
    });
    await settle();
    const table = wrapper.findComponent(UTable);
    expect(componentProp(table, "columnPinning")).toEqual({ left: ["name"], right: ["age"] });

    table.vm.$emit("update:columnPinning", { left: ["__select", "age"] });
    await settle(1);
    expect(wrapper.emitted("update:columnPinning")?.at(-1)).toEqual([
      { left: ["__select", "age"] },
    ]);
    expect(componentProp(wrapper.findComponent(UTable), "columnPinning")).toEqual({
      left: ["__select", "age"],
    });

    const selectable = mountComponent(DataTable, {
      props: { columns, data, rowId: "id", selectable: true },
    });
    await settle();
    const selectableTable = selectable.findComponent(UTable);
    expect(componentProp(selectableTable, "columnPinning")).toEqual({ left: ["__select"] });
    selectableTable.vm.$emit("update:columnPinning", { left: ["__select", "name"] });
    await settle(1);
    expect(componentProp(selectable.findComponent(UTable), "columnPinning")).toEqual({
      left: ["__select", "name"],
    });
  });

  it("固定列把百分比 / vw / minmax 宽度收敛为与偏移一致的像素宽度", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名", pinned: "left", width: "25%" },
          { key: "age", label: "年龄", pinned: "right", width: "minmax(80px, 120px)" },
          { key: "city", label: "城市", width: "25%" },
        ],
        data,
        rowId: "id",
      },
    });
    await settle();

    const headers = wrapper.findAll("thead th");
    const leftHeader = wrapper.find('thead th[data-pinned="left"]');
    const rightHeader = wrapper.find('thead th[data-pinned="right"]');
    expect(leftHeader.attributes("style")).toContain("width: 150px");
    expect(leftHeader.attributes("style")).not.toContain("%");
    expect(rightHeader.attributes("style")).toContain("width: 120px");
    expect(rightHeader.attributes("style")).not.toContain("minmax");
    expect(headers).toHaveLength(3);
    const table = wrapper.findComponent(UTable);
    const columns = componentProp(table, "columns") as {
      id: string;
      size?: number;
      meta?: { style?: { th?: { width?: string } } };
    }[];
    const left = columns.find((column) => column.id === "name")!;
    const right = columns.find((column) => column.id === "age")!;
    expect(left.size).toBe(150);
    expect(left.meta?.style?.th?.width).toBe("150px");
    expect(right.size).toBe(120);
    expect(right.meta?.style?.th?.width).toBe("120px");
  });

  it("虚拟滚动与紧凑密度配置按列高推导，容器样式随全屏切换", async () => {
    const wrapper = mountTable({ virtualize: true, showFullscreen: true, maxHeight: "20rem" });
    await settle();
    const config = componentProp(wrapper.findComponent(UTable), "virtualize") as {
      estimateSize: number;
      getScrollElement: () => unknown;
    };
    expect(config.estimateSize).toBe(52);
    expect(config.getScrollElement()).toBe(wrapper.find('[data-slot="body"]').element);
    expect(wrapper.find('[data-slot="body"]').attributes("style")).toContain("max-height: 20rem");

    wrapper.findComponent(DataTableToolbar).vm.$emit("update:density", "compact");
    await settle(1);
    expect(
      (componentProp(wrapper.findComponent(UTable), "virtualize") as { estimateSize: number })
        .estimateSize,
    ).toBe(40);
    expect(componentProp(wrapper.findComponent(UTable), "ui")).toMatchObject({
      th: expect.stringContaining("px-3"),
    });

    wrapper.findComponent(DataTableToolbar).vm.$emit("toggle-fullscreen");
    await settle(1);
    expect(wrapper.find('[data-slot="root"]').classes().join(" ")).toContain("fixed");
    expect(wrapper.find('[data-slot="body"]').attributes("style")).toBeUndefined();
    expect(wrapper.find('[data-slot="body"]').classes()).toContain("min-h-0");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await settle(1);
    expect(wrapper.find('[data-slot="root"]').classes().join(" ")).not.toContain("fixed");

    const custom = mountTable({ virtualize: { overscan: 2 }, virtualRowHeight: 30 });
    await settle();
    const customConfig = componentProp(custom.findComponent(UTable), "virtualize") as Record<
      string,
      unknown
    >;
    expect(customConfig.estimateSize).toBe(30);
    expect(customConfig.overscan).toBe(2);
  });

  it("表格设置可切换列显隐，且不允许隐藏最后一列", async () => {
    const wrapper = mountTable({ showSettings: true });
    await settle();
    const toolbar = wrapper.findComponent(DataTableToolbar);

    toolbar.vm.$emit("toggle-column", "age", false);
    await settle(1);
    expect(wrapper.text()).not.toContain("年龄");
    expect(wrapper.emitted("update:columnVisibility")?.at(-1)).toEqual([{ age: false }]);

    toolbar.vm.$emit("toggle-column", "name", false);
    await settle(1);
    expect(wrapper.text()).toContain("姓名");
    expect(wrapper.emitted("update:columnVisibility")).toHaveLength(1);

    toolbar.vm.$emit("toggle-column", "age", true);
    await settle(1);
    expect(wrapper.text()).toContain("年龄");
  });

  it("筛选无结果时展示筛选空态并支持一键清空", async () => {
    const wrapper = mountTable();
    await settle();
    await wrapper.find('input[aria-label="姓名筛选"]').setValue("不存在");
    await settle(1);

    expect(wrapper.text()).toContain(uiConfig.dataTable.filteredEmptyTitle);
    expect(wrapper.text()).toContain(uiConfig.dataTable.filteredEmptyDescription);

    const clear = wrapper.findAll(`button[aria-label="${uiConfig.dataTable.clearFilters}"]`).at(0);
    expect(clear).toBeTruthy();
    await clear!.trigger("click");
    await settle(1);
    expect(wrapper.text()).toContain("张三");
  });

  it("支持自定义筛选空态文案与图标", async () => {
    const wrapper = mountTable({
      columnFilters: { name: "zzz" },
      filteredEmptyTitle: "没有匹配",
      filteredEmptyDescription: "换个词",
      filteredEmptyIcon: "i-lucide-search-x",
    });
    await settle();
    expect(wrapper.text()).toContain("没有匹配");
    expect(wrapper.text()).toContain("换个词");
  });

  it("列宽、对齐与列宽拖拽手柄响应事件", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          {
            key: "name",
            label: "姓名",
            width: "10rem",
            align: "right",
            sortable: true,
            resizable: true,
          },
          { key: "age", label: "年龄" },
        ],
        data,
        rowId: "id",
        columnSizing: { name: 180 },
      },
    });
    await settle();
    const th = wrapper.findAll("th")[0]!;
    expect(th.attributes("style")).toContain("width: 180px");
    expect(th.attributes("style")).toContain("text-align: right");
    expect(th.find("button").exists()).toBe(true);

    const resizer = wrapper.find('[data-slot="column-resizer"][data-column="name"]');
    expect(resizer.exists()).toBe(true);
    const headerContent = resizer.element.parentElement!;
    expect(headerContent.classList.contains("justify-end")).toBe(true);
    await resizer.trigger("mousedown", { button: 0, clientX: 100 });
    await resizer.trigger("touchstart", { touches: [{ clientX: 100, clientY: 0 }] });
    await resizer.trigger("click");
  });

  it("合计行对空值显示空白，非首列无汇总时留空", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "note", label: "备注" },
          { key: "amount", label: "金额", summary: () => null },
        ],
        data: [{ id: 1, name: "张三", note: "", amount: 100 }],
        rowId: "id",
      },
    });
    await settle();

    const cells = wrapper.findAll('[data-slot="summary-cell"]');
    expect(cells).toHaveLength(1);
    expect(cells[0]!.text()).toBe("");
    const footerCells = wrapper.findAll('[data-slot="tfoot"] th');
    expect(footerCells.map((cell) => cell.text())).toEqual(["合计", "", ""]);
  });

  it("默认导出 CSV，支持自定义文件名并跳过不可导出列", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "secret", label: "内部", exportable: false },
        ],
        data: [{ id: 1, name: "张三", secret: "x" }],
        rowId: "id",
        showExport: true,
      },
    });
    await settle();

    const blobs: Blob[] = [];
    const anchor = document.createElement("a");
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const createElement = vi.spyOn(document, "createElement").mockReturnValue(anchor);
    const originalCreate = URL.createObjectURL.bind(URL);
    const originalRevoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = vi.fn((blob: Blob) => {
      blobs.push(blob);
      return "blob:csv";
    });
    URL.revokeObjectURL = vi.fn();

    try {
      const button = wrapper.find(`button[aria-label="${uiConfig.dataTable.exportCsv}"]`);
      await button.trigger("click");
      expect(anchor.getAttribute("download")).toBe("export.csv");
      expect(blobs[0]?.type).toContain("text/csv");
      expect(wrapper.emitted("export")).toHaveLength(1);

      await wrapper.setProps({ exportFileName: "报表.csv" });
      await settle(1);
      await wrapper.find(`button[aria-label="${uiConfig.dataTable.exportCsv}"]`).trigger("click");
      expect(anchor.getAttribute("download")).toBe("报表.csv");
      expect(wrapper.emitted("export")).toHaveLength(2);
    } finally {
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
      click.mockRestore();
      createElement.mockRestore();
    }
  });

  it("支持数字与下拉编辑，Esc 取消、失焦提交，点击触发模式", async () => {
    const editColumns: DataTableColumn[] = [
      { key: "name", label: "姓名" },
      { key: "age", label: "年龄", editable: "number" },
      {
        key: "status",
        label: "状态",
        editable: "select",
        editOptions: [
          { label: "启用", value: "on" },
          { label: "停用", value: "off" },
        ],
      },
    ];
    const editData = [{ id: 1, name: "张三", age: 28, status: "on" }];
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: editColumns,
        data: editData,
        rowId: "id",
        editable: true,
        editTrigger: "click",
      },
      slots: { "name-cell": "<span data-test='custom-name'>自定义姓名</span>" },
    });
    await settle();

    const cellAt = (index: number) => wrapper.findAll("tbody td")[index]!;
    expect(cellAt(0).find("[data-test='custom-name']").exists()).toBe(true);

    await cellAt(0).find("[data-test='custom-name']").trigger("click");
    await settle(1);
    expect(cellAt(0).find("input").exists()).toBe(true);
    await cellAt(0).find("div.flex").trigger("click");
    await cellAt(0).find("input").trigger("keydown", { key: "Escape" });
    await settle(1);
    expect(cellAt(0).find("input").exists()).toBe(false);

    await cellAt(0).find("[data-test='custom-name']").trigger("dblclick");
    await settle(1);
    expect(cellAt(0).find("input").exists()).toBe(false);

    await cellAt(1).find("span").trigger("click");
    await settle(1);
    const numberInput = cellAt(1).findComponent(UInputNumber);
    expect(numberInput.exists()).toBe(true);
    numberInput.vm.$emit("update:modelValue", 30);
    await nextTick();
    await cellAt(1).find("input").trigger("keydown", { key: "Enter" });
    await settle(1);
    expect(wrapper.emitted("cellEdit")?.at(-1)).toEqual([
      { row: editData[0], key: "age", value: 30 },
    ]);

    await cellAt(2).find("span").trigger("click");
    await settle(1);
    const select = cellAt(2).findComponent(USelect);
    expect(select.exists()).toBe(true);
    select.vm.$emit("update:modelValue", "off");
    await nextTick();
    select.vm.$emit("blur");
    await settle(1);
    expect(wrapper.emitted("cellEdit")?.at(-1)).toEqual([
      { row: editData[0], key: "status", value: "off" },
    ]);

    await cellAt(2).find("span").trigger("click");
    await settle(1);
    await cellAt(2).find('[data-slot="base"]').trigger("keydown", { key: "Escape" });
    await settle(1);
    expect(cellAt(2).findComponent(USelect).exists()).toBe(false);
  });

  it("行拖拽忽略非左键鼠标，原地松开与空行落位不触发重排", async () => {
    const dragData = [
      { id: 1, name: "甲", age: 1 },
      { id: 2, name: "乙", age: 2 },
    ];
    const wrapper = mountComponent(DataTable, {
      props: { columns, data: dragData, rowId: "id", rowDraggable: true },
    });
    await settle();
    const handle = () => wrapper.findAll('[data-slot="drag-handle"]')[0]!;

    handle().element.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 1,
        pointerType: "mouse",
        pointerId: 1,
      }),
    );
    await settle(1);
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, pointerId: 1, clientY: 40 }),
    );
    await settle(1);
    expect(wrapper.emitted("rowReorder")).toBeUndefined();

    handle().element.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerType: "mouse",
        pointerId: 2,
      }),
    );
    await settle(1);
    window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 2 }));
    await settle(1);
    expect(wrapper.emitted("rowReorder")).toBeUndefined();

    handle().element.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 1,
        pointerType: "touch",
        pointerId: 3,
      }),
    );
    await settle(1);
    await wrapper.setProps({ data: [] });
    await settle(1);
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, pointerId: 3, clientY: 20 }),
    );
    await settle(1);
    window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 3 }));
    await settle(1);
    expect(wrapper.emitted("rowReorder")).toBeUndefined();

    const errorWrapper = mountComponent(DataTable, {
      props: { columns, data: dragData, rowId: "id", rowDraggable: true },
    });
    await settle();
    errorWrapper
      .findAll('[data-slot="drag-handle"]')[0]!
      .element.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 4 }),
      );
    await settle(1);
    await errorWrapper.setProps({ error: "boom" });
    await settle(1);
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, pointerId: 4, clientY: 20 }),
    );
    await settle(1);
    window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 4 }));
    await settle(1);
    expect(errorWrapper.emitted("rowReorder")).toBeUndefined();
  });
});

describe("DataTable · 列模型与筛选桥接", () => {
  it("列 formatter / render / headerRender 无需动态插槽即可渲染", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          {
            key: "name",
            label: "姓名",
            formatter: (value: unknown, row: unknown) =>
              `${String(value)}(${(row as { id: number }).id})`,
            headerRender: ({ label }: { label: string }) =>
              h("strong", { class: "custom-header" }, label),
          },
          {
            key: "age",
            label: "年龄",
            editable: false,
            render: ({ value, row }: { value: unknown; row: unknown }) =>
              h(
                "em",
                { class: "custom-render" },
                `${(row as { name: string }).name}:${String(value)}`,
              ),
          },
        ],
        data,
        rowId: "id",
        editable: true,
      },
    });
    await settle();

    expect(wrapper.find("th strong.custom-header").text()).toBe("姓名");
    expect(wrapper.text()).toContain("张三(1)");
    expect(wrapper.find("em.custom-render").text()).toBe("张三:28");
  });

  it("语义列支持序号续号、展开列、选择列与操作列", async () => {
    const semantic = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "index", label: "序号", type: "index", width: "4rem" },
          { key: "name", label: "名称" },
          { key: "expand", type: "expand", width: "2.5rem" },
          {
            key: "actions",
            label: "操作",
            type: "action",
            render: ({ row }: { row: unknown }) =>
              h("button", { class: "row-action" }, `编辑${(row as { id: number }).id}`),
          },
        ],
        data: [
          { id: 1, name: "甲" },
          { id: 2, name: "乙" },
          { id: 3, name: "丙" },
          { id: 4, name: "丁" },
        ],
        rowId: "id",
        paginate: true,
        page: 2,
        pageSize: 2,
        expandable: true,
      },
    });
    await settle();

    const firstRow = semantic.findAll("tbody tr")[0]!;
    expect(firstRow.findAll("td")[0]!.text()).toBe("3");
    expect(firstRow.findAll("td")[1]!.text()).toBe("丙");
    expect(semantic.findAll(".row-action").map((item) => item.text())).toEqual(["编辑3", "编辑4"]);
    expect(semantic.findAll('tbody button[aria-label="展开"]')).toHaveLength(2);

    const selected = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "__select", type: "selection" },
          { key: "name", label: "名称" },
        ],
        data,
        rowId: "id",
        selectable: true,
      },
    });
    await settle();
    expect(selected.findAll(`[aria-label="${uiConfig.dataTable.selectAll}"]`)).toHaveLength(1);
    expect(selected.findAll(`[aria-label="${uiConfig.dataTable.selectRow}"]`)).toHaveLength(2);
    expect(selected.findAll("tbody tr")[0]!.findAll("td")).toHaveLength(2);
  });

  it("隐藏首列后展开与拖拽控件仍独立渲染", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名" },
          { key: "age", label: "年龄" },
        ],
        data,
        rowId: "id",
        columnVisibility: { name: false },
        expandable: true,
        rowDraggable: true,
      },
    });
    await settle();

    expect(wrapper.text()).not.toContain("姓名");
    expect(wrapper.findAll('tbody button[aria-label="展开"]')).toHaveLength(2);
    expect(wrapper.findAll('[data-slot="drag-handle"]')).toHaveLength(2);
  });

  it("编辑列与普通列都遵循列对齐", async () => {
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: [
          { key: "name", label: "姓名", align: "right" },
          { key: "age", label: "年龄", align: "center" },
        ],
        data,
        rowId: "id",
        editable: true,
      },
    });
    await settle();

    const cells = wrapper.findAll("tbody tr")[0]!.findAll("td");
    expect(cells[0]!.attributes("style")).toContain("text-align: right");
    expect(cells[1]!.attributes("style")).toContain("text-align: center");
    expect(cells[0]!.find("div").classes()).toContain("justify-end");
    expect(cells[1]!.find("div").classes()).toContain("justify-center");
  });

  it("默认分页配置展示每页条数选择器", async () => {
    const wrapper = mountTable({ paginate: true, total: 50 });
    await settle();

    expect(wrapper.findComponent(TablePagination).props("sizeOptions")).toEqual([10, 20, 50, 100]);
    expect(wrapper.findComponent(TablePagination).findComponent(USelect).exists()).toBe(true);
  });

  it("服务端筛选桥接合并防抖输入并透传结构化筛选值", async () => {
    const calls: DataTableFilterState[] = [];
    const wrapper = mountTable({
      columns: [
        { key: "name", label: "姓名", filter: true },
        { key: "age", label: "年龄", filter: "number" },
      ],
      manualFiltering: true,
      total: 100,
      filterDebounce: 15,
      applyFilters: (filters: DataTableFilterState) => {
        calls.push(filters);
      },
    });
    await settle();

    const ageInputs = wrapper.findAll('input[role="spinbutton"]');
    await ageInputs[0]!.setValue("18");
    await ageInputs[0]!.trigger("blur");
    await ageInputs[0]!.setValue("20");
    await ageInputs[0]!.trigger("blur");
    await new Promise((resolve) => setTimeout(resolve, 40));

    expect(calls).toEqual([{ age: { min: 20, max: null } }]);
  });

  it("待应用筛选期间翻页会先提交新条件", async () => {
    const calls: DataTableFilterState[] = [];
    const wrapper = mountTable({
      columns: [{ key: "name", label: "姓名", filter: true }],
      manualFiltering: true,
      total: 100,
      page: 1,
      pageSize: 10,
      filterDebounce: 1000,
      applyFilters: (filters: DataTableFilterState) => {
        calls.push(filters);
      },
    });
    await settle();

    await wrapper.find('input[aria-label="姓名筛选"]').setValue("张");
    expect(calls).toHaveLength(0);

    await wrapper.setProps({ page: 2 });
    await settle(1);
    expect(calls).toEqual([{ name: "张" }]);
  });

  it("服务端模式筛选经 useServerTable 只触发一次携带结构化条件的请求", async () => {
    const calls: ServerTableQuery<DataTableFilterState>[] = [];
    const table = useServerTable<{ id: number; name: string; age: number }, DataTableFilterState>({
      fetcher: async (query) => {
        calls.push(query);
        return { rows: [{ id: 1, name: "张", age: 28 }], total: 100 };
      },
      initialFilters: {},
      initialPageSize: 10,
      immediate: false,
    });
    const wrapper = mountTable({
      columns: [
        { key: "name", label: "姓名", filter: true },
        { key: "age", label: "年龄", filter: "number" },
      ],
      data: [],
      manualFiltering: true,
      total: 100,
      filterDebounce: 15,
      applyFilters: table.applyFilters,
    });
    await settle();

    const ageInputs = wrapper.findAll('input[role="spinbutton"]');
    await ageInputs[0]!.setValue("30");
    await ageInputs[0]!.trigger("blur");
    await new Promise((resolve) => setTimeout(resolve, 40));

    expect(calls).toHaveLength(1);
    expect(calls[0]?.filters).toEqual({ age: { min: 30, max: null } });
    expect(table.filters.value).toEqual({ age: { min: 30, max: null } });
  });
});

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
    const originalCreate = URL.createObjectURL;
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

describe("DataTable 树表增强", () => {
  const treeColumns: DataTableColumn[] = [
    { key: "name", label: "名称" },
    { key: "age", label: "年龄" },
  ];

  it("loadChildren 展开时展示加载态，成功后渲染子行", async () => {
    let resolveChildren: ((rows: unknown[]) => void) | undefined;
    const loadChildren = vi.fn(
      () =>
        new Promise<unknown[]>((resolve) => {
          resolveChildren = resolve;
        }),
    );
    const treeData: { id: number; name: string; children?: unknown[] }[] = [
      { id: 1, name: "父级" },
    ];
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: treeColumns,
        data: treeData,
        rowId: "id",
        getSubRows: (row: { children?: unknown[] }) => row.children,
        loadChildren,
      },
    });
    await settle();

    const expand = wrapper.find('button[aria-label="展开"]');
    expect(expand.exists()).toBe(true);
    await expand.trigger("click");
    await settle(1);

    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(loadChildren).toHaveBeenCalledWith(treeData[0]);
    expect(wrapper.find('[data-slot="expand-loading"]').exists()).toBe(true);

    resolveChildren?.([{ id: 11, name: "子级" }]);
    await settle(2);

    expect(wrapper.find('[data-slot="expand-loading"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("子级");
    expect(wrapper.find('button[aria-label="收起"]').exists()).toBe(true);
    expect(wrapper.emitted("update:expanded")?.at(-1)).toEqual([{ "1": true }]);
  });

  it("loadChildren 失败展示重试入口，点击后重新请求", async () => {
    let attempts = 0;
    const loadChildren = vi.fn(() => {
      attempts += 1;
      if (attempts === 1) return Promise.reject(new Error("network"));
      return Promise.resolve([{ id: 11, name: "子级" }]);
    });
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: treeColumns,
        data: [{ id: 1, name: "父级" }],
        rowId: "id",
        getSubRows: (row: { children?: unknown[] }) => row.children,
        loadChildren,
      },
    });
    await settle();

    await wrapper.find('button[aria-label="展开"]').trigger("click");
    await settle(2);

    const retry = wrapper.find('[data-slot="expand-retry"]');
    expect(retry.exists()).toBe(true);
    expect(retry.attributes("aria-label")).toBe(uiConfig.dataTable.loadChildrenFailed);

    await retry.trigger("click");
    await settle(2);

    expect(loadChildren).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[data-slot="expand-retry"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("子级");
  });

  it("工具栏与 expose 支持全部展开和全部收起", async () => {
    const treeData = [
      {
        id: 1,
        name: "父级一",
        children: [{ id: 11, name: "子级一", children: [{ id: 111, name: "孙级" }] }],
      },
      { id: 2, name: "父级二", children: [{ id: 21, name: "子级二" }] },
    ];
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: treeColumns,
        data: treeData,
        rowId: "id",
        getSubRows: (row: { children?: unknown[] }) => row.children,
      },
    });
    await settle();

    const expandAll = wrapper.find('[data-slot="expand-all"]');
    const collapseAll = wrapper.find('[data-slot="collapse-all"]');
    expect(expandAll.exists()).toBe(true);
    expect(collapseAll.exists()).toBe(true);

    await expandAll.trigger("click");
    await settle(1);
    expect(wrapper.emitted("update:expanded")?.at(-1)).toEqual([
      { "1": true, "11": true, "2": true },
    ]);
    expect(wrapper.text()).toContain("孙级");
    expect(wrapper.findAll("tbody tr[data-expanded]")).toHaveLength(5);

    await collapseAll.trigger("click");
    await settle(1);
    expect(wrapper.emitted("update:expanded")?.at(-1)).toEqual([{}]);
    expect(wrapper.text()).not.toContain("子级一");
    expect(wrapper.findAll("tbody tr[data-expanded]")).toHaveLength(2);

    const exposed = wrapper.vm as unknown as {
      expandAll: () => Promise<void>;
      collapseAll: () => void;
    };
    await exposed.expandAll();
    await settle(1);
    expect(wrapper.text()).toContain("子级二");
    exposed.collapseAll();
    await settle(1);
    expect(wrapper.text()).not.toContain("子级二");
  });

  it("手风琴模式同时只展开一行", async () => {
    const treeData = [
      { id: 1, name: "父级一", children: [{ id: 11, name: "子级一" }] },
      { id: 2, name: "父级二", children: [{ id: 21, name: "子级二" }] },
    ];
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: treeColumns,
        data: treeData,
        rowId: "id",
        getSubRows: (row: { children?: unknown[] }) => row.children,
        expandStrategy: "accordion",
      },
    });
    await settle();

    await wrapper.findAll('button[aria-label="展开"]')[0]!.trigger("click");
    await settle(1);
    expect(wrapper.emitted("update:expanded")?.at(-1)).toEqual([{ "1": true }]);
    expect(wrapper.text()).toContain("子级一");
    expect(wrapper.text()).not.toContain("子级二");

    await wrapper.find('button[aria-label="展开"]').trigger("click");
    await settle(1);
    expect(wrapper.emitted("update:expanded")?.at(-1)).toEqual([{ "2": true }]);
    expect(wrapper.text()).toContain("子级二");
    expect(wrapper.text()).not.toContain("子级一");
  });

  it("expandStrategy 为 all 时默认展开全部已加载节点", async () => {
    const treeData = [
      { id: 1, name: "父级一", children: [{ id: 11, name: "子级一" }] },
      { id: 2, name: "父级二", children: [{ id: 21, name: "子级二" }] },
    ];
    const wrapper = mountComponent(DataTable, {
      props: {
        columns: treeColumns,
        data: treeData,
        rowId: "id",
        getSubRows: (row: { children?: unknown[] }) => row.children,
        expandStrategy: "all",
      },
    });
    await settle();

    expect(wrapper.emitted("update:expanded")?.at(-1)).toEqual([{ "1": true, "2": true }]);
    expect(wrapper.text()).toContain("子级一");
    expect(wrapper.text()).toContain("子级二");
    expect(wrapper.findAll("tbody tr[data-expanded]")).toHaveLength(4);
  });
});

describe("DataTable 工具栏刷新与加载态", () => {
  it("工具栏刷新入口抛出 refresh 并在加载时显示刷新态", async () => {
    const wrapper = mountTable({ showRefresh: true });
    await settle();

    const button = wrapper.find('[data-slot="refresh"]');
    expect(button.exists()).toBe(true);
    expect(button.attributes("aria-label")).toBe(uiConfig.dataTable.refresh);
    await button.trigger("click");
    expect(wrapper.emitted("refresh")).toHaveLength(1);

    const loading = mountTable({ showRefresh: true, loading: true });
    await settle();
    expect(loading.findComponent(DataTableToolbar).props("refreshing")).toBe(true);
  });

  it("默认骨架屏模式加载时替换表格内容", async () => {
    const wrapper = mountTable({ loading: true });
    await settle();

    expect(wrapper.find('[data-slot="loading-overlay"]').exists()).toBe(false);
    expect(componentProp(wrapper.findComponent(UTable), "loading")).toBe(true);
    expect(wrapper.find('[data-slot="loading"]').exists()).toBe(true);
    expect(wrapper.text()).not.toContain("张三");
  });

  it("overlay 模式保留旧数据并默认允许交互，可配置禁用交互", async () => {
    const wrapper = mountTable({ loading: true, loadingMode: "overlay" });
    await settle();

    expect(componentProp(wrapper.findComponent(UTable), "loading")).toBe(false);
    expect(wrapper.text()).toContain("张三");
    const overlay = wrapper.find('[data-slot="loading-overlay"]');
    expect(overlay.exists()).toBe(true);
    expect(overlay.attributes("aria-busy")).toBe("true");
    expect(overlay.text()).toContain(uiConfig.skeleton.loading);
    expect(overlay.classes()).toContain("pointer-events-none");

    await wrapper.setProps({ loadingOverlayInteractive: false });
    await settle(1);
    const blocked = wrapper.find('[data-slot="loading-overlay"]');
    expect(blocked.classes()).toContain("pointer-events-auto");
    expect(blocked.classes()).toContain("cursor-wait");

    await wrapper.setProps({ loading: false });
    await settle(1);
    expect(wrapper.find('[data-slot="loading-overlay"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("张三");
  });

  it("overlay 模式无旧数据时回退骨架屏", async () => {
    const wrapper = mountTable({ data: [], loading: true, loadingMode: "overlay" });
    await settle();

    expect(wrapper.find('[data-slot="loading-overlay"]').exists()).toBe(false);
    expect(componentProp(wrapper.findComponent(UTable), "loading")).toBe(true);
    expect(wrapper.find('[data-slot="loading"]').exists()).toBe(true);
  });

  it("刷新事件可直接对接 useServerTable.reload 重新取数", async () => {
    const fetcher = vi.fn(async () => ({
      rows: [{ id: 1, name: "张三", age: 28 }],
      total: 1,
    }));
    const refreshSpy = vi.fn();
    const Harness = defineComponent({
      setup() {
        const server = useServerTable({ fetcher });
        return () =>
          h(DataTable, {
            columns,
            data: server.rows.value,
            rowId: "id",
            total: server.total.value,
            loading: server.loading.value,
            loadingMode: "overlay",
            showRefresh: true,
            onRefresh: () => {
              refreshSpy();
              void server.reload();
            },
          });
      },
    });
    const wrapper = mountComponent(Harness);
    await settle(3);

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).toContain("张三");

    await wrapper.find('[data-slot="refresh"]').trigger("click");
    await settle(3);

    expect(refreshSpy).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
