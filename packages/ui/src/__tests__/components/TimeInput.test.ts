import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import { parseTime } from "@internationalized/date";
import TimeInput from "../../components/form/TimeInput.vue";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/InputTime.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UInputTime",
      props: {
        modelValue: { default: undefined },
        minValue: { default: undefined },
        maxValue: { default: undefined },
        size: { type: String, default: undefined },
        disabled: Boolean,
        readonly: Boolean,
      },
      emits: ["update:modelValue"],
      setup(props, { slots }) {
        return () =>
          h(
            "div",
            {
              "data-input-time": "",
              "data-size": props.size,
              "data-disabled": String(props.disabled),
            },
            [h("div", { "data-slot": "segments" }), slots.trailing?.()],
          );
      },
    }),
  };
});

type Wrapper = ReturnType<typeof mountComponent>;

function inputTimeProps(wrapper: Wrapper): Record<string, unknown> {
  return wrapper.findComponent({ name: "UInputTime" }).props() as Record<string, unknown>;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("TimeInput", () => {
  it("把 HH:mm 转成 Time 并透传 min / max 与外观属性", () => {
    const wrapper = mountComponent(TimeInput, {
      props: {
        modelValue: "09:30",
        min: "08:00",
        max: "18:00",
        size: "sm",
        disabled: true,
      },
    });

    const props = inputTimeProps(wrapper);
    const value = props.modelValue as { hour: number; minute: number };
    expect([value.hour, value.minute]).toEqual([9, 30]);
    const min = props.minValue as { hour: number; minute: number };
    const max = props.maxValue as { hour: number; minute: number };
    expect([min.hour, min.minute]).toEqual([8, 0]);
    expect([max.hour, max.minute]).toEqual([18, 0]);
    expect(props.size).toBe("sm");
    expect(props.disabled).toBe(true);
  });

  it("非法值传 undefined，不阻断渲染", () => {
    const wrapper = mountComponent(TimeInput, {
      props: { modelValue: "bad", min: "99:99" },
    });
    const props = inputTimeProps(wrapper);
    expect(props.modelValue).toBeUndefined();
    expect(props.minValue).toBeUndefined();
  });

  it("UInputTime 回传 Time 时输出 HH:mm，清空时输出空字符串", async () => {
    const wrapper = mountComponent(TimeInput, { props: { modelValue: "09:30" } });
    const input = wrapper.findComponent({ name: "UInputTime" });

    input.vm.$emit("update:modelValue", parseTime("14:05"));
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["14:05"]);

    input.vm.$emit("update:modelValue", undefined);
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([""]);
  });

  it("有值时显示清空按钮，clearable=false 时隐藏", async () => {
    const wrapper = mountComponent(TimeInput, { props: { modelValue: "09:30" } });
    const clear = wrapper.find('[data-slot="clear"]');
    expect(clear.exists()).toBe(true);
    await clear.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([""]);

    const hidden = mountComponent(TimeInput, {
      props: { modelValue: "09:30", clearable: false },
    });
    expect(hidden.find('[data-slot="clear"]').exists()).toBe(false);
  });
});
