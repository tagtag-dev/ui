import { describe, expect, it } from "vite-plus/test";
import PageShell from "../../components/ui/PageShell.vue";
import { mountComponent, settle } from "../helpers/mount";

describe("PageShell", () => {
  it("渲染标题与描述", async () => {
    const wrapper = mountComponent(PageShell, {
      props: { title: "用户管理", description: "管理所有用户" },
    });
    await settle();

    expect(wrapper.text()).toContain("用户管理");
    expect(wrapper.text()).toContain("管理所有用户");
  });

  it("提供 actions 插槽时渲染操作区", async () => {
    const wrapper = mountComponent(PageShell, {
      props: { title: "页面" },
      slots: { actions: "<button type='button'>新建</button>" },
    });
    await settle();

    expect(wrapper.text()).toContain("新建");
  });

  it("meta 插槽渲染在标题行", async () => {
    const wrapper = mountComponent(PageShell, {
      props: { title: "页面" },
      slots: { meta: "<span>附加信息</span>" },
    });
    await settle();

    expect(wrapper.text()).toContain("附加信息");
  });

  it("页签切换抛出 update:tab", async () => {
    const wrapper = mountComponent(PageShell, {
      props: {
        title: "页面",
        tabs: [
          { key: "a", label: "概览" },
          { key: "b", label: "设置" },
        ],
        tab: "a",
      },
    });
    await settle();

    const tab = wrapper.findAll('[role="tab"]').find((item) => item.text() === "设置");
    await tab?.trigger("click");

    expect(wrapper.emitted("update:tab")).toEqual([["b"]]);
  });

  it("class 合并到根节点", async () => {
    const wrapper = mountComponent(PageShell, {
      props: { title: "页面", class: "page-extra" },
    });
    await settle();

    expect(wrapper.find('[data-slot="root"]').classes()).toContain("page-extra");
  });
});
