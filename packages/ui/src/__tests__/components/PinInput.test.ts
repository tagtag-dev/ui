import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import PinInput from "../../components/form/PinInput.vue";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/PinInput.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UPinInput",
      props: {
        modelValue: { type: Array, default: () => [] },
        length: { type: [Number, String], default: 5 },
        type: { type: String, default: "text" },
        mask: Boolean,
        otp: Boolean,
        placeholder: { type: String, default: undefined },
        disabled: Boolean,
        autofocus: Boolean,
        highlight: Boolean,
        separator: { type: [Number, Array], default: undefined },
      },
      emits: ["update:modelValue", "complete"],
      setup(props) {
        return () =>
          h("div", {
            "data-pin-input": "",
            "data-length": String(props.length),
            "data-type": props.type,
            "data-mask": String(props.mask),
            "data-value": props.modelValue.join(""),
          });
      },
    }),
  };
});

type Wrapper = ReturnType<typeof mountComponent>;

function pinProps(wrapper: Wrapper): Record<string, unknown> {
  return wrapper.findComponent({ name: "UPinInput" }).props() as Record<string, unknown>;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("PinInput", () => {
  it("把字符串拆成字符数组并透传长度 / 类型 / 掩码", () => {
    const wrapper = mountComponent(PinInput, {
      props: { modelValue: "123", length: 4, mask: true, disabled: true },
    });
    const props = pinProps(wrapper);
    expect(props.modelValue).toEqual(["1", "2", "3"]);
    expect(props.length).toBe(4);
    expect(props.mask).toBe(true);
    expect(props.disabled).toBe(true);
  });

  it("type=number 时把字符转成数字", () => {
    const wrapper = mountComponent(PinInput, {
      props: { modelValue: "12", type: "number" },
    });
    expect(pinProps(wrapper).modelValue).toEqual([1, 2]);
  });

  it("超过 length 的字符被截断", () => {
    const wrapper = mountComponent(PinInput, {
      props: { modelValue: "123456", length: 4 },
    });
    expect(pinProps(wrapper).modelValue).toEqual(["1", "2", "3", "4"]);
  });

  it("UPinInput 回传数组时拼成字符串，填满后抛出 complete", async () => {
    const wrapper = mountComponent(PinInput, {
      props: { modelValue: "", length: 4 },
    });
    const input = wrapper.findComponent({ name: "UPinInput" });

    input.vm.$emit("update:modelValue", ["1", "2"]);
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["12"]);
    expect(wrapper.emitted("complete")).toBeUndefined();

    input.vm.$emit("update:modelValue", ["1", "2", "3", "4"]);
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["1234"]);
    expect(wrapper.emitted("complete")?.at(-1)).toEqual(["1234"]);
  });

  it("已填满时重复回传相同值不重复抛 complete", async () => {
    const wrapper = mountComponent(PinInput, {
      props: { modelValue: "1234", length: 4 },
    });
    const input = wrapper.findComponent({ name: "UPinInput" });
    input.vm.$emit("update:modelValue", ["1", "2", "3", "4"]);
    await nextTick();
    expect(wrapper.emitted("complete")).toBeUndefined();
  });

  it("undefined 项按空串拼接", async () => {
    const wrapper = mountComponent(PinInput, {
      props: { modelValue: "", length: 3 },
    });
    wrapper.findComponent({ name: "UPinInput" }).vm.$emit("update:modelValue", ["1", undefined]);
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["1"]);
  });
});
