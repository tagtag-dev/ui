import { describe, expect, it } from "vite-plus/test";
import { buildThemeCss } from "../theme/engine";

const base = {
  preset: "neutral",
  primary: "indigo",
  neutral: "slate",
  radius: 0.375,
};

describe("buildThemeCss", () => {
  it("使用提权选择器，稳定压过 Nuxt UI 的颜色注入", () => {
    const css = buildThemeCss(base);
    expect(css).toContain(":root:root, :host {");
    expect(css).toContain(".light.light {");
    expect(css).toContain(".dark.dark {");
    expect(css).not.toContain("\n.light {");
    expect(css).not.toContain("\n.dark {");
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
});
