import { describe, expect, it } from "vite-plus/test";
import AmountInput from "../../components/form/AmountInput.vue";
import { mountComponent, settle } from "../helpers/mount";

function inputValue(wrapper: ReturnType<typeof mountComponent>): string {
  return (wrapper.find("input").element as HTMLInputElement).value;
}

describe("AmountInput", () => {
  it("初始按 precision 格式化并渲染币种前缀", async () => {
    const wrapper = mountComponent(AmountInput, { props: { modelValue: 1234.5 } });
    await settle();

    expect(inputValue(wrapper)).toBe("1,234.50");
    expect(wrapper.find('[data-slot="leading"]').text()).toContain("¥");
  });

  it("聚焦显示纯数字，失焦按 precision 四舍五入", async () => {
    const wrapper = mountComponent(AmountInput, { props: { modelValue: 1234.5 } });
    await settle();

    const input = wrapper.find("input");
    await input.trigger("focus");
    expect(inputValue(wrapper)).toBe("1234.5");

    await input.setValue("2000.567");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([2000.567]);

    await input.trigger("blur");
    await settle(2);

    expect(inputValue(wrapper)).toBe("2,000.57");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([2000.57]);
  });

  it("失焦时把数值收敛到 [min, max]", async () => {
    const wrapper = mountComponent(AmountInput, { props: { min: 10, max: 100 } });
    await settle();

    const input = wrapper.find("input");
    await input.trigger("focus");
    await input.setValue("5");
    await input.trigger("blur");
    await settle(2);
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([10]);

    await input.trigger("focus");
    await input.setValue("500");
    await input.trigger("blur");
    await settle(2);
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([100]);
  });

  it("allowNegative=false 时负值收敛到 0", async () => {
    const wrapper = mountComponent(AmountInput, {
      props: { modelValue: -5, allowNegative: false },
    });
    await settle();

    const input = wrapper.find("input");
    await input.trigger("focus");
    await input.trigger("blur");
    await settle(2);

    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([0]);
    expect(inputValue(wrapper)).toBe("0.00");
  });

  it("非有限的 min/max 不会把金额变成 Infinity 或破坏下限", async () => {
    const wrapper = mountComponent(AmountInput, {
      props: {
        modelValue: 5,
        min: Number.POSITIVE_INFINITY,
        max: Number.NEGATIVE_INFINITY,
      },
    });
    await settle();

    const input = wrapper.find("input");
    await input.trigger("focus");
    await input.setValue("6");
    await input.trigger("blur");
    await settle(2);

    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([6]);
    expect(inputValue(wrapper)).toBe("6.00");

    const noNegative = mountComponent(AmountInput, {
      props: { modelValue: -3, allowNegative: false, min: Number.NaN },
    });
    await settle();
    const noNegativeInput = noNegative.find("input");
    await noNegativeInput.trigger("focus");
    await noNegativeInput.trigger("blur");
    await settle(2);

    expect(noNegative.emitted("update:modelValue")?.at(-1)).toEqual([0]);
  });

  it("非法输入在失焦后清空并回传 null", async () => {
    const wrapper = mountComponent(AmountInput, { props: { modelValue: 5 } });
    await settle();

    const input = wrapper.find("input");
    await input.trigger("focus");
    await input.setValue("abc");
    await input.trigger("blur");
    await settle(2);

    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([null]);
    expect(inputValue(wrapper)).toBe("");
  });

  it("currency 为空字符串时不渲染前缀", async () => {
    const wrapper = mountComponent(AmountInput, { props: { modelValue: 12, currency: "" } });
    await settle();

    expect(wrapper.find('[data-slot="leading"]').exists()).toBe(false);
    expect(wrapper.text()).not.toContain("¥");
  });

  it("非聚焦时外部 modelValue 变化会重新格式化", async () => {
    const wrapper = mountComponent(AmountInput, { props: { modelValue: 1 } });
    await settle();

    await wrapper.setProps({ modelValue: 88 });
    await settle(2);

    expect(inputValue(wrapper)).toBe("88.00");
  });
});
