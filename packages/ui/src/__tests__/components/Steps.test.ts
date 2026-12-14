import { describe, expect, it } from "vite-plus/test";
import UStepper from "@nuxt/ui/components/Stepper.vue";
import Steps from "../../components/data/Steps.vue";
import { mountComponent, settle } from "../helpers/mount";

const items = [
  { title: "填写", value: "a" },
  { title: "审核", value: "b" },
];

describe("Steps", () => {
  it("渲染步骤标题与序号", async () => {
    const wrapper = mountComponent(Steps, { props: { items } });
    await settle();

    expect(wrapper.text()).toContain("填写");
    expect(wrapper.text()).toContain("审核");
    expect(wrapper.findAll('[data-slot="trigger"]')).toHaveLength(2);
  });

  it("orientation / linear / disabled 透传给步骤条", async () => {
    const wrapper = mountComponent(Steps, {
      props: { items, orientation: "vertical", linear: false, disabled: true },
    });
    await settle();

    expect(wrapper.attributes("data-orientation")).toBe("vertical");
    expect(wrapper.attributes("data-linear")).toBeUndefined();

    const stepper = wrapper.findComponent(UStepper);
    expect(stepper.props()).toMatchObject({ disabled: true, linear: false });
  });

  it("转发 next 与 prev 事件", async () => {
    const wrapper = mountComponent(Steps, { props: { items } });
    await settle();

    const stepper = wrapper.findComponent(UStepper);
    stepper.vm.$emit("next", items[1]);
    stepper.vm.$emit("prev", items[0]);
    await settle();

    expect(wrapper.emitted("next")).toEqual([[items[1]]]);
    expect(wrapper.emitted("prev")).toEqual([[items[0]]]);
  });

  it("title 插槽覆盖步骤标题", async () => {
    const wrapper = mountComponent(Steps, {
      props: { items },
      slots: { title: '<span class="step-title">自定义步骤</span>' },
    });
    await settle();

    expect(wrapper.findAll(".step-title")).toHaveLength(2);
  });
});
