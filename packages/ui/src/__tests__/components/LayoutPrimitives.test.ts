import { describe, expect, it } from "vite-plus/test";
import AspectRatio from "../../components/layout/AspectRatio.vue";
import Center from "../../components/layout/Center.vue";
import { mountComponent } from "../helpers/mount";

describe("Center", () => {
  it("默认双向居中并渲染插槽", () => {
    const wrapper = mountComponent(Center, { slots: { default: "<span>内容</span>" } });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(["flex", "items-center", "justify-center"]),
    );
    expect(wrapper.text()).toBe("内容");
  });

  it("按轴向只居中指定方向", () => {
    const horizontal = mountComponent(Center, { props: { axis: "horizontal" } });
    expect(horizontal.classes()).toContain("justify-center");
    expect(horizontal.classes()).not.toContain("items-center");

    const vertical = mountComponent(Center, { props: { axis: "vertical" } });
    expect(vertical.classes()).toContain("items-center");
    expect(vertical.classes()).not.toContain("justify-center");
  });

  it("支持 inline、minHeight 与自定义标签", () => {
    const wrapper = mountComponent(Center, {
      props: { inline: true, minHeight: "12rem", as: "section" },
    });
    expect(wrapper.element.tagName).toBe("SECTION");
    expect(wrapper.classes()).toContain("inline-flex");
    expect(wrapper.attributes("style")).toContain("min-height: 12rem");
  });
});

describe("AspectRatio", () => {
  it("按比例设置 aspect-ratio 样式", () => {
    const wrapper = mountComponent(AspectRatio, {
      props: { ratio: 4 / 3 },
      slots: { default: '<img alt="封面" />' },
    });
    expect(wrapper.attributes("style")).toContain("aspect-ratio: 1.3333");
    expect(wrapper.find("img").exists()).toBe(true);
  });

  it("非法比例回退到 16:9", () => {
    const zero = mountComponent(AspectRatio, { props: { ratio: 0 } });
    expect(zero.attributes("style")).toContain("aspect-ratio: 1.7777");
    const invalid = mountComponent(AspectRatio, { props: { ratio: Number.NaN } });
    expect(invalid.attributes("style")).toContain("aspect-ratio: 1.7777");
  });

  it("支持自定义渲染标签", () => {
    const wrapper = mountComponent(AspectRatio, { props: { as: "figure", ratio: 1 } });
    expect(wrapper.element.tagName).toBe("FIGURE");
    expect(wrapper.attributes("style")).toContain("aspect-ratio: 1");
  });
});
