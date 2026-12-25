import { describe, expect, it, vi } from "vite-plus/test";
import { RouterLinkStub } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { defineComponent, h, reactive } from "vue";
import { createMemoryHistory, createRouter, type Router } from "vue-router";
import UApp from "@nuxt/ui/components/App.vue";
import { useTagTabsStore } from "@tagjs/core";
import AppShell from "../../components/AppShell.vue";
import type { ShellBrand, ShellNav } from "../../components/shell/shell-types";
import { mountComponent, settle } from "../helpers/mount";

const Blank = defineComponent({ template: "<div />" });

const brand: ShellBrand = { to: "/admin/dashboard", title: "TagTag 后台", subtitle: "企业级框架" };
const nav: ShellNav = {
  sections: [
    {
      key: "workspace",
      title: "工作台",
      items: [{ label: "数据看板", to: "/admin/dashboard", icon: "i-lucide-layout-dashboard" }],
    },
  ],
  active: (to: string) => to === "/admin/dashboard",
  label: "后台导航",
};

const launcher = {
  apps: [{ key: "admin", label: "管理后台", description: "用户与权限", entry: "/admin" }],
  activeKey: "admin",
  onSelect: () => {},
};

const user = { name: "林知远", username: "linzhiyuan", role: "管理员", items: [] };
const search = { groups: [], placeholder: "搜索页面" };

const baseProps = {
  scroll: "contained",
  brand,
  nav,
  tabsScope: "admin",
  pageTitle: "数据看板",
  launcher,
  user,
  search,
} as const;

const stubs = {
  RouterLink: RouterLinkStub,
  NotificationBell: { template: '<span data-test="bell" />' },
  RouteTransition: {
    props: ["reloadKey", "scope"],
    template: '<div data-test="route-view" />',
  },
  ShellSearchPanel: {
    props: ["open", "groups", "placeholder"],
    template: '<div data-test="search-panel" :data-open="String(open)" />',
  },
};

function createTestRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/admin/dashboard", component: Blank },
      { path: "/flush", component: Blank, meta: { flush: true } },
      { path: "/:pathMatch(.*)*", component: Blank },
    ],
  });
}

async function mountShell(
  props: Record<string, unknown> = {},
  path = "/admin/dashboard",
  options: { stubs?: Record<string, unknown>; slots?: Record<string, () => unknown> } = {},
) {
  const pinia = createPinia();
  setActivePinia(pinia);
  useTagTabsStore().reset();

  const router = createTestRouter();
  await router.push(path);
  await router.isReady();

  const Harness = defineComponent({
    render: () =>
      h(UApp, null, {
        default: () =>
          h(
            AppShell,
            { ...baseProps, ...props },
            {
              "header-actions": () => h("span", "操作"),
              "header-user": () => h("span", { "data-test": "header-user" }, "用户"),
              ...options.slots,
            },
          ),
      }),
  });

  const wrapper = mountComponent(Harness, {
    global: { plugins: [pinia, router], stubs: { ...stubs, ...options.stubs } },
  });
  await settle(2);
  return { wrapper, router };
}

describe("AppShell", () => {
  it("contained 布局组合移动顶栏、内容区与页脚", async () => {
    const { wrapper } = await mountShell();

    const root = wrapper.findComponent(AppShell).element as HTMLElement;
    expect(root.className).toContain("h-dvh");
    expect(root.className).toContain("lg:flex-row");
    expect(wrapper.find("header").exists()).toBe(true);
    expect(wrapper.find('[data-test="route-view"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="search-panel"]').exists()).toBe(true);
    expect(wrapper.text()).toContain("TagTag Framework");
    expect(wrapper.text()).toContain("操作");
  });

  it("document 布局使用窗口滚动并渲染 main", async () => {
    const { wrapper } = await mountShell({ scroll: "document" });

    const root = wrapper.findComponent(AppShell).element as HTMLElement;
    expect(Array.from(root.classList)).toContain("min-h-dvh");
    expect(Array.from(root.classList)).not.toContain("h-dvh");
    expect(wrapper.find("main").exists()).toBe(true);
  });

  it("提供侧栏配置时渲染侧栏，showSidebar=false 时隐藏", async () => {
    const sidebar = {
      widthKey: "appshell-test-width",
      collapsedKey: "appshell-test-collapsed",
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 320,
    };

    const { wrapper: withSidebar } = await mountShell({ sidebar });
    expect(withSidebar.find("aside").exists()).toBe(true);

    const { wrapper: withoutSidebar } = await mountShell({ sidebar, showSidebar: false });
    expect(withoutSidebar.find("aside").exists()).toBe(false);
  });

  it("Cmd/Ctrl+K 打开全局搜索面板", async () => {
    const { wrapper } = await mountShell();
    expect(wrapper.find('[data-test="search-panel"]').attributes("data-open")).toBe("false");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }));
    await settle(1);

    expect(wrapper.find('[data-test="search-panel"]').attributes("data-open")).toBe("true");
  });

  it("flush 路由关闭内容内边距与光晕", async () => {
    const { wrapper } = await mountShell({ glow: "unless-flush" }, "/flush");

    expect(wrapper.find(".page-glow").exists()).toBe(false);
    const section = wrapper.find("section");
    expect(section.exists()).toBe(true);
    expect(section.classes()).not.toContain("px-4");
  });

  it("外部页面插槽下切换 flush 路由同样生效", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    useTagTabsStore().reset();
    const router = createTestRouter();
    await router.push("/admin/dashboard");
    await router.isReady();

    const Harness = defineComponent({
      render: () =>
        h(UApp, null, {
          default: () =>
            h(
              AppShell,
              { ...baseProps, glow: "unless-flush" },
              { default: () => h("div", { "data-test": "external-page" }, "内容") },
            ),
        }),
    });
    const wrapper = mountComponent(Harness, { global: { plugins: [pinia, router], stubs } });
    await settle(2);
    expect(wrapper.find(".page-glow").exists()).toBe(true);

    await router.push("/flush");
    await settle(2);
    expect(wrapper.find(".page-glow").exists()).toBe(false);
    expect(wrapper.find("section").classes()).not.toContain("px-4");
  });

  it("scroll 属性切换为 document 时补挂窗口滚动监听", async () => {
    const add = vi.spyOn(window, "addEventListener");
    const props = reactive({ scroll: "contained" });
    await mountShell(props);

    const count = () => add.mock.calls.filter(([type]) => type === "scroll").length;
    expect(count()).toBe(0);

    props.scroll = "document";
    await settle(2);
    expect(count()).toBe(1);
    add.mockRestore();
  });
});

describe("AppShell 顶栏、抽屉与侧栏事件", () => {
  it("提供 topNav 时渲染桌面顶栏并转发插槽、跨壳链接、搜索与启动器事件", async () => {
    const onSelect = vi.fn();
    const TopNavStub = defineComponent({
      props: { launcherOpen: Boolean },
      emits: ["select-app", "cross-link", "search"],
      template: `<div data-test="top-nav">
        <slot name="header-actions" />
        <slot name="header-user" />
      </div>`,
    });

    const { wrapper, router } = await mountShell(
      {
        topNav: {
          items: [{ label: "首页", to: "/", icon: "i-lucide-house" }],
          active: () => true,
        },
        crossLink: { to: "/flush", label: "切到文档", icon: "i-lucide-book" },
        launcher: { ...launcher, onSelect },
      },
      "/admin/dashboard",
      { stubs: { ShellDesktopTopNav: TopNavStub } },
    );

    const nav = wrapper.findComponent(TopNavStub);
    expect(nav.exists()).toBe(true);
    expect(wrapper.find('[data-test="top-nav"]').text()).toContain("操作");
    expect(wrapper.find('[data-test="header-user"]').text()).toBe("用户");

    nav.vm.$emit("select-app", "docs");
    expect(onSelect).toHaveBeenCalledWith("docs");

    nav.vm.$emit("search");
    await settle(1);
    expect(wrapper.find('[data-test="search-panel"]').attributes("data-open")).toBe("true");

    nav.vm.$emit("cross-link");
    await settle(3);
    expect(router.currentRoute.value.path).toBe("/flush");

    const shell = wrapper.findComponent(AppShell);
    (shell.vm as unknown as { openLauncher: () => void }).openLauncher();
    await settle(1);
    expect(nav.props("launcherOpen")).toBe(true);
  });

  it("移动端抽屉支持品牌插槽、打开搜索、切换应用与关闭", async () => {
    const onSelect = vi.fn();
    const MobileHeaderStub = defineComponent({
      emits: ["search", "menu"],
      template: `<header data-test="mobile-header"><slot name="mobile-brand" /></header>`,
    });
    const DrawerContentStub = defineComponent({
      emits: ["close", "search", "select-app"],
      template: `<div data-test="drawer-content">
        <slot name="drawer-brand" />
        <slot name="drawer-extras" />
      </div>`,
    });
    const SlideoverStub = defineComponent({
      props: { open: Boolean },
      template: `<div data-test="slideover" :data-open="String(open)">
        <slot name="content" />
      </div>`,
    });

    const { wrapper } = await mountShell(
      { launcher: { ...launcher, onSelect } },
      "/admin/dashboard",
      {
        stubs: {
          ShellMobileHeader: MobileHeaderStub,
          ShellDrawerContent: DrawerContentStub,
          Slideover: SlideoverStub,
        },
        slots: {
          "mobile-brand": () => h("span", { "data-test": "mobile-brand" }, "移动品牌"),
          "drawer-brand": () => h("span", { "data-test": "drawer-brand" }, "抽屉品牌"),
          "drawer-extras": () => h("span", { "data-test": "drawer-extras" }, "抽屉扩展"),
        },
      },
    );

    expect(wrapper.find('[data-test="mobile-brand"]').text()).toBe("移动品牌");
    expect(wrapper.find('[data-test="drawer-brand"]').text()).toBe("抽屉品牌");
    expect(wrapper.find('[data-test="drawer-extras"]').text()).toBe("抽屉扩展");
    expect(wrapper.find('[data-test="slideover"]').attributes("data-open")).toBe("false");

    const header = wrapper.findComponent(MobileHeaderStub);
    header.vm.$emit("menu");
    await settle(1);
    expect(wrapper.find('[data-test="slideover"]').attributes("data-open")).toBe("true");

    const drawer = wrapper.findComponent(DrawerContentStub);
    drawer.vm.$emit("select-app", "admin");
    expect(onSelect).toHaveBeenCalledWith("admin");

    drawer.vm.$emit("search");
    await settle(1);
    expect(wrapper.find('[data-test="search-panel"]').attributes("data-open")).toBe("true");
    expect(wrapper.find('[data-test="slideover"]').attributes("data-open")).toBe("false");

    header.vm.$emit("menu");
    await settle(1);
    drawer.vm.$emit("close");
    await settle(1);
    expect(wrapper.find('[data-test="slideover"]').attributes("data-open")).toBe("false");

    header.vm.$emit("search");
    await settle(1);
    expect(wrapper.find('[data-test="search-panel"]').attributes("data-open")).toBe("true");
  });

  it("document 布局支持自定义页脚、限宽内容并转发侧栏尺寸事件", async () => {
    const SidebarStub = defineComponent({
      props: ["width", "collapsed", "fixed"],
      emits: ["resize-start", "resize-key", "reset"],
      template: `<aside data-test="sidebar" :data-width="width" />`,
    });

    const { wrapper } = await mountShell(
      {
        scroll: "document",
        contentMaxWidth: true,
        footer: { left: "左页脚", right: "右页脚" },
        sidebar: {
          widthKey: "appshell-test-actions-width",
          collapsedKey: "appshell-test-actions-collapsed",
          defaultWidth: 240,
          minWidth: 200,
          maxWidth: 320,
        },
      },
      "/admin/dashboard",
      { stubs: { ShellSidebar: SidebarStub } },
    );

    const mainInner = wrapper.find("main > div");
    expect(mainInner.classes()).toContain("max-w-[1600px]");
    expect(wrapper.text()).toContain("左页脚");
    expect(wrapper.text()).toContain("右页脚");

    const sidebar = wrapper.findComponent(SidebarStub);
    const initialWidth = sidebar.props("width");
    sidebar.vm.$emit("resize-key", new KeyboardEvent("keydown", { key: "ArrowRight" }));
    await settle(1);
    expect(sidebar.props("width")).not.toBe(initialWidth);
    sidebar.vm.$emit("reset");
    await settle(1);
    expect(sidebar.props("width")).toBe(initialWidth);
    sidebar.vm.$emit("resize-start", new PointerEvent("pointerdown", { button: 0, clientX: 300 }));
    sidebar.vm.$emit("resize-key", new KeyboardEvent("keydown", { key: "ArrowLeft" }));
    await settle(1);
  });
});
