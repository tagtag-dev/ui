import { describe, expect, it } from "vite-plus/test";
import { defineComponent, nextTick } from "vue";
import DateTimeRangeInput from "../../components/form/DateTimeRangeInput.vue";
import { mountComponent } from "../helpers/mount";

const DateTimeInputStub = defineComponent({
  name: "DateTimeInput",
  props: {
    modelValue: { type: String, default: "" },
    min: { type: [String, Date], default: undefined },
    max: { type: [String, Date], default: undefined },
    format: { type: String, default: "iso" },
    disabled: Boolean,
    clearable: Boolean,
  },
  emits: ["update:modelValue"],
  template: `<div data-datetime-input :data-value="modelValue" :data-min="min ?? ''" :data-max="max ?? ''" :data-format="format" />`,
});

function mountRange(props: Record<string, unknown> = {}) {
  return mountComponent(DateTimeRangeInput, {
    props: {
      modelValue: { start: "2026-12-01T08:00", end: "2026-12-10T18:00" },
      ...props,
    },
    global: { stubs: { DateTimeInput: DateTimeInputStub } },
  });
}

describe("DateTimeRangeInput", () => {
  it("渲染起止时间与分隔符，并串联区间约束", () => {
    const wrapper = mountRange();
    const inputs = wrapper.findAll("[data-datetime-input]");
    expect(inputs).toHaveLength(2);
    expect(inputs[0]!.attributes("data-value")).toBe("2026-12-01T08:00");
    expect(inputs[1]!.attributes("data-value")).toBe("2026-12-10T18:00");
    expect(inputs[0]!.attributes("data-max")).toBe("2026-12-10T18:00");
    expect(inputs[1]!.attributes("data-min")).toBe("2026-12-01T08:00");
    expect(inputs[0]!.attributes("data-format")).toBe("iso");
    expect(wrapper.find('[data-slot="separator"]').text()).toBe("~");
  });

  it("修改开始或结束时间时合并写回区间", async () => {
    const wrapper = mountRange();
    const inputs = wrapper.findAllComponents({ name: "DateTimeInput" });

    inputs[0]!.vm.$emit("update:modelValue", "2026-12-02T09:30");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([
      { start: "2026-12-02T09:30", end: "2026-12-10T18:00" },
    ]);

    inputs[1]!.vm.$emit("update:modelValue", "2026-12-20T20:00");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([
      { start: "2026-12-02T09:30", end: "2026-12-20T20:00" },
    ]);
  });

  it("无值时回退外部 min / max，支持快捷区间与格式透传", async () => {
    const wrapper = mountRange({
      modelValue: { start: "", end: "" },
      min: "2026-01-01T00:00",
      max: "2026-12-31T23:59",
      format: "space",
      presets: [
        {
          label: "近 24 小时",
          start: "2026-12-21T00:00",
          end: "2026-12-22T00:00",
        },
      ],
    });

    const inputs = wrapper.findAll("[data-datetime-input]");
    expect(inputs[0]!.attributes("data-max")).toBe("2026-12-31T23:59");
    expect(inputs[1]!.attributes("data-min")).toBe("2026-01-01T00:00");
    expect(inputs[0]!.attributes("data-format")).toBe("space");

    const preset = wrapper.findAll("button").find((button) => button.text() === "近 24 小时");
    expect(preset).toBeTruthy();
    await preset!.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([
      { start: "2026-12-21T00:00", end: "2026-12-22T00:00" },
    ]);
  });

  it("separator 为空时不渲染分隔符，禁用时不可应用快捷区间", async () => {
    const wrapper = mountRange({
      separator: "",
      disabled: true,
      presets: [{ label: "今天", start: "2026-12-22T00:00", end: "2026-12-22T23:59" }],
    });
    expect(wrapper.find('[data-slot="separator"]').exists()).toBe(false);
    const preset = wrapper.findAll("button").find((button) => button.text() === "今天");
    expect(preset?.attributes("disabled")).toBeDefined();
  });
});
