import { describe, expect, it } from "vite-plus/test";
import { defineComponent, h, ref } from "vue";
import { useChartTheme } from "../../composables/useChartTheme";
import type { ChartThemeTokens } from "../../components/chart/theme";
import { chartThemeVersion } from "../../components/chart/theme-bus";
import { mountComponent, settle } from "../helpers/mount";

const Harness = defineComponent({
  props: {
    dark: { type: Boolean, default: undefined },
    initialized: { type: Boolean, default: true },
    tokens: { type: Object, default: undefined },
    followDocumentTheme: { type: Boolean, default: false },
  },
  setup(props) {
    const container = ref<HTMLElement | null>(null);
    const rebuilds = ref(0);
    const { theme } = useChartTheme({
      container,
      dark: () => props.dark,
      followDocumentTheme: () => props.followDocumentTheme,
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

describe("useChartTheme 文档主题同步", () => {
  const waitFrame = () => new Promise((resolve) => setTimeout(resolve, 40));

  it("跟随文档暗色 class，并在总线版本变化时重算与重建", async () => {
    document.documentElement.classList.add("dark");
    const wrapper = mountComponent(Harness, { props: { followDocumentTheme: true } });
    expect(wrapper.attributes("data-mode")).toBe("dark");

    document.documentElement.classList.remove("dark");
    chartThemeVersion.value += 1;
    await waitFrame();

    expect(wrapper.attributes("data-mode")).toBe("light");
    expect(wrapper.attributes("data-rebuilds")).toBe("1");
    wrapper.unmount();
    document.documentElement.classList.remove("dark");
  });

  it("显式 dark 覆盖时忽略文档主题变化", async () => {
    document.documentElement.classList.add("dark");
    const wrapper = mountComponent(Harness, {
      props: { dark: false, followDocumentTheme: true },
    });
    expect(wrapper.attributes("data-mode")).toBe("light");

    chartThemeVersion.value += 1;
    await waitFrame();
    expect(wrapper.attributes("data-rebuilds")).toBe("0");
    wrapper.unmount();
    document.documentElement.classList.remove("dark");
  });

  it("动态切换 followDocumentTheme 时同步订阅与主题", async () => {
    document.documentElement.classList.add("dark");
    const wrapper = mountComponent(Harness, { props: { followDocumentTheme: false } });
    expect(wrapper.attributes("data-mode")).toBe("light");

    await wrapper.setProps({ followDocumentTheme: true });
    await settle(1);
    expect(wrapper.attributes("data-mode")).toBe("dark");
    expect(wrapper.attributes("data-rebuilds")).toBe("1");

    await wrapper.setProps({ followDocumentTheme: false });
    await settle(1);
    expect(wrapper.attributes("data-rebuilds")).toBe("2");
    wrapper.unmount();
    document.documentElement.classList.remove("dark");
  });

  it("令牌值未变化时不触发重建", async () => {
    const wrapper = mountComponent(Harness, { props: { tokens: { primary: "#ff0000" } } });
    await wrapper.setProps({ tokens: { primary: "#ff0000" } });
    await settle(1);
    expect(wrapper.attributes("data-rebuilds")).toBe("0");
    wrapper.unmount();
  });
});
