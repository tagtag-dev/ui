import { h } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { RouteRecordRaw } from "vue-router";
import type { TagTagAuthAdapter } from "../auth-adapter";
import { createTagTagRouter, routeLoading } from "../router";
import { createTagTag } from "../runtime";

const Dummy = { render: () => h("div") };

const routes: RouteRecordRaw[] = [
  { path: "/login", name: "login", component: Dummy, meta: { public: true, title: "登录" } },
  { path: "/portal", name: "portal", component: Dummy, meta: { title: "门户" } },
  { path: "/bare", name: "bare", component: Dummy, meta: { public: true } },
  { path: "/admin", name: "admin", component: Dummy, meta: { title: "后台" } },
  {
    path: "/admin/secret",
    name: "secret",
    component: Dummy,
    meta: { permission: ["a", "b"] },
  },
  { path: "/role", name: "role", component: Dummy, meta: { roles: ["ADMIN"] } },
  {
    path: "/lazy",
    name: "lazy",
    component: () =>
      Promise.resolve({
        default: { name: "old" },
      }),
    meta: { public: true },
  },
  {
    path: "/parent",
    children: [
      {
        path: "child",
        name: "child",
        component: () => Promise.resolve({ name: "old-child" }),
        meta: { public: true },
      },
    ],
  },
];

function stubBrowser(): void {
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, String(value)),
    removeItem: (key: string) => storage.delete(key),
  });
  const location = {
    protocol: "http:",
    host: "localhost",
    hostname: "localhost",
    port: "",
    pathname: "/",
    search: "",
    hash: "",
    href: "http://localhost/",
  };
  const history = { state: {}, pushState: () => {}, replaceState: () => {} };
  vi.stubGlobal("location", location);
  vi.stubGlobal("history", history);
  vi.stubGlobal("window", {
    location,
    history,
    matchMedia: () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
    addEventListener: () => {},
    removeEventListener: () => {},
    scrollTo: () => {},
  });
  vi.stubGlobal("document", {
    title: "",
    documentElement: { style: { setProperty: () => {} }, classList: { toggle: () => {} } },
  });
}

function sessionAdapter(
  session: Partial<Awaited<ReturnType<TagTagAuthAdapter["fetchSession"]>>> = {},
): TagTagAuthAdapter {
  return {
    login: async () => ({
      token: "token-1",
      user: { id: "1", username: "admin", displayName: "管理员" },
      roles: ["ADMIN"],
      permissions: ["a", "b"],
    }),
    fetchSession: async () => ({
      user: { id: "1", username: "admin", displayName: "管理员" },
      roles: ["ADMIN"],
      permissions: ["a", "b"],
      ...session,
    }),
  };
}

function setup(
  options: {
    demo?: boolean;
    adapter?: TagTagAuthAdapter;
    token?: string | null;
    titleSuffix?: string;
  } = {},
) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const ctx = createTagTag({
    config: {
      demo: options.demo ?? false,
      storagePrefix: "router-test",
      titleSuffix: options.titleSuffix ?? "TAGTAG",
    },
    auth: options.demo ? undefined : (options.adapter ?? sessionAdapter()),
    pinia,
  });
  ctx.install({ provide: () => {} } as never);
  if (options.token !== null) ctx.setToken(options.token ?? "token-1");
  const router = createTagTagRouter({
    routes,
    history: "web",
    loginRouteName: "login",
    homeRouteName: "portal",
  });
  return { ctx, router, pinia };
}

beforeEach(() => {
  stubBrowser();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createTagTagRouter · 导航守卫", () => {
  it("公开页无令牌可访问，并写入标题", async () => {
    const { router } = setup({ token: null });
    await router.push("/login");
    expect(router.currentRoute.value.name).toBe("login");
    expect(document.title).toBe("登录 · TAGTAG");
    expect(routeLoading.value).toBe(false);
  });

  it("已登录访问登录页跳回首页", async () => {
    const { router } = setup();
    await router.push("/login");
    expect(router.currentRoute.value.name).toBe("portal");
    expect(document.title).toBe("门户 · TAGTAG");
  });

  it("未登录访问受保护页跳到登录页并携带 redirect", async () => {
    const { router } = setup({ token: null });
    await router.push("/admin/secret");
    expect(router.currentRoute.value.name).toBe("login");
    expect(router.currentRoute.value.query.redirect).toBe("/admin/secret");
  });

  it("演示模式自动恢复演示会话", async () => {
    const { router, ctx } = setup({ demo: true, token: null });
    await router.push("/portal");
    expect(router.currentRoute.value.name).toBe("portal");
    expect(ctx.getToken()).toBe("demo-token");
  });

  it("非管理员访问后台跳回首页", async () => {
    const { router } = setup({
      adapter: sessionAdapter({ roles: ["MEMBER"], permissions: [] }),
    });
    await router.push("/admin");
    expect(router.currentRoute.value.name).toBe("portal");
  });

  it("管理员可进入后台", async () => {
    const { router } = setup();
    await router.push("/admin");
    expect(router.currentRoute.value.name).toBe("admin");
  });

  it("缺少页面级权限时跳回首页，全部具备时放行", async () => {
    const denied = setup({
      adapter: sessionAdapter({ roles: ["ADMIN"], permissions: ["a"] }),
    });
    await denied.router.push("/admin/secret");
    expect(denied.router.currentRoute.value.name).toBe("portal");

    const allowed = setup({
      adapter: sessionAdapter({ roles: ["ADMIN"], permissions: ["a", "b"] }),
    });
    await allowed.router.push("/admin/secret");
    expect(allowed.router.currentRoute.value.name).toBe("secret");
  });

  it("缺少页面级角色时跳回首页，具备时放行", async () => {
    const denied = setup({
      adapter: sessionAdapter({ roles: ["MEMBER"], permissions: ["a", "b"] }),
    });
    await denied.router.push("/role");
    expect(denied.router.currentRoute.value.name).toBe("portal");

    const allowed = setup();
    await allowed.router.push("/role");
    expect(allowed.router.currentRoute.value.name).toBe("role");
  });

  it("首页自身权限或角色不满足时取消导航而不是循环重定向", async () => {
    const { router } = setup({
      adapter: sessionAdapter({ roles: ["MEMBER"], permissions: [] }),
    });
    await router.push("/bare");

    const record = router.getRoutes().find((route) => route.name === "portal");
    expect(record).toBeDefined();
    record!.meta.permission = "missing";
    try {
      const failure = await router.push("/portal");
      expect(failure).toBeTruthy();
      expect(router.currentRoute.value.name).toBe("bare");
    } finally {
      delete record!.meta.permission;
    }

    record!.meta.roles = ["ADMIN"];
    try {
      await router.push("/portal");
      expect(router.currentRoute.value.name).toBe("bare");
    } finally {
      delete record!.meta.roles;
    }
  });

  it("无标题路由只保留配置的后缀", async () => {
    const { router } = setup({ token: null });
    await router.push("/bare");
    expect(router.currentRoute.value.name).toBe("bare");
    expect(document.title).toBe("TAGTAG");
  });

  it("未配置后缀时仅使用页面标题", async () => {
    const { router } = setup({ titleSuffix: "" });
    await router.push("/portal");
    expect(document.title).toBe("门户");
  });

  it("为懒加载路由组件补上路由名", async () => {
    const { router } = setup({ token: null });
    const lazy = router.getRoutes().find((route) => route.name === "lazy");
    const loader = lazy?.components?.default as () => Promise<{ default: { name?: string } }>;
    const loaded = await loader();
    expect(loaded.default.name).toBe("lazy");

    const child = router.getRoutes().find((route) => route.name === "child");
    const childLoader = child?.components?.default as () => Promise<{ name?: string }>;
    const loadedChild = await childLoader();
    expect(loadedChild.name).toBe("child");
  });
});
