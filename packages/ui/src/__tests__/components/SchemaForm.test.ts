import { describe, expect, it } from "vite-plus/test";
import { h, reactive } from "vue";
import type { FormFieldSchema } from "../../ui";
import SchemaForm from "../../components/form/SchemaForm.vue";
import { mountComponent, settle } from "../helpers/mount";

function makeFields(): FormFieldSchema[] {
  return [
    { name: "name", label: "姓名", required: true, placeholder: "请输入姓名" },
    {
      name: "company",
      label: "公司名称",
      visible: (state) => state.type === "company",
    },
  ];
}

describe("SchemaForm", () => {
  it("按 fields 渲染标签与控件，隐藏字段不渲染", async () => {
    const state = reactive<Record<string, unknown>>({ name: "", type: "person" });
    const wrapper = mountComponent(SchemaForm, { props: { state, fields: makeFields() } });
    await settle();

    expect(wrapper.text()).toContain("姓名");
    expect(wrapper.text()).not.toContain("公司名称");
    expect(wrapper.find("input").attributes("placeholder")).toBe("请输入姓名");
  });

  it("字段值写回 state 并抛 change", async () => {
    const state = reactive<Record<string, unknown>>({ name: "", type: "person" });
    const wrapper = mountComponent(SchemaForm, {
      props: { state, fields: makeFields(), showFooter: false },
    });
    await settle();

    await wrapper.find("input").setValue("李四");

    expect(state.name).toBe("李四");
    expect(wrapper.emitted("change")?.[0]).toEqual(["name", "李四", state]);
  });

  it("visible 依赖 state 变化后显示条件字段", async () => {
    const state = reactive<Record<string, unknown>>({ name: "", type: "person" });
    const wrapper = mountComponent(SchemaForm, { props: { state, fields: makeFields() } });
    await settle();

    state.type = "company";
    await settle();

    expect(wrapper.text()).toContain("公司名称");
  });

  it("字段级 disabled 传给控件", async () => {
    const state = reactive<Record<string, unknown>>({ name: "锁定", lock: true });
    const fields: FormFieldSchema[] = [
      { name: "name", label: "姓名", disabled: (value) => value.lock === true },
    ];
    const wrapper = mountComponent(SchemaForm, { props: { state, fields } });
    await settle();

    expect(wrapper.find("input").attributes("disabled")).toBeDefined();
  });

  it("自定义 field-<name> 插槽可读取值并写回", async () => {
    const state = reactive<Record<string, unknown>>({ name: "初始值" });
    const fields: FormFieldSchema[] = [{ name: "name", label: "姓名" }];
    const wrapper = mountComponent(SchemaForm, {
      props: { state, fields },
      slots: {
        "field-name": (slotProps: { value: unknown; setValue: (value: unknown) => void }) =>
          h(
            "button",
            {
              class: "custom-field",
              onClick: () => slotProps.setValue("槽位值"),
            },
            String(slotProps.value),
          ),
      },
    });
    await settle();

    const custom = wrapper.find(".custom-field");
    expect(custom.text()).toBe("初始值");

    await custom.trigger("click");
    expect(state.name).toBe("槽位值");
  });

  it("提交事件载荷携带当前状态", async () => {
    const state = reactive<Record<string, unknown>>({ name: "李四" });
    const wrapper = mountComponent(SchemaForm, {
      props: { state, fields: [{ name: "name", label: "姓名" }] },
    });
    await settle();

    await wrapper.find("form").trigger("submit");
    await settle(2);

    const [event] = wrapper.emitted("submit")?.[0] ?? [];
    expect((event as { data?: unknown }).data).toBe(state);
  });

  it("校验失败时抛带 errors 的 error 事件", async () => {
    const state = reactive<Record<string, unknown>>({ name: "" });
    const wrapper = mountComponent(SchemaForm, {
      props: { state, fields: [{ name: "name", label: "姓名", required: true }] },
    });
    await settle();

    await wrapper.find("form").trigger("submit");
    await settle(3);

    const [event] = wrapper.emitted("error")?.[0] ?? [];
    expect((event as { errors?: { name?: string; message?: string }[] }).errors).toEqual([
      expect.objectContaining({ name: "name", message: "此项为必填项" }),
    ]);
    expect(wrapper.emitted("submit")).toBeUndefined();
  });

  it("columns 与 align 透传给底层 Form", async () => {
    const state = reactive<Record<string, unknown>>({ name: "" });
    const wrapper = mountComponent(SchemaForm, {
      props: { state, fields: makeFields(), columns: 2, align: "between" },
    });
    await settle();

    expect(wrapper.html()).toContain("sm:grid-cols-2");
  });
});
