import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import Affix from "../../components/layout/Affix.vue";
import { mountComponent, settle } from "../helpers/mount";

const originalInnerHeight = window.innerHeight;

let rootRect: Partial<DOMRect>;
let container: HTMLElement | null;
let containerRect: Partial<DOMRect>;

beforeEach(() => {
  rootRect = { top: 80, left: 18, width: 320, height: 48 };
  container = null;
  containerRect = { top: 100, height: 300, left: 0, width: 500 };
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ) {
    if (container && this === container) return toRect(containerRect);
    if (this.getAttribute("data-slot") === "root") return toRect(rootRect);
    return toRect({ top: 100, left: 0, width: 200, height: 40 });
  });
});

afterEach(() => {
  Object.defineProperty(window, "innerHeight", {
    configurable: true,
    writable: true,
    value: originalInnerHeight,
  });
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

function setViewportHeight(height: number): void {
  Object.defineProperty(window, "innerHeight", {
    configurable: true,
    writable: true,
    value: height,
  });
}

function toRect(value: Partial<DOMRect>): DOMRect {
  const top = value.top ?? 0;
  const left = value.left ?? 0;
  const width = value.width ?? 200;
  const height = value.height ?? 40;
  const bottom = value.bottom ?? top + height;
  const right = value.right ?? left + width;
  return {
    top,
    left,
    width,
    height,
    bottom,
    right,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect;
}

function makeContainer(): HTMLElement {
  const element = document.createElement("div");
  element.id = "affix-container";
  document.body.appendChild(element);
  return element;
}

function findRoot(wrapper: ReturnType<typeof mountComponent>) {
  return wrapper.get('[data-slot="root"]');
}

function findContent(wrapper: ReturnType<typeof mountComponent>) {
  return wrapper.get('[data-slot="content"]').element as HTMLElement;
}

describe("Affix", () => {
  it("越过顶部偏移后固定并保留占位，滚回后恢复", async () => {
    setViewportHeight(600);
    const wrapper = mountComponent(Affix, {
      props: { offsetTop: 12 },
      slots: { default: '<div data-test="bar">筛选条</div>' },
    });
    await settle(1);

    expect(findRoot(wrapper).attributes("data-affixed")).toBe("false");
    expect(findContent(wrapper).style.position).toBe("");
    expect(wrapper.text()).toContain("筛选条");

    rootRect = { top: 4, left: 18, width: 320, height: 48 };
    window.dispatchEvent(new Event("scroll"));
    await nextTick();

    expect(findRoot(wrapper).attributes("data-affixed")).toBe("true");
    expect(findContent(wrapper).style.position).toBe("fixed");
    expect(findContent(wrapper).style.top).toBe("12px");
    expect(findContent(wrapper).style.left).toBe("18px");
    expect(findContent(wrapper).style.width).toBe("320px");
    expect(findContent(wrapper).style.zIndex).toBe("20");
    expect(findRoot(wrapper).attributes("style")).toContain("height: 48px");
    expect(wrapper.emitted("change")).toEqual([[true]]);

    rootRect = { top: 120, left: 18, width: 320, height: 48 };
    window.dispatchEvent(new Event("scroll"));
    await nextTick();

    expect(findRoot(wrapper).attributes("data-affixed")).toBe("false");
    expect(findContent(wrapper).style.position).toBe("");
    expect(findRoot(wrapper).attributes("style") ?? "").not.toContain("height");
    expect(wrapper.emitted("change")).toEqual([[true], [false]]);
  });

  it("offsetBottom 单独设置时吸附到底部", async () => {
    setViewportHeight(500);
    rootRect = { top: 200, left: 10, width: 280, height: 50, bottom: 250 };
    const wrapper = mountComponent(Affix, {
      props: { offsetBottom: 16, zIndex: 30 },
    });
    await settle(1);
    expect(findRoot(wrapper).attributes("data-affixed")).toBe("false");

    rootRect = { top: 480, left: 10, width: 280, height: 50, bottom: 530 };
    window.dispatchEvent(new Event("scroll"));
    await nextTick();

    expect(findContent(wrapper).style.position).toBe("fixed");
    expect(findContent(wrapper).style.bottom).toBe("16px");
    expect(findContent(wrapper).style.top).toBe("");
    expect(findContent(wrapper).style.zIndex).toBe("30");
  });

  it("同时设置 offsetTop 与 offsetBottom 时顶部优先", async () => {
    setViewportHeight(400);
    rootRect = { top: 4, left: 0, width: 200, height: 40, bottom: 500 };
    const wrapper = mountComponent(Affix, {
      props: { offsetTop: 8, offsetBottom: 16 },
    });
    await settle(1);
    window.dispatchEvent(new Event("scroll"));
    await nextTick();

    expect(findContent(wrapper).style.top).toBe("8px");
    expect(findContent(wrapper).style.bottom).toBe("");
  });

  it("监听局部滚动容器，并支持选择器与目标切换", async () => {
    setViewportHeight(800);
    container = makeContainer();
    rootRect = { top: 150, left: 5, width: 240, height: 36 };
    const wrapper = mountComponent(Affix, {
      props: { target: container, offsetTop: 20 },
    });
    await settle(1);
    expect(findRoot(wrapper).attributes("data-affixed")).toBe("false");

    window.dispatchEvent(new Event("scroll"));
    await nextTick();
    expect(findRoot(wrapper).attributes("data-affixed")).toBe("false");

    rootRect = { top: 110, left: 5, width: 240, height: 36 };
    container.dispatchEvent(new Event("scroll"));
    await nextTick();
    expect(findRoot(wrapper).attributes("data-affixed")).toBe("true");

    // 选择器目标与切换后重新测量
    rootRect = { top: 200, left: 5, width: 240, height: 36 };
    await wrapper.setProps({ target: "#affix-container" });
    await nextTick();
    expect(findRoot(wrapper).attributes("data-affixed")).toBe("false");

    rootRect = { top: 90, left: 5, width: 240, height: 36 };
    await wrapper.setProps({ offsetTop: 40 });
    await nextTick();
    expect(findRoot(wrapper).attributes("data-affixed")).toBe("true");

    // 选择器缺失时回退窗口
    rootRect = { top: 0, left: 5, width: 240, height: 36 };
    await wrapper.setProps({ target: "#missing-affix-target", offsetTop: 10 });
    await nextTick();
    expect(findRoot(wrapper).attributes("data-affixed")).toBe("true");
  });

  it("disabled 禁用吸附，恢复后按当前位置重新计算", async () => {
    setViewportHeight(600);
    rootRect = { top: -40, left: 0, width: 200, height: 40 };
    const wrapper = mountComponent(Affix, {
      props: { offsetTop: 10, disabled: true },
    });
    await settle(1);
    window.dispatchEvent(new Event("scroll"));
    await nextTick();
    expect(findRoot(wrapper).attributes("data-affixed")).toBe("false");
    expect(wrapper.emitted("change")).toBeUndefined();

    await wrapper.setProps({ disabled: false });
    await nextTick();
    expect(findRoot(wrapper).attributes("data-affixed")).toBe("true");
    expect(wrapper.emitted("change")).toEqual([[true]]);
  });

  it("窗口 resize 重新测量，并支持 ui 覆盖与具名插槽状态", async () => {
    setViewportHeight(600);
    const wrapper = mountComponent(Affix, {
      props: {
        offsetTop: 0,
        ui: { root: "custom-root", content: "custom-content" },
        class: "extra-root",
      },
      slots: {
        default: `<template #default="{ affixed }">
          <span data-test="state">{{ affixed ? "affixed" : "static" }}</span>
        </template>`,
      },
    });
    await settle(1);
    expect(findRoot(wrapper).classes()).toEqual(
      expect.arrayContaining(["custom-root", "extra-root"]),
    );
    expect(findContent(wrapper).classList.contains("custom-content")).toBe(true);
    expect(wrapper.get('[data-test="state"]').text()).toBe("static");

    rootRect = { top: -10, left: 0, width: 180, height: 30 };
    window.dispatchEvent(new Event("resize"));
    await nextTick();
    expect(wrapper.get('[data-test="state"]').text()).toBe("affixed");
  });

  it("卸载时移除滚动与 resize 监听", () => {
    container = makeContainer();
    const removeContainer = vi.spyOn(container, "removeEventListener");
    const removeWindow = vi.spyOn(window, "removeEventListener");
    const wrapper = mountComponent(Affix, {
      props: { target: container, offsetTop: 0 },
    });

    wrapper.unmount();

    expect(removeContainer).toHaveBeenCalledWith("scroll", expect.any(Function));
    expect(removeWindow).toHaveBeenCalledWith("resize", expect.any(Function));
  });

  it("non-finite offsets and zIndex fall back to safe values", async () => {
    setViewportHeight(600);
    rootRect = { top: -10, left: 0, width: 200, height: 40 };
    const wrapper = mountComponent(Affix, {
      props: { offsetTop: Number.NaN, zIndex: Number.POSITIVE_INFINITY },
    });
    await settle(1);

    expect(findRoot(wrapper).attributes("data-affixed")).toBe("true");
    expect(findContent(wrapper).style.top).toBe("0px");
    expect(findContent(wrapper).style.zIndex).toBe("20");
  });

  it("非法选择器 target 不抛错并回退监听窗口", async () => {
    setViewportHeight(600);
    rootRect = { top: -10, left: 0, width: 200, height: 40 };
    const wrapper = mountComponent(Affix, {
      props: { target: "#123", offsetTop: 0 },
    });
    await settle(1);

    expect(findRoot(wrapper).attributes("data-affixed")).toBe("true");
    rootRect = { top: 100, left: 0, width: 200, height: 40 };
    window.dispatchEvent(new Event("scroll"));
    await nextTick();
    expect(findRoot(wrapper).attributes("data-affixed")).toBe("false");
  });
});
