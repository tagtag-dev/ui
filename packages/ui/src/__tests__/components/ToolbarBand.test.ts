import { describe, expect, it, vi } from "vite-plus/test";
import { defineComponent, h } from "vue";
import UApp from "@nuxt/ui/components/App.vue";
import UButton from "@nuxt/ui/components/Button.vue";
import ToolbarBand from "../../components/ui/ToolbarBand.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

function mountBand(props: Record<string, unknown> = {}, slots: Record<string, () => unknown> = {}) {
  const Harness = defineComponent({
    render: () => h(UApp, null, { default: () => h(ToolbarBand, props, slots) }),
  });
  const wrapper = mountComponent(Harness);
  return { wrapper, band: wrapper.findComponent(ToolbarBand) };
}

describe("ToolbarBand", () => {
  it("渲染筛选与动作插槽，并默认带刷新按钮", () => {
    const { wrapper } = mountBand(
      {},
      {
        filters: () => h("span", { class: "filter-content" }, "筛选区"),
        actions: () => h("span", { class: "action-content" }, "动作区"),
      },
    );

    expect(wrapper.find('[data-slot="filters"] .filter-content').exists()).toBe(true);
    expect(wrapper.find('[data-slot="actions"] .action-content').exists()).toBe(true);
    expect(wrapper.find("button").exists()).toBe(true);
  });

  it("点击刷新触发 refresh 事件", async () => {
    const { wrapper, band } = mountBand();

    await wrapper.find("button").trigger("click");

    expect(band.emitted("refresh")).toEqual([[]]);
  });

  it("refresh=false 时隐藏刷新按钮", () => {
    const { wrapper } = mountBand({ refresh: false });

    expect(wrapper.find("button").exists()).toBe(false);
  });

  it("loading 透传给刷新按钮并带无障碍名称", () => {
    const { wrapper } = mountBand({ loading: true });

    expect(wrapper.findComponent(UButton).props("loading")).toBe(true);
    expect(wrapper.find("button").attributes("aria-label")).toBe(uiConfig.common.refreshList);
  });

  it("无 filters 插槽时不渲染筛选容器", () => {
    const { wrapper } = mountBand();

    expect(wrapper.find('[data-slot="filters"]').exists()).toBe(false);
  });

  it("ui 与 class 合并到根节点", () => {
    const { band } = mountBand({ ui: { root: "custom-band" }, class: "extra-band" });

    expect(band.classes()).toContain("custom-band");
    expect(band.classes()).toContain("extra-band");
  });

  it("refresh 事件不泄漏多余参数", async () => {
    const handler = vi.fn();
    const { wrapper } = mountBand({ onRefresh: handler });

    await wrapper.find("button").trigger("click");

    expect(handler).toHaveBeenCalledTimes(1);
  });
});
