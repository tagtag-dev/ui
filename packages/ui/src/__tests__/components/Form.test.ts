import { describe, expect, it } from "vite-plus/test";
import { h, reactive } from "vue";
import Form from "../../components/form/Form.vue";
import FormItem from "../../components/form/FormItem.vue";
import { mountComponent, settle } from "../helpers/mount";

function findButton(wrapper: ReturnType<typeof mountComponent>, label: string) {
  return wrapper.findAll("button").find((button) => button.text() === label);
}

function mountForm(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  return mountComponent(Form, {
    props: { state: reactive({ name: "" }), ...props },
    slots: { default: '<input name="name" />', ...slots },
  });
}

describe("Form", () => {
  it("渲染默认页脚：取消 + 保存", async () => {
    const wrapper = mountForm();
    await settle();

    expect(findButton(wrapper, "取消")).toBeTruthy();
    expect(findButton(wrapper, "保存")).toBeTruthy();
  });

  it("提交表单抛 submit，取消按钮抛 cancel", async () => {
    const wrapper = mountForm();
    await settle();

    await wrapper.find("form").trigger("submit");
    await findButton(wrapper, "取消")?.trigger("click");

    expect(wrapper.emitted("submit")).toHaveLength(1);
    expect(wrapper.emitted("cancel")).toHaveLength(1);
  });

  it("提交事件载荷携带校验后的状态", async () => {
    const state = reactive({ name: "张三" });
    const wrapper = mountForm({ state });
    await settle();

    await wrapper.find("form").trigger("submit");
    await settle(2);

    const [event] = wrapper.emitted("submit")?.[0] ?? [];
    expect((event as { data?: unknown }).data).toBe(state);
  });

  it("loading 时禁用取消与提交", async () => {
    const wrapper = mountForm({ loading: true });
    await settle();

    expect(findButton(wrapper, "取消")?.attributes("disabled")).toBeDefined();
    expect(findButton(wrapper, "保存")?.attributes("disabled")).toBeDefined();
  });

  it("showFooter=false 隐藏页脚，showCancel=false 只保留提交", async () => {
    const noFooter = mountForm({ showFooter: false });
    await settle();
    expect(noFooter.find("form").findAll("button")).toHaveLength(0);

    const noCancel = mountForm({ showCancel: false });
    await settle();
    expect(findButton(noCancel, "取消")).toBeUndefined();
    expect(findButton(noCancel, "保存")).toBeTruthy();
  });

  it("支持自定义文案与 submit 插槽", async () => {
    const wrapper = mountForm(
      { submitLabel: "提交审核", cancelLabel: "稍后再说" },
      { submit: '<span class="submit-slot">确认提交</span>' },
    );
    await settle();

    expect(findButton(wrapper, "稍后再说")).toBeTruthy();
    expect(findButton(wrapper, "确认提交")).toBeTruthy();
    expect(wrapper.find(".submit-slot").exists()).toBe(true);
  });

  it("actions 与 footer 插槽替换默认页脚内容", async () => {
    const withActions = mountForm({}, { actions: '<span class="actions-slot">额外操作</span>' });
    await settle();
    expect(withActions.find(".actions-slot").exists()).toBe(true);
    expect(findButton(withActions, "保存")).toBeTruthy();

    const withFooter = mountForm({}, { footer: '<span class="footer-slot">自定义页脚</span>' });
    await settle();
    expect(withFooter.find(".footer-slot").exists()).toBe(true);
    expect(findButton(withFooter, "保存")).toBeUndefined();
  });

  it("columns 与 align 落到栅格和页脚对齐", async () => {
    const wrapper = mountForm({ columns: 2, align: "between" });
    await settle();

    expect(wrapper.find(".grid").classes()).toContain("sm:grid-cols-2");
    expect(wrapper.find("form > div:last-child").classes()).toContain("justify-between");
  });

  it("columns 非有限值时回退单列", async () => {
    for (const columns of [Number.NaN, Number.POSITIVE_INFINITY]) {
      const wrapper = mountForm({ columns });
      await settle();

      expect(wrapper.find(".grid").classes()).toContain("grid-cols-1");
      expect(wrapper.find(".grid").attributes("style") ?? "").not.toContain("NaN");
      expect(wrapper.find(".grid").attributes("style") ?? "").not.toContain("Infinity");
    }
  });

  it("暴露 setErrors 后错误消息渲染到对应字段", async () => {
    const state = reactive({ name: "" });
    const wrapper = mountComponent(Form, {
      props: { state },
      slots: {
        default: () =>
          h(FormItem, { name: "name", label: "名称" }, () => h("input", { name: "name" })),
      },
    });
    await settle();

    (
      wrapper.vm as unknown as { setErrors: (errors: { name: string; message: string }[]) => void }
    ).setErrors([{ name: "name", message: "名称必填" }]);
    await settle(3);

    expect(wrapper.text()).toContain("名称必填");
  });

  it("暴露 validate 与 submit 走底层表单流程", async () => {
    const wrapper = mountForm();
    await settle();
    const vm = wrapper.vm as unknown as {
      validate: () => Promise<unknown>;
      submit: () => Promise<void>;
    };

    await expect(vm.validate()).resolves.toBeTruthy();

    await vm.submit();
    await settle(2);

    expect(wrapper.emitted("submit")).toHaveLength(1);
  });

  it("自定义校验失败时抛 error 且不抛 submit", async () => {
    const wrapper = mountForm({ validate: () => [{ name: "name", message: "名称必填" }] });
    await settle();

    await wrapper.find("form").trigger("submit");
    await settle(3);

    expect(wrapper.emitted("error")).toHaveLength(1);
    const [event] = wrapper.emitted("error")?.[0] ?? [];
    expect((event as { errors?: unknown[] }).errors).toEqual([
      { name: "name", message: "名称必填" },
    ]);
    expect(wrapper.emitted("submit")).toBeUndefined();
  });
});
