import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import { defineComponent, h, nextTick, ref, type Ref } from "vue";
import { createMemoryHistory, createRouter, type Router } from "vue-router";
import {
  bindTagTagContext,
  createTagTag,
  useAuthStore,
  useMenuStore,
  usePageTitle,
  useTagTabsStore,
  type MenuNode,
} from "@tagjs/core";
import {
  useShellLayout,
  type ShellLayout,
  type UseShellLayoutOptions,
} from "../composables/useShellLayout";
import { uiConfig } from "../config";
import { mountComponent, settle } from "./helpers/mount";

const Blank = defineComponent({ template: "<div />" });

const adminMenu: MenuNode[] = [
  {
    id: "dir-workspace",
    type: "DIRECTORY",
    title: "工作台",
    icon: "layout-dashboard",
    children: [
      {
        id: "m-dashboard",
        type: "MENU",
        title: "数据看板",
        path: "/admin/dashboard",
        icon: "layout",
      },
      {
        id: "m-users",
        type: "MENU",
        title: "用户管理",
        path: "/admin/users",
        icon: "users",
        description: "成员",
      },
      { id: "m-user-detail", type: "MENU", title: "用户详情", path: "/admin/users/detail" },
    ],
  },
  { id: "m-standalone", type: "MENU", title: "独立页", path: "/admin/standalone" },
];

const portalMenu: MenuNode[] = [
  {
    id: "dir-portal",
    type: "DIRECTORY",
    title: "门户",
    children: [
      { id: "p-home", type: "MENU", title: "工作台", path: "/portal" },
      { id: "p-tasks", type: "MENU", title: "任务", path: "/portal/tasks", icon: "list" },
    ],
  },
];

function createTestRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/admin/dashboard", component: Blank, meta: { title: "仪表盘" } },
      { path: "/admin/users", component: Blank, meta: { title: "用户页" } },
      { path: "/admin/users/detail", component: Blank },
      { path: "/admin/standalone", component: Blank },
      { path: "/admin/hidden", component: Blank, meta: { hideTab: true } },
      { path: "/decorated", component: Blank },
      { path: "/portal", component: Blank, meta: { title: "门户页" } },
      { path: "/portal/tasks", component: Blank },
      { path: "/portal/tasks/:id", component: Blank },
      { path: "/portal/unknown", component: Blank },
      { path: "/public", component: Blank, meta: { public: true } },
      { path: "/meta-title", component: Blank, meta: { title: "路由标题" } },
      { path: "/non-string-title", component: Blank, meta: { title: 123 as unknown as string } },
      { path: "/login", name: "login", component: Blank, meta: { public: true } },
      { path: "/:pathMatch(.*)*", component: Blank },
    ],
  });
}

interface SetupOptions {
  path?: string;
  title?: Ref<string | null>;
  layout?: Partial<UseShellLayoutOptions>;
  withMenu?: boolean;
}

async function setupLayout(options: SetupOptions = {}) {
  const pinia = createPinia();
  setActivePinia(pinia);

  const tagtag = createTagTag({
    pinia,
    affix: {
      admin: { path: "/admin/dashboard", title: "数据看板" },
      portal: { path: "/portal", title: "工作台" },
    },
    config: {
      storagePrefix: "unit-shell",
      adminTitle: "后台",
      adminSubtitle: "管理",
      portalTitle: "门户",
      portalSubtitle: "工作台",
    },
  });
  bindTagTagContext(pinia, tagtag);

  const auth = useAuthStore();
  auth.user = { id: "u-1", username: "lin", displayName: "林可", email: "lin@tagtag.cn" };
  auth.roles = ["ADMIN"];

  const menu = useMenuStore();
  if (options.withMenu !== false) menu.setTrees(adminMenu, portalMenu);

  const tabs = useTagTabsStore();
  tabs.reset();

  const router = createTestRouter();
  const path = options.path ?? "/admin/dashboard";
  await router.push(path);
  await router.isReady();

  const title = options.title ?? ref<string | null>(null);
  let shell!: ShellLayout;
  const Harness = defineComponent({
    setup() {
      usePageTitle(title);
      shell = useShellLayout({
        scope: "admin",
        home: "/admin/dashboard",
        variant: "admin",
        ...options.layout,
      });
      return () => h("div", { "data-test": "layout-probe" });
    },
  });

  const wrapper = mountComponent(Harness, { global: { plugins: [pinia, router, tagtag] } });
  await nextTick();

  return { shell, wrapper, router, pinia, auth, menu, tabs, title };
}

describe("useShellLayout", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("后台壳：导航激活、标题兜底、品牌、侧栏键与启动器", async () => {
    const { shell, tabs } = await setupLayout({
      path: "/admin/dashboard",
      layout: {
        crossLink: { label: "门户", to: "/portal", icon: "i-lucide-arrow-right-left" },
      },
    });

    expect(shell.sections.value).toHaveLength(2);
    expect(shell.flatItems.value.map((item) => item.to)).toEqual([
      "/admin/dashboard",
      "/admin/users",
      "/admin/users/detail",
      "/admin/standalone",
    ]);
    expect(shell.isActive("")).toBe(false);
    expect(shell.isActive("/admin/dashboard")).toBe(true);
    expect(shell.isActive("/admin")).toBe(false);
    expect(shell.isActive("/admin/us")).toBe(false);
    expect(shell.activeItem.value?.to).toBe("/admin/dashboard");
    expect(shell.pageTitle.value).toBe("数据看板");
    expect(shell.brand.value).toEqual({
      to: "/admin/dashboard",
      title: "后台",
      subtitle: "管理",
    });
    expect(shell.nav.value.label).toBe(uiConfig.shell.adminNav);
    expect(shell.sidebar.value).toMatchObject({
      defaultWidth: 248,
      minWidth: 216,
      maxWidth: 340,
      position: "inline",
    });
    expect(shell.sidebar.value.widthKey).toContain("sidebar-width");
    expect(shell.sidebar.value.collapsedKey).toContain("sidebar-collapsed");
    expect(shell.launcherApps.value[0]).toMatchObject({
      key: "/admin/dashboard",
      label: "数据看板",
      entry: "/admin/dashboard",
    });
    expect(shell.launcherApps.value[3]).toMatchObject({ description: "" });
    expect(shell.activeApp.value?.entry).toBe("/admin/dashboard");
    expect(shell.launcher.value.activeKey).toBe("/admin/dashboard");
    expect(shell.launcher.value.switchTo).toMatchObject({ to: "/portal" });
    expect(shell.crossLink.value).toEqual({
      label: "门户",
      to: "/portal",
      icon: "i-lucide-arrow-right-left",
    });
    expect(shell.user.value).toMatchObject({
      name: "林可",
      username: "lin",
      email: "lin@tagtag.cn",
      role: "ADMIN",
      variant: "panel",
      footer: "后台 · 管理",
    });
    expect(tabs.tabsOf("admin").find((tab) => tab.path === "/admin/dashboard")).toMatchObject({
      title: "数据看板",
      icon: "i-lucide-layout",
    });
  });

  it("添加标签时保留查询参数，切回标签不会丢失 ? 参数", async () => {
    const { tabs, router } = await setupLayout({
      path: "/admin/users?status=1&page=2",
    });

    expect(tabs.tabsOf("admin").map((tab) => tab.path)).toContain("/admin/users?status=1&page=2");

    await router.push("/admin/dashboard");
    await nextTick();

    const queried = tabs.tabsOf("admin").find((tab) => tab.path === "/admin/users?status=1&page=2");
    expect(queried).toMatchObject({ path: "/admin/users?status=1&page=2" });

    await router.push(queried!.path);
    await nextTick();
    expect(router.currentRoute.value.fullPath).toBe("/admin/users?status=1&page=2");
    expect(router.currentRoute.value.query).toEqual({ status: "1", page: "2" });
  });

  it("门户壳：跨壳入口按权限收敛、默认固定侧栏与装饰分组", async () => {
    const { shell, auth, wrapper } = await setupLayout({
      path: "/portal",
      layout: {
        scope: "portal",
        home: "/portal",
        variant: "portal",
        crossLink: { label: "后台", to: "/admin", icon: "i-lucide-arrow-right-left" },
        decorateSections: (sections) => [
          ...sections,
          {
            key: "extra",
            title: "快捷",
            items: [{ label: "装饰页", to: "/decorated", icon: "i-lucide-star" }],
          },
        ],
      },
    });

    auth.roles = [];
    await nextTick();

    expect(shell.sections.value.at(-1)?.title).toBe("快捷");
    expect(shell.pageTitle.value).toBe("工作台");
    expect(shell.crossLink.value).toBeUndefined();
    expect(shell.brand.value).toEqual({ to: "/portal", title: "门户", subtitle: "工作台" });
    expect(shell.sidebar.value).toMatchObject({
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 320,
      position: "fixed",
    });
    expect(shell.nav.value.label).toBe(uiConfig.shell.portalNav);

    auth.roles = ["ADMIN"];
    await nextTick();
    expect(shell.crossLink.value).toEqual({
      label: "后台",
      to: "/admin",
      icon: "i-lucide-arrow-right-left",
    });

    await shell.router.push("/decorated");
    await nextTick();
    expect(shell.activeItem.value?.label).toBe("装饰页");
    expect(shell.pageTitle.value).toBe("装饰页");
    expect(shell.activeApp.value?.entry).toBe("/decorated");

    await shell.router.push("/portal/unknown");
    await nextTick();
    expect(shell.activeItem.value).toBeUndefined();
    expect(shell.pageTitle.value).toBe("门户");
    wrapper.unmount();
  });

  it("门户 nested 路由按前缀命中，但父路径仅精确匹配", async () => {
    const { shell } = await setupLayout({
      path: "/portal/tasks/42",
      layout: { scope: "portal", home: "/portal", variant: "portal" },
    });

    expect(shell.isActive("/portal/tasks")).toBe(true);
    expect(shell.isActive("/portal")).toBe(false);
    expect(shell.activeItem.value?.to).toBe("/portal/tasks");
    expect(shell.pageTitle.value).toBe("任务");
  });

  it("页面标题优先级：覆盖 → 菜单 → meta.title → 激活项 → 配置", async () => {
    const override = await setupLayout({
      path: "/admin/users",
      title: ref("用户详情"),
    });
    expect(override.shell.pageTitle.value).toBe("用户详情");
    override.title.value = null;
    await nextTick();
    expect(override.shell.pageTitle.value).toBe("用户管理");
    override.wrapper.unmount();

    const fromMenu = await setupLayout({ path: "/admin/users" });
    expect(fromMenu.shell.pageTitle.value).toBe("用户管理");

    const fromMeta = await setupLayout({ path: "/meta-title" });
    expect(fromMeta.shell.pageTitle.value).toBe("路由标题");

    const nonStringMeta = await setupLayout({ path: "/non-string-title" });
    expect(nonStringMeta.shell.pageTitle.value).toBe("后台");

    const fallback = await setupLayout({ path: "/unknown-page" });
    expect(fallback.shell.pageTitle.value).toBe("后台");
  });

  it("标题覆盖路径与当前路由不一致时不生效", async () => {
    const { shell, router, title } = await setupLayout({
      path: "/admin/users",
      title: ref("用户详情"),
    });
    expect(shell.pageTitle.value).toBe("用户详情");

    await router.push("/admin/dashboard");
    await nextTick();
    expect(shell.pageTitle.value).toBe("数据看板");

    title.value = "别的标题";
    await nextTick();
    expect(shell.pageTitle.value).toBe("别的标题");
  });

  it("路由切换登记标签，公开页与 hideTab 页跳过，标题变化同步标签", async () => {
    const { shell, router, tabs, menu } = await setupLayout({ path: "/admin/dashboard" });

    await router.push("/public");
    await nextTick();
    expect(tabs.tabsOf("admin").some((tab) => tab.path === "/public")).toBe(false);

    await router.push("/admin/hidden");
    await nextTick();
    expect(tabs.tabsOf("admin").some((tab) => tab.path === "/admin/hidden")).toBe(false);

    await router.push("/admin/users");
    await nextTick();
    expect(tabs.tabsOf("admin").find((tab) => tab.path === "/admin/users")).toMatchObject({
      title: "用户管理",
      icon: "i-lucide-users",
    });

    menu.setTrees(
      adminMenu.map((node) => ({
        ...node,
        children: node.children?.map((child) =>
          child.path === "/admin/users" ? { ...child, title: "成员管理" } : child,
        ),
      })),
      portalMenu,
    );
    await nextTick();
    expect(tabs.tabsOf("admin").find((tab) => tab.path === "/admin/users")?.title).toBe("成员管理");
    expect(shell.pageTitle.value).toBe("成员管理");
  });

  it("菜单 keepAlive 同步到路由 meta（含 Nuxt keepalive 字段）", async () => {
    const { router, menu, shell } = await setupLayout({ path: "/admin/dashboard" });

    menu.setTrees(
      [
        {
          id: "m-dashboard",
          type: "MENU",
          title: "数据看板",
          path: "/admin/dashboard",
          keepAlive: true,
        },
        {
          id: "m-users",
          type: "MENU",
          title: "用户管理",
          path: "/admin/users",
          keepAlive: false,
        },
      ],
      portalMenu,
    );
    await nextTick();

    const dashboard = router.resolve("/admin/dashboard");
    expect(dashboard.meta.keepAlive).toBe(true);
    expect((dashboard.meta as Record<string, unknown>).keepalive).toBe(true);
    expect(router.currentRoute.value.meta.keepAlive).toBe(true);
    expect(router.resolve("/admin/users").meta.keepAlive).toBe(false);
    expect(shell.pageTitle.value).toBe("数据看板");

    menu.setTrees(
      [
        {
          id: "m-dashboard",
          type: "MENU",
          title: "数据看板",
          path: "/admin/dashboard",
          keepAlive: false,
        },
      ],
      portalMenu,
    );
    await nextTick();
    expect(router.currentRoute.value.meta.keepAlive).toBe(false);
    expect(router.resolve("/admin/dashboard").meta.keepAlive).toBe(false);
  });

  it("启动器切换、搜索分组与退出登录", async () => {
    const { shell, router, tabs, auth, menu } = await setupLayout({
      path: "/admin/dashboard",
      layout: { crossLink: { label: "门户", to: "/portal", icon: "i-lucide-arrow-right-left" } },
    });

    const pushSpy = vi.spyOn(router, "push");
    shell.launcher.value.onSelect("/admin/dashboard");
    expect(pushSpy).not.toHaveBeenCalled();

    shell.launcher.value.onSelect("/admin/users");
    expect(pushSpy).toHaveBeenCalledWith("/admin/users");
    pushSpy.mockClear();

    const groups = shell.buildSearchGroups();
    expect(groups).toHaveLength(1);
    expect(groups[0]!.label).toBe(uiConfig.shell.adminPages);
    const pageItems = groups[0]!.items ?? [];
    expect(pageItems[0]).toMatchObject({
      id: "/admin/dashboard",
      label: "工作台 · 数据看板",
    });
    expect(pageItems.at(-1)?.label).toBe("独立页");
    (pageItems[0]!.onSelect as () => void)();
    expect(pushSpy).toHaveBeenCalledWith("/admin/dashboard");
    pushSpy.mockClear();

    const actions = [{ id: "act", label: "新建用户", icon: "i-lucide-plus" }];
    const withActions = shell.buildSearchGroups(actions);
    expect(withActions).toHaveLength(2);
    expect(withActions[1]).toMatchObject({ id: "actions", label: uiConfig.shell.actions });
    const searched = shell.search("搜索页面", actions);
    expect(searched.placeholder).toBe("搜索页面");
    expect(searched.groups.map((group) => group.id)).toEqual(["pages", "actions"]);
    expect(searched.groups[1]!.items).toEqual(actions);
    expect(shell.search("只有页面").groups).toHaveLength(1);

    const crossItem = shell.user.value.items.find((item) => item.label === "门户");
    expect(crossItem).toBeDefined();
    expect(crossItem!.icon).toBe("i-lucide-arrow-right-left");
    (crossItem!.onSelect as () => void)();
    expect(pushSpy).toHaveBeenCalledWith("/portal");
    pushSpy.mockClear();

    tabs.add("admin", { path: "/admin/users", title: "用户管理" });
    const logoutItem = shell.user.value.items.find(
      (item) => item.label === uiConfig.shell.logout && !item.disabled,
    );
    expect(logoutItem).toBeDefined();
    (logoutItem!.onSelect as () => void)();
    await settle(2);
    expect(auth.user).toBeNull();
    expect(tabs.tabsOf("admin").map((tab) => tab.path)).toEqual(["/admin/dashboard"]);
    expect(router.currentRoute.value.path).toBe("/login");
    pushSpy.mockClear();

    await router.push("/admin/dashboard");
    await nextTick();
    const logout = shell.user.value.logout;
    (logout!.onSelect as () => void)();
    await settle(2);
    expect(router.currentRoute.value.path).toBe("/login");

    tabs.add("admin", { path: "/admin/users", title: "用户管理" });
    menu.reset();
    await shell.handleLogout();
    expect(tabs.tabsOf("admin").map((tab) => tab.path)).toEqual(["/admin/dashboard"]);
    expect(router.currentRoute.value.path).toBe("/login");
  });

  it("切换主题与自定义跨壳图标/侧栏定位", async () => {
    const { shell } = await setupLayout({
      path: "/admin/dashboard",
      layout: {
        crossLink: { label: "去门户", to: "/portal", icon: "i-lucide-external-link" },
        sidebarPosition: "fixed",
      },
    });

    expect(shell.crossLink.value?.icon).toBe("i-lucide-external-link");
    expect(shell.sidebar.value.position).toBe("fixed");
    const toggle = vi.spyOn(shell.theme, "toggleMode");
    shell.toggleTheme();
    expect(toggle).toHaveBeenCalledTimes(1);
  });
});
