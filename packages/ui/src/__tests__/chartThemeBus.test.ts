import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { chartThemeVersion, subscribeChartTheme } from "../components/chart/theme-bus";

/** 图表主题总线：多个实例共享一个 DOM 观察者，版本号驱动重算。 */
describe("chartThemeVersion", () => {
  afterEach(() => {
    vi.useRealTimers();
    document.documentElement.className = "";
  });

  it("文档主题变化后递增版本", async () => {
    vi.useFakeTimers();
    const before = chartThemeVersion.value;
    const off = subscribeChartTheme();
    document.documentElement.classList.add("dark");
    await vi.advanceTimersByTimeAsync(32);
    expect(chartThemeVersion.value).toBeGreaterThan(before);
    off();
  });

  it("取消订阅后不再响应主题变化", async () => {
    vi.useFakeTimers();
    const off = subscribeChartTheme();
    off();
    const before = chartThemeVersion.value;
    document.documentElement.classList.add("dark");
    await vi.advanceTimersByTimeAsync(32);
    expect(chartThemeVersion.value).toBe(before);
  });

  it("取消订阅可重复调用", () => {
    const off = subscribeChartTheme();
    off();
    expect(() => off()).not.toThrow();
  });
});
