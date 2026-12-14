import { describe, expect, it } from "vite-plus/test";
import FormItem from "../../components/form/FormItem.vue";
import { mountComponent, settle } from "../helpers/mount";

describe("FormItem", () => {
  it("渲染标签、描述与字段控件", async () => {
    const wrapper = mountComponent(FormItem, {
      props: { name: "email", label: "邮箱", description: "常用邮箱" },
      slots: { default: '<input name="email" value="x" />' },
    });
    await settle();

    expect(wrapper.find('[data-slot="label"]').text()).toBe("邮箱");
    expect(wrapper.find('[data-slot="description"]').text()).toBe("常用邮箱");
    expect(wrapper.find('input[name="email"]').exists()).toBe(true);
  });

  it("required 给标签追加必填标记", async () => {
    const wrapper = mountComponent(FormItem, {
      props: { name: "email", label: "邮箱", required: true },
    });
    await settle();

    expect(wrapper.find('[data-slot="label"]').classes()).toContain("after:text-error");
  });

  it("span 映射到根节点栅格类", async () => {
    const cases: Array<[1 | 2 | 3 | "full", string | undefined]> = [
      [2, "sm:col-span-2"],
      [3, "sm:col-span-3"],
      ["full", "sm:col-span-full"],
      [1, undefined],
    ];

    for (const [span, expected] of cases) {
      const wrapper = mountComponent(FormItem, { props: { label: "字段", span } });
      await settle();
      const root = wrapper.find('[data-slot="root"]');
      if (expected) expect(root.classes()).toContain(expected);
      else expect(root.classes().some((name) => name.startsWith("sm:col-span"))).toBe(false);
      wrapper.unmount();
    }
  });

  it("class 与 ui.root 合并到根节点", async () => {
    const wrapper = mountComponent(FormItem, {
      props: { label: "字段", class: "item-extra", ui: { root: "item-ui" } },
    });
    await settle();

    const classes = wrapper.find('[data-slot="root"]').classes();
    expect(classes).toContain("item-extra");
    expect(classes).toContain("item-ui");
  });

  it("label / description / help 插槽按需转发", async () => {
    const wrapper = mountComponent(FormItem, {
      slots: {
        label: '<span class="label-slot">自定义标签</span>',
        description: '<span class="desc-slot">自定义描述</span>',
        help: '<span class="help-slot">帮助文案</span>',
      },
    });
    await settle();

    expect(wrapper.find(".label-slot").text()).toBe("自定义标签");
    expect(wrapper.find(".desc-slot").text()).toBe("自定义描述");
    expect(wrapper.find(".help-slot").text()).toBe("帮助文案");
  });

  it("orientation 透传为水平布局", async () => {
    const wrapper = mountComponent(FormItem, {
      props: { label: "字段", orientation: "horizontal" },
    });
    await settle();

    expect(wrapper.find('[data-slot="root"]').attributes("data-orientation")).toBe("horizontal");
  });
});
