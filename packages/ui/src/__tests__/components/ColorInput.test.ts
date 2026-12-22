import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import ColorInput from "../../components/form/ColorInput.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/Input.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UInput",
      props: {
        modelValue: { type: String, default: "" },
        id: { type: String, default: undefined },
        name: { type: String, default: undefined },
        placeholder: { type: String, default: undefined },
        disabled: Boolean,
        size: { type: String, default: undefined },
        color: { type: String, default: undefined },
        variant: { type: String, default: undefined },
      },
      emits: ["update:modelValue"],
      setup(props, { slots }) {
        return () =>
          h(
            "div",
            {
              "data-input": "",
              "data-model": props.modelValue,
              "data-placeholder": props.placeholder,
              "data-disabled": String(props.disabled),
            },
            [slots.leading?.(), slots.trailing?.()],
          );
      },
    }),
  };
});

vi.mock("@nuxt/ui/components/Popover.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UPopover",
      props: {
        open: { type: Boolean, default: false },
        disabled: Boolean,
      },
      emits: ["update:open"],
      setup(_, { slots }) {
        return () =>
          h("div", { "data-popover": "" }, [
            slots.default?.(),
            slots.content?.({ close: () => {} }),
          ]);
      },
    }),
  };
});

vi.mock("@nuxt/ui/components/ColorPicker.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UColorPicker",
      props: {
        modelValue: { type: String, default: undefined },
        format: { type: String, default: undefined },
        disabled: Boolean,
      },
      emits: ["update:modelValue"],
      setup(props) {
        return () =>
          h("div", {
            "data-color-picker": "",
            "data-value": props.modelValue ?? "",
            "data-format": props.format,
          });
      },
    }),
  };
});

type Wrapper = ReturnType<typeof mountComponent>;

function mountColor(props: Record<string, unknown> = {}): Wrapper {
  return mountComponent(ColorInput, { props });
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("ColorInput", () => {
  it("渲染当前颜色预览与默认占位文案", () => {
    const wrapper = mountColor({ modelValue: "#2563eb" });
    expect(wrapper.find('[data-slot="trigger"]').attributes("style")).toContain(
      "background-color: #2563eb",
    );
    expect(wrapper.find("[data-input]").attributes("data-placeholder")).toBe(
      uiConfig.form.colorPlaceholder,
    );
  });

  it("直接输入时写回字符串并抛出 change", async () => {
    const wrapper = mountColor({ modelValue: "" });
    wrapper.findComponent({ name: "UInput" }).vm.$emit("update:modelValue", "#16a34a");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["#16a34a"]);
    expect(wrapper.emitted("change")?.at(-1)).toEqual(["#16a34a"]);
  });

  it("值未变化时不重复抛出事件", async () => {
    const wrapper = mountColor({ modelValue: "#2563eb" });
    wrapper.findComponent({ name: "UInput" }).vm.$emit("update:modelValue", "#2563eb");
    await nextTick();
    expect(wrapper.emitted("change")).toBeUndefined();
  });

  it("取色器回传颜色时写回模型", async () => {
    const wrapper = mountColor({ modelValue: "#2563eb" });
    wrapper.findComponent({ name: "UColorPicker" }).vm.$emit("update:modelValue", "#7c3aed");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["#7c3aed"]);
  });

  it("点击预设色板应用颜色并关闭弹层", async () => {
    const wrapper = mountColor({ modelValue: "", presets: ["#2563eb", "#16a34a"] });
    expect(wrapper.findAll('[data-slot="preset"]')).toHaveLength(2);
    await wrapper.find('[data-slot="preset"][data-color="#16a34a"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["#16a34a"]);
    expect(wrapper.findComponent({ name: "UPopover" }).props("open")).toBe(false);
  });

  it("presets 为空数组时隐藏预设色板", () => {
    const wrapper = mountColor({ modelValue: "", presets: [] });
    expect(wrapper.find('[data-slot="presets"]').exists()).toBe(false);
  });

  it("点击清空按钮回传空串并抛出 clear", async () => {
    const wrapper = mountColor({ modelValue: "#2563eb" });
    await wrapper.find('[data-slot="clear"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([""]);
    expect(wrapper.emitted("clear")).toHaveLength(1);
  });

  it("clearable=false 时不显示清空按钮", () => {
    const wrapper = mountColor({ modelValue: "#2563eb", clearable: false });
    expect(wrapper.find('[data-slot="clear"]').exists()).toBe(false);
  });

  it("透传输入类属性到内部输入框", () => {
    const wrapper = mountComponent(ColorInput, {
      props: { modelValue: "#2563eb" },
      attrs: { "aria-label": "自定义品牌色", autocomplete: "off" },
    });
    const input = wrapper.find("[data-input]");
    expect(input.attributes("aria-label")).toBe("自定义品牌色");
    expect(input.attributes("autocomplete")).toBe("off");
  });

  it("禁用态下输入与取色都被忽略", async () => {
    const wrapper = mountColor({ modelValue: "#2563eb", disabled: true });
    wrapper.findComponent({ name: "UInput" }).vm.$emit("update:modelValue", "#000000");
    wrapper.findComponent({ name: "UColorPicker" }).vm.$emit("update:modelValue", "#ffffff");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(wrapper.find('[data-slot="trigger"]').attributes("disabled")).toBeDefined();
  });
});
