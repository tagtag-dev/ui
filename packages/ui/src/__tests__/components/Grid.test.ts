import { describe, expect, it } from "vite-plus/test";
import Grid from "../../components/layout/Grid.vue";
import { mountComponent } from "../helpers/mount";

describe("Grid", () => {
  it("默认渲染单列栅格与默认间距", () => {
    const wrapper = mountComponent(Grid);

    expect(wrapper.classes()).toContain("grid");
    expect(wrapper.classes()).toContain("grid-cols-1");
    expect(wrapper.classes()).toContain("gap-4");
    expect(wrapper.classes()).toContain("items-stretch");
  });

  it("按断点覆盖列数并映射间距", () => {
    const wrapper = mountComponent(Grid, {
      props: { columns: 3, sm: 2, md: 4, lg: 6, gap: 6, colGap: 2, rowGap: 8 },
    });

    expect(wrapper.classes()).toContain("grid-cols-3");
    expect(wrapper.classes()).toContain("sm:grid-cols-2");
    expect(wrapper.classes()).toContain("md:grid-cols-4");
    expect(wrapper.classes()).toContain("lg:grid-cols-6");
    expect(wrapper.classes()).toContain("gap-6");
    expect(wrapper.classes()).toContain("gap-x-2");
    expect(wrapper.classes()).toContain("gap-y-8");
  });

  it("对齐档位映射为交叉轴类名", () => {
    expect(mountComponent(Grid, { props: { align: "center" } }).classes()).toContain(
      "items-center",
    );
    expect(mountComponent(Grid, { props: { align: "end" } }).classes()).toContain("items-end");
    expect(mountComponent(Grid, { props: { align: "start" } }).classes()).toContain("items-start");
  });

  it("as 切换渲染标签", () => {
    const wrapper = mountComponent(Grid, { props: { as: "section" } });

    expect(wrapper.element.tagName).toBe("SECTION");
  });

  it("ui 与 class 合并到根节点", () => {
    const wrapper = mountComponent(Grid, {
      props: { ui: { root: "custom-grid" }, class: "extra-grid" },
    });

    expect(wrapper.classes()).toContain("custom-grid");
    expect(wrapper.classes()).toContain("extra-grid");
  });
});
