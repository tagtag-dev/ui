import { describe, expect, it } from "vite-plus/test";
import UApp from "@nuxt/ui/components/App.vue";
import { defineComponent, h } from "vue";
import ShellDesktopSidebarHeader from "../../components/shell/ShellDesktopSidebarHeader.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

const sidebar = {
  widthKey: "tagtag:sidebar-width",
  collapsedKey: "tagtag:sidebar-collapsed",
  defaultWidth: 260,
  minWidth: 200,
};

const stubs = {
  UTooltip: { template: "<span><slot /></span>" },
  AppLauncher: {
    emits: ["select"],
    template:
      '<div><slot name="trigger" /><button data-test="select" @click="$emit(\'select\', \'admin\')" /></div>',
  },
  ShellLauncherButton: { template: "<span />" },
  NotificationBell: { template: "<span />" },
  ShellSearchButton: {
    emits: ["open"],
    template: '<button data-test="search" @click="$emit(\'open\')" />',
  },
  ThemeSettingsButton: { template: "<span />" },
  Breadcrumb: { template: '<div data-test="breadcrumb" />' },
  TabsBar: {
    emits: ["refresh"],
    template: '<button data-test="tabs" @click="$emit(\'refresh\')" />',
  },
};

function mountHeader(
  props: Record<string, unknown> = {},
  slots: Record<string, () => unknown> = {},
) {
  const merged = {
    collapsed: false,
    launcherProps: { apps: [], activeKey: "" },
    breadcrumb: [
      { label: "概览", to: "" },
      { label: "数据看板", to: "" },
    ],
    tabsScope: "admin",
    pageTitle: "数据看板",
    merged: false,
    sidebar,
    barVisible: true,
    ...props,
  };
  const Harness = defineComponent({
    render: () =>
      h(UApp, null, {
        default: () =>
          h(
            ShellDesktopSidebarHeader,
            merged as unknown as InstanceType<typeof ShellDesktopSidebarHeader>["$props"],
            slots,
          ),
      }),
  });
  return mountComponent(Harness, { global: { stubs } });
}

describe("ShellDesktopSidebarHeader · 面包屑与标签栏", () => {
  it("标签栏可见时隐藏面包屑", () => {
    const wrapper = mountHeader({ barVisible: true });

    expect(wrapper.find('[data-test="tabs"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="breadcrumb"]').exists()).toBe(false);
  });

  it("标签栏隐藏时显示面包屑，且不重复渲染页面标题", () => {
    const wrapper = mountHeader({ barVisible: false });

    expect(wrapper.find('[data-test="breadcrumb"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="tabs"]').exists()).toBe(false);
    expect(wrapper.find("header > div.flex-1").exists()).toBe(true);
    expect(wrapper.text()).not.toContain("数据看板");
  });

  it("无面包屑时回退到页面标题", () => {
    const wrapper = mountHeader({ barVisible: false, breadcrumb: undefined });

    expect(wrapper.find('[data-test="breadcrumb"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("数据看板");
  });
});

describe("ShellDesktopSidebarHeader · 操作与事件", () => {
  it("折叠按钮按状态切换名称与 aria-pressed 并抛出 toggleCollapsed", async () => {
    const expanded = mountHeader({ collapsed: false });
    const head = expanded.findComponent(ShellDesktopSidebarHeader);
    const collapse = expanded.find(`button[aria-label="${uiConfig.shell.collapseSidebar}"]`);

    expect(collapse.exists()).toBe(true);
    expect(collapse.attributes("aria-pressed")).toBe("false");
    await collapse.trigger("click");
    expect(head.emitted("toggleCollapsed")).toEqual([[]]);

    const collapsed = mountHeader({ collapsed: true });
    const expand = collapsed.find(`button[aria-label="${uiConfig.shell.expandSidebar}"]`);
    expect(expand.exists()).toBe(true);
    expect(expand.attributes("aria-pressed")).toBe("true");
  });

  it("backTarget 存在时显示返回按钮并抛出 back", async () => {
    const wrapper = mountHeader({ backTarget: "/parent" });
    const head = wrapper.findComponent(ShellDesktopSidebarHeader);
    const back = wrapper.find(`button[aria-label="${uiConfig.shell.backToParent}"]`);

    expect(back.exists()).toBe(true);
    await back.trigger("click");
    expect(head.emitted("back")).toEqual([[]]);
  });

  it("搜索、跨链与标签刷新分别抛出对应事件", async () => {
    const wrapper = mountHeader({ crossLink: { label: "切换门户", to: "/portal" } });
    const head = wrapper.findComponent(ShellDesktopSidebarHeader);

    await wrapper.find('[data-test="search"]').trigger("click");
    expect(head.emitted("search")).toEqual([[]]);

    await wrapper.find(`button[aria-label="切换门户"]`).trigger("click");
    expect(head.emitted("crossLink")).toEqual([[]]);

    await wrapper.find('[data-test="tabs"]').trigger("click");
    expect(head.emitted("refresh")).toEqual([[]]);
  });

  it("启动器选择抛出 selectApp", async () => {
    const wrapper = mountHeader();
    const head = wrapper.findComponent(ShellDesktopSidebarHeader);

    await wrapper.find('[data-test="select"]').trigger("click");

    expect(head.emitted("selectApp")).toEqual([["admin"]]);
  });

  it("header-actions 插槽与 merged 标记", () => {
    const wrapper = mountHeader(
      { merged: true },
      { "header-actions": () => h("span", { "data-test": "actions" }, "操作") },
    );

    expect(wrapper.find('[data-test="actions"]').exists()).toBe(true);
    expect(wrapper.find("header").classes()).toContain("is-merged");
  });
});
