import { describe, expect, it } from "vite-plus/test";
import BrandMark from "../../components/BrandMark.vue";
import { mountComponent } from "../helpers/mount";

describe("BrandMark", () => {
  it("渲染内联吉祥物 SVG 并交由主题令牌着色", () => {
    const wrapper = mountComponent(BrandMark);

    expect(wrapper.element.tagName).toBe("SPAN");
    expect(wrapper.classes()).toContain("inline-block");
    expect(wrapper.classes()).toContain("shrink-0");

    const svg = wrapper.find("svg");
    expect(svg.exists()).toBe(true);
    expect(svg.attributes("aria-hidden")).toBe("true");
    expect(svg.attributes("focusable")).toBe("false");

    const style = wrapper.attributes("style") ?? "";
    expect(style).toContain("--tagtag-mascot-ink");
    expect(style).toContain("--tagtag-mascot-tint");
    expect(style).toContain("--tagtag-mascot-blush");
  });

  it("不渲染可读文本，适合作为装饰性品牌标记", () => {
    const wrapper = mountComponent(BrandMark);

    expect(wrapper.text()).toBe("");
  });
});
