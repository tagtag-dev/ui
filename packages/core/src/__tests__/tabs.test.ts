import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { resetTagTagConfig } from "../config";
import { createTagTag } from "../runtime";
import { registerAffix, useTagTabsStore } from "../tabs";

const PREFIX = "tabs-test";

let storage: Map<string, string>;

function stubBrowser(): void {
  storage = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, String(value)),
    removeItem: (key: string) => storage.delete(key),
  });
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

function setup() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const ctx = createTagTag({
    config: { demo: true, storagePrefix: PREFIX },
    affix: {
      portal: { path: "/portal", title: "门户", icon: "i-lucide-home" },
      admin: { path: "/admin", title: "后台", icon: "i-lucide-shield" },
    },
    pinia,
  });
  ctx.install({ provide: () => {} } as never);
  return { pinia, ctx, store: useTagTabsStore(pinia) };
}

beforeEach(() => {
  stubBrowser();
  resetTagTagConfig();
});

afterEach(() => {
  vi.unstubAllGlobals();
  resetTagTagConfig();
});

describe("useTagTabsStore · 标签操作", () => {
  it("初始只包含各外壳的固定标签，工具栏默认可见", () => {
    const { store } = setup();
    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal"]);
    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual(["/admin"]);
    expect(store.barVisibleOf("portal")).toBe(true);
    expect(store.barVisibleOf("admin")).toBe(true);
    expect(store.affixOf("portal").title).toBe("门户");
  });

  it("add 按路径去重并刷新标题 / 图标", () => {
    const { store } = setup();
    store.add("portal", { path: "/a", title: "页面 A", icon: "i-lucide-file" });
    store.add("portal", { path: "/a", title: "页面 A2" });
    store.add("portal", { path: "/a", title: "页面 A2", icon: "i-lucide-star" });

    expect(store.tabsOf("portal")).toHaveLength(2);
    expect(store.tabsOf("portal")[1]).toMatchObject({
      path: "/a",
      title: "页面 A2",
      icon: "i-lucide-star",
    });
  });

  it("remove 保护固定标签，并按当前路径返回下一个标签", () => {
    const { store } = setup();
    store.add("portal", { path: "/a", title: "A" });
    store.add("portal", { path: "/b", title: "B" });
    store.add("portal", { path: "/c", title: "C" });

    expect(store.remove("portal", "/portal", "/a")).toBeNull();
    expect(store.remove("portal", "/missing", "/a")).toBeNull();
    expect(store.remove("portal", "/a", "/c")).toBeNull();
    expect(store.remove("portal", "/b", "/b")).toBe("/c");
    expect(store.remove("portal", "/c", "/c")).toBe("/portal");
    expect(store.remove("portal", "/a", "/a")).toBeNull();
  });

  it("closeOthers 保留固定标签与目标标签", () => {
    const { store } = setup();
    store.add("portal", { path: "/a", title: "A" });
    store.add("portal", { path: "/b", title: "B" });

    expect(store.closeOthers("portal", "/missing", "/a")).toBeNull();
    expect(store.closeOthers("portal", "/a", "/a")).toBeNull();
    expect(store.closeOthers("portal", "/a", "/portal")).toBeNull();
    expect(store.closeOthers("portal", "/a", "/b")).toBe("/a");
    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal", "/a"]);
  });

  it("closeLeft 删除左侧标签并判断当前页是否被移除", () => {
    const { store } = setup();
    for (const path of ["/a", "/b", "/c"]) store.add("portal", { path, title: path });

    expect(store.closeLeft("portal", "/missing", "/c")).toBeNull();
    expect(store.closeLeft("portal", "/b", "/a")).toBe("/b");
    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal", "/b", "/c"]);

    expect(store.closeLeft("portal", "/c", "/b")).toBe("/c");
    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal", "/c"]);

    expect(store.closeLeft("portal", "/c", "/c")).toBeNull();
    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal", "/c"]);
  });

  it("closeRight 删除右侧标签并返回新的当前标签", () => {
    const { store } = setup();
    for (const path of ["/a", "/b", "/c"]) store.add("portal", { path, title: path });

    expect(store.closeRight("portal", "/missing", "/c")).toBeNull();
    expect(store.closeRight("portal", "/b", "/a")).toBeNull();
    store.add("portal", { path: "/c", title: "C" });
    expect(store.closeRight("portal", "/a", "/c")).toBe("/a");
    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal", "/a"]);
  });

  it("closeAll 只保留固定标签", () => {
    const { store } = setup();
    store.add("portal", { path: "/a", title: "A" });
    expect(store.closeAll("portal")).toBe("/portal");
    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal"]);
  });

  it("reorder 拒绝固定标签与越界下标", () => {
    const { store } = setup();
    for (const path of ["/a", "/b", "/c"]) store.add("portal", { path, title: path });

    store.reorder("portal", 1, 1);
    store.reorder("portal", -1, 2);
    store.reorder("portal", 1, 99);
    store.reorder("portal", 0, 2);
    store.reorder("portal", 2, 0);
    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal", "/a", "/b", "/c"]);

    store.reorder("portal", 3, 1);
    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal", "/c", "/a", "/b"]);
  });

  it("reset 恢复固定标签", () => {
    const { store } = setup();
    store.add("portal", { path: "/a", title: "A" });
    store.reset();
    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal"]);
    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual(["/admin"]);
  });
});

describe("useTagTabsStore · 持久化", () => {
  it("标签与显隐偏好写入存储", async () => {
    const { store } = setup();
    store.add("portal", { path: "/a", title: "A" });
    store.setBarVisible("portal", false);
    await nextTick();

    expect(JSON.parse(storage.get(`${PREFIX}:tabs_v1`) ?? "{}").portal).toHaveLength(2);
    expect(storage.get(`${PREFIX}:tabs_visible:portal`)).toBe("false");
  });

  it("读取历史标签时迁移旧固定路径并按路径去重", () => {
    storage.set(
      `${PREFIX}:tabs_v1`,
      JSON.stringify({
        portal: [
          { path: "/", title: "旧首页" },
          { path: "/a", title: "A" },
          { path: "/a", title: "A2" },
        ],
      }),
    );
    const { store } = setup();
    expect(store.tabsOf("portal")).toEqual([
      { path: "/portal", title: "门户", icon: "i-lucide-home" },
      { path: "/a", title: "A" },
    ]);
  });

  it("存储损坏时回落到固定标签", () => {
    storage.set(`${PREFIX}:tabs_v1`, "{broken");
    const { store } = setup();
    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal"]);
  });

  it("显隐偏好兼容旧全局键，并允许按外壳覆盖", () => {
    storage.set(`${PREFIX}:tabs_visible`, "false");
    storage.set(`${PREFIX}:tabs_visible:portal`, "true");
    const { store } = setup();
    expect(store.barVisibleOf("portal")).toBe(true);
    expect(store.barVisibleOf("admin")).toBe(false);
  });

  it("restore 在挂载后补回水合前的本地会话", () => {
    storage.set(
      `${PREFIX}:tabs_v1`,
      JSON.stringify({ portal: [{ path: "/a", title: "A" }], admin: [{ path: "/x", title: "X" }] }),
    );
    storage.set(`${PREFIX}:tabs_visible:admin`, "false");
    const { store } = setup();

    store.reset();
    store.restore();

    expect(store.tabsOf("portal").map((tab) => tab.path)).toEqual(["/portal", "/a"]);
    expect(store.tabsOf("admin").map((tab) => tab.path)).toEqual(["/admin", "/x"]);
    expect(store.barVisibleOf("admin")).toBe(false);
  });
});

describe("registerAffix", () => {
  it("写入默认上下文的固定标签", () => {
    registerAffix("portal", { path: "/home", title: "工作台" });
    const pinia = createPinia();
    setActivePinia(pinia);
    const store = useTagTabsStore(pinia);
    expect(store.affixOf("portal")).toEqual({ path: "/home", title: "工作台" });
  });
});
