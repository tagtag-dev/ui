import { describe, expect, it } from "vite-plus/test";
import EmptyState from "../../components/ui/EmptyState.vue";
import { mountComponent, settle } from "../helpers/mount";

describe("EmptyState", () => {
  it("inline 模式渲染标题与操作按钮", async () => {
    const wrapper = mountComponent(EmptyState, {
      props: { title: "暂无记录", inline: true, actionLabel: "新建" },
    });
    await settle();

    expect(wrapper.find('[data-slot="root"]').text()).toContain("暂无记录");
    const button = wrapper.findAll("button").find((item) => item.text() === "新建");
    await button?.trigger("click");

    expect(wrapper.emitted("action")).toHaveLength(1);
  });

  it("inline 模式复用同一份 resolveUi：class 与 ui.root 合并到根节点", async () => {
    const wrapper = mountComponent(EmptyState, {
      props: { title: "空", inline: true, class: "root-extra", ui: { root: "root-ui" } },
    });
    await settle();

    const root = wrapper.find('[data-slot="root"]');
    expect(root.classes()).toContain("root-extra");
    expect(root.classes()).toContain("root-ui");
  });

  it("整页模式渲染标题与描述", async () => {
    const wrapper = mountComponent(EmptyState, {
      props: { title: "还没有数据", description: "先创建一条" },
    });
    await settle();

    expect(wrapper.text()).toContain("还没有数据");
    expect(wrapper.text()).toContain("先创建一条");
  });
});
