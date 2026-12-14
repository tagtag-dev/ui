import { describe, expect, it } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import { defineComponent, h } from "vue";
import { createMemoryHistory, createRouter, type Router } from "vue-router";
import UApp from "@nuxt/ui/components/App.vue";
import { useTagTabsStore, type TagTab } from "@tagtag/core";
import TabsBar from "../../components/TabsBar.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

const Blank = defineComponent({ template: "<div />" });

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
});
