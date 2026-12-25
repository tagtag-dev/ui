import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import { useThemeStore } from "@tagjs/core";
import UTabs from "@nuxt/ui/components/Tabs.vue";
import ThemeSettingsButton from "../../components/ThemeSettingsButton.vue";
import ThemeAppearancePanel from "../../components/theme/ThemeAppearancePanel.vue";
import ThemeInterfacePanel from "../../components/theme/ThemeInterfacePanel.vue";
import ThemeSidebarPanel from "../../components/theme/ThemeSidebarPanel.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

vi.mock("@nuxt/ui/components/Popover.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UPopover",
      setup(_, { slots }) {
        return () => h("div", { "data-popover": "" }, [slots.default?.(), slots.content?.()]);
      },
    }),
  };
});

describe("ThemeSettingsButton", () => {
  let pinia: ReturnType<typeof createPinia>;

  beforeEach(() => {
    window.localStorage.clear();
    pinia = createPinia();
    setActivePinia(pinia);
  });

  function mountButton(props: Record<string, unknown> = {}) {
    return mountComponent(ThemeSettingsButton, { props, global: { plugins: [pinia] } });
  }

  function findButton(wrapper: ReturnType<typeof mountButton>, text: string) {
    return wrapper.findAll("button").find((button) => button.text().includes(text));
  }

  async function selectTab(wrapper: ReturnType<typeof mountButton>, value: string) {
    wrapper.findComponent(UTabs).vm.$emit("update:modelValue", value);
    await settle(1);
  }

  it("渲染触发按钮与外观页，挂载后写入主色渐变", async () => {
    const wrapper = mountButton({ grow: true });
    await settle(1);

    const trigger = wrapper.find(`button[aria-label="${uiConfig.theme.settings.title}"]`);
    expect(trigger.exists()).toBe(true);
    expect(trigger.classes()).toContain("flex-1");

    const swatch = wrapper
      .findAll("span")
      .find((el) => el.attributes("style")?.includes("linear-gradient"));
    expect(swatch).toBeTruthy();

    expect(wrapper.find('[role="tabpanel"]').attributes("aria-label")).toBe(
      uiConfig.theme.appearance.panelLabel,
    );
    expect(findButton(wrapper, uiConfig.theme.settings.tabAppearance)).toBeTruthy();
    expect(findButton(wrapper, uiConfig.theme.settings.tabDisplay)).toBeTruthy();
    expect(findButton(wrapper, uiConfig.theme.settings.tabSidebar)).toBeUndefined();

    const reset = findButton(wrapper, uiConfig.theme.settings.reset);
    expect(reset?.attributes("disabled")).toBeDefined();
  });

  it("切换页签展示界面与侧栏设置，并同步侧栏宽度与复位", async () => {
    const wrapper = mountButton({
      sidebar: { widthKey: "theme-settings-sidebar", defaultWidth: 240, minWidth: 200 },
    });
    await settle(1);

    await selectTab(wrapper, "display");
    expect(wrapper.findComponent(ThemeInterfacePanel).exists()).toBe(true);
    expect(wrapper.find('[role="tabpanel"]').attributes("aria-label")).toBe(
      uiConfig.theme.interface.panelLabel,
    );

    await selectTab(wrapper, "sidebar");
    const panel = wrapper.findComponent(ThemeSidebarPanel);
    expect(panel.exists()).toBe(true);
    expect(panel.props("width")).toBe(240);
    expect(panel.props("cfg")).toMatchObject({
      widthKey: "theme-settings-sidebar",
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 380,
    });

    panel.vm.$emit("update:width", 320);
    await settle(1);
    expect(wrapper.findComponent(ThemeSidebarPanel).props("width")).toBe(320);

    wrapper.findComponent(ThemeSidebarPanel).vm.$emit("reset");
    await settle(1);
    expect(wrapper.findComponent(ThemeSidebarPanel).props("width")).toBe(240);
  });

  it("侧栏配置移除后停留在侧栏页也会回退外观页", async () => {
    const wrapper = mountButton({
      sidebar: {
        widthKey: "theme-settings-fallback",
        defaultWidth: 240,
        minWidth: 200,
        maxWidth: 360,
      },
    });
    await settle(1);

    await selectTab(wrapper, "sidebar");
    expect(wrapper.findComponent(ThemeSidebarPanel).exists()).toBe(true);
    expect(wrapper.findComponent(ThemeSidebarPanel).props("cfg")).toMatchObject({ maxWidth: 360 });

    await wrapper.setProps({ sidebar: null });
    await settle(1);

    expect(wrapper.findComponent(ThemeSidebarPanel).exists()).toBe(false);
    expect(wrapper.findComponent(ThemeAppearancePanel).exists()).toBe(true);
    expect(findButton(wrapper, uiConfig.theme.settings.tabSidebar)).toBeUndefined();
  });

  it("重置主题时复位主题、侧栏宽度并回到外观页", async () => {
    const theme = useThemeStore();
    theme.applyPrimary("blue");
    const wrapper = mountButton({
      sidebar: {
        widthKey: "theme-settings-reset",
        defaultWidth: 240,
        minWidth: 200,
        maxWidth: 360,
      },
    });
    await settle(1);

    expect(wrapper.text()).toContain(uiConfig.theme.settings.custom);
    const reset = findButton(wrapper, uiConfig.theme.settings.reset);
    expect(reset?.attributes("disabled")).toBeUndefined();

    await selectTab(wrapper, "sidebar");
    wrapper.findComponent(ThemeSidebarPanel).vm.$emit("update:width", 300);
    await settle(1);
    expect(wrapper.findComponent(ThemeSidebarPanel).props("width")).toBe(300);

    await reset?.trigger("click");
    await settle(1);

    expect(theme.isCustomized).toBe(false);
    expect(wrapper.find('[role="tabpanel"]').attributes("aria-label")).toBe(
      uiConfig.theme.appearance.panelLabel,
    );

    await selectTab(wrapper, "sidebar");
    expect(wrapper.findComponent(ThemeSidebarPanel).props("width")).toBe(240);
  });
});
