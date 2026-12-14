import { describe, expect, it } from "vite-plus/test";
import { resolveDark } from "../theme/options";

describe("resolveDark", () => {
  it("显式暗色恒为暗，与系统偏好无关", () => {
    expect(resolveDark("dark", false)).toBe(true);
    expect(resolveDark("dark", true)).toBe(true);
  });

  it("显式亮色恒为亮，与系统偏好无关", () => {
    expect(resolveDark("light", false)).toBe(false);
    expect(resolveDark("light", true)).toBe(false);
  });

  it("system 跟随系统偏好", () => {
    expect(resolveDark("system", true)).toBe(true);
    expect(resolveDark("system", false)).toBe(false);
  });
});
