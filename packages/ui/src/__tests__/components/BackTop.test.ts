import { describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import BackTop from "../../components/layout/BackTop.vue";
import { mountComponent, settle } from "../helpers/mount";

function makeContainer(scrollTop = 0): HTMLElement {
  const element = document.createElement("div");
  Object.defineProperty(element, "scrollTop", {
    configurable: true,
    writable: true,
    value: scrollTop,
  });
  element.scrollTo = vi.fn() as unknown as typeof element.scrollTo;
  document.body.appendChild(element);
  return element;
}

describe("BackTop", () => {
  it("未超过阈值时不渲染按钮", async () => {
    const container = makeContainer(0);
    const wrapper = mountComponent(BackTop, {
      props: { target: container, threshold: 100 },
    });
    await settle(1);

    expect(wrapper.find('[data-slot="root"]').exists()).toBe(false);
  });

  it("滚动超过阈值后出现，点击回顶并调用容器 scrollTo", async () => {
    const container = makeContainer(0);
    const scrollTo = vi.fn();
    container.scrollTo = scrollTo as unknown as typeof container.scrollTo;
    const wrapper = mountComponent(BackTop, {
      props: { target: container, threshold: 100, label: "回到顶部" },
    });
    await settle(1);

    container.scrollTop = 240;
    container.dispatchEvent(new Event("scroll"));
    await nextTick();
    await settle(1);

    const button = wrapper.get("button");
    expect(button.attributes("aria-label")).toBe("回到顶部");

    await button.trigger("click");
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  it("容器缺少 scrollTo 时点击回顶不抛错", async () => {
    const container = makeContainer(240);
    container.scrollTo = undefined as unknown as typeof container.scrollTo;
    const wrapper = mountComponent(BackTop, {
      props: { target: container, threshold: 100 },
    });
    await settle(1);

    await expect(wrapper.get("button").trigger("click")).resolves.toBeUndefined();
  });

  it("target 变化后重新绑定滚动容器", async () => {
    const first = makeContainer(0);
    const second = makeContainer(300);
    const wrapper = mountComponent(BackTop, {
      props: { target: first, threshold: 100 },
    });
    await settle(1);
    expect(wrapper.find('[data-slot="root"]').exists()).toBe(false);

    await wrapper.setProps({ target: second });
    await nextTick();
    await settle(1);

    expect(wrapper.find('[data-slot="root"]').exists()).toBe(true);
  });

  it("卸载时移除滚动监听", () => {
    const container = makeContainer(0);
    const remove = vi.spyOn(container, "removeEventListener");
    const wrapper = mountComponent(BackTop, { props: { target: container } });

    wrapper.unmount();

    expect(remove).toHaveBeenCalledWith("scroll", expect.any(Function));
  });

  it("缺省监听窗口滚动，超过阈值后出现并调用 window.scrollTo", async () => {
    Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: 0 });
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const wrapper = mountComponent(BackTop, { props: { threshold: 50 } });
    await settle(1);
    expect(wrapper.find('[data-slot="root"]').exists()).toBe(false);

    window.scrollY = 120;
    window.dispatchEvent(new Event("scroll"));
    await nextTick();
    await settle(1);

    const button = wrapper.get("button");
    expect(button.attributes("aria-label")).toBe("回到顶部");
    await button.trigger("click");
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    scrollTo.mockRestore();
  });

  it("threshold 变化后按当前滚动位置立即刷新显隐", async () => {
    const container = makeContainer(150);
    const wrapper = mountComponent(BackTop, {
      props: { target: container, threshold: 100 },
    });
    await settle(1);
    expect(wrapper.find('[data-slot="root"]').exists()).toBe(true);

    await wrapper.setProps({ threshold: 300 });
    await nextTick();
    await settle(1);
    expect(wrapper.find('[data-slot="root"]').exists()).toBe(false);

    await wrapper.setProps({ threshold: 100 });
    await nextTick();
    await settle(1);
    expect(wrapper.find('[data-slot="root"]').exists()).toBe(true);
  });

  it("非法选择器与不合法阈值、层级回退安全值", async () => {
    Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: 300 });
    const wrapper = mountComponent(BackTop, {
      props: {
        target: "#123",
        threshold: Number.NaN,
        zIndex: Number.POSITIVE_INFINITY,
      },
    });
    await settle(1);
    const root = wrapper.find('[data-slot="root"]');
    expect(root.exists()).toBe(true);
    expect((root.element as HTMLElement).style.zIndex).toBe("40");
    wrapper.unmount();
  });

  it("支持 CSS 选择器目标，选择器缺失时回退到窗口", async () => {
    Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: 0 });
    const container = makeContainer(200);
    container.id = "backtop-selector-target";
    const wrapper = mountComponent(BackTop, {
      props: { target: "#backtop-selector-target", threshold: 100 },
    });
    await settle(1);
    expect(wrapper.find('[data-slot="root"]').exists()).toBe(true);

    await wrapper.setProps({ target: "#missing-backtop-target" });
    await nextTick();
    await settle(1);
    expect(wrapper.find('[data-slot="root"]').exists()).toBe(false);
  });
});
