import { describe, expect, it } from "vite-plus/test";
import { defineComponent, h } from "vue";
import { createMemoryHistory, createRouter, type Router } from "vue-router";
import UApp from "@nuxt/ui/components/App.vue";
import AppLauncher from "../../components/AppLauncher.vue";
import ShellDrawerContent from "../../components/shell/ShellDrawerContent.vue";
import { uiConfig } from "../../config";
import type { ShellBrand, ShellNav } from "../../components/shell/shell-types";
import type { ShellSidebarConfig, ShellUserConfig } from "../../types";
import { mountComponent, settle } from "../helpers/mount";

const brand: ShellBrand = { to: "/home", title: "TagTag", subtitle: "门户" };

const nav: ShellNav = {
  sections: [
    {
      key: "main",
      title: "主菜单",
      items: [{ label: "首页", to: "/home", icon: "i-lucide-house" }],
    },
  ],
  active: (to: string) => to === "/home",
  label: "门户导航",
};

const user: ShellUserConfig = {
  name: "林知远",
  username: "lin",
  role: "管理员",
  items: [],
};

const sidebar: ShellSidebarConfig = {
  widthKey: "tagtag:sidebar",
  collapsedKey: "tagtag:collapsed",
  defaultWidth: 240,
  minWidth: 200,
};

function createTestRouter(): Router {
  const Blank = defineComponent({ render: () => h("div") });
  return createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/:pathMatch(.*)*", component: Blank }],
  });
}

const stubs = {
  ShellLauncherButton: { template: "<span />" },
  NotificationBell: { template: "<span />" },
  ThemeSettingsButton: { template: "<span />" },
  ShellUserMenu: {
    props: ["name"],
    template: '<div data-test="user">{{ name }}</div>',
  },
  ShellNavList: {
    name: "ShellNavList",
    props: ["sections", "active", "ariaLabel"],
    template: '<nav data-test="nav">{{ ariaLabel }}|{{ sections.length }}</nav>',
  },
};

function mountDrawer(
  props: Record<string, unknown> = {},
  slots: Record<string, () => unknown> = {},
) {
  const router = createTestRouter();
  const merged = {
    brand,
    nav,
    user,
    launcher: { apps: [], activeKey: "" },
    sidebar,
    tabsScope: "portal",
    ...props,
  };
  const Harness = defineComponent({
    render: () =>
      h(UApp, null, {
        default: () =>
          h(
            ShellDrawerContent,
            merged as unknown as InstanceType<typeof ShellDrawerContent>["$props"],
            slots,
          ),
      }),
  });
  const wrapper = mountComponent(Harness, { global: { plugins: [router], stubs } });
  return { wrapper, router };
}

describe("ShellDrawerContent", () => {
  it("渲染品牌、导航标签与用户菜单", () => {
    const { wrapper } = mountDrawer();

    expect(wrapper.text()).toContain(brand.title);
    expect(wrapper.find('[data-test="nav"]').text()).toContain(nav.label);
    expect(wrapper.find('[data-test="user"]').text()).toBe(user.name);
  });

  it("关闭按钮与品牌链接都抛出 close", async () => {
    const { wrapper } = mountDrawer();
    const drawer = wrapper.findComponent(ShellDrawerContent);

    await wrapper.find(`button[aria-label="${uiConfig.shell.closeMenu}"]`).trigger("click");
    expect(drawer.emitted("close")).toHaveLength(1);

    await wrapper.find("a").trigger("click");
    expect(drawer.emitted("close")).toHaveLength(2);
  });

  it("搜索按钮抛出 search", async () => {
    const { wrapper } = mountDrawer();
    const drawer = wrapper.findComponent(ShellDrawerContent);

    await wrapper.find(`button[aria-label="${uiConfig.common.search}"]`).trigger("click");

    expect(drawer.emitted("search")).toEqual([[]]);
  });

  it("启动器选择抛出 selectApp", async () => {
    const { wrapper } = mountDrawer();
    const drawer = wrapper.findComponent(ShellDrawerContent);

    const launcher = wrapper.findComponent(AppLauncher) as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
    };
    launcher.vm.$emit("select", "admin");
    await settle(1);

    expect(drawer.emitted("selectApp")).toEqual([["admin"]]);
  });

  it("自定义品牌与附加插槽覆盖默认内容", () => {
    const { wrapper } = mountDrawer(
      {},
      {
        "drawer-brand": () => h("span", { "data-test": "brand" }, "自定义品牌"),
        "drawer-extras": () => h("span", { "data-test": "extras" }, "附加"),
      },
    );

    expect(wrapper.find('[data-test="brand"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="extras"]').exists()).toBe(true);
    expect(wrapper.text()).not.toContain(brand.title);
  });

  it("导航数据透传给 ShellNavList", () => {
    const { wrapper } = mountDrawer();
    const navList = wrapper.findComponent({ name: "ShellNavList" });

    expect(navList.props("ariaLabel")).toBe(nav.label);
    expect(navList.props("sections")).toEqual(nav.sections);
  });
});
