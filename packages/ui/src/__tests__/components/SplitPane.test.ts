import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import SplitPane from "../../components/layout/SplitPane.vue";
import { mountComponent } from "../helpers/mount";

function mountPane(props: Record<string, unknown> = {}) {
  return mountComponent(SplitPane, {
    props,
    slots: {
      default: "<div data-test='first'>左栏</div>",
      second: "<div data-test='second'>右栏</div>",
    },
  });
}

describe("SplitPane", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 800,
      height: 600,
      top: 0,
      left: 0,
      right: 800,
      bottom: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function pointer(type: string, init: PointerEventInit = {}): PointerEvent {
    return new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      button: 0,
      pointerId: 1,
      ...init,
    });
  }

  it("渲染两栏插槽，并为分隔条提供可访问语义", () => {
    const wrapper = mountPane();

    expect(wrapper.find("[data-test='first']").text()).toBe("左栏");
    expect(wrapper.find("[data-test='second']").text()).toBe("右栏");

    const divider = wrapper.find('[role="separator"]');
    expect(divider.exists()).toBe(true);
    expect(divider.attributes("aria-orientation")).toBe("vertical");
    expect(divider.attributes("aria-valuenow")).toBe("280");
    expect(divider.attributes("aria-valuemin")).toBe("180");
    expect(divider.attributes("tabindex")).toBe("0");
  });

  it("方向键按步长调整，Shift 加速，Home 复位并抛 resize", async () => {
    const wrapper = mountPane();
    const divider = wrapper.find('[role="separator"]');

    await divider.trigger("keydown", { key: "ArrowRight" });
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([296]);
    expect(wrapper.find("[data-slot='first']").attributes("style")).toContain("width: 296px");

    await divider.trigger("keydown", { key: "ArrowRight", shiftKey: true });
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([360]);

    await divider.trigger("keydown", { key: "Home" });
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([280]);
  });

  it("垂直方向使用上下方向键与横向分隔条", async () => {
    const wrapper = mountPane({ direction: "vertical" });
    const divider = wrapper.find('[role="separator"]');

    expect(divider.attributes("aria-orientation")).toBe("horizontal");
    await divider.trigger("keydown", { key: "ArrowDown" });
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([296]);
    expect(wrapper.find("[data-slot='first']").attributes("style")).toContain("height: 296px");
  });

  it("双击分隔条复位到默认尺寸", async () => {
    const wrapper = mountPane();
    const divider = wrapper.find('[role="separator"]');

    await divider.trigger("keydown", { key: "ArrowRight" });
    await divider.trigger("dblclick");
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([280]);
  });

  it("resizable=false 时不渲染分隔条", () => {
    const wrapper = mountPane({ resizable: false });

    expect(wrapper.find('[role="separator"]').exists()).toBe(false);
    expect(wrapper.find("[data-test='second']").exists()).toBe(true);
  });

  it("受控 size 同步 update:size 与 resize", async () => {
    const wrapper = mountPane({ size: 320 });
    expect(wrapper.find("[data-slot='first']").attributes("style")).toContain("width: 320px");

    await wrapper.find('[role="separator"]').trigger("keydown", { key: "Home" });

    expect(wrapper.emitted("update:size")?.at(-1)).toEqual([280]);
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([280]);
  });

  it("提供 storageKey 时持久化调整后的尺寸", async () => {
    const wrapper = mountPane({ storageKey: "split-pane-test" });

    await wrapper.find('[role="separator"]').trigger("keydown", { key: "ArrowRight" });

    expect(localStorage.getItem("split-pane-test")).toBe("296");
  });

  it("容器尚未测量时 setSize 按 [min, max] 夹取而非压到下限", async () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 0,
      height: 0,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    const wrapper = mountPane({ min: 180, max: 400 });
    const vm = wrapper.vm as unknown as { setSize: (next: number) => void };

    vm.setSize(300);
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([300]);
    expect(wrapper.find("[data-slot='first']").attributes("style")).toContain("width: 300px");

    vm.setSize(9999);
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([400]);
  });

  it("拖拽分隔条按位移调整尺寸并持久化，松开后清理拖拽态", async () => {
    const wrapper = mountPane({ storageKey: "split-drag" });
    await wrapper.vm.$nextTick();
    const divider = wrapper.find('[role="separator"]');
    const el = divider.element as HTMLElement;

    el.dispatchEvent(pointer("pointerdown", { clientX: 100 }));
    await wrapper.vm.$nextTick();
    expect(divider.attributes("data-dragging")).toBe("true");
    expect(document.body.style.cursor).toBe("col-resize");
    expect(document.body.style.userSelect).toBe("none");

    window.dispatchEvent(pointer("pointermove", { pointerId: 2, clientX: 200 }));
    await wrapper.vm.$nextTick();
    expect(wrapper.find("[data-slot='first']").attributes("style")).toContain("width: 280px");

    window.dispatchEvent(pointer("pointermove", { clientX: 150 }));
    await wrapper.vm.$nextTick();
    expect(wrapper.find("[data-slot='first']").attributes("style")).toContain("width: 330px");

    window.dispatchEvent(pointer("pointerup", { pointerId: 2 }));
    await wrapper.vm.$nextTick();
    expect(divider.attributes("data-dragging")).toBe("true");

    window.dispatchEvent(pointer("pointerup"));
    await wrapper.vm.$nextTick();
    expect(divider.attributes("data-dragging")).toBeUndefined();
    expect(document.body.style.cursor).toBe("");
    expect(document.body.style.userSelect).toBe("");
    expect(localStorage.getItem("split-drag")).toBe("330");

    window.dispatchEvent(pointer("pointermove", { clientX: 300 }));
    await wrapper.vm.$nextTick();
    expect(wrapper.find("[data-slot='first']").attributes("style")).toContain("width: 330px");
  });

  it("垂直拖拽按 Y 位移调整高度，非左键与拖拽中重复按下被忽略", async () => {
    const wrapper = mountPane({ direction: "vertical" });
    await wrapper.vm.$nextTick();
    const divider = wrapper.find('[role="separator"]');
    const el = divider.element as HTMLElement;

    el.dispatchEvent(pointer("pointerdown", { button: 2, clientY: 100 }));
    await wrapper.vm.$nextTick();
    expect(divider.attributes("data-dragging")).toBeUndefined();

    el.dispatchEvent(pointer("pointerdown", { clientY: 100 }));
    await wrapper.vm.$nextTick();
    expect(document.body.style.cursor).toBe("row-resize");

    el.dispatchEvent(pointer("pointerdown", { pointerId: 3, clientY: 200 }));
    window.dispatchEvent(pointer("pointermove", { clientY: 140 }));
    await wrapper.vm.$nextTick();
    expect(wrapper.find("[data-slot='first']").attributes("style")).toContain("height: 320px");

    wrapper.unmount();
    expect(document.body.style.cursor).toBe("");
    expect(document.body.style.userSelect).toBe("");
  });

  it("已测量容器按第二栏最小尺寸与上限收敛", async () => {
    const wrapper = mountPane({ min: 180, minSecond: 180 });
    const vm = wrapper.vm as unknown as { setSize: (next: number) => void };

    vm.setSize(9999);
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([614]);

    vm.setSize(1);
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([180]);

    const capped = mountPane({ min: 180, max: 400 });
    const cappedVm = capped.vm as unknown as { setSize: (next: number) => void };
    cappedVm.setSize(9999);
    await capped.vm.$nextTick();
    expect(capped.emitted("resize")?.at(-1)).toEqual([400]);

    const lowerMax = mountPane({ min: 300, max: 200 });
    const lowerVm = lowerMax.vm as unknown as { setSize: (next: number) => void };
    lowerVm.setSize(9999);
    await lowerMax.vm.$nextTick();
    expect(lowerMax.emitted("resize")?.at(-1)).toEqual([300]);

    const nonResizable = mountPane({ resizable: false, minSecond: -50 });
    const nonResizableVm = nonResizable.vm as unknown as {
      setSize: (next: number) => void;
    };
    nonResizableVm.setSize(9999);
    await nonResizable.vm.$nextTick();
    expect(nonResizable.emitted("resize")?.at(-1)).toEqual([800]);
  });

  it("容器未测量时处理非有限尺寸与 min/max", async () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 0,
      height: 0,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    const wrapper = mountPane({ min: Number.NaN, max: Number.NaN });
    const vm = wrapper.vm as unknown as { setSize: (next: number) => void };

    vm.setSize(Number.NaN);
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([0]);

    vm.setSize(120);
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([120]);
  });

  it("读取合法持久化尺寸，非法值回退默认，并在 storageKey 变化时重载", async () => {
    localStorage.setItem("split-valid", "320");
    const valid = mountPane({ storageKey: "split-valid" });
    expect(valid.find("[data-slot='first']").attributes("style")).toContain("width: 320px");

    localStorage.setItem("split-bad", "abc");
    const bad = mountPane({ storageKey: "split-bad" });
    expect(bad.find("[data-slot='first']").attributes("style")).toContain("width: 280px");

    localStorage.setItem("split-zero", "0");
    const zero = mountPane({ storageKey: "split-zero" });
    expect(zero.find("[data-slot='first']").attributes("style")).toContain("width: 280px");

    localStorage.setItem("split-next", "400");
    await valid.setProps({ storageKey: "split-next" });
    await valid.vm.$nextTick();
    expect(valid.find("[data-slot='first']").attributes("style")).toContain("width: 400px");

    await valid.setProps({ storageKey: "split-missing" });
    await valid.vm.$nextTick();
    expect(valid.find("[data-slot='first']").attributes("style")).toContain("width: 400px");
  });

  it("方向键支持减小与未知键忽略，垂直方向使用 ArrowUp 减小", async () => {
    const wrapper = mountPane();
    const divider = wrapper.find('[role="separator"]');

    await divider.trigger("keydown", { key: "Enter" });
    expect(wrapper.emitted("resize")).toBeUndefined();

    await divider.trigger("keydown", { key: "ArrowLeft" });
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([264]);

    const vertical = mountPane({ direction: "vertical" });
    await vertical.find('[role="separator"]').trigger("keydown", { key: "ArrowUp" });
    expect(vertical.emitted("resize")?.at(-1)).toEqual([264]);
  });

  it("监听容器尺寸变化，方向切换重新测量，卸载时断开", async () => {
    let callback: (() => void) | undefined;
    const observe = vi.fn();
    const disconnect = vi.fn();
    class FakeResizeObserver {
      constructor(cb: () => void) {
        callback = cb;
      }
      observe = observe;
      disconnect = disconnect;
    }
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);

    const wrapper = mountPane();
    await wrapper.vm.$nextTick();
    expect(observe).toHaveBeenCalledTimes(1);

    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 800,
      height: 500,
      top: 0,
      left: 0,
      right: 800,
      bottom: 500,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    await wrapper.setProps({ direction: "vertical" });
    callback?.();
    await wrapper.vm.$nextTick();

    const vm = wrapper.vm as unknown as { setSize: (next: number) => void };
    vm.setSize(9999);
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted("resize")?.at(-1)).toEqual([314]);

    wrapper.unmount();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
