import { describe, expect, it, vi } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import { defineComponent, h } from "vue";
import { createMemoryHistory, createRouter, type Router } from "vue-router";
import UApp from "@nuxt/ui/components/App.vue";
import UDropdownMenu from "@nuxt/ui/components/DropdownMenu.vue";
import { useTagTabsStore, type TagTab } from "@tagjs/core";
import TabsBar from "../../components/TabsBar.vue";
import TagTabItem from "../../components/tabs/TagTabItem.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

interface MenuItem {
  label?: string;
  disabled?: boolean;
  onSelect?: () => unknown;
}

const Blank = defineComponent({ template: "<div />" });

function componentProp(component: { props: unknown }, name: string): unknown {
  return (component.props as (key: string) => unknown)(name);
}

function tabTitle(component: { props: unknown }): string {
  return (componentProp(component, "tab") as { title: string }).title;
}

function createTestRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/admin/dashboard", component: Blank },
      { path: "/admin/users", component: Blank },
      { path: "/admin/roles", component: Blank },
      { path: "/:pathMatch(.*)*", component: Blank },
    ],
  });
}

async function setup(currentPath = "/admin/users", tabs: TagTab[] = [], props = {}) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const store = useTagTabsStore();
  store.reset();
  for (const tab of tabs) store.add("admin", tab);

  const router = createTestRouter();
  await router.push(currentPath);
  await router.isReady();

  const Harness = defineComponent({
    render: () => h(UApp, null, { default: () => h(TabsBar, props) }),
  });
  const wrapper = mountComponent(Harness, { global: { plugins: [pinia, router] } });
  await settle(1);
  return { wrapper, tabs: wrapper.findComponent(TabsBar), store, router };
}

function findTabButton(wrapper: ReturnType<typeof mountComponent>, title: string) {
  return wrapper.findAll("button").find((button) => button.text().includes(title));
}

describe("TabsBar", () => {
  it("以导航区域呈现标签栏，并标记当前标签", async () => {
    const { wrapper } = await setup("/admin/users", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
    ]);

    const scroller = wrapper.find(`nav[aria-label="${uiConfig.tabs.barLabel}"]`);
    expect(scroller.exists()).toBe(true);

    const active = wrapper
      .findAll("button")
      .find((button) => button.attributes("aria-current") === "page");
    expect(active?.text()).toContain("用户管理");
  });

  it("固定标签不可关闭，普通标签提供带标题的关闭按钮", async () => {
    const { wrapper } = await setup("/admin/users", [{ path: "/admin/users", title: "用户管理" }]);

    const closeLabels = wrapper
      .findAll("button")
      .map((button) => button.attributes("aria-label"))
      .filter(Boolean);

    expect(closeLabels).toContain(uiConfig.tabs.closeTab.replace("{title}", "用户管理"));
    expect(closeLabels).not.toContain(uiConfig.tabs.closeTab.replace("{title}", "数据看板"));
  });

  it("点击标签切换路由，点击关闭后回退到下一个标签", async () => {
    const { wrapper, router, store } = await setup("/admin/users", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
    ]);

    await findTabButton(wrapper, "角色管理")?.trigger("click");
    await settle(1);
    expect(router.currentRoute.value.path).toBe("/admin/roles");

    const closeUser = wrapper
      .findAll("button")
      .find(
        (button) =>
          button.attributes("aria-label") === uiConfig.tabs.closeTab.replace("{title}", "用户管理"),
      );
    await closeUser?.trigger("click");
    await settle(1);

    expect(store.tabsOf("admin").some((tab) => tab.path === "/admin/users")).toBe(false);
    expect(router.currentRoute.value.path).toBe("/admin/roles");
  });

  it("切换标签时保留查询参数并按完整路径区分标签", async () => {
    const { wrapper, router } = await setup("/admin/users?status=2", [
      { path: "/admin/users?status=1", title: "待处理用户" },
      { path: "/admin/users?status=2", title: "已启用用户" },
      { path: "/admin/roles", title: "角色管理" },
    ]);

    const active = () =>
      wrapper.findAll("button").find((button) => button.attributes("aria-current") === "page");

    expect(active()?.text()).toContain("已启用用户");

    await findTabButton(wrapper, "角色管理")?.trigger("click");
    await settle(1);
    expect(router.currentRoute.value.fullPath).toBe("/admin/roles");

    await findTabButton(wrapper, "待处理用户")?.trigger("click");
    await settle(1);
    expect(router.currentRoute.value.fullPath).toBe("/admin/users?status=1");
    expect(router.currentRoute.value.query.status).toBe("1");
    expect(active()?.text()).toContain("待处理用户");

    await findTabButton(wrapper, "已启用用户")?.trigger("click");
    await settle(1);
    expect(router.currentRoute.value.fullPath).toBe("/admin/users?status=2");
    expect(active()?.text()).toContain("已启用用户");
  });

  it("关闭带查询参数的当前标签后回退到相邻标签", async () => {
    const { wrapper, router, store } = await setup("/admin/users?status=1", [
      { path: "/admin/users?status=1", title: "待处理用户" },
      { path: "/admin/roles", title: "角色管理" },
    ]);

    const close = wrapper
      .findAll("button")
      .find(
        (button) =>
          button.attributes("aria-label") ===
          uiConfig.tabs.closeTab.replace("{title}", "待处理用户"),
      );
    await close?.trigger("click");
    await settle(1);

    expect(router.currentRoute.value.fullPath).toBe("/admin/roles");
    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual([
      "/admin/dashboard",
      "/admin/roles",
    ]);
  });

  it("Alt+方向键调整标签顺序并保持焦点", async () => {
    const { wrapper, store } = await setup("/admin/users", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
      { path: "/admin/settings", title: "系统设置" },
    ]);

    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual([
      "/admin/dashboard",
      "/admin/users",
      "/admin/roles",
      "/admin/settings",
    ]);

    const userButton = findTabButton(wrapper, "用户管理");
    expect(userButton?.attributes("aria-keyshortcuts")).toBe("Alt+ArrowLeft Alt+ArrowRight");
    userButton?.element.focus();
    await userButton?.trigger("keydown", { key: "ArrowRight", altKey: true });
    await settle(1);

    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual([
      "/admin/dashboard",
      "/admin/roles",
      "/admin/users",
      "/admin/settings",
    ]);
    expect(document.activeElement?.textContent).toContain("用户管理");
  });

  it("固定标签与两端边界不响应键盘排序", async () => {
    const { wrapper, store } = await setup("/admin/users", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
    ]);

    const dashboard = findTabButton(wrapper, "数据看板");
    expect(dashboard?.attributes("aria-keyshortcuts")).toBeUndefined();
    dashboard?.element.focus();
    await dashboard?.trigger("keydown", { key: "ArrowRight", altKey: true });
    await settle(1);

    const users = findTabButton(wrapper, "用户管理");
    users?.element.focus();
    await users?.trigger("keydown", { key: "ArrowLeft", altKey: true });
    await settle(1);

    const roles = findTabButton(wrapper, "角色管理");
    roles?.element.focus();
    await roles?.trigger("keydown", { key: "ArrowRight", altKey: true });
    await settle(1);

    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual([
      "/admin/dashboard",
      "/admin/users",
      "/admin/roles",
    ]);
  });

  it("工具栏与刷新按钮暴露名称，刷新抛 refresh", async () => {
    const { wrapper, tabs } = await setup("/admin/users", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
    ]);

    expect(wrapper.find(`button[aria-label="${uiConfig.tabs.toolbar}"]`).exists()).toBe(true);

    await wrapper.find(`button[aria-label="${uiConfig.tabs.refreshCurrent}"]`).trigger("click");
    expect(tabs.emitted("refresh")).toHaveLength(1);
  });

  it("inline 模式同样保留导航语义", async () => {
    const { wrapper } = await setup("/admin/users", [{ path: "/admin/users", title: "用户管理" }], {
      inline: true,
    });

    const scroller = wrapper.find(`nav[aria-label="${uiConfig.tabs.barLabel}"]`);
    expect(scroller.exists()).toBe(true);
    expect(scroller.classes()).toContain("h-full");
  });

  it("按最长前缀匹配活动标签，兼容以斜杠结尾的标签路径", async () => {
    const first = await setup("/admin/users/42", [
      { path: "/admin", title: "管理" },
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/reports/", title: "报表中心" },
    ]);
    const active = first.wrapper
      .findAll("button")
      .find((button) => button.attributes("aria-current") === "page");
    expect(active?.text()).toContain("用户管理");

    const closeReport = first.wrapper
      .findAll("button")
      .find(
        (button) =>
          button.attributes("aria-label") === uiConfig.tabs.closeTab.replace("{title}", "报表中心"),
      );
    await closeReport?.trigger("click");
    await settle(1);
    expect(first.store.tabsOf("admin").some((tab) => tab.path === "/admin/reports/")).toBe(false);
    expect(first.router.currentRoute.value.path).toBe("/admin/users/42");

    const second = await setup("/admin/reports/2026", [
      { path: "/admin/reports/", title: "报表中心" },
    ]);
    const reportActive = second.wrapper
      .findAll("button")
      .find((button) => button.attributes("aria-current") === "page");
    expect(reportActive?.text()).toContain("报表中心");
  });

  it("点击当前路径的标签不重复跳转", async () => {
    const { wrapper, router } = await setup("/admin/users", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
    ]);
    const push = vi.spyOn(router, "push");

    await findTabButton(wrapper, "用户管理")?.trigger("click");
    await settle(1);
    expect(push).not.toHaveBeenCalled();
  });

  it("右键菜单按激活态切换刷新/打开动作，并支持关闭当前与其它标签", async () => {
    const { wrapper, tabs, store, router } = await setup("/admin/users", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
      { path: "/admin/settings", title: "系统设置" },
    ]);

    const ctxItems = (title: string) => {
      const item = wrapper
        .findAllComponents(TagTabItem)
        .find((component) => tabTitle(component) === title);
      return componentProp(item!, "items") as MenuItem[][];
    };

    const activeItems = ctxItems("用户管理");
    expect(activeItems[0]?.[0]?.label).toBe(uiConfig.tabs.refresh);
    await activeItems[0]?.[0]?.onSelect?.();
    expect(tabs.emitted("refresh")).toHaveLength(1);

    const inactiveItems = ctxItems("角色管理");
    expect(inactiveItems[0]?.[0]?.label).toBe(uiConfig.tabs.open);
    await inactiveItems[0]?.[0]?.onSelect?.();
    await settle(1);
    expect(router.currentRoute.value.path).toBe("/admin/roles");

    await ctxItems("用户管理")[1]?.[1]?.onSelect?.();
    await settle(1);
    expect(router.currentRoute.value.path).toBe("/admin/users");
    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual([
      "/admin/dashboard",
      "/admin/users",
    ]);

    expect(ctxItems("用户管理")[1]?.[1]?.disabled).toBe(true);
    await ctxItems("用户管理")[1]?.[1]?.onSelect?.();
    await settle(1);
    expect(router.currentRoute.value.path).toBe("/admin/users");

    await ctxItems("用户管理")[1]?.[0]?.onSelect?.();
    await settle(1);
    expect(router.currentRoute.value.path).toBe("/admin/dashboard");
    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual(["/admin/dashboard"]);

    const affixItems = ctxItems("数据看板");
    expect(affixItems[1]?.[0]?.disabled).toBe(true);
    await affixItems[1]?.[0]?.onSelect?.();
    await settle(1);
    expect(router.currentRoute.value.path).toBe("/admin/dashboard");
  });

  it("右键菜单关闭左侧/右侧标签并按边界禁用", async () => {
    const { wrapper, store, router } = await setup("/admin/users", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
      { path: "/admin/settings", title: "系统设置" },
    ]);
    const ctxItems = (title: string) => {
      const item = wrapper
        .findAllComponents(TagTabItem)
        .find((component) => tabTitle(component) === title);
      return componentProp(item!, "items") as MenuItem[][];
    };

    expect(ctxItems("用户管理")[1]?.[2]?.disabled).toBe(true);
    expect(ctxItems("用户管理")[1]?.[3]?.disabled).toBe(false);
    expect(ctxItems("系统设置")[1]?.[3]?.disabled).toBe(true);

    await ctxItems("角色管理")[1]?.[2]?.onSelect?.();
    await settle(1);
    expect(router.currentRoute.value.path).toBe("/admin/roles");
    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual([
      "/admin/dashboard",
      "/admin/roles",
      "/admin/settings",
    ]);

    await ctxItems("角色管理")[1]?.[3]?.onSelect?.();
    await settle(1);
    expect(router.currentRoute.value.path).toBe("/admin/roles");
    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual([
      "/admin/dashboard",
      "/admin/roles",
    ]);

    const right = await setup("/admin/roles", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
      { path: "/admin/settings", title: "系统设置" },
    ]);
    const rightCtx = (title: string) => {
      const item = right.wrapper
        .findAllComponents(TagTabItem)
        .find((component) => tabTitle(component) === title);
      return componentProp(item!, "items") as MenuItem[][];
    };
    await rightCtx("用户管理")[1]?.[3]?.onSelect?.();
    await settle(1);
    expect(right.router.currentRoute.value.path).toBe("/admin/users");
    expect(right.store.tabsOf("admin").map((tab) => tab.path)).toEqual([
      "/admin/dashboard",
      "/admin/users",
    ]);

    const left = await setup("/admin/dashboard", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
      { path: "/admin/settings", title: "系统设置" },
    ]);
    const leftCtx = (title: string) => {
      const item = left.wrapper
        .findAllComponents(TagTabItem)
        .find((component) => tabTitle(component) === title);
      return componentProp(item!, "items") as MenuItem[][];
    };
    await leftCtx("系统设置")[1]?.[2]?.onSelect?.();
    await settle(1);
    expect(left.router.currentRoute.value.path).toBe("/admin/dashboard");
    expect(left.store.tabsOf("admin").map((tab) => tab.path)).toEqual([
      "/admin/dashboard",
      "/admin/settings",
    ]);
  });

  it("工具栏支持刷新当前、关闭其它与关闭全部", async () => {
    const { wrapper, tabs, store, router } = await setup("/admin/users", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
    ]);
    const toolbarItems = () =>
      componentProp(wrapper.findComponent(UDropdownMenu), "items") as MenuItem[][];

    await toolbarItems()[1]?.[0]?.onSelect?.();
    expect(tabs.emitted("refresh")).toHaveLength(1);

    await toolbarItems()[1]?.[1]?.onSelect?.();
    await settle(1);
    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual([
      "/admin/dashboard",
      "/admin/users",
    ]);
    expect(router.currentRoute.value.path).toBe("/admin/users");

    await toolbarItems()[1]?.[2]?.onSelect?.();
    await settle(1);
    expect(router.currentRoute.value.path).toBe("/admin/dashboard");
    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual(["/admin/dashboard"]);
  });

  it("工具栏全屏切换在进入与退出之间同步文案，并吞掉浏览器拒绝", async () => {
    const prevFullscreen = Object.getOwnPropertyDescriptor(document, "fullscreenElement");
    const prevExit = Object.getOwnPropertyDescriptor(document, "exitFullscreen");
    const prevRequest = Object.getOwnPropertyDescriptor(
      document.documentElement,
      "requestFullscreen",
    );
    let fullscreenEl: Element | null = null;
    const requestFullscreen = vi.fn(() => Promise.resolve());
    const exitFullscreen = vi.fn(() => Promise.resolve());
    Object.defineProperty(document, "fullscreenElement", {
      configurable: true,
      get: () => fullscreenEl,
    });
    Object.defineProperty(document.documentElement, "requestFullscreen", {
      configurable: true,
      value: requestFullscreen,
    });
    Object.defineProperty(document, "exitFullscreen", {
      configurable: true,
      value: exitFullscreen,
    });

    try {
      const { wrapper } = await setup("/admin/users", [
        { path: "/admin/users", title: "用户管理" },
        { path: "/admin/roles", title: "角色管理" },
      ]);
      const toolbarItems = () =>
        componentProp(wrapper.findComponent(UDropdownMenu), "items") as MenuItem[][];

      expect(toolbarItems()[0]?.[0]?.label).toBe(uiConfig.tabs.fullscreen);
      await toolbarItems()[0]?.[0]?.onSelect?.();
      expect(requestFullscreen).toHaveBeenCalledTimes(1);

      fullscreenEl = document.documentElement;
      document.dispatchEvent(new Event("fullscreenchange"));
      await settle(1);
      expect(toolbarItems()[0]?.[0]?.label).toBe(uiConfig.tabs.exitFullscreen);

      await toolbarItems()[0]?.[0]?.onSelect?.();
      expect(exitFullscreen).toHaveBeenCalledTimes(1);

      fullscreenEl = null;
      document.dispatchEvent(new Event("fullscreenchange"));
      await settle(1);
      requestFullscreen.mockRejectedValueOnce(new Error("denied"));
      await expect(toolbarItems()[0]?.[0]?.onSelect?.()).resolves.toBeUndefined();
      expect(toolbarItems()[0]?.[0]?.label).toBe(uiConfig.tabs.fullscreen);
    } finally {
      if (prevFullscreen) Object.defineProperty(document, "fullscreenElement", prevFullscreen);
      else delete (document as unknown as Record<string, unknown>).fullscreenElement;
      if (prevExit) Object.defineProperty(document, "exitFullscreen", prevExit);
      else delete (document as unknown as Record<string, unknown>).exitFullscreen;
      if (prevRequest) {
        Object.defineProperty(document.documentElement, "requestFullscreen", prevRequest);
      } else {
        delete (document.documentElement as unknown as Record<string, unknown>).requestFullscreen;
      }
    }
  });

  it("移动标签时忽略固定标签与越界偏移，焦点目标缺失或缺少滚动方法时安全跳过", async () => {
    const { wrapper, store } = await setup("/admin/users", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
    ]);
    const tabComponent = (title: string) =>
      wrapper.findAllComponents(TagTabItem).find((component) => tabTitle(component) === title)!;
    const paths = () => store.tabsOf("admin").map((tab) => tab.path);

    tabComponent("数据看板").vm.$emit("move", 1);
    await settle(1);
    tabComponent("用户管理").vm.$emit("move", -1);
    await settle(1);
    tabComponent("角色管理").vm.$emit("move", 1);
    await settle(1);
    expect(paths()).toEqual(["/admin/dashboard", "/admin/users", "/admin/roles"]);

    const nav = wrapper.find("nav").element as HTMLElement;
    const originalQuery = nav.querySelectorAll.bind(nav);
    nav.querySelectorAll = (() => []) as unknown as typeof nav.querySelectorAll;
    tabComponent("用户管理").vm.$emit("move", 1);
    await settle(1);
    nav.querySelectorAll = originalQuery;
    expect(paths()).toEqual(["/admin/dashboard", "/admin/roles", "/admin/users"]);

    const buttons = wrapper.findAll("[data-tab-path]");
    for (const button of buttons) {
      Object.defineProperty(button.element, "scrollIntoView", {
        configurable: true,
        value: undefined,
      });
    }
    tabComponent("用户管理").vm.$emit("move", -1);
    await settle(1);
    expect(paths()).toEqual(["/admin/dashboard", "/admin/users", "/admin/roles"]);
    expect(document.activeElement?.textContent).toContain("用户管理");
  });

  it("标签栏滚动与滚轮事件保持安全", async () => {
    const { wrapper } = await setup("/admin/users", [
      { path: "/admin/users", title: "用户管理" },
      { path: "/admin/roles", title: "角色管理" },
    ]);
    const nav = wrapper.find("nav");
    await nav.trigger("wheel", { deltaY: 60, deltaX: 0 });
    await nav.trigger("scroll");
    await settle(1);
    expect(nav.exists()).toBe(true);
  });
});
