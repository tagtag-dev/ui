import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import { CalendarDate } from "@internationalized/date";
import DateInput from "../../components/form/DateInput.vue";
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

function inputDateProps(wrapper: Wrapper): Record<string, unknown> {
  return wrapper.findComponent({ name: "UInputDate" }).props() as Record<string, unknown>;
}

afterEach(() => {
  document.body.innerHTML = "";
});

function optionValues(wrapper: Wrapper): (string | undefined)[] {
  return wrapper
    .findAll('[data-slot="panel-option"]')
    .map((option) => option.attributes("data-value"));
}

describe("DateInput granularity", () => {
  it("月粒度渲染 12 个月份，受 min / max 约束并提供清空", async () => {
    const wrapper = mountComponent(DateInput, {
      props: {
        modelValue: "2026-03",
        granularity: "month",
        min: "2026-02",
        max: "2026-11",
      },
    });

    expect(wrapper.find("[data-input-date]").exists()).toBe(false);
    expect(wrapper.find('[data-slot="trigger"]').text()).toContain("2026-03");
    const options = wrapper.findAll('[data-slot="panel-option"]');
    expect(options).toHaveLength(12);
    expect(wrapper.find('[data-value="2026-01"]').attributes("disabled")).toBeDefined();
    expect(wrapper.find('[data-value="2026-12"]').attributes("disabled")).toBeDefined();
    expect(wrapper.find('[data-value="2026-03"]').attributes("aria-pressed")).toBe("true");

    await wrapper.find('[data-value="2026-05"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2026-05"]);

    await wrapper.find('[data-slot="clear"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([""]);
  });

  it("季粒度输出 YYYY-Qn，可前后翻年", async () => {
    const wrapper = mountComponent(DateInput, {
      props: { modelValue: "2026-Q2", granularity: "quarter" },
    });

    expect(optionValues(wrapper)).toEqual(["2026-Q1", "2026-Q2", "2026-Q3", "2026-Q4"]);
    expect(wrapper.find('[data-value="2026-Q2"]').attributes("aria-pressed")).toBe("true");
    expect(wrapper.find('[data-slot="panel-title"]').text()).toBe("2026");

    await wrapper.find('[data-slot="panel-next"]').trigger("click");
    expect(wrapper.find('[data-slot="panel-title"]').text()).toBe("2027");

    await wrapper.find('[data-value="2027-Q4"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2027-Q4"]);
  });

  it("年粒度按年代区间展示 12 个年份并支持前后翻页", async () => {
    const wrapper = mountComponent(DateInput, {
      props: { modelValue: "2026", granularity: "year" },
    });

    expect(optionValues(wrapper)).toEqual([
      "2016",
      "2017",
      "2018",
      "2019",
      "2020",
      "2021",
      "2022",
      "2023",
      "2024",
      "2025",
      "2026",
      "2027",
    ]);
    expect(wrapper.find('[data-slot="panel-title"]').text()).toBe("2016 – 2027");

    await wrapper.find('[data-slot="panel-prev"]').trigger("click");
    expect(wrapper.find('[data-slot="panel-title"]').text()).toBe("2004 – 2015");

    await wrapper.find('[data-value="2008"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2008"]);
  });

  it("非日粒度支持自定义占位、禁用与只读保护", async () => {
    const placeholder = mountComponent(DateInput, {
      props: { modelValue: "", granularity: "month", placeholder: "选择归档月份" },
    });
    expect(placeholder.find('[data-slot="placeholder"]').text()).toBe("选择归档月份");
    expect(placeholder.find('[data-slot="clear"]').exists()).toBe(false);

    const readonly = mountComponent(DateInput, {
      props: {
        modelValue: "2026-03",
        granularity: "month",
        readonly: true,
        clearable: true,
      },
    });
    await readonly.find('[data-value="2026-05"]').trigger("click");
    await readonly.find('[data-slot="clear"]').trigger("click");
    expect(readonly.emitted("update:modelValue")).toBeUndefined();
  });
});

describe("DateInput", () => {
  it("把 YYYY-MM-DD 转成 CalendarDate 并透传 min / max 与外观属性", () => {
    const wrapper = mountComponent(DateInput, {
      props: {
        modelValue: "2026-12-22",
        min: "2026-12-01",
        max: "2026-12-31",
        size: "sm",
        disabled: true,
      },
    });

    const props = inputDateProps(wrapper);
    const value = props.modelValue as CalendarDate;
    expect([value.year, value.month, value.day]).toEqual([2026, 12, 22]);
    const min = props.minValue as CalendarDate;
    const max = props.maxValue as CalendarDate;
    expect([min.year, min.month, min.day]).toEqual([2026, 12, 1]);
    expect([max.year, max.month, max.day]).toEqual([2026, 12, 31]);
    expect(props.size).toBe("sm");
    expect(props.disabled).toBe(true);
  });

  it("接受 Date 类型的 min / max，非法值不阻断渲染", () => {
    const wrapper = mountComponent(DateInput, {
      props: {
        modelValue: "bad-value",
        min: new Date(2026, 0, 15),
        max: new Date(Number.NaN),
      },
    });

    const props = inputDateProps(wrapper);
    expect(props.modelValue).toBeNull();
    const min = props.minValue as CalendarDate;
    expect([min.year, min.month, min.day]).toEqual([2026, 1, 15]);
    expect(props.maxValue).toBeNull();
  });

  it("UInputDate 回传对象时输出 YYYY-MM-DD，清空时输出空字符串", async () => {
    const wrapper = mountComponent(DateInput, {
      props: { modelValue: "2026-12-22" },
    });

    const input = wrapper.findComponent({ name: "UInputDate" });
    input.vm.$emit("update:modelValue", new CalendarDate(2026, 7, 1));
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2026-07-01"]);

    input.vm.$emit("update:modelValue", null);
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([""]);
  });

  it("有值时显示清空按钮，点击后回传空字符串", async () => {
    const wrapper = mountComponent(DateInput, {
      props: { modelValue: "2026-12-22" },
    });

    const clear = wrapper.find('[data-slot="clear"]');
    expect(clear.exists()).toBe(true);
    await clear.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([""]);
  });

  it("空值或 clearable=false 时不显示清空按钮", () => {
    const empty = mountComponent(DateInput, { props: { modelValue: "" } });
    expect(empty.find('[data-slot="clear"]').exists()).toBe(false);

    const notClearable = mountComponent(DateInput, {
      props: { modelValue: "2026-12-22", clearable: false },
    });
    expect(notClearable.find('[data-slot="clear"]').exists()).toBe(false);
  });

  it("aria-label 透传到日粒度输入与月粒度触发器", () => {
    const day = mountComponent(DateInput, {
      props: { modelValue: "2026-12-22", ariaLabel: "开始日期" },
    });
    expect(day.find("[data-input-date]").attributes("aria-label")).toBe("开始日期");

    const month = mountComponent(DateInput, {
      props: { modelValue: "2026-12", granularity: "month", ariaLabel: "归档月份" },
    });
    expect(month.find('[data-slot="trigger"]').attributes("aria-label")).toBe("归档月份");
  });

  it("日历弹层选择日期后回传字符串并关闭", async () => {
    const wrapper = mountComponent(DateInput, {
      props: { modelValue: "2026-12-22", max: "2026-12-31" },
    });

    const calendar = wrapper.findComponent({ name: "UCalendar" });
    expect(calendar.exists()).toBe(true);
    const calendarProps = calendar.props() as Record<string, unknown>;
    const max = calendarProps.maxValue as CalendarDate;
    expect([max.year, max.month, max.day]).toEqual([2026, 12, 31]);

    calendar.vm.$emit("update:modelValue", new CalendarDate(2026, 12, 5));
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["2026-12-05"]);
  });
});
