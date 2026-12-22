import { describe, expect, it } from "vite-plus/test";
import { defineComponent, nextTick } from "vue";
import DateRangeInput from "../../components/form/DateRangeInput.vue";
import { mountComponent } from "../helpers/mount";

const DateInputStub = defineComponent({
  name: "DateInput",
  props: {
    modelValue: { type: String, default: "" },
    min: { type: [String, Date], default: undefined },
    max: { type: [String, Date], default: undefined },
    size: { type: String, default: undefined },
    disabled: Boolean,
    clearable: Boolean,
  },
  emits: ["update:modelValue"],
  template: `<div data-date-input :data-value="modelValue" :data-min="min ?? ''" :data-max="max ?? ''" />`,
});

function mountRange(props: Record<string, unknown> = {}) {
  return mountComponent(DateRangeInput, {
    props: {
      modelValue: { start: "2026-12-01", end: "2026-12-10" },
      ...props,
    },
    global: { stubs: { DateInput: DateInputStub } },
  });
}

describe("DateRangeInput", () => {
  it("渲染起止输入并串联区间约束", () => {
    const wrapper = mountRange();
    const inputs = wrapper.findAll("[data-date-input]");
    expect(inputs).toHaveLength(2);
    expect(inputs[0]!.attributes("data-value")).toBe("2026-12-01");
    expect(inputs[1]!.attributes("data-value")).toBe("2026-12-10");
    expect(inputs[0]!.attributes("data-max")).toBe("2026-12-10");
    expect(inputs[1]!.attributes("data-min")).toBe("2026-12-01");
  });

  it("无值时回退到外部 min / max", () => {
    const wrapper = mountRange({
      modelValue: { start: "", end: "" },
      min: "2026-01-01",
      max: "2026-12-31",
    });
    const inputs = wrapper.findAll("[data-date-input]");
    expect(inputs[0]!.attributes("data-max")).toBe("2026-12-31");
    expect(inputs[1]!.attributes("data-min")).toBe("2026-01-01");
  });

  it("修改开始或结束日期时合并写回区间", async () => {
    const wrapper = mountRange();
    const inputs = wrapper.findAllComponents({ name: "DateInput" });

    inputs[0]!.vm.$emit("update:modelValue", "2026-12-05");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([
      { start: "2026-12-05", end: "2026-12-10" },
    ]);

    inputs[1]!.vm.$emit("update:modelValue", "2026-12-20");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([
      { start: "2026-12-05", end: "2026-12-20" },
    ]);
  });

  it("点击快捷选项写入完整区间", async () => {
    const wrapper = mountRange({
      modelValue: { start: "", end: "" },
      presets: [{ label: "本月", start: "2026-12-01", end: "2026-12-31" }],
    });
    const button = wrapper.findAll("button").find((item) => item.text() === "本月");
    expect(button).toBeTruthy();
    await button!.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([
      { start: "2026-12-01", end: "2026-12-31" },
    ]);
  });

  it("separator 为空时不渲染分隔符", () => {
    const wrapper = mountRange({ separator: "" });
    expect(wrapper.find('[data-slot="separator"]').exists()).toBe(false);
  });
});
