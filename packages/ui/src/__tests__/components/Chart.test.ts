import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { h, nextTick } from "vue";
import Chart from "../../components/chart/Chart.vue";
import { registerChartModules } from "../../components/chart/registry";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

const mocks = vi.hoisted(() => {
  const chart = {
    setOption: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
    dispose: vi.fn(),
    resize: vi.fn(),
    showLoading: vi.fn(),
    hideLoading: vi.fn(),
  };
  return { chart, use: vi.fn(), init: vi.fn(() => chart), registerTheme: vi.fn() };
});

vi.mock("echarts/core", () => ({
  use: mocks.use,
  init: mocks.init,
  registerTheme: mocks.registerTheme,
}));

type Handler = (...args: unknown[]) => void;

function handlerFor(event: string): Handler | undefined {
  const call = mocks.chart.on.mock.calls.find(([name]) => name === event);
  return call?.[1] as Handler | undefined;
}

/** Chart 必须把登记模块作为「数组」传给 echarts.use：use 只接收一个参数。 */
describe("Chart 扩展模块注册", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("首次挂载把 pending 模块合并为单个数组传入 use", async () => {
    const barChart = () => {};
    const canvasRenderer = () => {};
    registerChartModules([barChart, canvasRenderer] as never);

    const wrapper = mountComponent(Chart, {
      props: { option: { series: [] }, height: 200 },
    });
    await settle(4);

    expect(mocks.use).toHaveBeenCalledTimes(1);
    const calls = mocks.use.mock.calls as unknown as [unknown[]];
    expect(calls[0]).toHaveLength(1);
    expect(calls[0]?.[0]).toEqual([barChart, canvasRenderer]);

    wrapper.unmount();
  });
});

describe("Chart 交互与状态", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get: () => 320,
    });
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      get: () => 200,
    });
  });

  afterEach(() => {
    delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth;
    delete (HTMLElement.prototype as { clientHeight?: number }).clientHeight;
    vi.clearAllMocks();
  });

  async function mountChart(
    props: Record<string, unknown> = {},
    slots: Record<string, () => unknown> = {},
  ) {
    const wrapper = mountComponent(Chart, {
      props: { option: { series: [] }, height: 200, ...props },
      slots,
    });
    await settle(4);
    return wrapper;
  }

  it("空态不初始化图表并渲染空态区域", async () => {
    const wrapper = await mountChart({ empty: true });

    expect(mocks.init).not.toHaveBeenCalled();
    expect(wrapper.find('[data-slot="empty"]').exists()).toBe(true);

    wrapper.unmount();
  });

  it("加载中且未初始化时展示加载遮罩，可自定义插槽", async () => {
    const wrapper = await mountChart(
      { empty: true, loading: true },
      { loading: () => h("span", { "data-test": "loading" }, "加载中") },
    );

    expect(wrapper.find('[data-slot="overlay"] [data-test="loading"]').exists()).toBe(true);
    wrapper.unmount();
  });

  it("loading 切换调用 showLoading / hideLoading", async () => {
    const wrapper = await mountChart({ loading: true });
    expect(mocks.chart.showLoading).toHaveBeenCalled();

    await wrapper.setProps({ loading: false });
    await nextTick();
    expect(mocks.chart.hideLoading).toHaveBeenCalled();

    wrapper.unmount();
  });

  it("option 变化按 notMerge 合并到现有实例", async () => {
    const wrapper = await mountChart();
    mocks.chart.setOption.mockClear();

    await wrapper.setProps({ option: { series: [{ type: "bar" }] }, notMerge: true });
    await nextTick();

    expect(mocks.chart.setOption).toHaveBeenCalledWith(
      { series: [{ type: "bar" }] },
      { notMerge: true },
    );
    wrapper.unmount();
  });

  it("转发 click / finished 事件", async () => {
    const wrapper = await mountChart();

    handlerFor("click")?.({ name: "series" });
    handlerFor("finished")?.();

    expect(wrapper.emitted("click")).toEqual([[{ name: "series" }]]);
    expect(wrapper.emitted("finished")).toEqual([[]]);
    wrapper.unmount();
  });

  it("工具栏插槽与数字/百分比尺寸样式", async () => {
    const wrapper = await mountChart(
      { height: 260, width: "50%" },
      { toolbar: () => h("button", { "data-test": "tool" }, "导出") },
    );

    const root = wrapper.find('[data-slot="root"]');
    expect(root.attributes("style")).toContain("height: 260px");
    expect(root.attributes("style")).toContain("width: 50%");
    expect(wrapper.find('[data-slot="toolbar"] [data-test="tool"]').exists()).toBe(true);
    wrapper.unmount();
  });

  it("非有限尺寸被忽略，不写入非法样式", async () => {
    const wrapper = await mountChart({ height: Number.NaN, width: Number.POSITIVE_INFINITY });

    const style = wrapper.find('[data-slot="root"]').attributes("style") ?? "";
    expect(style).not.toContain("NaN");
    expect(style).not.toContain("Infinity");
    wrapper.unmount();
  });

  it("切换 empty 销毁并重建实例", async () => {
    const wrapper = await mountChart();
    expect(mocks.init).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ empty: true });
    await nextTick();
    expect(mocks.chart.dispose).toHaveBeenCalled();

    await wrapper.setProps({ empty: false });
    await settle(4);
    expect(mocks.init).toHaveBeenCalledTimes(2);
    wrapper.unmount();
  });

  it("卸载时移除监听并销毁实例", async () => {
    const wrapper = await mountChart();
    wrapper.unmount();

    expect(mocks.chart.off).toHaveBeenCalledWith("click", expect.any(Function));
    expect(mocks.chart.off).toHaveBeenCalledWith("finished", expect.any(Function));
    expect(mocks.chart.dispose).toHaveBeenCalled();
  });

  it("无数据主题文案回退到 uiConfig", async () => {
    const wrapper = await mountChart({ empty: true, emptyText: "自定义空态" });
    expect(wrapper.text()).toContain("自定义空态");

    const fallback = await mountChart({ empty: true });
    expect(fallback.text()).toContain(uiConfig.chart.empty);
    wrapper.unmount();
    fallback.unmount();
  });
});

describe("Chart 生命周期扩展", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get: () => 320,
    });
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      get: () => 200,
    });
  });

  afterEach(() => {
    delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth;
    delete (HTMLElement.prototype as { clientHeight?: number }).clientHeight;
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  async function mountChart(props: Record<string, unknown> = {}) {
    const wrapper = mountComponent(Chart, {
      props: { option: { series: [] }, height: 200, ...props },
    });
    await settle(4);
    return wrapper;
  }

  it("初始化时透传 renderer、locale 与 devicePixelRatio", async () => {
    const wrapper = await mountChart({
      renderer: "svg",
      locale: "ZH",
      devicePixelRatio: 2,
    });

    expect(mocks.init).toHaveBeenCalledWith(expect.anything(), expect.any(String), {
      renderer: "svg",
      locale: "ZH",
      devicePixelRatio: 2,
    });
    expect(mocks.registerTheme).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted("ready")).toHaveLength(1);
    wrapper.unmount();
  });

  it("初始化失败展示错误浮层与重试按钮，重试成功后恢复", async () => {
    mocks.init.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    const wrapper = await mountChart({ errorText: "加载失败", retryText: "再试一次" });

    expect(wrapper.emitted("error")?.[0]?.[0]).toBeInstanceOf(Error);
    expect(wrapper.text()).toContain("加载失败");
    const retry = wrapper.findAll("button").find((button) => button.text() === "再试一次");
    expect(retry).toBeTruthy();

    await retry?.trigger("click");
    await settle(4);
    expect(mocks.init).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted("ready")).toHaveLength(1);
    expect(wrapper.text()).not.toContain("加载失败");
    wrapper.unmount();
  });

  it("错误浮层可使用自定义 error 插槽并调用 retry", async () => {
    mocks.init.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    const wrapper = mountComponent(Chart, {
      props: { option: { series: [] }, height: 200 },
      slots: {
        error: ({ retry }: { retry: () => void }) =>
          h("button", { "data-test": "custom-retry", onClick: retry }, "重试"),
      },
    });
    await settle(4);

    await wrapper.find('[data-test="custom-retry"]').trigger("click");
    await settle(4);
    expect(mocks.init).toHaveBeenCalledTimes(2);
    wrapper.unmount();
  });

  it("lazy 模式等待进入可视区后再初始化", async () => {
    let callback: ((entries: { isIntersecting: boolean }[]) => void) | undefined;
    const observe = vi.fn();
    const disconnect = vi.fn();
    class FakeIntersectionObserver {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        callback = cb;
      }
      observe = observe;
      disconnect = disconnect;
    }
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);

    const wrapper = await mountChart({ lazy: true });
    expect(mocks.init).not.toHaveBeenCalled();
    expect(observe).toHaveBeenCalledTimes(1);

    callback?.([{ isIntersecting: false }]);
    await settle(1);
    expect(mocks.init).not.toHaveBeenCalled();

    callback?.([{ isIntersecting: true }]);
    await settle(4);
    expect(disconnect).toHaveBeenCalled();
    expect(mocks.init).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });

  it("缺少 IntersectionObserver 时 lazy 直接初始化", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const wrapper = await mountChart({ lazy: true });
    expect(mocks.init).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });

  it("容器为 0×0 时等待 ResizeObserver 报告尺寸后再初始化", async () => {
    const callbacks: (() => void)[] = [];
    const observe = vi.fn();
    class FakeResizeObserver {
      constructor(cb: () => void) {
        callbacks.push(cb);
      }
      observe = observe;
      disconnect = vi.fn();
    }
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get: () => 0,
    });
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      get: () => 0,
    });

    const wrapper = mountComponent(Chart, {
      props: { option: { series: [] }, height: 200 },
    });
    await settle(4);
    expect(mocks.init).not.toHaveBeenCalled();

    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get: () => 320,
    });
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      get: () => 200,
    });
    callbacks.forEach((cb) => cb());
    await settle(4);

    expect(mocks.init).toHaveBeenCalledTimes(1);
    expect(observe).toHaveBeenCalled();
    wrapper.unmount();
  });

  it("autoresize 监听容器尺寸并在关闭后解绑", async () => {
    const callbacks: (() => void)[] = [];
    const observe = vi.fn();
    const disconnect = vi.fn();
    class FakeResizeObserver {
      constructor(cb: () => void) {
        callbacks.push(cb);
      }
      observe = observe;
      disconnect = disconnect;
    }
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);

    const wrapper = await mountChart();
    expect(observe).toHaveBeenCalled();

    callbacks.forEach((cb) => cb());
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(mocks.chart.resize).toHaveBeenCalled();

    await wrapper.setProps({ autoresize: false });
    await nextTick();
    expect(disconnect).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ autoresize: true });
    await nextTick();
    expect(observe.mock.calls.length).toBeGreaterThanOrEqual(2);
    wrapper.unmount();
  });

  it("主题令牌变化时销毁并重建实例", async () => {
    const wrapper = await mountChart({ themeTokens: { primary: "#ff0000" } });
    expect(mocks.init).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ themeTokens: { primary: "#00ff00" } });
    await settle(4);
    expect(mocks.chart.dispose).toHaveBeenCalled();
    expect(mocks.init).toHaveBeenCalledTimes(2);
    wrapper.unmount();
  });

  it("加载态按主题明暗选择遮罩颜色", async () => {
    const light = await mountChart({ loading: true });
    expect(mocks.chart.showLoading).toHaveBeenCalledWith(
      "default",
      expect.objectContaining({ maskColor: "rgba(255, 255, 255, 0.7)" }),
    );
    light.unmount();
    vi.clearAllMocks();

    const dark = await mountChart({ loading: true, dark: true });
    expect(mocks.chart.showLoading).toHaveBeenCalledWith(
      "default",
      expect.objectContaining({ maskColor: "rgba(15, 23, 42, 0.6)" }),
    );
    dark.unmount();
  });
});
