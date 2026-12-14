import { describe, expect, it } from "vite-plus/test";
import Alert from "../../components/feedback/Alert.vue";
import { mountComponent } from "../helpers/mount";

describe("Alert", () => {
  it("渲染标题、描述与默认信息图标", () => {
    const wrapper = mountComponent(Alert, {
      props: { title: "提示", description: "这是一条说明" },
    });

    expect(wrapper.text()).toContain("提示");
    expect(wrapper.text()).toContain("这是一条说明");
    expect(wrapper.find('[data-slot="icon"]').exists()).toBe(true);
  });

  it("title / description 插槽优先于文案", () => {
    const wrapper = mountComponent(Alert, {
      props: { title: "文案标题", description: "文案描述" },
      slots: { title: "<strong>插槽标题</strong>", description: "<em>插槽描述</em>" },
    });

    expect(wrapper.text()).toContain("插槽标题");
    expect(wrapper.text()).toContain("插槽描述");
    expect(wrapper.text()).not.toContain("文案标题");
  });

  it("showIcon=false 时不渲染图标", () => {
    const wrapper = mountComponent(Alert, {
      props: { title: "无图标", showIcon: false },
    });

    expect(wrapper.find('[data-slot="icon"]').exists()).toBe(false);
  });

  it("closable 时点击关闭按钮抛出 close 并移除自身", async () => {
    const wrapper = mountComponent(Alert, {
      props: { title: "可关闭", closable: true },
    });

    const close = wrapper.find('[data-slot="close"]');
    expect(close.exists()).toBe(true);
    await close.trigger("click");

    expect(wrapper.emitted("close")).toHaveLength(1);
    expect(wrapper.find('[data-slot="root"]').exists()).toBe(false);
  });
});
