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

  it("非有限数值与 max 回退到合法范围", () => {
    const nanValue = mountComponent(Progress, { props: { modelValue: Number.NaN } });
    expect(nanValue.text()).toContain("0%");

    const infinityValue = mountComponent(Progress, {
      props: { modelValue: Number.POSITIVE_INFINITY },
    });
    expect(infinityValue.text()).toContain("0%");

    const infinityMax = mountComponent(Progress, {
      props: { modelValue: 50, max: Number.POSITIVE_INFINITY },
    });
    expect(infinityMax.text()).toContain("50%");
  });
});
