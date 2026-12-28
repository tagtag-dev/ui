import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { useThemeStore } from "../theme/store";
import { DEFAULT_FONT_SIZE, DEFAULT_SIDEBAR } from "../theme/options";

const KEY = "tagtag:theme";

let storage: Map<string, string>;
let classList: { toggle: ReturnType<typeof vi.fn> };
let style: { setProperty: ReturnType<typeof vi.fn> };
let dataset: Record<string, string>;

function setup(options: { prefersDark?: boolean; stored?: string; matchMedia?: boolean } = {}) {
  storage = new Map();
  if (options.stored !== undefined) storage.set(KEY, options.stored);
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, String(value)),
    removeItem: (key: string) => storage.delete(key),
  });
  vi.stubGlobal("window", {
    ...(options.matchMedia === false
      ? {}
      : {
          matchMedia: () => ({
            matches: options.prefersDark ?? false,
            addEventListener: () => {},
            removeEventListener: () => {},
          }),
        }),
    addEventListener: () => {},
    removeEventListener: () => {},
  });
  classList = { toggle: vi.fn() };
  style = { setProperty: vi.fn() };
  dataset = { themeBoot: "1" };
  const styleEl = { id: "", textContent: "" };
  vi.stubGlobal("document", {
    getElementById: () => null,
    createElement: () => styleEl,
    head: { appendChild: () => {} },
    documentElement: {
      classList,
      style: { ...style, length: 0, item: () => "", removeProperty: () => {} },
      dataset,
    },
  });

  const pinia = createPinia();
  setActivePinia(pinia);
  return useThemeStore(pinia);
}

beforeEach(() => {});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useThemeStore · 应用主题", () => {
  it("初始化即应用默认主题并移除首屏兜底标记", () => {
    const store = setup();
    expect(store.settings.mode).toBe("system");
    expect(store.isDark).toBe(false);
    expect(store.resolvedMode).toBe("light");
    expect(classList.toggle).toHaveBeenCalledWith("dark", false);
    expect(classList.toggle).toHaveBeenCalledWith("light", true);
    expect(classList.toggle).toHaveBeenCalledWith("no-gradients", false);
    expect(style.setProperty).toHaveBeenCalledWith("--ui-font-scale", "1");
    expect(style.setProperty).toHaveBeenCalledWith("--ui-density", "1");
    expect("themeBoot" in dataset).toBe(false);
    expect("font" in dataset).toBe(false);
  });

  it("密度与字体族写入 html 并进入缓存", async () => {
    const store = setup();
    store.applyDensity("compact");
    store.applyFontFamily("serif");
    await nextTick();
    expect(store.settings.density).toBe("compact");
    expect(store.settings.fontFamily).toBe("serif");
    expect(style.setProperty).toHaveBeenCalledWith("--ui-density", "0.9");
    expect(dataset.font).toBe("serif");
    expect(JSON.parse(storage.get("tagtag:theme-boot") ?? "{}").fontFamily).toBe("serif");
    expect(JSON.parse(storage.get("tagtag:theme-boot") ?? "{}").density).toBe(0.9);

    store.applyFontFamily("sans");
    await nextTick();
    expect("font" in dataset).toBe(false);
    store.applyDensity("bogus" as never);
    expect(store.settings.density).toBe("default");
  });

  it("切换外观模式并写入存储", async () => {
    const store = setup();
    store.setMode("dark");
    await nextTick();
    expect(store.isDark).toBe(true);
    expect(store.resolvedMode).toBe("dark");
    expect(classList.toggle).toHaveBeenCalledWith("dark", true);
    expect(JSON.parse(storage.get(KEY) ?? "{}").mode).toBe("dark");

    store.toggleMode();
    await nextTick();
    expect(store.settings.mode).toBe("light");
    expect(store.isDark).toBe(false);
  });

  it("连续调用 toggleMode 连续翻转，不依赖渲染刷新", () => {
    const store = setup();
    store.toggleMode();
    expect(store.settings.mode).toBe("dark");
    store.toggleMode();
    expect(store.settings.mode).toBe("light");
  });

  it("跟随系统时读取 matchMedia 偏好", () => {
    const store = setup({ prefersDark: true });
    expect(store.isDark).toBe(true);
    expect(store.resolvedMode).toBe("dark");
  });

  it("宿主缺少 matchMedia 时回落亮色且不抛错", () => {
    const store = setup({ matchMedia: false });
    expect(store.isDark).toBe(false);
    expect(store.resolvedMode).toBe("light");
  });
});

describe("useThemeStore · 设置项", () => {
  it("套用预设并支持逐项微调", async () => {
    const store = setup();
    expect(store.currentPreset?.id).toBe("neutral");

    store.applyPreset("ocean");
    expect(store.settings.preset).toBe("ocean");
    expect(store.currentPreset?.id).toBe("ocean");
    expect(store.themedCustomized).toBe(false);
    expect(store.isCustomized).toBe(false);

    store.applyPrimary("red");
    expect(store.settings.primary).toBe("red");
    expect(store.themedCustomized).toBe(true);
    expect(store.isCustomized).toBe(true);

    store.applyNeutral("zinc");
    expect(store.settings.neutral).toBe("zinc");

    store.applyRadius(0.5);
    expect(store.settings.radius).toBe(0.5);
    store.applyRadius(0.3);
    expect(store.settings.radius).toBe(0.5);

    store.applyFontSize(16);
    expect(store.settings.fontSize).toBe(16);
    store.applyFontSize(99);
    expect(store.settings.fontSize).toBe(16);
    store.applyFontSize(10);
    expect(store.settings.fontSize).toBe(13);

    store.applySidebar("forest");
    await nextTick();
    expect(store.settings.sidebar).toBe("forest");
    expect(dataset.sidebarBg).toBe("forest");

    store.applyGradients(false);
    await nextTick();
    expect(store.settings.gradients).toBe(false);
    expect(classList.toggle).toHaveBeenCalledWith("no-gradients", true);
  });

  it("reset 恢复全部默认设置", async () => {
    const store = setup();
    store.setMode("dark");
    store.applyPrimary("red");
    store.applyFontSize(16);
    store.applySidebar("sea");
    store.applyGradients(false);
    await nextTick();

    store.reset();
    await nextTick();
    expect(store.settings.mode).toBe("system");
    expect(store.settings.fontSize).toBe(DEFAULT_FONT_SIZE);
    expect(store.settings.sidebar).toBe(DEFAULT_SIDEBAR);
    expect(store.settings.gradients).toBe(true);
    expect(store.isCustomized).toBe(false);
  });

  it("radiusText 输出可读文案", () => {
    const store = setup();
    expect(store.radiusText(0)).toBe("直角");
    expect(store.radiusText(0.375)).toBe("0.375rem 圆角");
  });

  it("读取已持久化的主题字段", () => {
    const store = setup({
      stored: JSON.stringify({
        mode: "dark",
        primary: "red",
        fontSize: 15,
        density: "compact",
        fontFamily: "mono",
        sidebar: "forest",
        gradients: false,
      }),
    });
    expect(store.settings.mode).toBe("dark");
    expect(store.settings.primary).toBe("red");
    expect(store.settings.fontSize).toBe(15);
    expect(store.settings.density).toBe("compact");
    expect(store.settings.fontFamily).toBe("mono");
    expect(store.settings.sidebar).toBe("forest");
    expect(store.settings.gradients).toBe(false);
  });

  it("损坏的存储回落到默认主题", () => {
    const store = setup({ stored: "{broken" });
    expect(store.settings.mode).toBe("system");
    expect(store.settings.primary).toBe("indigo");
  });
});
