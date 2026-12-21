import { describe, expect, it } from "vite-plus/test";
import { nextTick } from "vue";
import USelectMenu from "@nuxt/ui/components/SelectMenu.vue";
import DictSelect from "../../components/form/DictSelect.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

type Wrapper = ReturnType<typeof mountComponent>;

function selectProps(wrapper: Wrapper): Record<string, unknown> {
  return (
    wrapper.findComponent(USelectMenu) as unknown as { props: () => Record<string, unknown> }
  ).props();
}

describe("DictSelect", () => {
  it("把选项数组透传给 USelectMenu，并使用默认占位文案", () => {
    const dict = [
      { label: "启用", value: "on", color: "success" },
      { label: "停用", value: "off", color: "error" },
    ];
    const wrapper = mountComponent(DictSelect, { props: { dict } });

    const props = selectProps(wrapper);
    expect(props.items).toEqual(dict);
    expect(props.placeholder).toBe(uiConfig.form.selectPlaceholder);
    expect(props.multiple).toBe(false);
  });

  it("multiple / disabled / placeholder 透传", () => {
    const wrapper = mountComponent(DictSelect, {
      props: {
        dict: [],
        multiple: true,
        max: 3,
        disabled: true,
        placeholder: "请选择标签",
      },
    });

    const props = selectProps(wrapper);
    expect(props.multiple).toBe(true);
    expect(props.disabled).toBe(true);
    expect(props.placeholder).toBe("请选择标签");
  });

  it("multiple 时按 max 裁剪多选结果", async () => {
    const wrapper = mountComponent(DictSelect, {
      props: { dict: [], multiple: true, max: 2 },
    });

    const select = wrapper.findComponent(USelectMenu) as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
    };
    select.vm.$emit("update:modelValue", ["a", "b", "c"]);
    await nextTick();

    expect(wrapper.emitted("update:modelValue")?.at(-1)?.[0]).toEqual(["a", "b"]);
  });

  it("max=0 裁剪为空数组，负数/非法 max 不破坏已选值", async () => {
    const zero = mountComponent(DictSelect, {
      props: { dict: [], multiple: true, max: 0 },
    });
    const zeroSelect = zero.findComponent(USelectMenu) as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
    };
    zeroSelect.vm.$emit("update:modelValue", ["a", "b"]);
    await nextTick();
    expect(zero.emitted("update:modelValue")?.at(-1)?.[0]).toEqual([]);

    const negative = mountComponent(DictSelect, {
      props: { dict: [], multiple: true, max: -1 },
    });
    const negativeSelect = negative.findComponent(USelectMenu) as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
    };
    negativeSelect.vm.$emit("update:modelValue", ["a", "b"]);
    await nextTick();
    expect(negative.emitted("update:modelValue")?.at(-1)?.[0]).toEqual(["a", "b"]);
  });

  it("未注册的字典名按空选项处理", () => {
    const wrapper = mountComponent(DictSelect, { props: { dict: "not-registered" } });

    expect(selectProps(wrapper).items).toEqual([]);
  });

  it("带色选项注入圆点插槽，关闭 showDot 或无颜色时不注入", () => {
    const withColor = mountComponent(DictSelect, {
      props: { dict: [{ label: "启用", value: "on", color: "success" }] },
    });
    const slotWithColor = ((
      withColor.findComponent(USelectMenu) as unknown as {
        vm: { $slots?: Record<string, unknown> };
      }
    ).vm.$slots ?? {}) as Record<string, unknown>;
    expect(slotWithColor["item-leading"]).toBeTruthy();

    const noDot = mountComponent(DictSelect, {
      props: {
        dict: [{ label: "启用", value: "on", color: "success" }],
        showDot: false,
      },
    });
    const noDotSlots = ((
      noDot.findComponent(USelectMenu) as unknown as {
        vm: { $slots?: Record<string, unknown> };
      }
    ).vm.$slots ?? {}) as Record<string, unknown>;
    expect(noDotSlots["item-leading"]).toBeUndefined();

    const noColor = mountComponent(DictSelect, {
      props: { dict: [{ label: "启用", value: "on" }] },
    });
    const noColorSlots = ((
      noColor.findComponent(USelectMenu) as unknown as {
        vm: { $slots?: Record<string, unknown> };
      }
    ).vm.$slots ?? {}) as Record<string, unknown>;
    expect(noColorSlots["item-leading"]).toBeUndefined();
  });

  it("多选非数组值与自定义 ui/class 原样透传", async () => {
    const wrapper = mountComponent(DictSelect, {
      props: {
        dict: "demo",
        multiple: true,
        max: 2,
        size: "sm",
        color: "primary",
        variant: "soft",
        ui: { base: "custom-base" },
        class: "custom-class",
      },
    });
    const select = wrapper.findComponent(USelectMenu) as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
      props: (name: string) => unknown;
    };
    select.vm.$emit("update:modelValue", "single");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)?.[0]).toBe("single");
    expect(select.props("size")).toBe("sm");
    expect(wrapper.html()).toContain("custom-class");
  });
});
