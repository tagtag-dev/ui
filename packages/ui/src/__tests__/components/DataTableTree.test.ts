import { describe, expect, it, vi } from "vite-plus/test";
import { defineComponent, h } from "vue";
import UTable from "@nuxt/ui/components/Table.vue";
import DataTable from "../../components/ui/DataTable.vue";
import DataTableToolbar from "../../components/ui/DataTableToolbar.vue";
import { uiConfig } from "../../config";
import type { DataTableColumn } from "../../ui";
import { useServerTable } from "../../composables/useServerTable";
import { mountComponent, settle } from "../helpers/mount";
import { columns, componentProp, mountTable } from "./dataTableTestUtils";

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
