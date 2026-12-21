import { describe, expect, it } from "vite-plus/test";
import Result from "../../components/feedback/Result.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

describe("Result", () => {
  it("未传 title 时按 status 使用默认标题", async () => {
    const wrapper = mountComponent(Result, { props: { status: "success" } });
    await settle();

    expect(wrapper.text()).toContain(uiConfig.result.success);
  });

  it("显式 title 覆盖默认标题", async () => {
    const wrapper = mountComponent(Result, { props: { status: "404", title: "自定义标题" } });
    await settle();

    expect(wrapper.text()).toContain("自定义标题");
    expect(wrapper.text()).not.toContain(uiConfig.result.notFound);
  });

  it("按 level 渲染标题层级", async () => {
    const wrapper = mountComponent(Result, { props: { level: "h1", title: "整页结果" } });
    await settle();

    expect(wrapper.find("h1").text()).toBe("整页结果");
  });

  it("无 description 时不渲染描述节点", async () => {
    const wrapper = mountComponent(Result, { props: { title: "无描述" } });
    await settle();

    expect(wrapper.find('[data-slot="description"]').exists()).toBe(false);
  });

  it("未知 status 回退到 info 而不抛错", async () => {
    const wrapper = mountComponent(Result, {
      props: { status: "unknown" as never, title: "兜底" },
    });
    await settle();

    expect(wrapper.text()).toContain("兜底");
    expect(wrapper.get('[data-slot="icon-wrap"]').classes()).toContain("text-info");
  });

  it("class 与 ui.root 合并到根节点", async () => {
    const wrapper = mountComponent(Result, {
      props: { title: "合并", class: "root-extra", ui: { root: "root-ui" } },
    });
    await settle();

    const root = wrapper.find('[data-slot="root"]');
    expect(root.classes()).toContain("root-extra");
    expect(root.classes()).toContain("root-ui");
  });
});
