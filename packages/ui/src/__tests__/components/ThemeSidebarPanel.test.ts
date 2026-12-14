import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import USlider from "@nuxt/ui/components/Slider.vue";
import { useThemeStore } from "@tagtag/core";
import ThemeSidebarPanel from "../../components/theme/ThemeSidebarPanel.vue";
import { sidebarLabel } from "../../components/theme/panel-labels";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

const cfg = { widthKey: "tagtag:sidebar", defaultWidth: 240, minWidth: 200, maxWidth: 380 };

describe("ThemeSidebarPanel", () => {
  let pinia: ReturnType<typeof createPinia>;

  beforeEach(() => {
    window.localStorage.clear();
    pinia = createPinia();
    setActivePinia(pinia);
  });

  function mountPanel(width = 240) {
    return mountComponent(ThemeSidebarPanel, {
      props: { cfg, width },
      global: { plugins: [pinia] },
    });
  }

  it("渲染面板语义、五个背景选项与当前文案", () => {
    const wrapper = mountPanel();
    const panel = wrapper.find('[role="tabpanel"]');
    const options = wrapper.findAll("[aria-pressed]");

    expect(panel.attributes("aria-label")).toBe(uiConfig.theme.sidebar.panelLabel);
    expect(options).toHaveLength(5);
    expect(wrapper.text()).toContain(sidebarLabel("none"));
    expect(wrapper.text()).toContain(`${240}px`);
  });

  it("点击背景选项应用到主题并更新选中态", async () => {
    const theme = useThemeStore();
    const wrapper = mountPanel();

    const forest = wrapper
      .findAll("button[aria-pressed]")
      .find((button) => button.text().includes(sidebarLabel("forest")));
    await forest?.trigger("click");

    expect(theme.settings.sidebar).toBe("forest");
    expect(forest?.attributes("aria-pressed")).toBe("true");
    expect(wrapper.text()).toContain(sidebarLabel("forest"));
  });

  it("宽度非默认时展示复位按钮并抛出 reset", async () => {
    const wrapper = mountPanel(300);
    const reset = wrapper
      .findAll("button")
      .find((button) => button.text() === uiConfig.theme.sidebar.reset);

    expect(reset).toBeTruthy();
    await reset?.trigger("click");
    expect(wrapper.emitted("reset")).toEqual([[]]);
  });

  it("宽度为默认值时隐藏复位按钮", () => {
    const wrapper = mountPanel(240);

    expect(
      wrapper.findAll("button").some((button) => button.text() === uiConfig.theme.sidebar.reset),
    ).toBe(false);
  });

  it("滑块变动抛出 update:width，兼容数组与空值", async () => {
    const wrapper = mountPanel(240);
    const slider = wrapper.findComponent(USlider) as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
    };

    const label = uiConfig.theme.sidebar.widthLabel.replace("{width}", "240");
    expect(wrapper.find(`[aria-label="${label}"]`).exists()).toBe(true);

    slider.vm.$emit("update:modelValue", 300);
    expect(wrapper.emitted("update:width")?.at(-1)).toEqual([300]);

    slider.vm.$emit("update:modelValue", [260]);
    expect(wrapper.emitted("update:width")?.at(-1)).toEqual([260]);

    const count = wrapper.emitted("update:width")?.length ?? 0;
    slider.vm.$emit("update:modelValue", undefined);
    expect(wrapper.emitted("update:width")?.length).toBe(count);
  });
});
