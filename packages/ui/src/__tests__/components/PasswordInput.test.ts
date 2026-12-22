import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import PasswordInput from "../../components/form/PasswordInput.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/Input.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UInput",
      props: {
        modelValue: { type: String, default: "" },
        type: { type: String, default: "text" },
        id: { type: String, default: undefined },
        name: { type: String, default: undefined },
        placeholder: { type: String, default: undefined },
        disabled: Boolean,
        readonly: Boolean,
        autocomplete: { type: String, default: undefined },
        maxlength: { type: Number, default: undefined },
        size: { type: String, default: undefined },
        color: { type: String, default: undefined },
        variant: { type: String, default: undefined },
        ui: { type: Object, default: undefined },
      },
      emits: ["update:modelValue"],
      setup(props, { slots }) {
        return () =>
          h(
            "div",
            {
              "data-input": "",
              "data-type": props.type,
              "data-model": props.modelValue,
              "data-disabled": String(props.disabled),
            },
            [slots.leading?.(), slots.trailing?.()],
          );
      },
    }),
  };
});

type Wrapper = ReturnType<typeof mountComponent>;

function mountPassword(props: Record<string, unknown> = {}): Wrapper {
  return mountComponent(PasswordInput, { props });
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("PasswordInput", () => {
  it("默认以 password 类型渲染并显示切换按钮", () => {
    const wrapper = mountPassword({ modelValue: "secret" });
    expect(wrapper.find("[data-input]").attributes("data-type")).toBe("password");
    const toggle = wrapper.find('[data-slot="toggle"]');
    expect(toggle.exists()).toBe(true);
    expect(toggle.attributes("aria-label")).toBe(uiConfig.form.passwordShow);
    expect(toggle.attributes("aria-pressed")).toBe("false");
  });

  it("点击切换按钮切换明文并抛出 toggle", async () => {
    const wrapper = mountPassword({ modelValue: "secret" });
    await wrapper.find('[data-slot="toggle"]').trigger("click");
    expect(wrapper.find("[data-input]").attributes("data-type")).toBe("text");
    expect(wrapper.find('[data-slot="toggle"]').attributes("aria-label")).toBe(
      uiConfig.form.passwordHide,
    );
    expect(wrapper.emitted("toggle")?.at(-1)).toEqual([true]);

    await wrapper.find('[data-slot="toggle"]').trigger("click");
    expect(wrapper.find("[data-input]").attributes("data-type")).toBe("password");
    expect(wrapper.emitted("toggle")?.at(-1)).toEqual([false]);
  });

  it("hideToggle 时隐藏切换按钮", () => {
    const wrapper = mountPassword({ modelValue: "", hideToggle: true });
    expect(wrapper.find('[data-slot="toggle"]').exists()).toBe(false);
  });

  it("disabled 时切换按钮不响应", async () => {
    const wrapper = mountPassword({ modelValue: "secret", disabled: true });
    await wrapper.find('[data-slot="toggle"]').trigger("click");
    expect(wrapper.find("[data-input]").attributes("data-type")).toBe("password");
    expect(wrapper.emitted("toggle")).toBeUndefined();
  });

  it("输入值写回字符串并抛出 change", async () => {
    const wrapper = mountPassword({ modelValue: "" });
    wrapper.findComponent({ name: "UInput" }).vm.$emit("update:modelValue", "abc123");
    await nextTick();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["abc123"]);
    expect(wrapper.emitted("change")?.at(-1)).toEqual(["abc123"]);
  });

  it("值未变化时不重复抛出 change", async () => {
    const wrapper = mountPassword({ modelValue: "abc" });
    wrapper.findComponent({ name: "UInput" }).vm.$emit("update:modelValue", "abc");
    await nextTick();
    expect(wrapper.emitted("change")).toBeUndefined();
  });

  it("透传输入类属性到内部输入框", () => {
    const wrapper = mountComponent(PasswordInput, {
      props: { modelValue: "secret" },
      attrs: { "aria-invalid": "true", enterkeyhint: "go" },
    });
    const input = wrapper.find("[data-input]");
    expect(input.attributes("aria-invalid")).toBe("true");
    expect(input.attributes("enterkeyhint")).toBe("go");
  });

  it("showStrength 开启时按强度渲染等级与文案", () => {
    const weak = mountPassword({ modelValue: "abc", showStrength: true });
    expect(weak.find('[data-slot="strength"]').attributes("data-strength")).toBe("weak");
    expect(weak.find('[data-slot="strength-label"]').text()).toBe(uiConfig.form.passwordWeak);

    const medium = mountPassword({ modelValue: "Abcdefg1", showStrength: true });
    expect(medium.find('[data-slot="strength"]').attributes("data-strength")).toBe("medium");
    expect(medium.find('[data-slot="strength-label"]').text()).toBe(uiConfig.form.passwordMedium);

    const strong = mountPassword({ modelValue: "Abcdefg1!", showStrength: true });
    expect(strong.find('[data-slot="strength"]').attributes("data-strength")).toBe("strong");
    expect(strong.find('[data-slot="strength-label"]').text()).toBe(uiConfig.form.passwordStrong);
  });

  it("空值或未开启 showStrength 时隐藏强度条", () => {
    expect(
      mountPassword({ modelValue: "", showStrength: true }).find('[data-slot="strength"]').exists(),
    ).toBe(false);
    expect(
      mountPassword({ modelValue: "Abcdefg1!", showStrength: false })
        .find('[data-slot="strength"]')
        .exists(),
    ).toBe(false);
  });
});
