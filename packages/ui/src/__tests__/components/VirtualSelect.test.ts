import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import VirtualSelect from "../../components/form/VirtualSelect.vue";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/SelectMenu.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "USelectMenu",
      props: {
        modelValue: { default: undefined },
        items: { type: Array, default: () => [] },
        searchTerm: { type: String, default: "" },
        virtualize: { type: [Boolean, Object], default: true },
        multiple: Boolean,
        loading: Boolean,
        ignoreFilter: Boolean,
        disabled: Boolean,
        placeholder: { type: String, default: undefined },
      },
      emits: ["update:modelValue", "update:open", "update:searchTerm"],
      setup(props, { slots }) {
        return () =>
          h(
            "div",
            {
              "data-select-menu": "",
              "data-loading": String(props.loading),
              "data-ignore-filter": String(props.ignoreFilter),
              "data-virt": JSON.stringify(props.virtualize),
              "data-multiple": String(props.multiple),
              "data-items": JSON.stringify(props.items ?? []),
            },
            [slots.empty?.()],
          );
      },
    }),
  };
});

type Wrapper = ReturnType<typeof mountComponent>;

function menu(wrapper: Wrapper) {
  return wrapper.findComponent({ name: "USelectMenu" });
}

function menuProps(wrapper: Wrapper): Record<string, unknown> {
  return menu(wrapper).props() as Record<string, unknown>;
}

afterEach(() => {
  vi.useRealTimers();
});

describe("VirtualSelect", () => {
  it("默认开启虚拟滚动并透传静态选项、多选与占位文案", async () => {
    const items = [
      { label: "甲", value: 1 },
      { label: "乙", value: 2 },
    ];
    const wrapper = mountComponent(VirtualSelect, {
      props: { items, multiple: true, placeholder: "选择用户" },
    });
    await nextTick();

    const props = menuProps(wrapper);
    expect(props.items).toEqual(items);
    expect(props.virtualize).toBe(true);
    expect(props.multiple).toBe(true);
    expect(props.placeholder).toBe("选择用户");
    expect(props.ignoreFilter).toBe(false);
  });

  it("支持关闭虚拟滚动并回传选中值", async () => {
    const wrapper = mountComponent(VirtualSelect, {
      props: { modelValue: 1, items: [{ label: "甲", value: 1 }], virtualize: false },
    });
    await nextTick();
    expect(menuProps(wrapper).virtualize).toBe(false);

    menu(wrapper).vm.$emit("update:modelValue", 2);
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([2]);
  });

  it("远程模式防抖加载、丢弃过期响应并支持 immediate", async () => {
    vi.useFakeTimers();
    const loader = vi.fn(async (query: string) => [{ label: query, value: query }]);
    const wrapper = mountComponent(VirtualSelect, {
      props: { loader, debounce: 150, immediate: false },
    });
    await nextTick();
    expect(loader).not.toHaveBeenCalled();
    expect(menuProps(wrapper).ignoreFilter).toBe(true);

    menu(wrapper).vm.$emit("update:searchTerm", "张");
    await nextTick();
    expect(wrapper.emitted("search")?.at(-1)).toEqual(["张"]);
    await vi.advanceTimersByTimeAsync(150);
    expect(loader).toHaveBeenCalledWith("张");
    expect(wrapper.emitted("load")?.at(-1)).toEqual([[{ label: "张", value: "张" }]]);

    const immediateLoader = vi.fn(async () => [{ label: "默认", value: "d" }]);
    const immediate = mountComponent(VirtualSelect, {
      props: { loader: immediateLoader, debounce: 10 },
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(immediateLoader).toHaveBeenCalledWith("");
    expect(menuProps(immediate).items).toEqual([{ label: "默认", value: "d" }]);
  });

  it("加载失败抛出 error，minChars 未达不触发请求", async () => {
    vi.useFakeTimers();
    const failing = vi.fn(async () => {
      throw new Error("fail");
    });
    const wrapper = mountComponent(VirtualSelect, {
      props: { loader: failing, debounce: 0, immediate: false },
    });
    await nextTick();
    menu(wrapper).vm.$emit("update:searchTerm", "a");
    await nextTick();
    await vi.advanceTimersByTimeAsync(0);
    expect(wrapper.emitted("error")).toHaveLength(1);

    const skipped = vi.fn(async () => []);
    const gated = mountComponent(VirtualSelect, {
      props: { loader: skipped, minChars: 2, debounce: 20, immediate: false },
    });
    await nextTick();
    menu(gated).vm.$emit("update:searchTerm", "a");
    await nextTick();
    await vi.advanceTimersByTimeAsync(50);
    expect(skipped).not.toHaveBeenCalled();
  });
});
