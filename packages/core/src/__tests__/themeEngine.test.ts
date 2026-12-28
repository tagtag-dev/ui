import { describe, expect, it } from "vite-plus/test";
import { buildThemeCss } from "../theme/engine";
import {
  STATUS_PALETTES,
  contrastRatio,
  createPaletteFromSeed,
  resolveContrastShade,
  resolvePalette,
} from "../theme/palettes";

const base = {
  preset: "neutral",
  primary: "indigo",
  neutral: "slate",
  radius: 0.375,
};

describe("buildThemeCss", () => {
  it("未分层普通选择器即可压过 Nuxt UI 的 @layer theme 注入，且不给宿主堆特异性", () => {
    const css = buildThemeCss(base);
    expect(css).toContain(":root, :host {");
    expect(css).toContain("\n.light {");
    expect(css).toContain("\n.dark {");
    expect(css).not.toContain(":root:root");
    expect(css).not.toContain(".light.light");
  });

  it("输出主色色阶与圆角", () => {
    const css = buildThemeCss(base);
    expect(css).toContain("--ui-radius: 0.375rem;");
    expect(css).toContain("--ui-color-primary-500:");
    expect(css).toContain("--ui-color-neutral-500:");
  });

  it("纯黑主色走 black/white 而非色阶", () => {
    const css = buildThemeCss({ ...base, primary: "black" });
    expect(css).toContain("--ui-primary: black;");
    expect(css).toContain("--ui-primary: white;");
  });

  it("主色档位按对比度自动选择，浅色系与自定义品牌色也不例外", () => {
    // fuchsia 600 上白字只有 4.46:1，必须退到 700
    const fuchsia = buildThemeCss({ ...base, primary: "fuchsia" });
    expect(fuchsia).toContain("--ui-primary: var(--ui-color-primary-700);");

    const custom = buildThemeCss({ ...base, primary: "#ffe066" });
    const lightShade = /--ui-primary: var\(--ui-color-primary-(\d+)\);/.exec(custom)?.[1];
    expect(lightShade).toBeTruthy();
    const seedPalette = createPaletteFromSeed("#ffe066");
    expect(contrastRatio(seedPalette[Number(lightShade)], "#fafafa")).toBeGreaterThanOrEqual(4.5);
  });

  it("输出状态色阶与按对比度选出的状态语义值", () => {
    const css = buildThemeCss(base);
    expect(css.length).toBeLessThan(20_000);
    for (const [role, name] of Object.entries(STATUS_PALETTES)) {
      const palette = resolvePalette(name)!;
      expect(css).toContain(`--ui-color-${role}-500:`);
      expect(css).toContain(
        `--ui-${role}: var(--ui-color-${role}-${resolveContrastShade(palette, "light")});`,
      );
      expect(css).toContain(
        `--ui-${role}: var(--ui-color-${role}-${resolveContrastShade(palette, "dark")});`,
      );
    }
  });
});
