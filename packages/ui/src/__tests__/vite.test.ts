import { describe, expect, it, vi } from "vite-plus/test";
import { TAGTAG_OPTIMIZE_DEPS_EXCLUDE, tagtagOptimizeDeps } from "../vite-optimize-deps";
import ui from "../vite";

const mocks = vi.hoisted(() => {
  const calls: Array<Record<string, unknown>> = [];
  return {
    calls,
    nuxtUi: vi.fn((options: Record<string, unknown>) => {
      calls.push(options);
      return [{ name: "nuxt-ui:mock" }];
    }),
  };
});

vi.mock("@nuxt/ui/vite", () => ({ default: mocks.nuxtUi }));

function lastOptions(): Record<string, unknown> {
  const options = mocks.calls.at(-1);
  if (!options) throw new Error("nuxtUi was not called");
  return options;
}

describe("tagtagOptimizeDeps", () => {
  it("排除 @tagjs/* 预构建，避免 dev 下模块级状态出现双实例", () => {
    const plugin = tagtagOptimizeDeps();
    expect(plugin.name).toBe("tagtag:optimize-deps");
    expect(plugin.apply).toBe("serve");

    const config = (plugin.config as (config: object, env: object) => unknown)(
      {},
      { command: "serve", mode: "development", isSsrBuild: false, isPreview: false },
    );
    expect(config).toEqual({
      optimizeDeps: { exclude: ["@tagjs/ui", "@tagjs/core", "@tagjs/pro"] },
    });
    expect(TAGTAG_OPTIMIZE_DEPS_EXCLUDE).toEqual(["@tagjs/ui", "@tagjs/core", "@tagjs/pro"]);
  });
});

describe("ui", () => {
  it("组合优化预构建插件与 Nuxt UI，并关闭 colorMode", () => {
    mocks.calls.length = 0;
    const plugins = ui();

    expect(plugins.map((plugin) => plugin.name)).toEqual(["tagtag:optimize-deps", "nuxt-ui:mock"]);
    expect(plugins[0]?.apply).toBe("serve");

    const options = lastOptions();
    expect(options.colorMode).toBe(false);
    expect(options.scanPackages).toEqual(["@tagjs/ui", "@tagjs/core"]);
    expect(options.themeBoot).toBeUndefined();
  });

  it("把 Tag* 解析器并入宿主 components.resolvers，并去重 scanPackages", () => {
    mocks.calls.length = 0;
    const custom = (name: string) =>
      name === "Custom" ? { name: "Custom", from: "./custom" } : undefined;

    ui({
      tagtagPrefix: "Tt",
      components: { resolvers: [custom] },
      scanPackages: ["custom", "@tagjs/ui"],
    });

    const options = lastOptions();
    const components = options.components as {
      resolvers: Array<(name: string) => { name: string; from: string } | undefined>;
    };
    expect(components.resolvers).toHaveLength(2);
    expect(components.resolvers[0]?.("Custom")).toEqual({ name: "Custom", from: "./custom" });
    expect(components.resolvers[1]?.("TtTabsBar")).toEqual({
      name: "TabsBar",
      from: "@tagjs/ui",
    });
    expect(options.scanPackages).toEqual(["@tagjs/ui", "@tagjs/core", "custom"]);
  });

  it("宿主同名配置优先：可开启 colorMode 或关闭组件自动导入", () => {
    mocks.calls.length = 0;
    ui({ colorMode: true, tagtagComponents: false });

    const options = lastOptions();
    expect(options.colorMode).toBe(true);
    expect(options.components).toBeUndefined();
  });

  it("宿主 ui 主题覆盖合并进默认主题", () => {
    mocks.calls.length = 0;
    ui({ ui: { button: { slots: { base: "host-base" } } } });

    const uiOptions = lastOptions().ui as {
      button: { slots?: { base?: string }; compoundVariants?: unknown[] };
    };
    expect(uiOptions.button.slots?.base).toBe("host-base");
    expect(uiOptions.button.compoundVariants?.length).toBeGreaterThan(0);
  });

  it("themeBoot 默认不注入，传入选项时追加首屏主题插件", () => {
    mocks.calls.length = 0;
    expect(ui({ themeBoot: false }).map((plugin) => plugin.name)).not.toContain(
      "tagtag:theme-boot",
    );

    const plugins = ui({ themeBoot: { storagePrefix: "app" } });
    expect(plugins.map((plugin) => plugin.name)).toContain("tagtag:theme-boot");
    expect(lastOptions().themeBoot).toBeUndefined();
  });
});
