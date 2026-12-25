import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { defineComponent, h } from "vue";
import { createMemoryHistory, createRouter, type RouteRecordRaw } from "vue-router";
import {
  applyMenuKeepAlive,
  cloneMenuTree,
  collectMenuKeepAlive,
  flattenNavItems,
  toNavSections,
  useMenuStore,
  type MenuNode,
  type TagTagMenuAdapter,
} from "../menu";
import { createTagTag } from "../runtime";

const tree: MenuNode[] = [
  {
    id: "sys",
    type: "DIRECTORY",
    title: "系统管理",
    icon: "settings",
    children: [
      { id: "user", type: "MENU", title: "用户", path: "/admin/user", icon: "i-lucide-users" },
      {
        id: "nested",
        type: "DIRECTORY",
        title: "嵌套",
        description: "二级目录",
        children: [{ id: "role", type: "MENU", title: "角色", path: "/admin/role" }],
      },
      { id: "empty", type: "DIRECTORY", title: "空目录", children: [] },
      { id: "no-path", type: "MENU", title: "无路径" },
    ],
  },
  { id: "dashboard", type: "MENU", title: "工作台", path: "/admin", icon: "layout" },
  { id: "", type: "MENU", title: "无 ID", path: "/admin/no-id" },
];

function stubBrowser(): void {
  vi.stubGlobal("window", {
    matchMedia: () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
    addEventListener: () => {},
    removeEventListener: () => {},
  });
  vi.stubGlobal("document", {
    documentElement: { style: { setProperty: () => {} }, classList: { toggle: () => {} } },
  });
}

beforeEach(() => {
  stubBrowser();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("菜单树转换", () => {
  it("cloneMenuTree 深拷贝且不共享子节点", () => {
    const cloned = cloneMenuTree(tree);
    expect(cloned).toEqual(tree);
    expect(cloned).not.toBe(tree);
    expect(cloned[0]).not.toBe(tree[0]);
    expect(cloned[0]?.children?.[0]).not.toBe(tree[0]?.children?.[0]);
  });

  it("toNavSections 将目录转分组、菜单转叶子并保留层级", () => {
    const sections = toNavSections(tree);
    expect(sections.map((section) => section.key)).toEqual(["sys", "dashboard", "menu-2"]);
    expect(sections[0]?.title).toBe("系统管理");
    expect(sections[0]?.items[0]).toMatchObject({
      label: "用户",
      to: "/admin/user",
      icon: "i-lucide-users",
    });
    expect(sections[0]?.items[1]).toMatchObject({
      label: "嵌套",
      to: "",
      icon: "i-lucide-circle",
      description: "二级目录",
    });
    expect(sections[0]?.items[1]?.children?.[0]).toMatchObject({
      label: "角色",
      to: "/admin/role",
    });
    expect(sections[1]?.title).toBe("");
    expect(sections[2]?.items[0]?.icon).toBe("i-lucide-circle");
  });

  it("collectMenuKeepAlive 仅收录菜单节点的显式配置", () => {
    const configurable: MenuNode[] = [
      {
        id: "dir",
        type: "DIRECTORY",
        title: "目录",
        keepAlive: true,
        children: [
          { id: "a", type: "MENU", title: "A", path: "/a", keepAlive: false },
          { id: "b", type: "MENU", title: "B", path: "/b" },
          { id: "c", type: "MENU", title: "C", path: "/c", keepAlive: true },
        ],
      },
    ];

    const map = collectMenuKeepAlive(configurable);
    expect([...map.entries()]).toEqual([
      ["/a", false],
      ["/c", true],
    ]);
  });

  it("applyMenuKeepAlive 同步 keepAlive 与 keepalive 到路由 meta 和当前路由", async () => {
    const Blank = defineComponent({ render: () => h("div") });
    const routes: RouteRecordRaw[] = [
      { path: "/a", component: Blank, meta: { keepAlive: true } },
      { path: "/b", component: Blank },
    ];
    const router = createRouter({ history: createMemoryHistory(), routes });
    await router.push("/a?tab=1");
    await router.isReady();

    applyMenuKeepAlive(router, [
      {
        id: "dir",
        type: "DIRECTORY",
        title: "目录",
        children: [
          { id: "a", type: "MENU", title: "A", path: "/a", keepAlive: false },
          { id: "b", type: "MENU", title: "B", path: "/b", keepAlive: true },
          { id: "missing", type: "MENU", title: "不存在", path: "/missing", keepAlive: false },
        ],
      },
    ]);

    const resolvedA = router.resolve("/a");
    expect(resolvedA.meta.keepAlive).toBe(false);
    expect((resolvedA.meta as Record<string, unknown>).keepalive).toBe(false);
    expect(router.currentRoute.value.meta.keepAlive).toBe(false);
    expect((router.currentRoute.value.meta as Record<string, unknown>).keepalive).toBe(false);

    const resolvedB = router.resolve("/b");
    expect(resolvedB.meta.keepAlive).toBe(true);
    expect((resolvedB.meta as Record<string, unknown>).keepalive).toBe(true);
  });

  it("flattenNavItems 只保留可跳转叶子", () => {
    const sections = toNavSections(tree);
    const leaves = flattenNavItems(sections[0]?.items ?? []);
    expect(leaves.map((item) => item.to)).toEqual(["/admin/user", "/admin/role"]);
  });
});

describe("useMenuStore", () => {
  it("ensureLoaded 只调用一次适配器并生成分组", async () => {
    const load = vi.fn(async () => ({
      admin: tree,
      portal: [{ id: "portal", type: "MENU" as const, title: "门户", path: "/" }],
    }));
    const adapter: TagTagMenuAdapter = { load };
    const pinia = createPinia();
    setActivePinia(pinia);
    const ctx = createTagTag({ config: { demo: true }, menus: adapter, pinia });
    ctx.install({ provide: () => {} } as never);
    const store = useMenuStore(pinia);

    expect(store.loaded).toBe(false);
    await Promise.all([store.ensureLoaded(), store.ensureLoaded()]);
    expect(load).toHaveBeenCalledTimes(1);
    expect(store.loaded).toBe(true);
    expect(store.adminSections.map((section) => section.key)).toEqual([
      "sys",
      "dashboard",
      "menu-2",
    ]);
    expect(store.portalSections[0]?.items[0]?.to).toBe("/");
  });

  it("reset 作废在途加载，旧响应不再回写", async () => {
    let resolveLoad!: (value: { admin: MenuNode[]; portal?: MenuNode[] }) => void;
    const load = vi.fn(
      () =>
        new Promise<{ admin: MenuNode[]; portal?: MenuNode[] }>((resolve) => {
          resolveLoad = resolve;
        }),
    );
    const pinia = createPinia();
    setActivePinia(pinia);
    const ctx = createTagTag({ config: { demo: true }, menus: { load }, pinia });
    ctx.install({ provide: () => {} } as never);
    const store = useMenuStore(pinia);

    const pending = store.ensureLoaded();
    store.reset();
    resolveLoad({ admin: tree });
    await pending;
    expect(store.loaded).toBe(false);
    expect(store.adminTree).toEqual([]);

    void store.ensureLoaded();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("没有适配器时 ensureLoaded 立即完成", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const ctx = createTagTag({ config: { demo: true }, pinia });
    ctx.install({ provide: () => {} } as never);
    const store = useMenuStore(pinia);
    await expect(store.ensureLoaded()).resolves.toBeUndefined();
    expect(store.loaded).toBe(false);
  });

  it("setTrees / findByPath / reset 行为", () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const ctx = createTagTag({ config: { demo: true }, pinia });
    ctx.install({ provide: () => {} } as never);
    const store = useMenuStore(pinia);

    store.setTrees(tree, [{ id: "p", type: "MENU", title: "门户页", path: "/portal-page" }]);
    expect(store.loaded).toBe(true);
    expect(store.findByPath("/admin/role")?.title).toBe("角色");
    expect(store.findByPath("/portal-page")?.title).toBe("门户页");
    expect(store.findByPath("/missing")).toBeUndefined();
    expect(store.adminKeepAlive.size).toBe(0);

    store.setTrees([
      { id: "cached", type: "MENU", title: "缓存页", path: "/admin/cached", keepAlive: true },
    ]);
    expect(store.adminKeepAlive.get("/admin/cached")).toBe(true);

    store.reset();
    expect(store.loaded).toBe(false);
    expect(store.adminTree).toEqual([]);
    expect(store.portalTree).toEqual([]);
  });
});
