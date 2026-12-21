import { effectScope, nextTick, reactive, ref } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { usePageTitle, usePageTitleOverride } from "../composables/usePageTitle";
import { useShellSidebar } from "../composables/useShellSidebar";
import { hueFromString } from "../utils/moduleAccent";

const mocks = vi.hoisted(() => ({ route: { path: "/a" } }));

vi.mock("vue-router", () => ({
  useRoute: () => mocks.route,
}));

let storage: Map<string, string>;

beforeEach(() => {
  storage = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, String(value)),
    removeItem: (key: string) => storage.delete(key),
  });
  vi.stubGlobal("window", {
    innerWidth: 1440,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("usePageTitle", () => {
  it("写入覆盖标题、响应变化并在作用域销毁时清理", async () => {
    mocks.route = reactive({ path: "/a" });
    const source = ref<string | null>("  详情页  ");
    const scope = effectScope();
    scope.run(() => usePageTitle(source));

    expect(usePageTitleOverride().value).toEqual({ path: "/a", title: "详情页" });

    source.value = "新标题";
    await nextTick();
    expect(usePageTitleOverride().value).toEqual({ path: "/a", title: "新标题" });

    source.value = "   ";
    await nextTick();
    expect(usePageTitleOverride().value).toBeNull();

    source.value = "恢复";
    await nextTick();
    scope.stop();
    expect(usePageTitleOverride().value).toBeNull();
  });

  it("路由变化后销毁仍清理旧覆盖，避免返回时复活过期标题", async () => {
    mocks.route = reactive({ path: "/a" });
    const source = ref("页面");
    const scope = effectScope();
    scope.run(() => usePageTitle(source));
    expect(usePageTitleOverride().value).toEqual({ path: "/a", title: "页面" });

    mocks.route.path = "/b";
    scope.stop();
    expect(usePageTitleOverride().value).toBeNull();
  });

  it("销毁不清理其他页面已接管的覆盖", () => {
    mocks.route = reactive({ path: "/a" });
    const first = effectScope();
    first.run(() => usePageTitle(ref("旧页面")));
    expect(usePageTitleOverride().value).toEqual({ path: "/a", title: "旧页面" });

    mocks.route.path = "/b";
    const second = effectScope();
    second.run(() => usePageTitle(ref("新页面")));
    expect(usePageTitleOverride().value).toEqual({ path: "/b", title: "新页面" });

    first.stop();
    expect(usePageTitleOverride().value).toEqual({ path: "/b", title: "新页面" });
    second.stop();
    expect(usePageTitleOverride().value).toBeNull();
  });
});

describe("useShellSidebar", () => {
  it("折叠切换写入存储并切换宽度", () => {
    const panel = useShellSidebar({
      widthKey: "shell:test-width-a",
      collapsedKey: "shell:test-collapsed-a",
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 400,
    });

    expect(panel.collapsed.value).toBe(false);
    expect(panel.width.value).toBe("240px");

    panel.toggleCollapsed();
    expect(panel.collapsed.value).toBe(true);
    expect(panel.width.value).toBe("64px");
    expect(storage.get("shell:test-collapsed-a")).toBe("1");

    panel.toggleCollapsed();
    expect(panel.collapsed.value).toBe(false);
    expect(storage.get("shell:test-collapsed-a")).toBe("0");
  });

  it("折叠 key 变化时重新读取存储", async () => {
    storage.set("shell:test-collapsed-b", "1");
    const collapsedKey = ref("shell:test-collapsed-a");
    const panel = useShellSidebar({
      widthKey: "shell:test-width-b",
      collapsedKey,
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 400,
      collapsedWidth: 72,
    });

    expect(panel.collapsed.value).toBe(false);
    collapsedKey.value = "shell:test-collapsed-b";
    await nextTick();
    expect(panel.collapsed.value).toBe(true);
    expect(panel.width.value).toBe("72px");
  });

  it("折叠宽度非有限值时回退默认 64px", () => {
    const panel = useShellSidebar({
      widthKey: "shell:test-width-d",
      collapsedKey: "shell:test-collapsed-d",
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 400,
      collapsedWidth: Number.NaN,
    });
    panel.toggleCollapsed();
    expect(panel.width.value).toBe("64px");
  });

  it("拖拽宽度与键盘调整遵循 min / max", () => {
    const panel = useShellSidebar({
      widthKey: "shell:test-width-c",
      collapsedKey: "shell:test-collapsed-c",
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 400,
    });

    const preventDefault = vi.fn();
    panel.onResizeKey({ key: "ArrowRight", shiftKey: false, preventDefault } as never);
    expect(panel.widthPx.value).toBe(256);
    expect(preventDefault).toHaveBeenCalled();

    panel.onResizeKey({ key: "ArrowRight", shiftKey: true, preventDefault } as never);
    expect(panel.widthPx.value).toBe(320);

    panel.onResizeKey({ key: "ArrowLeft", shiftKey: false, preventDefault } as never);
    expect(panel.widthPx.value).toBe(304);

    panel.onResizeKey({ key: "Home", shiftKey: false, preventDefault } as never);
    expect(panel.widthPx.value).toBe(240);

    panel.resetWidth();
    expect(panel.widthPx.value).toBe(240);
    expect(panel.minWidth.value).toBe(200);
    expect(panel.maxWidth.value).toBe(400);
  });
});

describe("hueFromString", () => {
  it("稳定散列到 0-359", () => {
    expect(hueFromString("")).toBe(0);
    expect(hueFromString("dashboard")).toBe(hueFromString("dashboard"));
    expect(hueFromString("dashboard")).toBeGreaterThanOrEqual(0);
    expect(hueFromString("dashboard")).toBeLessThan(360);
    expect(hueFromString("a")).not.toBe(hueFromString("b"));
  });
});
