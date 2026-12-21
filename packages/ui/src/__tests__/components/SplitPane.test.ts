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
  });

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
});
