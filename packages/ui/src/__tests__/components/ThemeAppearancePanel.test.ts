import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import { NEUTRAL_PALETTES, PRESETS, PRIMARY_PALETTES, useThemeStore } from "@tagtag/core";
import { nextTick } from "vue";
import ThemeAppearancePanel from "../../components/theme/ThemeAppearancePanel.vue";
import { paletteLabel } from "../../components/theme/panel-labels";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

describe("ThemeAppearancePanel", () => {
  let pinia: ReturnType<typeof createPinia>;

  beforeEach(() => {
    window.localStorage.clear();
    pinia = createPinia();
    setActivePinia(pinia);
  });

  function mountPanel() {
    return mountComponent(ThemeAppearancePanel, { global: { plugins: [pinia] } });
  }

  function applyButton(wrapper: ReturnType<typeof mountPanel>) {
    return wrapper
      .findAll("button")
      .find((button) => button.text() === uiConfig.theme.appearance.apply);
  }

  it("渲染面板语义，推荐预设置顶并打标", () => {
    const wrapper = mountPanel();
    const panel = wrapper.find('[role="tabpanel"]');
    const presetButtons = wrapper.findAll('button[class*="group/preset"]');

    expect(panel.attributes("aria-label")).toBe(uiConfig.theme.appearance.panelLabel);
    expect(presetButtons).toHaveLength(PRESETS.length);
    expect(presetButtons[0]?.text()).toContain(uiConfig.theme.appearance.recommended);
    expect(wrapper.text()).toContain(uiConfig.theme.appearance.preview);
  });

  it("点击预设套用整套主题", async () => {
    const theme = useThemeStore();
    const wrapper = mountPanel();
    const target = PRESETS.find((preset) => preset.id !== theme.settings.preset);
    expect(target).toBeTruthy();

    const button = wrapper.findAll("button").find((item) => item.text().includes(target!.name));
    await button?.trigger("click");

    expect(theme.settings.preset).toBe(target!.id);
    expect(theme.settings.primary).toBe(target!.colors.primary);
  });

  it("点击主色色块切换强调色并清空自定义输入", async () => {
    const theme = useThemeStore();
    const wrapper = mountPanel();
    const name = PRIMARY_PALETTES.find((item) => item !== theme.settings.primary) ?? "red";
    const swatch = wrapper.find(`button[aria-label="${paletteLabel(name)}"]`);

    await swatch.trigger("click");

    expect(theme.settings.primary).toBe(name);
    expect((wrapper.find("input").element as HTMLInputElement).value).toBe("");
  });

  it("点击中性色切换中性色板", async () => {
    const theme = useThemeStore();
    const wrapper = mountPanel();
    const name = NEUTRAL_PALETTES.find((item) => item !== theme.settings.neutral) ?? "zinc";
    const button = wrapper.findAll("button").find((item) => item.text() === paletteLabel(name));

    await button?.trigger("click");

    expect(theme.settings.neutral).toBe(name);
  });

  it("非法自定义色提示错误，失焦后恢复提示", async () => {
    const theme = useThemeStore();
    const primary = theme.settings.primary;
    const wrapper = mountPanel();
    const input = wrapper.find("input");

    await input.setValue("xyz");
    await applyButton(wrapper)?.trigger("click");

    expect(wrapper.text()).toContain(uiConfig.theme.appearance.invalidHex);
    expect(theme.settings.primary).toBe(primary);

    await input.trigger("blur");
    expect(wrapper.text()).not.toContain(uiConfig.theme.appearance.invalidHex);
    expect(wrapper.text()).toContain(uiConfig.theme.appearance.colorHint);
  });

  it("合法自定义色（自动补 #）写入主题并规范为大写", async () => {
    const theme = useThemeStore();
    const wrapper = mountPanel();
    const input = wrapper.find("input");

    await input.setValue("abcdef");
    await applyButton(wrapper)?.trigger("click");

    expect(theme.settings.primary).toBe("#abcdef");
    expect((input.element as HTMLInputElement).value).toBe("#ABCDEF");
  });

  it("主题切回命名色板时清空残留自定义输入", async () => {
    const theme = useThemeStore();
    const wrapper = mountPanel();
    const input = wrapper.find("input");

    await input.setValue("abcdef");
    await applyButton(wrapper)?.trigger("click");
    expect((input.element as HTMLInputElement).value).toBe("#ABCDEF");

    theme.applyPrimary("blue");
    await nextTick();

    expect((input.element as HTMLInputElement).value).toBe("");
  });
});
