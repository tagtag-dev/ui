import { describe, expect, it } from "vite-plus/test";
import Stack from "../../components/layout/Stack.vue";
import { mountComponent } from "../helpers/mount";

describe("Stack", () => {
  it("默认纵向堆叠、间距 4、拉伸对齐", () => {
    const wrapper = mountComponent(Stack);

    expect(wrapper.classes()).toContain("flex");
    expect(wrapper.classes()).toContain("flex-col");
    expect(wrapper.classes()).toContain("gap-4");
    expect(wrapper.classes()).toContain("items-stretch");
    expect(wrapper.classes()).toContain("justify-start");
    expect(wrapper.classes()).toContain("flex-nowrap");
  });

  it("direction / align / justify / wrap / inline 组合映射", () => {
    const wrapper = mountComponent(Stack, {
      props: {
        direction: "horizontal",
        gap: 2,
        align: "center",
        justify: "between",
        wrap: true,
        inline: true,
      },
    });

    expect(wrapper.classes()).toContain("inline-flex");
    expect(wrapper.classes()).toContain("flex-row");
    expect(wrapper.classes()).toContain("gap-2");
    expect(wrapper.classes()).toContain("items-center");
    expect(wrapper.classes()).toContain("justify-between");
    expect(wrapper.classes()).toContain("flex-wrap");
  });

  it("baseline / around / evenly 档位映射", () => {
    const wrapper = mountComponent(Stack, {
      props: { align: "baseline", justify: "evenly" },
    });

    expect(wrapper.classes()).toContain("items-baseline");
    expect(wrapper.classes()).toContain("justify-evenly");
    expect(mountComponent(Stack, { props: { justify: "around" } }).classes()).toContain(
      "justify-around",
    );
  });

  it("as 切换标签并渲染默认插槽", () => {
    const wrapper = mountComponent(Stack, {
      props: { as: "ul" },
      slots: { default: () => "<li>条目</li>" },
    });

    expect(wrapper.element.tagName).toBe("UL");
    expect(wrapper.text()).toContain("条目");
  });
});
