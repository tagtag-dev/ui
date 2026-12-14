import { describe, expect, it } from "vite-plus/test";
import KeyValueGrid from "../../components/ui/KeyValueGrid.vue";
import { mountComponent } from "../helpers/mount";

describe("KeyValueGrid", () => {
  it("渲染字段标签与值", () => {
    const wrapper = mountComponent(KeyValueGrid, {
      props: {
        items: [
          { label: "姓名", value: "林知远" },
          { label: "角色", value: "管理员" },
        ],
      },
    });

    const labels = wrapper.findAll('[data-slot="label"]');
    expect(labels.map((node) => node.text())).toEqual(["姓名", "角色"]);
    expect(wrapper.text()).toContain("林知远");
    expect(wrapper.text()).toContain("管理员");
  });

  it("mono 项使用等宽字体", () => {
    const wrapper = mountComponent(KeyValueGrid, {
      props: { items: [{ label: "令牌", value: "abc-123", mono: true }] },
    });

    expect(wrapper.find('[data-slot="value"] span').classes()).toContain("font-mono");
  });

  it("span 项按 columns 跨满整行", () => {
    const wrapper = mountComponent(KeyValueGrid, {
      props: {
        columns: 3,
        items: [
          { label: "备注", value: "跨列内容", span: true },
          { label: "状态", value: "启用" },
        ],
      },
    });

    const items = wrapper.findAll('[data-slot="item"]');
    expect(items[0]?.classes().join(" ")).toContain("col-span-3");
    expect(items[1]?.classes().join(" ")).not.toContain("col-span");
  });

  it("具名插槽按字段标签接管值渲染", () => {
    const wrapper = mountComponent(KeyValueGrid, {
      props: { items: [{ label: "状态", value: "启用" }] },
      slots: { 状态: "<strong data-test='custom'>运行中</strong>" },
    });

    expect(wrapper.find('[data-test="custom"]').text()).toBe("运行中");
    expect(wrapper.text()).not.toContain("启用");
  });
});
