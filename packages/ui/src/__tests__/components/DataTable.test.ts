import { describe, expect, it } from "vite-plus/test";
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
});
