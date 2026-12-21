import { describe, expect, it } from "vite-plus/test";
import { easeOutExpo, formatNumber, interpolate } from "../components/data/format";

describe("数字格式化", () => {
  it("按精度输出并插入千分位", () => {
    expect(formatNumber(1234567.891, 2)).toBe("1,234,567.89");
    expect(formatNumber(1234.5, 0)).toBe("1,235");
  });

  it("支持自定义分隔符", () => {
    expect(formatNumber(1234567, 0, " ")).toBe("1 234 567");
    expect(formatNumber(1234, 0, ".")).toBe("1.234");
  });

  it("保留负号并处理非法值", () => {
    expect(formatNumber(-1234, 0)).toBe("-1,234");
    expect(formatNumber(Number.NaN)).toBe("");
  });

  it("非法精度不抛错", () => {
    expect(() => formatNumber(1.5, Number.POSITIVE_INFINITY)).not.toThrow();
    expect(formatNumber(1.5, Number.NaN)).toBe("2");
    expect(formatNumber(1.5, -1)).toBe("2");
    expect(formatNumber(1.5, 999)).toBe(`1.${"5".padEnd(100, "0")}`);
  });
});

describe("数字缓动", () => {
  it("easeOutExpo 两端锚定且单调递增", () => {
    expect(easeOutExpo(0)).toBe(0);
    expect(easeOutExpo(1)).toBe(1);
    expect(easeOutExpo(0.5)).toBeGreaterThan(0.9);
    expect(easeOutExpo(0.5)).toBeLessThan(easeOutExpo(0.8));
  });

  it("interpolate 线性插值", () => {
    expect(interpolate(0, 100, 0.5)).toBe(50);
    expect(interpolate(10, 30, 0)).toBe(10);
    expect(interpolate(10, 30, 1)).toBe(30);
  });
});
