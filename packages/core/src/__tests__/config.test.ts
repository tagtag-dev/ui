import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { resolveTagTagConfig } from "../config";

describe("resolveTagTagConfig", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("缺少 structuredClone 时仍返回独立配置副本", () => {
    vi.stubGlobal("structuredClone", undefined);

    const first = resolveTagTagConfig();
    const second = resolveTagTagConfig();
    first.sidebar.admin.defaultWidth = 300;
    first.colors.primary = "rose";

    expect(second.sidebar.admin.defaultWidth).toBe(248);
    expect(second.colors.primary).toBe("indigo");
  });

  it("补丁深度合并且不污染默认值", () => {
    const config = resolveTagTagConfig({
      colors: { primary: "emerald" },
      sidebar: { admin: { defaultWidth: 260 } } as never,
    });
    const defaults = resolveTagTagConfig();

    expect(config.colors.primary).toBe("emerald");
    expect(config.colors.neutral).toBe("slate");
    expect(config.sidebar.admin.defaultWidth).toBe(260);
    expect(config.sidebar.admin.minWidth).toBe(216);
    expect(defaults.colors.primary).toBe("indigo");
    expect(defaults.sidebar.admin.defaultWidth).toBe(248);
  });
});
