import { describe, expect, it } from "vite-plus/test";
import PageHeader from "../../components/ui/PageHeader.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

describe("PageHeader", () => {
  it("默认渲染 h1 标题、说明与操作区", () => {
    const wrapper = mountComponent(PageHeader, {
      props: { title: "用户管理", description: "维护账号与角色" },
      slots: { actions: "<button>新建用户</button>" },
    });

    expect(wrapper.find("h1").text()).toContain("用户管理");
    expect(wrapper.text()).toContain("维护账号与角色");
    expect(wrapper.text()).toContain("新建用户");
  });

  it("level 可把标题降级为 h2 / h3", async () => {
    const wrapper = mountComponent(PageHeader, {
      props: { title: "嵌套标题", level: "h2" },
    });

    expect(wrapper.find("h2").text()).toContain("嵌套标题");
    expect(wrapper.find("h1").exists()).toBe(false);

    await wrapper.setProps({ level: "h3" });
    expect(wrapper.find("h3").text()).toContain("嵌套标题");
  });

  it("back 显示本地化返回按钮并抛出事件", async () => {
    const wrapper = mountComponent(PageHeader, {
      props: { title: "详情", back: true },
    });

    const back = wrapper.find(`button[aria-label="${uiConfig.pageHeader.back}"]`);
    expect(back.exists()).toBe(true);

    await back.trigger("click");
    expect(wrapper.emitted("back")).toHaveLength(1);
  });

  it("description 插槽优先于文案", () => {
    const wrapper = mountComponent(PageHeader, {
      props: { title: "标题", description: "普通说明" },
      slots: { description: "<strong>插槽说明</strong>" },
    });

    expect(wrapper.text()).toContain("插槽说明");
    expect(wrapper.text()).not.toContain("普通说明");
  });
});
