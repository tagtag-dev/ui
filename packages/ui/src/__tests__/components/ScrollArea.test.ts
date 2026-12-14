import { describe, expect, it } from "vite-plus/test";
import ScrollArea from "../../components/layout/ScrollArea.vue";
import { mountComponent } from "../helpers/mount";

describe("ScrollArea", () => {
  it("默认纵向滚动并使用细滚动条", () => {
    const wrapper = mountComponent(ScrollArea, {
      slots: { default: "<p>内容</p>" },
    });

    const root = wrapper.find('[data-slot="root"]');
    expect(root.classes()).toContain("overflow-y-auto");
    expect(root.classes()).toContain("overflow-x-hidden");
    expect(root.html()).toContain("scrollbar-width:thin");
    expect(wrapper.find('[data-slot="viewport"]').text()).toContain("内容");
  });

  it("horizontal 切换溢出方向与视口宽度策略", () => {
    const wrapper = mountComponent(ScrollArea, { props: { direction: "horizontal" } });

    const root = wrapper.find('[data-slot="root"]');
    expect(root.classes()).toContain("overflow-x-auto");
    expect(root.classes()).toContain("overflow-y-hidden");
    expect(wrapper.find('[data-slot="viewport"]').classes()).toContain("w-max");
  });

  it("最大尺寸写入内联样式，scrollbar=hidden 隐藏滚动条", () => {
    const wrapper = mountComponent(ScrollArea, {
      props: { scrollbar: "hidden", maxHeight: "20rem", maxWidth: "30rem" },
    });

    const root = wrapper.find('[data-slot="root"]');
    expect(root.attributes("style")).toContain("max-height: 20rem");
    expect(root.attributes("style")).toContain("max-width: 30rem");
    expect(root.html()).toContain("scrollbar-width:none");
  });
});
