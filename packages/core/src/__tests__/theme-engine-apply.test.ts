import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { applyTheme, installInlineGuard } from "../theme/engine";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("applyTheme", () => {
  it("复用已有 style 节点写入主题 CSS", () => {
    const styleEl = { id: "tagtag-theme", textContent: "" };
    const createElement = vi.fn();
    const appendChild = vi.fn();
    vi.stubGlobal("document", {
      getElementById: vi.fn(() => styleEl),
      createElement,
      head: { appendChild },
    });

    applyTheme({ preset: "neutral", primary: "red", neutral: "slate", radius: 0.375 });
    expect(styleEl.textContent).toContain("--ui-color-primary-500:");
    expect(styleEl.textContent).toContain("--ui-radius: 0.375rem;");
    expect(createElement).not.toHaveBeenCalled();
    expect(appendChild).not.toHaveBeenCalled();
  });

  it("缺少 style 节点时创建并挂到 head", () => {
    const styleEl = { id: "", textContent: "" };
    const appendChild = vi.fn();
    vi.stubGlobal("document", {
      getElementById: vi.fn(() => null),
      createElement: vi.fn(() => styleEl),
      head: { appendChild },
    });

    applyTheme({ preset: "neutral", primary: "black", neutral: "slate", radius: 0 });
    expect(styleEl.id).toBeTruthy();
    expect(styleEl.textContent).toContain("--ui-primary: black;");
    expect(appendChild).toHaveBeenCalledWith(styleEl);
  });

  it("无 document 时安全返回", () => {
    vi.stubGlobal("document", undefined);
    expect(() =>
      applyTheme({ preset: "neutral", primary: "red", neutral: "slate", radius: 0.375 }),
    ).not.toThrow();
  });
});

describe("installInlineGuard", () => {
  it("无 document 时安全返回", async () => {
    vi.resetModules();
    const { installInlineGuard: install } = await import("../theme/engine");
    vi.stubGlobal("document", undefined);

    expect(() => install()).not.toThrow();
  });

  it("缺少 MutationObserver 时仍清理外来内联变量", async () => {
    vi.resetModules();
    const { installInlineGuard: install } = await import("../theme/engine");
    const names = ["--ui-bg", "--ui-color-primary"];
    const removeProperty = vi.fn();
    vi.stubGlobal("MutationObserver", undefined);
    vi.stubGlobal("document", {
      documentElement: {
        style: {
          length: names.length,
          item: (index: number) => names[index],
          removeProperty,
        },
      },
    });

    expect(() => install()).not.toThrow();
    expect(removeProperty).toHaveBeenCalledWith("--ui-color-primary");
  });

  it("首屏只清理一次外来内联 --ui-color 变量，运行时宿主覆写不再被移除", () => {
    const names = ["--ui-bg", "--ui-color-primary", "--ui-bg"];
    const removeProperty = vi.fn();
    const style = {
      length: names.length,
      item: (index: number) => names[index],
      removeProperty,
    };
    const documentElement = { style };
    const observe = vi.fn();
    class FakeMutationObserver {
      observe(...args: unknown[]) {
        observe(...args);
      }
    }
    vi.stubGlobal("MutationObserver", FakeMutationObserver);
    vi.stubGlobal("document", { documentElement });

    installInlineGuard();
    expect(removeProperty).toHaveBeenCalledTimes(1);
    expect(removeProperty).toHaveBeenCalledWith("--ui-color-primary");
    // 不再监听后续 style 变更：宿主运行时写入的内联变量是正式覆写点
    expect(observe).not.toHaveBeenCalled();

    installInlineGuard();
    expect(removeProperty).toHaveBeenCalledTimes(1);
  });
});
