import { describe, expect, it } from "vite-plus/test";
import LoadingOverlay from "../../components/feedback/LoadingOverlay.vue";
import { mountComponent } from "../helpers/mount";

describe("LoadingOverlay", () => {
  it("独立使用时有最小高度，并以 status 暴露加载态", () => {
    const wrapper = mountComponent(LoadingOverlay, {
      props: { label: "加载中" },
    });

    const root = wrapper.find('[data-slot="root"]');
    expect(root.attributes("aria-busy")).toBe("true");
    expect(root.classes()).toContain("min-h-40");

    const overlay = wrapper.find('[data-slot="overlay"]');
    expect(overlay.attributes("role")).toBe("status");
    expect(overlay.attributes("aria-live")).toBe("polite");
    expect(wrapper.find('[data-slot="label"]').text()).toBe("加载中");
  });

  it("有默认插槽时不加最小高度，并保留底层内容", () => {
    const wrapper = mountComponent(LoadingOverlay, {
      props: { loading: false },
      slots: { default: "<p>面板内容</p>" },
    });

    const root = wrapper.find('[data-slot="root"]');
    expect(root.classes()).not.toContain("min-h-40");
    expect(root.attributes("aria-busy")).toBe("false");
    expect(wrapper.text()).toContain("面板内容");
    expect(wrapper.find('[data-slot="overlay"]').exists()).toBe(false);
  });

  it("fullscreen / transparent 影响遮罩定位与底色", () => {
    const wrapper = mountComponent(LoadingOverlay, {
      props: { fullscreen: true, transparent: true },
    });

    const overlay = wrapper.find('[data-slot="overlay"]');
    expect(overlay.classes()).toContain("fixed");
    expect(overlay.classes()).toContain("z-modal");
    expect(overlay.classes()).toContain("bg-transparent");

    const panel = wrapper.find('[data-slot="panel"]');
    expect(panel.classes()).toContain("border-transparent");
  });
});
