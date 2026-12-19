import { describe, expect, it } from "vite-plus/test";
import StatStrip from "../../components/ui/StatStrip.vue";
import { mountComponent } from "../helpers/mount";

describe("StatStrip", () => {
  it("渲染带图标、语义色与提示的指标项", () => {
    const wrapper = mountComponent(StatStrip, {
      props: {
        items: [
          { label: "订单", value: 128, icon: "i-lucide-shopping-cart", tone: "primary" },
          { label: "营收", value: "¥ 8,600", tone: "success", hint: "较昨日 +12%" },
          { label: "异常", value: 3, icon: "i-lucide-triangle-alert", tone: "error" },
          { label: "默认", value: 0, icon: "i-lucide-box", tone: "default" },
          { label: "无色调", value: 1, icon: "i-lucide-box" },
        ],
      },
    });

    const text = wrapper.text();
    expect(text).toContain("订单");
    expect(text).toContain("128");
    expect(text).toContain("较昨日 +12%");
    expect(wrapper.find("svg").exists() || wrapper.find("[data-slot]").exists()).toBe(true);
  });

  it("loading 时以骨架占位并隐藏数值", () => {
    const wrapper = mountComponent(StatStrip, {
      props: { loading: true, items: [{ label: "加载中", value: 10, hint: "稍候" }] },
      attrs: { class: "custom-strip" },
    });

    expect(wrapper.text()).toContain("加载中");
    expect(wrapper.text()).not.toContain("10");
    expect(wrapper.html()).toContain("custom-strip");
  });
});
