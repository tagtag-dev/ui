import { describe, expect, it } from "vite-plus/test";
import { defineComponent, nextTick } from "vue";
import MonthPicker from "../../components/form/MonthPicker.vue";
import YearPicker from "../../components/form/YearPicker.vue";
import { mountComponent } from "../helpers/mount";

const DateInputStub = defineComponent({
  name: "DateInput",
  props: {
    modelValue: { type: String, default: "" },
    granularity: { type: String, default: "day" },
    min: { type: [String, Date], default: undefined },
    max: { type: [String, Date], default: undefined },
    placeholder: { type: String, default: undefined },
    clearable: Boolean,
    disabled: Boolean,
    readonly: Boolean,
  },
  emits: ["update:modelValue"],
  template: `<div data-date-input :data-granularity="granularity" :data-value="modelValue" :data-min="min ?? ''" :data-max="max ?? ''" :data-clearable="String(clearable)" />`,
});

describe("MonthPicker / YearPicker", () => {
  it("MonthPicker 固定月粒度并透传约束与外观属性", async () => {
    const wrapper = mountComponent(MonthPicker, {
      props: {
        modelValue: "2026-03",
        min: "2026-01",
        max: "2026-12",
        disabled: true,
        clearable: false,
      },
      global: { stubs: { DateInput: DateInputStub } },
    });

    const input = wrapper.find("[data-date-input]");
    expect(input.attributes("data-granularity")).toBe("month");
    expect(input.attributes("data-value")).toBe("2026-03");
    expect(input.attributes("data-min")).toBe("2026-01");
    expect(input.attributes("data-max")).toBe("2026-12");
    expect(input.attributes("data-clearable")).toBe("false");

    wrapper.findComponent({ name: "DateInput" }).vm.$emit("update:modelValue", "2026-07");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2026-07"]);
  });

  it("YearPicker 固定年粒度并双向绑定", async () => {
    const wrapper = mountComponent(YearPicker, {
      props: { modelValue: "", min: "2020", max: "2026" },
      global: { stubs: { DateInput: DateInputStub } },
    });

    const input = wrapper.find("[data-date-input]");
    expect(input.attributes("data-granularity")).toBe("year");
    expect(input.attributes("data-min")).toBe("2020");
    expect(input.attributes("data-max")).toBe("2026");

    wrapper.findComponent({ name: "DateInput" }).vm.$emit("update:modelValue", "2024");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2024"]);
  });
});
