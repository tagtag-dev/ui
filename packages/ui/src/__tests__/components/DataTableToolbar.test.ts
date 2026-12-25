import { describe, expect, it } from "vite-plus/test";
import { defineComponent, h } from "vue";
import UApp from "@nuxt/ui/components/App.vue";
import UCheckbox from "@nuxt/ui/components/Checkbox.vue";
import DataTableToolbar from "../../components/ui/DataTableToolbar.vue";
import { uiConfig } from "../../config";
import type { DataTableColumn } from "../../ui";
import { bodyText, findBodyButton, mountComponent, settle } from "../helpers/mount";

const columns: DataTableColumn[] = [
  { key: "name", label: "名称" },
  { key: "age", label: "年龄", hideable: false },
];

const baseProps = {
  title: "用户列表",
  description: "共 12 条记录",
  density: "default",
  densityOptions: [
    { value: "default", label: "标准" },
    { value: "compact", label: "紧凑" },
  ],
  columns,
  columnVisibility: { name: true, age: false },
  selectedRows: [] as unknown[],
  selectedCount: 0,
};

function mountToolbar(
  props: Record<string, unknown> = {},
  slots: Record<string, (scope: Record<string, unknown>) => unknown> = {},
) {
  const Harness = defineComponent({
    render: () =>
      h(UApp, null, {
        default: () => h(DataTableToolbar, { ...baseProps, ...props } as never, slots),
      }),
  });
  const wrapper = mountComponent(Harness);
  return { wrapper, toolbar: wrapper.findComponent(DataTableToolbar) };
}

async function openSettings(wrapper: ReturnType<typeof mountToolbar>["wrapper"]): Promise<void> {
  await wrapper.find(`button[aria-label="${uiConfig.dataTable.settings}"]`).trigger("click");
  await settle(4);
}

describe("DataTableToolbar", () => {
  it("渲染标题与描述", () => {
    const { wrapper } = mountToolbar();

    expect(wrapper.text()).toContain("用户列表");
    expect(wrapper.text()).toContain("共 12 条记录");
  });

  it("无标题描述与操作时只渲染空 header", () => {
    const { wrapper } = mountToolbar({ title: "", description: "" });

    expect(wrapper.find("header").text()).toBe("");
  });

  it("toolbar 插槽接收选中信息并触发清除选择", async () => {
    const { wrapper, toolbar } = mountToolbar(
      { selectedRows: [{ id: 1 }], selectedCount: 1 },
      {
        toolbar: (scope) =>
          h(
            "button",
            {
              "data-test": "custom",
              onClick: (scope.clearSelection ?? scope["clear-selection"]) as () => void,
            },
            `已选 ${String(scope.selectedCount ?? scope["selected-count"])}`,
          ),
      },
    );

    expect(wrapper.find('[data-test="custom"]').text()).toContain("已选 1");
    await wrapper.find('[data-test="custom"]').trigger("click");

    expect(toolbar.emitted("clear-selection")).toEqual([[]]);
  });

  it("有筛选时显示摘要并可清除", async () => {
    const { wrapper, toolbar } = mountToolbar({
      hasActiveFilters: true,
      activeFiltersText: "状态：启用",
    });

    expect(wrapper.text()).toContain("状态：启用");
    await wrapper.find(`button[aria-label="${uiConfig.dataTable.clearFilters}"]`).trigger("click");

    expect(toolbar.emitted("clear-filters")).toEqual([[]]);
  });

  it("刷新按钮按配置显示并在点击后抛出 refresh", async () => {
    const hidden = mountToolbar();
    expect(hidden.wrapper.find('[data-slot="refresh"]').exists()).toBe(false);

    const { wrapper, toolbar } = mountToolbar({ showRefresh: true });
    const button = wrapper.find(`button[aria-label="${uiConfig.dataTable.refresh}"]`);
    expect(button.exists()).toBe(true);
    await button.trigger("click");

    expect(toolbar.emitted("refresh")).toEqual([[]]);
  });

  it("全屏按钮按状态切换图标与名称并抛出事件", async () => {
    const { wrapper, toolbar } = mountToolbar({ showFullscreen: true });

    const enter = wrapper.find(`button[aria-label="${uiConfig.dataTable.fullscreen}"]`);
    expect(enter.exists()).toBe(true);
    await enter.trigger("click");
    expect(toolbar.emitted("toggle-fullscreen")).toEqual([[]]);

    const exit = mountToolbar({ showFullscreen: true, isFullscreen: true });
    expect(
      exit.wrapper.find(`button[aria-label="${uiConfig.dataTable.exitFullscreen}"]`).exists(),
    ).toBe(true);
  });

  it("无设置时导出按钮直接可见并抛出 export", async () => {
    const { wrapper, toolbar } = mountToolbar({ showExport: true });

    const button = wrapper.find(`button[aria-label="${uiConfig.dataTable.exportCsv}"]`);
    expect(button.exists()).toBe(true);
    await button.trigger("click");

    expect(toolbar.emitted("export")).toEqual([[]]);
  });

  it("设置面板可切换密度、显隐列并导出", async () => {
    const { wrapper, toolbar } = mountToolbar({ showSettings: true, showExport: true });

    await openSettings(wrapper);
    expect(bodyText()).toContain(uiConfig.dataTable.density);
    expect(bodyText()).toContain(uiConfig.dataTable.columns);

    findBodyButton("紧凑")?.click();
    await settle(1);
    expect(toolbar.emitted("update:density")?.at(-1)).toEqual(["compact"]);

    const checkboxes = wrapper.findAllComponents(UCheckbox);
    expect(checkboxes).toHaveLength(2);
    const secondCheckbox = checkboxes[1] as unknown as { props: (key: string) => unknown };
    expect(secondCheckbox.props("disabled")).toBe(true);

    const checkbox = checkboxes[0] as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
    };
    checkbox.vm.$emit("update:modelValue", false);
    await settle(1);
    expect(toolbar.emitted("toggle-column")?.at(-1)).toEqual(["name", false]);

    findBodyButton(uiConfig.dataTable.exportCsv)?.click();
    await settle(1);
    expect(toolbar.emitted("export")?.length).toBe(1);
  });

  it("同时开启设置与导出时不渲染独立导出按钮", () => {
    const { wrapper } = mountToolbar({ showSettings: true, showExport: true });

    expect(wrapper.find(`button[aria-label="${uiConfig.dataTable.exportCsv}"]`).exists()).toBe(
      false,
    );
  });

  it("设置面板支持拖拽列排序、固定列与恢复默认", async () => {
    const { wrapper, toolbar } = mountToolbar({ showSettings: true });
    await openSettings(wrapper);

    const items = Array.from(
      document.body.querySelectorAll<HTMLElement>('[data-slot="column-order-item"]'),
    );
    expect(items).toHaveLength(2);
    items[0]!.dispatchEvent(new Event("dragstart", { bubbles: true }));
    items[1]!.dispatchEvent(new Event("dragover", { bubbles: true, cancelable: true }));
    items[1]!.dispatchEvent(new Event("drop", { bubbles: true, cancelable: true }));
    await settle(1);
    expect(toolbar.emitted("reorder-columns")?.at(-1)).toEqual([["age", "name"]]);

    const pinRight = document.body.querySelector<HTMLButtonElement>(
      `button[aria-label="${uiConfig.dataTable.pinRight}"]`,
    );
    expect(pinRight).not.toBeNull();
    pinRight!.click();
    await settle(1);
    expect(toolbar.emitted("pin-column")?.at(-1)).toEqual(["name", "right"]);

    const reset = document.body.querySelector<HTMLButtonElement>('[data-slot="reset-settings"]');
    expect(reset?.textContent).toContain(uiConfig.dataTable.resetSettings);
    reset!.click();
    await settle(1);
    expect(toolbar.emitted("reset")).toEqual([[]]);
  });

  it("已固定列显示取消固定按钮并抛出取消事件", async () => {
    const { wrapper, toolbar } = mountToolbar({
      showSettings: true,
      columnPinning: { left: ["name"] },
    });
    await openSettings(wrapper);

    const unpin = document.body.querySelector<HTMLButtonElement>(
      `button[aria-label="${uiConfig.dataTable.unpinColumn}"]`,
    );
    expect(unpin).not.toBeNull();
    unpin!.click();
    await settle(1);
    expect(toolbar.emitted("pin-column")?.at(-1)).toEqual(["name", undefined]);
  });

  it("无任何操作时隐藏右侧区域", () => {
    const { wrapper } = mountToolbar();
    const header = wrapper.find("header");

    expect(header.findAll("button")).toHaveLength(0);
  });
});
