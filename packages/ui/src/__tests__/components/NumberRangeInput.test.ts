import { describe, expect, it } from "vite-plus/test";
import NumberRangeInput from "../../components/form/NumberRangeInput.vue";
import { mountComponent, settle } from "../helpers/mount";

describe("NumberRangeInput", () => {
  it("按 min/max 渲染两个输入并显示分隔符", async () => {
    const wrapper = mountComponent(NumberRangeInput, {
      props: { modelValue: { min: 1, max: 9 }, separator: "至" },
    });
    await settle(1);

    const inputs = wrapper.findAll("input");
    expect(inputs).toHaveLength(2);
    expect((inputs[0]!.element as HTMLInputElement).value).toBe("1");
    expect((inputs[1]!.element as HTMLInputElement).value).toBe("9");
    expect(wrapper.text()).toContain("至");
  });

  it("修改左端写回 { min, max } 并保留右端", async () => {
    const wrapper = mountComponent(NumberRangeInput, {
      props: { modelValue: { min: 1, max: 9 } },
    });
    await settle(1);

    await wrapper.findAll("input")[0]?.setValue("5");
    await wrapper.findAll("input")[0]?.trigger("blur");

    expect(wrapper.emitted("update:modelValue")?.at(-1)?.[0]).toEqual({ min: 5, max: 9 });
  });

  it("清空一端归一化为 null", async () => {
    const wrapper = mountComponent(NumberRangeInput, {
      props: { modelValue: { min: 2, max: 8 } },
    });
    await settle(1);

    await wrapper.findAll("input")[1]?.setValue("");
    await wrapper.findAll("input")[1]?.trigger("blur");

    expect(wrapper.emitted("update:modelValue")?.at(-1)?.[0]).toEqual({ min: 2, max: null });
  });

  it("name 透传到两个数值输入框", async () => {
    const wrapper = mountComponent(NumberRangeInput, {
      props: { modelValue: { min: 1, max: 9 }, name: "price" },
    });
    await settle(1);

    const fields = wrapper.findAllComponents({ name: "InputNumber" });
    expect(fields.map((field) => field.props("name"))).toEqual(["price", "price"]);
  });

  it("separator 为空时不渲染分隔符", async () => {
    const wrapper = mountComponent(NumberRangeInput, {
      props: { modelValue: { min: null, max: null }, separator: "" },
    });
    await settle(1);

    expect(wrapper.find('[data-slot="separator"]').exists()).toBe(false);
  });

  it("错误模型值按空区间归一化", async () => {
    const wrapper = mountComponent(NumberRangeInput, {
      props: { modelValue: { min: Number.NaN, max: 3 } },
    });
    await settle(1);

    const inputs = wrapper.findAll("input");
    expect((inputs[0]!.element as HTMLInputElement).value).toBe("");
    expect((inputs[1]!.element as HTMLInputElement).value).toBe("3");
  });
});
