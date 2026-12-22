import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import AutoComplete from "../../components/form/AutoComplete.vue";
import type { AutoCompleteItem } from "../../ui";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/InputMenu.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UInputMenu",
      props: {
        modelValue: { default: "" },
        items: { type: Array, default: () => [] },
        searchTerm: { type: String, default: "" },
        loading: Boolean,
        ignoreFilter: Boolean,
        disabled: Boolean,
        clear: Boolean,
        placeholder: { type: String, default: undefined },
      },
      emits: ["update:modelValue", "update:open", "update:searchTerm"],
      setup(props, { slots }) {
        return () =>
          h(
            "div",
            {
              "data-input-menu": "",
              "data-loading": String(props.loading),
              "data-ignore-filter": String(props.ignoreFilter),
              "data-items": JSON.stringify(props.items ?? []),
            },
            [h("div", { "data-slot": "empty" }, slots.empty?.())],
          );
      },
    }),
  };
});

type Wrapper = ReturnType<typeof mountComponent>;

function menu(wrapper: Wrapper) {
  return wrapper.findComponent({ name: "UInputMenu" });
}

function menuProps(wrapper: Wrapper): Record<string, unknown> {
  return menu(wrapper).props() as Record<string, unknown>;
}

afterEach(() => {
  vi.useRealTimers();
});

describe("AutoComplete", () => {
  it("本地模式透传 items 与外观属性，空态展示文案", () => {
    const items: AutoCompleteItem[] = [
      { label: "林可", value: "lin" },
      { label: "周然", value: "zhou" },
    ];
    const wrapper = mountComponent(AutoComplete, {
      props: { items, placeholder: "搜索成员", disabled: true, clearable: true },
    });

    const props = menuProps(wrapper);
    expect(props.items).toEqual(items);
    expect(props.ignoreFilter).toBe(false);
    expect(props.placeholder).toBe("搜索成员");
    expect(props.disabled).toBe(true);
    expect(props.clear).toBe(true);
    expect(wrapper.find('[data-slot="empty"]').text()).toContain("暂无匹配建议");
  });

  it("选中项时输出字符串并抛出原始对象，清空时输出空串", async () => {
    const items: AutoCompleteItem[] = [
      { label: "林可", value: "lin" },
      { label: "周然", value: "zhou" },
    ];
    const wrapper = mountComponent(AutoComplete, {
      props: { modelValue: "lin", items },
    });

    menu(wrapper).vm.$emit("update:modelValue", { label: "周然", value: "zhou" });
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["zhou"]);
    expect(wrapper.emitted("select")?.at(-1)).toEqual([{ label: "周然", value: "zhou" }]);

    menu(wrapper).vm.$emit("update:modelValue", null);
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([""]);
  });

  it("远程模式防抖加载、忽略过期响应并抛出 load", async () => {
    vi.useFakeTimers();
    const loader = vi.fn(async (query: string) => [{ label: `${query}-1`, value: `${query}-1` }]);
    const wrapper = mountComponent(AutoComplete, {
      props: { loader, debounce: 200 },
    });
    await nextTick();

    expect(menuProps(wrapper).ignoreFilter).toBe(true);
    menu(wrapper).vm.$emit("update:searchTerm", "l");
    menu(wrapper).vm.$emit("update:searchTerm", "li");
    await nextTick();
    expect(wrapper.emitted("search")?.at(-1)).toEqual(["li"]);
    expect(loader).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(200);
    expect(loader).toHaveBeenCalledTimes(1);
    expect(loader).toHaveBeenCalledWith("li");
    expect(wrapper.emitted("load")?.at(-1)).toEqual([[{ label: "li-1", value: "li-1" }]]);
    expect(menuProps(wrapper).ignoreFilter).toBe(true);
  });

  it("过期响应被丢弃，加载失败抛出 error", async () => {
    vi.useFakeTimers();
    let resolveFirst: ((items: AutoCompleteItem[]) => void) | undefined;
    const loader = vi.fn((query: string) => {
      if (query === "a") {
        return new Promise<AutoCompleteItem[]>((resolve) => {
          resolveFirst = resolve;
        });
      }
      return Promise.resolve([{ label: "ab", value: "ab" }]);
    });
    const wrapper = mountComponent(AutoComplete, {
      props: { loader, debounce: 100 },
    });
    await nextTick();

    menu(wrapper).vm.$emit("update:searchTerm", "a");
    await nextTick();
    await vi.advanceTimersByTimeAsync(100);
    menu(wrapper).vm.$emit("update:searchTerm", "ab");
    await nextTick();
    await vi.advanceTimersByTimeAsync(100);

    expect(menuProps(wrapper).items).toEqual([{ label: "ab", value: "ab" }]);
    resolveFirst?.([{ label: "stale", value: "stale" }]);
    await Promise.resolve();
    await nextTick();
    expect(menuProps(wrapper).items).toEqual([{ label: "ab", value: "ab" }]);
    expect(wrapper.emitted("load")?.at(-1)).toEqual([[{ label: "ab", value: "ab" }]]);

    const failing = vi.fn(async () => {
      throw new Error("boom");
    });
    const errorWrapper = mountComponent(AutoComplete, {
      props: { loader: failing, debounce: 0 },
    });
    await nextTick();
    menu(errorWrapper).vm.$emit("update:searchTerm", "x");
    await nextTick();
    await vi.advanceTimersByTimeAsync(0);
    expect(errorWrapper.emitted("error")).toHaveLength(1);
  });

  it("minChars 不足时不请求，immediate 在挂载时立即加载", async () => {
    vi.useFakeTimers();
    const loader = vi.fn(async () => []);
    const wrapper = mountComponent(AutoComplete, {
      props: { loader, minChars: 2, debounce: 50 },
    });
    await nextTick();
    menu(wrapper).vm.$emit("update:searchTerm", "a");
    await nextTick();
    await vi.advanceTimersByTimeAsync(100);
    expect(loader).not.toHaveBeenCalled();

    const immediateLoader = vi.fn(async () => [{ label: "默认", value: "default" }]);
    const immediate = mountComponent(AutoComplete, {
      props: { loader: immediateLoader, immediate: true, debounce: 50 },
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(immediateLoader).toHaveBeenCalledWith("");
    expect(menuProps(immediate).items).toEqual([{ label: "默认", value: "default" }]);
  });

  it("打开下拉且无选项时触发一次加载，refresh 可重新加载", async () => {
    const loader = vi.fn(async (query: string) => [
      { label: query || "空查询", value: query || "empty" },
    ]);
    const wrapper = mountComponent(AutoComplete, {
      props: { loader, immediate: false },
    });
    await nextTick();
    expect(loader).not.toHaveBeenCalled();

    menu(wrapper).vm.$emit("update:open", true);
    await nextTick();
    expect(loader).toHaveBeenCalledWith("");
    await nextTick();
    expect(wrapper.emitted("load")).toHaveLength(1);

    await (wrapper.vm as unknown as { refresh: () => Promise<void> }).refresh();
    expect(loader).toHaveBeenCalledTimes(2);
  });
});
