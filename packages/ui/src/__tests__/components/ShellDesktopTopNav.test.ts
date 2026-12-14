import { describe, expect, it } from "vite-plus/test";
import { defineComponent, h } from "vue";
import { createMemoryHistory, createRouter, type Router } from "vue-router";
import UApp from "@nuxt/ui/components/App.vue";
import AppLauncher from "../../components/AppLauncher.vue";
import ShellSearchButton from "../../components/ShellSearchButton.vue";
import ShellDesktopTopNav from "../../components/shell/ShellDesktopTopNav.vue";
import { uiConfig } from "../../config";
import type { ShellTopNav } from "../../components/shell/shell-types";
import { mountComponent, settle } from "../helpers/mount";

const brand = { to: "/home", title: "TagTag 门户", subtitle: "门户" };

const topNav: ShellTopNav = {
  items: [
    { label: "首页", to: "/home", icon: "i-lucide-house" },
    { label: "报表", to: "/report", icon: "i-lucide-chart" },
    {
      label: "产品",
      to: "",
      icon: "i-lucide-box",
      children: [{ label: "文档", to: "/home", icon: "i-lucide-book" }],
    },
  ],
  active: (to: string) => to === "/home",
};

function createTestRouter(): Router {
  const Blank = defineComponent({ render: () => h("div") });
  return createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/:pathMatch(.*)*", component: Blank }],
  });
}

const stubs = {
  UTooltip: { template: "<span><slot /></span>" },
  UDropdownMenu: { template: "<div><slot /></div>" },
  BrandTile: { template: "<span />" },
  NotificationBell: { template: "<span />" },
  ThemeSettingsButton: { template: "<span />" },
};

function mountNav(props: Record<string, unknown> = {}, slots: Record<string, () => unknown> = {}) {
  const router = createTestRouter();
  const merged = {
    brand,
    navLabel: "主导航",
    topNav,
    pageTitle: "仪表盘",
    flush: false,
    contentMaxWidth: true,
    merged: false,
    launcherProps: { apps: [], activeKey: "" },
    tabsScope: "admin",
    ...props,
  };
  const Harness = defineComponent({
    render: () =>
      h(UApp, null, {
        default: () =>
          h(
            ShellDesktopTopNav,
            merged as unknown as InstanceType<typeof ShellDesktopTopNav>["$props"],
            slots,
          ),
      }),
  });
  const wrapper = mountComponent(Harness, {
    global: { plugins: [router], stubs },
  });
  return { wrapper, router };
}

describe("ShellDesktopTopNav", () => {
  it("渲染品牌、横向导航与选中态", () => {
    const { wrapper } = mountNav();

    expect(wrapper.find("header").classes()).toContain("lg:flex");
    expect(wrapper.text()).toContain(brand.title);
    expect(wrapper.find("nav").attributes("aria-label")).toBe("主导航");

    const active = wrapper.findAll("a").find((link) => link.text().includes("首页"));
    expect(active?.classes()).toContain("text-primary");
    const group = wrapper.findAll("button").find((button) => button.text().includes("产品"));
    expect(group).toBeTruthy();
  });

  it("flush 模式展示页面标题而非导航", () => {
    const { wrapper } = mountNav({ flush: true });

    expect(wrapper.find("nav").exists()).toBe(false);
    expect(wrapper.text()).toContain("仪表盘");
  });

  it("contentMaxWidth 且非 flush 时限制内容最大宽度，merged 加标记类", () => {
    const { wrapper } = mountNav({ merged: true });

    expect(wrapper.find("header").classes()).toContain("is-merged");
    expect(wrapper.html()).toContain("max-w-[1600px]");
  });

  it("点击叶子导航跳转路由", async () => {
    const { wrapper, router } = mountNav();

    const report = wrapper.findAll("a").find((link) => link.text().includes("报表"));
    await report?.trigger("click");
    await settle(2);

    expect(router.currentRoute.value.path).toBe("/report");
  });

  it("crossLink 按钮抛出事件，搜索按钮抛出 search", async () => {
    const { wrapper } = mountNav({ crossLink: { label: "切换门户", to: "/portal" } });

    await wrapper.find(`button[aria-label="切换门户"]`).trigger("click");
    expect(wrapper.findComponent(ShellDesktopTopNav).emitted("crossLink")).toEqual([[]]);

    const search = wrapper.findComponent(ShellSearchButton) as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
    };
    search.vm.$emit("open");
    await settle(1);
    expect(wrapper.findComponent(ShellDesktopTopNav).emitted("search")).toEqual([[]]);
  });

  it("启动器选择与自定义插槽", async () => {
    const { wrapper } = mountNav(
      {},
      {
        "header-actions": () => h("span", { "data-test": "actions" }, "操作"),
        "header-user": () => h("span", { "data-test": "user" }, "用户"),
      },
    );

    expect(wrapper.find('[data-test="actions"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="user"]').exists()).toBe(true);

    const launcher = wrapper.findComponent(AppLauncher) as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
    };
    launcher.vm.$emit("select", "admin");
    await settle(1);

    expect(wrapper.findComponent(ShellDesktopTopNav).emitted("selectApp")).toEqual([["admin"]]);
  });

  it("启动器触发器带无障碍名称", () => {
    const { wrapper } = mountNav();

    expect(wrapper.find(`button[aria-label="${uiConfig.shell.openLauncher}"]`).exists()).toBe(true);
  });
});
