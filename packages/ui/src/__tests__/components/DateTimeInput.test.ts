import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import { CalendarDate, CalendarDateTime } from "@internationalized/date";
import DateTimeInput from "../../components/form/DateTimeInput.vue";
import SchemaTimeColumns from "../../components/form/SchemaTimeColumns.vue";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/Popover.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UPopover",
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

vi.mock("@nuxt/ui/components/InputDate.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UInputDate",
      props: {
        modelValue: { default: null },
        minValue: { default: null },
        maxValue: { default: null },
        granularity: { type: String, default: undefined },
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
              "data-input-date": "",
              "data-granularity": props.granularity,
              "data-size": props.size,
              "data-disabled": String(props.disabled),
            },
            [h("div", { "data-slot": "segments" }), slots.trailing?.()],
          );
      },
    }),
  };
});

vi.mock("@nuxt/ui/components/Calendar.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UCalendar",
      props: {
        modelValue: { default: null },
        minValue: { default: null },
        maxValue: { default: null },
        disabled: Boolean,
      },
      emits: ["update:modelValue"],
      setup() {
        return () => h("div", { "data-calendar": "" });
      },
    }),
  };
});

type Wrapper = ReturnType<typeof mountComponent>;

function inputProps(wrapper: Wrapper): Record<string, unknown> {
  return wrapper.findComponent({ name: "UInputDate" }).props() as Record<string, unknown>;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("DateTimeInput", () => {
  it("把字符串转成 CalendarDateTime 并透传 granularity / min / max", () => {
    const wrapper = mountComponent(DateTimeInput, {
      props: {
        modelValue: "2026-12-22T09:30",
        min: "2026-12-01T00:00",
        max: "2026-12-31T23:59",
        size: "sm",
        disabled: true,
      },
    });

    const props = inputProps(wrapper);
    const value = props.modelValue as CalendarDateTime;
    expect([value.year, value.month, value.day, value.hour, value.minute]).toEqual([
      2026, 12, 22, 9, 30,
    ]);
    const min = props.minValue as CalendarDateTime;
    const max = props.maxValue as CalendarDateTime;
    expect([min.month, min.day]).toEqual([12, 1]);
    expect([max.month, max.day, max.hour, max.minute]).toEqual([12, 31, 23, 59]);
    expect(wrapper.find("[data-input-date]").attributes("data-granularity")).toBe("minute");
    expect(props.size).toBe("sm");
    expect(props.disabled).toBe(true);
  });

  it("非法值传 null，不阻断渲染", () => {
    const wrapper = mountComponent(DateTimeInput, {
      props: { modelValue: "bad-value", min: "bad-min" },
    });
    const props = inputProps(wrapper);
    expect(props.modelValue).toBeNull();
    expect(props.minValue).toBeNull();
  });

  it("UInputDate 回传 CalendarDateTime 时输出 YYYY-MM-DDTHH:mm", async () => {
    const wrapper = mountComponent(DateTimeInput, {
      props: { modelValue: "2026-12-22T09:30" },
    });
    const input = wrapper.findComponent({ name: "UInputDate" });
    input.vm.$emit("update:modelValue", new CalendarDateTime(2026, 12, 25, 10, 15));
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2026-12-25T10:15"]);

    input.vm.$emit("update:modelValue", null);
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([""]);
  });

  it("format=space 时解析空格分隔值并保持输出格式", async () => {
    const wrapper = mountComponent(DateTimeInput, {
      props: { modelValue: "2026-12-22 09:30", format: "space" },
    });
    const value = inputProps(wrapper).modelValue as CalendarDateTime;
    expect([value.hour, value.minute]).toEqual([9, 30]);

    wrapper
      .findComponent({ name: "UInputDate" })
      .vm.$emit("update:modelValue", new CalendarDateTime(2026, 12, 25, 10, 15));
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2026-12-25 10:15"]);
  });

  it("日历选择只改日期，保留已选时间", async () => {
    const wrapper = mountComponent(DateTimeInput, {
      props: { modelValue: "2026-12-22T09:30" },
    });
    const calendar = wrapper.findComponent({ name: "UCalendar" });
    expect(calendar.exists()).toBe(true);
    calendar.vm.$emit("update:modelValue", new CalendarDate(2026, 12, 25));
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2026-12-25T09:30"]);
  });

  it("弹层内时/分列可改时间，保留已选日期", async () => {
    const wrapper = mountComponent(DateTimeInput, {
      props: { modelValue: "2026-12-22T09:30" },
    });
    const columns = wrapper.findComponent(SchemaTimeColumns);
    expect(columns.exists()).toBe(true);
    expect(columns.props()).toMatchObject({ hour: "09", minute: "30" });

    columns.vm.$emit("update:hour", "10");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2026-12-22T10:30"]);

    await wrapper.setProps({ modelValue: "2026-12-22T10:30" });
    columns.vm.$emit("update:minute", "45");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2026-12-22T10:45"]);
  });

  it("未选日期时改时间落到今天", async () => {
    const wrapper = mountComponent(DateTimeInput, { props: { modelValue: "" } });
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate(),
    ).padStart(2, "0")}`;

    wrapper.findComponent(SchemaTimeColumns).vm.$emit("update:hour", "08");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([`${today}T08:00`]);
  });

  it("format=space 时时/分改写保持空格分隔", async () => {
    const wrapper = mountComponent(DateTimeInput, {
      props: { modelValue: "2026-12-22 09:30", format: "space" },
    });
    wrapper.findComponent(SchemaTimeColumns).vm.$emit("update:minute", "05");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2026-12-22 09:05"]);
  });

  it("有值时显示清空按钮并回传空字符串", async () => {
    const wrapper = mountComponent(DateTimeInput, {
      props: { modelValue: "2026-12-22T09:30" },
    });
    const clear = wrapper.find('[data-slot="clear"]');
    expect(clear.exists()).toBe(true);
    await clear.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([""]);

    const empty = mountComponent(DateTimeInput, { props: { modelValue: "" } });
    expect(empty.find('[data-slot="clear"]').exists()).toBe(false);
  });
});
