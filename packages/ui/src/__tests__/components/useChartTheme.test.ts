import { describe, expect, it } from "vite-plus/test";
import { defineComponent, h, ref } from "vue";
import { useChartTheme } from "../../composables/useChartTheme";
import type { ChartThemeTokens } from "../../components/chart/theme";
import { mountComponent, settle } from "../helpers/mount";

const Harness = defineComponent({
  props: {
    dark: { type: Boolean, default: undefined },
    initialized: { type: Boolean, default: true },
    tokens: { type: Object, default: undefined },
  },
  setup(props) {
    const container = ref<HTMLElement | null>(null);
    const rebuilds = ref(0);
    const { theme } = useChartTheme({
      container,
      dark: () => props.dark,
      followDocumentTheme: () => false,
      themeTokens: () => props.tokens as ChartThemeTokens | undefined,
      initialized: () => props.initialized,
      rebuild: () => {
        rebuilds.value += 1;
      },
    });

    return () =>
      h("div", {
        ref: container,
        "data-mode": theme.value.mode,
        "data-color": theme.value.color[0],
        "data-rebuilds": String(rebuilds.value),
      });
  },
});

describe("useChartTheme", () => {
  it("按显式 dark 初始化模式", () => {
    const wrapper = mountComponent(Harness, { props: { dark: true } });
    expect(wrapper.attributes("data-mode")).toBe("dark");
  });

  it("dark 变化时重算并通知重建", async () => {
    const wrapper = mountComponent(Harness, { props: { dark: false } });

    await wrapper.setProps({ dark: true });
    await settle(1);

    expect(wrapper.attributes("data-mode")).toBe("dark");
    expect(wrapper.attributes("data-rebuilds")).toBe("1");
  });

  it("令牌变化时同步主题色并重建", async () => {
    const wrapper = mountComponent(Harness, { props: { tokens: { primary: "#ff0000" } } });
    expect(wrapper.attributes("data-color")).toBe("#ff0000");

    await wrapper.setProps({ tokens: { primary: "#00ff00" } });
    await settle(1);

    expect(wrapper.attributes("data-color")).toBe("#00ff00");
    expect(wrapper.attributes("data-rebuilds")).toBe("1");
  });

  it("实例未初始化时只更新状态、不触发重建", async () => {
    const wrapper = mountComponent(Harness, { props: { initialized: false } });

    await wrapper.setProps({ tokens: { primary: "#123456" } });
    await settle(1);

    expect(wrapper.attributes("data-rebuilds")).toBe("0");
  });
});
