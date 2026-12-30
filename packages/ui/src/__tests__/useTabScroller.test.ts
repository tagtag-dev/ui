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

  it("scrollByStep 按可视宽度步进", () => {
    const { scroller, el, wrapper } = mountScroller();
    const scrollBy = vi.fn();
    Object.defineProperty(el, "scrollBy", { configurable: true, value: scrollBy });

    scroller.scrollByStep(-1);

    expect(scrollBy).toHaveBeenCalledWith({ left: -280, behavior: "smooth" });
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
