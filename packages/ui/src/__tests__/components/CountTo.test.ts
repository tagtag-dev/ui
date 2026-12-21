import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import CountTo from "../../components/data/CountTo.vue";
import { mountComponent } from "../helpers/mount";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CountTo", () => {
  it("animated=false 直接渲染格式化后的数值", () => {
    const wrapper = mountComponent(CountTo, {
      props: {
        value: 1234.5,
        animated: false,
        precision: 1,
        prefix: "¥",
        suffix: " 元",
      },
    });

    expect(wrapper.text()).toBe("¥1,234.5 元");
  });

  it("支持自定义千分位分隔符与负数", () => {
    const wrapper = mountComponent(CountTo, {
      props: { value: -9876543, animated: false, separator: " " },
    });

    expect(wrapper.text()).toBe("-9 876 543");
  });

  it("duration=0 时动画直接落到目标值", async () => {
    const wrapper = mountComponent(CountTo, {
      props: { value: 42, animated: true, duration: 0 },
    });
    await nextTick();

    expect(wrapper.text()).toBe("42");
  });

  it("首帧渲染目标值，挂载后才从起点开始动画", () => {
    const wrapper = mountComponent(CountTo, {
      props: { value: 500, from: 100, duration: 1200 },
    });

    expect(wrapper.text()).toBe("500");
  });

  it("value 变更后更新文案", async () => {
    const wrapper = mountComponent(CountTo, {
      props: { value: 100, animated: false },
    });
    expect(wrapper.text()).toBe("100");

    await wrapper.setProps({ value: 256 });
    expect(wrapper.text()).toBe("256");
  });

  it("duration 非有限时回退默认时长而不是永远不结束", async () => {
    let frameCallback: FrameRequestCallback | undefined;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      frameCallback = callback;
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", () => {});

    const wrapper = mountComponent(CountTo, {
      props: { value: 42, animated: true, duration: Number.POSITIVE_INFINITY },
    });
    await nextTick();
    expect(wrapper.text()).toBe("0");
    expect(frameCallback).toBeTypeOf("function");

    frameCallback?.(performance.now() + 5000);
    await nextTick();
    expect(wrapper.text()).toBe("42");
  });
});
