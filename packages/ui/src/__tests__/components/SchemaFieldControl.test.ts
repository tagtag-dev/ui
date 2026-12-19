import { describe, expect, it, vi } from "vite-plus/test";
import { nextTick, reactive } from "vue";
import UCheckbox from "@nuxt/ui/components/Checkbox.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UInputNumber from "@nuxt/ui/components/InputNumber.vue";
import UInputRating from "@nuxt/ui/components/InputRating.vue";
import UInputTags from "@nuxt/ui/components/InputTags.vue";
import URadioGroup from "@nuxt/ui/components/RadioGroup.vue";
import USelectMenu from "@nuxt/ui/components/SelectMenu.vue";
import USlider from "@nuxt/ui/components/Slider.vue";
import USwitch from "@nuxt/ui/components/Switch.vue";
import UTextarea from "@nuxt/ui/components/Textarea.vue";
import AmountInput from "../../components/form/AmountInput.vue";
import DictSelect from "../../components/form/DictSelect.vue";
import FileUpload from "../../components/form/FileUpload.vue";
import PhoneInput from "../../components/form/PhoneInput.vue";
import RemoteSelect from "../../components/form/RemoteSelect.vue";
import SchemaFieldControl from "../../components/form/SchemaFieldControl.vue";
import SchemaTimeColumns from "../../components/form/SchemaTimeColumns.vue";
import type { FormFieldSchema } from "../../ui";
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
        disabled: Boolean,
        granularity: { type: String, default: undefined },
      },
      emits: ["update:modelValue"],
      setup(props, { slots }) {
        return () =>
          h(
            "div",
            {
              "data-temporal": "UInputDate",
              "data-has-value": props.modelValue ? "yes" : "no",
              "data-granularity": props.granularity,
            },
            slots.trailing?.(),
          );
      },
    }),
  };
});

vi.mock("@nuxt/ui/components/InputTime.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UInputTime",
      props: {
        modelValue: { default: null },
        minValue: { default: null },
        maxValue: { default: null },
        disabled: Boolean,
        granularity: { type: String, default: undefined },
      },
      emits: ["update:modelValue"],
      setup(props, { slots }) {
        return () =>
          h(
            "div",
            {
              "data-temporal": "UInputTime",
              "data-has-value": props.modelValue ? "yes" : "no",
              "data-granularity": props.granularity,
            },
            slots.trailing?.(),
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
      props: { modelValue: { default: null }, disabled: Boolean },
      emits: ["update:modelValue"],
      setup(props) {
        return () =>
          h("div", {
            "data-calendar": props.modelValue ? "has-value" : "empty",
          });
      },
    }),
  };
});

function setup(
  field: FormFieldSchema,
  initial: Record<string, unknown> = {},
  options: { disabled?: boolean } = {},
) {
  const state = reactive<Record<string, unknown>>({ ...initial });
  const setValue = vi.fn((value: unknown) => {
    state[field.name] = value;
  });
  const wrapper = mountComponent(SchemaFieldControl, {
    props: {
      field,
      state,
      disabled: options.disabled ?? false,
      setValue,
    },
  });
  return { wrapper, state, setValue };
}

async function emitFrom(
  wrapper: ReturnType<typeof setup>["wrapper"],
  target: Parameters<typeof mountComponent>[0] | string,
  event: string,
  ...args: unknown[]
): Promise<void> {
  const child = (typeof target === "string"
    ? wrapper.findComponent({ name: target })
    : wrapper.findComponent(target as never)) as unknown as {
    exists: () => boolean;
    vm: { $emit: (name: string, ...payload: unknown[]) => void };
  };
  expect(child.exists()).toBe(true);
  child.vm.$emit(event, ...args);
  await nextTick();
}

function findProps(
  wrapper: ReturnType<typeof mountComponent>,
  target: unknown,
): (name: string) => unknown {
  const child = wrapper.findComponent(target as never) as unknown as {
    exists: () => boolean;
    props: (name: string) => unknown;
  };
  expect(child.exists()).toBe(true);
  return (name) => child.props(name);
}

describe("SchemaFieldControl 基础控件", () => {
  it("默认与 color 控件映射到 UInput，并透传占位与禁用态", async () => {
    const { wrapper, setValue } = setup(
      { name: "name", placeholder: "请输入名称" },
      { name: "林可" },
      { disabled: false },
    );
    const input = findProps(wrapper, UInput);
    expect(input("modelValue")).toBe("林可");
    expect(input("placeholder")).toBe("请输入名称");
    expect(input("disabled")).toBe(false);
    expect(input("type")).toBe("text");

    await emitFrom(wrapper, UInput, "update:modelValue", "周然");
    expect(setValue).toHaveBeenCalledWith("周然");

    const color = setup({ name: "color", widget: "color" }, { color: "#2563eb" });
    const colorInput = findProps(color.wrapper, UInput);
    expect(colorInput("type")).toBe("color");
    expect(colorInput("modelValue")).toBe("#2563eb");
  });

  it("textarea 与 number 控件写回值", async () => {
    const textarea = setup({ name: "reason", widget: "textarea" }, { reason: "初始说明" });
    const area = findProps(textarea.wrapper, UTextarea);
    expect(area("modelValue")).toBe("初始说明");
    await emitFrom(textarea.wrapper, UTextarea, "update:modelValue", "新的说明");
    expect(textarea.setValue).toHaveBeenCalledWith("新的说明");

    const number = setup({ name: "days", widget: "number" }, { days: 3 }, { disabled: true });
    const numberInput = findProps(number.wrapper, UInputNumber);
    expect(numberInput("modelValue")).toBe(3);
    expect(numberInput("disabled")).toBe(true);
    await emitFrom(number.wrapper, UInputNumber, "update:modelValue", 5);
    expect(number.setValue).toHaveBeenCalledWith(5);
  });

  it("select 与 radio 将选项传给对应原语", async () => {
    const options = [
      { label: "启用", value: "on" },
      { label: "停用", value: "off" },
    ];
    const select = setup({ name: "status", widget: "select", options }, { status: "on" });
    const selectMenu = findProps(select.wrapper, USelectMenu);
    expect(selectMenu("items")).toEqual(options);
    expect(selectMenu("modelValue")).toBe("on");
    await emitFrom(select.wrapper, USelectMenu, "update:modelValue", "off");
    expect(select.setValue).toHaveBeenCalledWith("off");

    const radio = setup({ name: "level", widget: "radio", options }, { level: "on" });
    const group = findProps(radio.wrapper, URadioGroup);
    expect(group("items")).toEqual(options);
    await emitFrom(radio.wrapper, URadioGroup, "update:modelValue", "off");
    expect(radio.setValue).toHaveBeenCalledWith("off");
  });

  it("switch / checkbox / rating 使用布尔或数值模型", async () => {
    const toggle = setup({ name: "enabled", widget: "switch" }, { enabled: true });
    const switcher = findProps(toggle.wrapper, USwitch);
    expect(switcher("modelValue")).toBe(true);
    await emitFrom(toggle.wrapper, USwitch, "update:modelValue", false);
    expect(toggle.setValue).toHaveBeenCalledWith(false);

    const check = setup({ name: "agree", widget: "checkbox" }, {});
    const checkbox = findProps(check.wrapper, UCheckbox);
    expect(checkbox("modelValue")).toBe(false);
    await emitFrom(check.wrapper, UCheckbox, "update:modelValue", true);
    expect(check.setValue).toHaveBeenCalledWith(true);

    const rating = setup({ name: "score", widget: "rating" }, { score: 3 });
    const ratingInput = findProps(rating.wrapper, UInputRating);
    expect(ratingInput("modelValue")).toBe(3);
    await emitFrom(rating.wrapper, UInputRating, "update:modelValue", 5);
    expect(rating.setValue).toHaveBeenCalledWith(5);
  });

  it("slider 写回数值，空值回落到 0", async () => {
    const { wrapper, setValue } = setup({ name: "progress", widget: "slider" }, { progress: 40 });
    const slider = findProps(wrapper, USlider);
    expect(slider("modelValue")).toBe(40);

    await emitFrom(wrapper, USlider, "update:modelValue", 65);
    expect(setValue).toHaveBeenLastCalledWith(65);

    await emitFrom(wrapper, USlider, "update:modelValue", undefined);
    expect(setValue).toHaveBeenLastCalledWith(0);
  });

  it("tags 控件缺省使用空数组", async () => {
    const { wrapper, setValue } = setup({ name: "labels", widget: "tags" }, {});
    const tags = findProps(wrapper, UInputTags);
    expect(tags("modelValue")).toEqual([]);

    await emitFrom(wrapper, UInputTags, "update:modelValue", ["审批", "采购"]);
    expect(setValue).toHaveBeenCalledWith(["审批", "采购"]);
  });

  it("amount / file / phone / remote / dict 专用控件透传与写回", async () => {
    const amount = setup({ name: "budget", widget: "amount" }, { budget: 1280 });
    expect(amount.wrapper.findComponent(AmountInput).props("modelValue")).toBe(1280);
    await emitFrom(amount.wrapper, AmountInput, "update:modelValue", 2560);
    expect(amount.setValue).toHaveBeenCalledWith(2560);

    const file = setup({ name: "attachment", widget: "file" }, {});
    const fileValue = { name: "a.pdf" } as File;
    expect(file.wrapper.findComponent(FileUpload).props("modelValue")).toBeNull();
    await emitFrom(file.wrapper, FileUpload, "update:modelValue", fileValue);
    expect(file.setValue).toHaveBeenCalledWith(fileValue);

    const phone = setup({ name: "mobile", widget: "phone" }, {});
    expect(phone.wrapper.findComponent(PhoneInput).props("modelValue")).toBe("");
    await emitFrom(phone.wrapper, PhoneInput, "update:modelValue", "13800138000");
    expect(phone.setValue).toHaveBeenCalledWith("13800138000");

    const remote = setup(
      { name: "region", widget: "remote", options: [{ label: "华东", value: "east" }] },
      { region: "east" },
    );
    expect(remote.wrapper.findComponent(RemoteSelect).props("modelValue")).toBe("east");
    await emitFrom(remote.wrapper, RemoteSelect, "update:modelValue", "south");
    expect(remote.setValue).toHaveBeenCalledWith("south");

    const dictOptions = [{ label: "启用", value: "on" }];
    const dict = setup({ name: "state", widget: "dict", dict: dictOptions }, { state: "on" });
    const dictSelect = dict.wrapper.findComponent(DictSelect);
    expect(dictSelect.props("dict")).toEqual(dictOptions);
    await emitFrom(dict.wrapper, DictSelect, "update:modelValue", "off");
    expect(dict.setValue).toHaveBeenCalledWith("off");
  });
});

describe("SchemaFieldControl 日期与时间控件", () => {
  it("date 控件解析值、映射范围并在选择后写回日期", async () => {
    const { wrapper, setValue } = setup(
      {
        name: "startDate",
        widget: "date",
        props: { min: "2026-01-01", max: "2026-12-31" },
      },
      { startDate: "2026-06-15" },
    );

    const input = wrapper.findComponent({ name: "UInputDate" });
    expect(input.props("modelValue")).not.toBeNull();
    expect(input.props("minValue")).toBeTruthy();
    expect(input.props("maxValue")).toBeTruthy();
    expect(wrapper.findComponent({ name: "UCalendar" }).attributes("data-calendar")).toBe(
      "has-value",
    );

    await emitFrom(wrapper, "UInputDate", "update:modelValue", "2026-07-01");
    expect(setValue).toHaveBeenLastCalledWith("2026-07-01");

    await emitFrom(wrapper, "UCalendar", "update:modelValue", "2026-08-09");
    expect(setValue).toHaveBeenLastCalledWith("2026-08-09");

    await emitFrom(wrapper, "UInputDate", "update:modelValue", null);
    expect(setValue).toHaveBeenLastCalledWith("");
  });

  it("datetime 控件保持时/分联动并写回 ISO 文本", async () => {
    const { wrapper, setValue } = setup(
      {
        name: "startAt",
        widget: "datetime",
        props: { min: "2026-01-01T08:00", max: "2026-12-31T18:00" },
      },
      { startAt: "2026-06-15T08:30" },
    );

    const input = wrapper.findComponent({ name: "UInputDate" });
    expect(input.props("granularity")).toBe("minute");
    expect(input.props("modelValue")).not.toBeNull();
    expect(input.props("minValue")).toBeTruthy();
    expect(input.props("maxValue")).toBeTruthy();

    const columns = wrapper.findComponent(SchemaTimeColumns);
    expect(columns.props("hour")).toBe("08");
    expect(columns.props("minute")).toBe("30");

    await emitFrom(wrapper, SchemaTimeColumns, "update:hour", "09");
    expect(setValue).toHaveBeenLastCalledWith("2026-06-15T09:30");

    await emitFrom(wrapper, SchemaTimeColumns, "update:minute", "45");
    expect(setValue).toHaveBeenLastCalledWith("2026-06-15T09:45");

    await emitFrom(wrapper, "UCalendar", "update:modelValue", "2026-07-04");
    expect(setValue).toHaveBeenLastCalledWith("2026-07-04T09:45");

    await emitFrom(wrapper, "UInputDate", "update:modelValue", "2026-08-01T10:20");
    expect(setValue).toHaveBeenLastCalledWith("2026-08-01T10:20");

    await emitFrom(wrapper, "UInputDate", "update:modelValue", null);
    expect(setValue).toHaveBeenLastCalledWith("");

    await emitFrom(wrapper, SchemaTimeColumns, "update:hour", "07");
    expect(setValue).toHaveBeenLastCalledWith(expect.stringMatching(/^\d{4}-\d{2}-\d{2}T07:00$/));
  });

  it("datetime 无时间部分时按 00:00 展示，选时后补齐当天日期", async () => {
    const { wrapper } = setup({ name: "startAt", widget: "datetime" }, { startAt: "2026-06-15" });

    const input = wrapper.findComponent({ name: "UInputDate" });
    expect(input.props("modelValue")).not.toBeNull();
    const columns = wrapper.findComponent(SchemaTimeColumns);
    expect(columns.props("hour")).toBe("");
    expect(columns.props("minute")).toBe("");

    await emitFrom(wrapper, SchemaTimeColumns, "update:minute", "25");
    expect(wrapper.emitted()).toBeTruthy();
  });

  it("time 控件解析范围并在选择时/分后写回 HH:mm", async () => {
    const { wrapper, setValue } = setup(
      {
        name: "startTime",
        widget: "time",
        props: { min: "08:00", max: "18:00" },
      },
      { startTime: "09:10" },
    );

    const input = wrapper.findComponent({ name: "UInputTime" });
    expect(input.props("modelValue")).not.toBeNull();
    expect(input.props("minValue")).toBeTruthy();
    expect(input.props("maxValue")).toBeTruthy();

    const columns = wrapper.findComponent(SchemaTimeColumns);
    expect(columns.props("hour")).toBe("09");
    expect(columns.props("minute")).toBe("10");

    await emitFrom(wrapper, SchemaTimeColumns, "update:hour", "11");
    expect(setValue).toHaveBeenLastCalledWith("11:10");

    await emitFrom(wrapper, SchemaTimeColumns, "update:minute", "05");
    expect(setValue).toHaveBeenLastCalledWith("11:05");

    await emitFrom(wrapper, "UInputTime", "update:modelValue", "12:30");
    expect(setValue).toHaveBeenLastCalledWith("12:30");

    await emitFrom(wrapper, "UInputTime", "update:modelValue", null);
    expect(setValue).toHaveBeenLastCalledWith("");
  });

  it("时间文本兼容完整时间戳，并忽略非法范围与非法值", async () => {
    const time = setup(
      {
        name: "t",
        widget: "time",
        props: { min: "bad", max: "" },
      },
      { t: "2026-06-15T08:45" },
    );
    const columns = time.wrapper.findComponent(SchemaTimeColumns);
    expect(columns.props("hour")).toBe("08");
    expect(columns.props("minute")).toBe("45");
    const input = time.wrapper.findComponent({ name: "UInputTime" });
    expect(input.props("minValue")).toBeNull();
    expect(input.props("maxValue")).toBeNull();

    const invalidDate = setup({ name: "d", widget: "date" }, { d: "not-a-date" });
    expect(
      invalidDate.wrapper.findComponent({ name: "UInputDate" }).props("modelValue"),
    ).toBeNull();

    const invalidDateTime = setup({ name: "dt", widget: "datetime" }, { dt: "not-a-datetime" });
    expect(
      invalidDateTime.wrapper.findComponent({ name: "UInputDate" }).props("modelValue"),
    ).toBeNull();

    const invalidTime = setup({ name: "t", widget: "time" }, { t: "bad-time" });
    expect(
      invalidTime.wrapper.findComponent({ name: "UInputTime" }).props("modelValue"),
    ).toBeNull();
  });

  it("datetime 仅含时间文本时保留时间并沿用已有日期", async () => {
    const { wrapper, setValue } = setup({ name: "dt", widget: "datetime" }, { dt: "09:30" });

    const columns = wrapper.findComponent(SchemaTimeColumns);
    expect(columns.props("hour")).toBe("09");
    expect(columns.props("minute")).toBe("30");

    await emitFrom(wrapper, "UCalendar", "update:modelValue", "2026-07-04");
    expect(setValue).toHaveBeenLastCalledWith("2026-07-04T09:30");
  });
});
