import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import { nextTick } from "vue";
import USwitch from "@nuxt/ui/components/Switch.vue";
import { useTagTabsStore, useThemeStore } from "@tagtag/core";
import ThemeInterfacePanel from "../../components/theme/ThemeInterfacePanel.vue";
import { fontSizeLabel, modeLabel, radiusLabel } from "../../components/theme/panel-labels";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

describe("ThemeInterfacePanel", () => {
  let pinia: ReturnType<typeof createPinia>;

  beforeEach(() => {
    window.localStorage.clear();
    pinia = createPinia();
    setActivePinia(pinia);
  });

  function mountPanel(hasSidebar = true) {
    return mountComponent(ThemeInterfacePanel, {
      props: { hasSidebar, tabsScope: "admin" },
      global: { plugins: [pinia] },
    });
  }

  type SwitchWrapper = {
    vm: { $emit: (event: string, ...args: unknown[]) => void };
  };

  it("渲染面板语义、外观模式与当前文案", () => {
    const wrapper = mountPanel();
    const panel = wrapper.find('[role="tabpanel"]');

    expect(panel.attributes("aria-label")).toBe(uiConfig.theme.interface.panelLabel);
    expect(wrapper.text()).toContain(modeLabel("system"));
    expect(wrapper.text()).toContain(radiusLabel(0.375));
    expect(wrapper.text()).toContain(
      uiConfig.theme.interface.fontSizeValue.replace("{size}", "14"),
    );
  });

  it("切换外观模式写入主题 Store", async () => {
    const theme = useThemeStore();
    const wrapper = mountPanel();
    const dark = wrapper
      .findAll("button")
      .find((button) => button.text().includes(modeLabel("dark")));

    await dark?.trigger("click");

    expect(theme.settings.mode).toBe("dark");
    expect(dark?.attributes("aria-pressed")).toBe("true");
  });

  it("选择圆角与字号写入主题 Store", async () => {
    const theme = useThemeStore();
    const wrapper = mountPanel();

    const sharp = wrapper.findAll("button").find((button) => button.text() === radiusLabel(0));
    await sharp?.trigger("click");
    expect(theme.settings.radius).toBe(0);

    const large = wrapper.findAll("button").find((button) => button.text() === "16px");
    await large?.trigger("click");
    expect(theme.settings.fontSize).toBe(16);
    expect(large?.attributes("aria-label")).toContain(fontSizeLabel(16));
    expect(wrapper.text()).toContain(
      uiConfig.theme.interface.fontSizeValue.replace("{size}", "16"),
    );
  });

  it("渐变开关写入主题 Store 并切换文案", async () => {
    const theme = useThemeStore();
    const wrapper = mountPanel();
    const switches = wrapper.findAllComponents(USwitch);

    const gradientSwitch = switches[0] as unknown as { props: (key: string) => unknown };
    expect(gradientSwitch.props("modelValue")).toBe(true);
    (switches[0] as unknown as SwitchWrapper).vm.$emit("update:modelValue", false);
    await nextTick();

    expect(theme.settings.gradients).toBe(false);
    expect(wrapper.text()).toContain(uiConfig.theme.interface.solid);
  });

  it("无侧栏时隐藏标签栏设置", () => {
    const wrapper = mountPanel(false);

    expect(wrapper.findAllComponents(USwitch)).toHaveLength(1);
    expect(wrapper.text()).not.toContain(uiConfig.theme.interface.tabsBarLabel);
  });

  it("标签栏开关按 scope 写入标签 Store", async () => {
    const tagTabs = useTagTabsStore();
    const wrapper = mountPanel(true);
    const switches = wrapper.findAllComponents(USwitch);

    expect(switches).toHaveLength(2);
    expect(tagTabs.barVisibleOf("admin")).toBe(true);

    (switches[1] as unknown as SwitchWrapper).vm.$emit("update:modelValue", false);
    await nextTick();
    expect(tagTabs.barVisibleOf("admin")).toBe(false);
    expect(wrapper.text()).toContain(uiConfig.theme.interface.hidden);
  });
});
