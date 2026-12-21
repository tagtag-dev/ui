import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { mount } from "@vue/test-utils";
import { defineComponent } from "vue";
import { useTabScroller } from "../components/tabs/useTabScroller";

function mountScroller() {
  let scroller!: ReturnType<typeof useTabScroller>;
  const wrapper = mount(
    defineComponent({
      setup() {
        scroller = useTabScroller();
        return () => null;
      },
    }),
  );
  const el = document.createElement("div");
  Object.defineProperty(el, "clientWidth", { configurable: true, value: 400 });
  scroller.scrollerEl.value = el;
  return { scroller, el, wrapper };
}

describe("useTabScroller", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("卸载时宿主缺少 cancelAnimationFrame 不抛错", () => {
    let trigger: (() => void) | undefined;
    class FakeResizeObserver {
      constructor(callback: () => void) {
        trigger = callback;
      }
      observe(): void {}
      disconnect(): void {}
    }
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    vi.stubGlobal("requestAnimationFrame", () => 7);
    vi.stubGlobal("cancelAnimationFrame", undefined);

    const wrapper = mount(
      defineComponent({
        setup() {
          const scroller = useTabScroller();
          const el = document.createElement("div");
          scroller.scrollerEl.value = el;
          return () => null;
        },
      }),
    );
    trigger?.();

    expect(() => wrapper.unmount()).not.toThrow();
  });

  it("scrollByStep 在宿主缺少 scrollBy 时安全跳过", () => {
    const { scroller, el, wrapper } = mountScroller();
    Object.defineProperty(el, "scrollBy", { configurable: true, value: undefined });

    expect(() => scroller.scrollByStep(1)).not.toThrow();
    wrapper.unmount();
  });

  it("scrollByStep 按可视宽度步进", () => {
    const { scroller, el, wrapper } = mountScroller();
    const scrollBy = vi.fn();
    Object.defineProperty(el, "scrollBy", { configurable: true, value: scrollBy });

    scroller.scrollByStep(-1);

    expect(scrollBy).toHaveBeenCalledWith({ left: -280, behavior: "smooth" });
    wrapper.unmount();
  });

  it("revealActive 在宿主缺少 scrollIntoView 时安全跳过", () => {
    const { scroller, el, wrapper } = mountScroller();
    const target = document.createElement("button");
    target.setAttribute("aria-current", "page");
    Object.defineProperty(target, "scrollIntoView", { configurable: true, value: undefined });
    el.appendChild(target);

    expect(() => scroller.revealActive()).not.toThrow();
    wrapper.unmount();
  });

  it("revealActive 滚动到当前活动标签", () => {
    const { scroller, el, wrapper } = mountScroller();
    const target = document.createElement("button");
    target.setAttribute("aria-current", "page");
    const scrollIntoView = vi.fn();
    Object.defineProperty(target, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });
    el.appendChild(target);

    scroller.revealActive();

    expect(scrollIntoView).toHaveBeenCalledWith({
      block: "nearest",
      inline: "nearest",
      behavior: "smooth",
    });
    wrapper.unmount();
  });

  it("无活动标签时 revealActive 不抛错", () => {
    const { scroller, wrapper } = mountScroller();

    expect(() => scroller.revealActive()).not.toThrow();
    wrapper.unmount();
  });
});
