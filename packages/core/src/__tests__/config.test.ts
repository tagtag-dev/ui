import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { resolveTagTagConfig } from "../config";

describe("resolveTagTagConfig", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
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
