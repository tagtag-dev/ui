import { describe, expect, it } from "vite-plus/test";
import { nextTick } from "vue";
import UInput from "@nuxt/ui/components/Input.vue";
import PhoneInput from "../../components/form/PhoneInput.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

function mountPhone(props: Record<string, unknown> = {}) {
  return mountComponent(PhoneInput, { props });
}

function emitInput(wrapper: ReturnType<typeof mountPhone>, value: unknown): void {
  const input = wrapper.findComponent(UInput) as unknown as {
    vm: { $emit: (event: string, ...args: unknown[]) => void };
  };
  input.vm.$emit("update:modelValue", value);
}

function emitFocus(wrapper: ReturnType<typeof mountPhone>): Promise<void> {
  const input = wrapper.findComponent(UInput) as unknown as {
    vm: { $emit: (event: string, ...args: unknown[]) => void };
  };
  input.vm.$emit("focus");
  return nextTick();
}

function emitBlur(wrapper: ReturnType<typeof mountPhone>): Promise<void> {
  const input = wrapper.findComponent(UInput) as unknown as {
    vm: { $emit: (event: string, ...args: unknown[]) => void };
  };
  input.vm.$emit("blur");
  return nextTick();
}

function inputValue(wrapper: ReturnType<typeof mountPhone>): string {
  return (wrapper.find("input").element as HTMLInputElement).value;
}

describe("PhoneInput", () => {
  it("默认展示 +86 前缀与手机号占位文案", () => {
    const wrapper = mountPhone();

    expect(wrapper.text()).toContain("+86");
    expect(wrapper.find("input").attributes("placeholder")).toBe(uiConfig.form.phonePlaceholder);
    expect(wrapper.find("input").attributes("type")).toBe("tel");
  });

  it("自定义国家码与隐藏前缀", () => {
    expect(mountPhone({ countryCode: "1" }).text()).toContain("+1");
    expect(mountPhone({ showCountryCode: false }).text()).not.toContain("+86");
  });

  it("按前缀字符数预留左内边距，避免前缀与输入内容重叠", () => {
    expect(mountPhone().find("input").attributes("style")).toContain(
      "padding-inline-start: calc(3ch + 1.25rem)",
    );
    expect(mountPhone({ countryCode: "886" }).find("input").attributes("style")).toContain(
      "calc(4ch + 1.25rem)",
    );
    expect(
      mountPhone({ showCountryCode: false }).find("input").attributes("style"),
    ).toBeUndefined();
  });

  it("初始值按 3-4-4 分组展示", () => {
    const wrapper = mountPhone({ modelValue: "13800138000" });

    expect(inputValue(wrapper)).toBe("138 0013 8000");
  });

  it("format=false 时展示纯数字", () => {
    const wrapper = mountPhone({ modelValue: "13800138000", format: false });

    expect(inputValue(wrapper)).toBe("13800138000");
  });

  it("输入时只保留数字并按 maxlength 截断，同步 model", async () => {
    const wrapper = mountPhone({ modelValue: "" });
    await emitFocus(wrapper);

    emitInput(wrapper, "138-0013-8000-999");
    await nextTick();

    expect(inputValue(wrapper)).toBe("13800138000");
    expect(wrapper.emitted("update:modelValue")?.at(-1)?.[0]).toBe("13800138000");
  });

  it("聚焦时去掉分组，失焦后恢复分组", async () => {
    const wrapper = mountPhone({ modelValue: "13800138000" });

    await emitFocus(wrapper);
    expect(inputValue(wrapper)).toBe("13800138000");

    await emitBlur(wrapper);
    expect(inputValue(wrapper)).toBe("138 0013 8000");
  });

  it("非聚焦时外部 model 变化会重新格式化", async () => {
    const wrapper = mountPhone({ modelValue: "13800138000" });

    await wrapper.setProps({ modelValue: "13900139000" });
    await nextTick();

    expect(inputValue(wrapper)).toBe("139 0013 9000");
  });

  it("聚焦期间外部 model 变化不打断正在输入的内容", async () => {
    const wrapper = mountPhone({ modelValue: "13800138000" });
    await emitFocus(wrapper);

    await wrapper.setProps({ modelValue: "13900139000" });
    await nextTick();

    expect(inputValue(wrapper)).toBe("13800138000");
  });

  it("切换 format 会按新规则重新展示", async () => {
    const wrapper = mountPhone({ modelValue: "13800138000", format: false });
    expect(inputValue(wrapper)).toBe("13800138000");

    await wrapper.setProps({ format: true });
    await nextTick();

    expect(inputValue(wrapper)).toBe("138 0013 8000");
  });

  it("disabled / readonly / name / id 透传", () => {
    const wrapper = mountPhone({ disabled: true, readonly: true, name: "phone", id: "phone-id" });
    const el = wrapper.find("input").element as HTMLInputElement;

    expect(el.disabled).toBe(true);
    expect(el.readOnly).toBe(true);
    expect(el.name).toBe("phone");
    expect(el.id).toBe("phone-id");
  });
});
