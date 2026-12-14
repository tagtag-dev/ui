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
});
