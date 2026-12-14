import { describe, expect, it } from "vite-plus/test";
import Progress from "../../components/data/Progress.vue";
import { mountComponent } from "../helpers/mount";

describe("Progress", () => {
  it("默认按百分比展示数值", () => {
    const wrapper = mountComponent(Progress, { props: { modelValue: 40 } });

    expect(wrapper.text()).toContain("40%");
  });

  it("max 参与换算并夹取到 0-100", () => {
    const wrapper = mountComponent(Progress, {
      props: { modelValue: 50, max: 200 },
    });
    expect(wrapper.text()).toContain("25%");

    const over = mountComponent(Progress, {
      props: { modelValue: 500, max: 100 },
    });
    expect(over.text()).toContain("100%");
  });

  it("label 与自定义 format 同时展示", () => {
    const wrapper = mountComponent(Progress, {
      props: {
        modelValue: 3,
        max: 10,
        label: "已完成",
        format: (percent: number) => `${Math.round(percent)} / 100`,
      },
    });

    expect(wrapper.text()).toContain("已完成");
    expect(wrapper.text()).toContain("30 / 100");
  });

  it("showValue=false 且无 label 时隐藏状态区", () => {
    const wrapper = mountComponent(Progress, {
      props: { modelValue: 40, showValue: false },
    });

    expect(wrapper.text()).not.toContain("40%");
  });
});
