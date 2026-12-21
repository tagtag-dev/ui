import { describe, expect, it } from "vite-plus/test";
import { h, type Slot } from "vue";
import SchemaFields from "../../components/form/SchemaFields.vue";
import type { FormFieldSchema } from "../../ui";
import { mountComponent, settle } from "../helpers/mount";

const fields: FormFieldSchema[] = [
  {
    name: "layout",
    container: "group",
    label: "基本信息",
    children: [
      { name: "name", label: "姓名" },
      {
        name: "inner",
        container: "grid",
        columns: 2,
        children: [{ name: "email", label: "邮箱" }],
      },
    ],
  },
];

describe("SchemaFields", () => {
  it("递归渲染容器与叶子字段", async () => {
    const wrapper = mountComponent(SchemaFields, {
      props: { fields, state: {} },
    });
    await settle();

    expect(wrapper.text()).toContain("基本信息");
    expect(wrapper.find('input[name="name"]').exists()).toBe(true);
    expect(wrapper.find('input[name="email"]').exists()).toBe(true);
  });

  it("宿主自定义插槽在容器子字段中生效", async () => {
    const emailSlot = ((payload: unknown) => {
      const value = (payload as { value?: unknown }).value;
      return [
        h("input", {
          "data-custom": "email",
          name: "email",
          value: typeof value === "string" ? value : "",
        }),
      ];
    }) as Slot;

    const hostSlots: Record<string, Slot | undefined> = {
      "field-email": emailSlot,
    };

    const wrapper = mountComponent(SchemaFields, {
      props: { fields, state: { email: "a@b.com" }, hostSlots },
    });
    await settle();

    const custom = wrapper.find('input[data-custom="email"]');
    expect(custom.exists()).toBe(true);
    expect((custom.element as HTMLInputElement).value).toBe("a@b.com");
    expect(wrapper.find('input[name="name"]').exists()).toBe(true);
  });

  it("通用 field 插槽作为未命中字段的兜底", async () => {
    const genericSlot = ((payload: unknown) => {
      const { field } = payload as { field: FormFieldSchema };
      return [h("input", { "data-generic": field.name, name: field.name })];
    }) as Slot;

    const hostSlots: Record<string, Slot | undefined> = {
      field: genericSlot,
    };

    const wrapper = mountComponent(SchemaFields, {
      props: { fields, state: {}, hostSlots },
    });
    await settle();

    expect(wrapper.find('input[data-generic="name"]').exists()).toBe(true);
    expect(wrapper.find('input[data-generic="email"]').exists()).toBe(true);
  });

  it("标签页只渲染当前激活页的字段并可切换", async () => {
    const tabs: FormFieldSchema[] = [
      {
        name: "tabs",
        container: "tabs",
        tabs: [
          { key: "a", label: "甲" },
          { key: "b", label: "乙" },
        ],
        children: [
          { name: "first", label: "字段甲", tab: "a" },
          { name: "second", label: "字段乙", tab: "b" },
        ],
      },
    ];

    const wrapper = mountComponent(SchemaFields, {
      props: { fields: tabs, state: {} },
    });
    await settle();

    expect(wrapper.find('input[name="first"]').exists()).toBe(true);
    expect(wrapper.find('input[name="second"]').exists()).toBe(false);

    const buttons = wrapper.findAll('[role="tab"]');
    await buttons[1]!.trigger("click");
    await settle();

    expect(wrapper.find('input[name="first"]').exists()).toBe(false);
    expect(wrapper.find('input[name="second"]').exists()).toBe(true);
  });

  it("24 栅格下按 span 生成跨列样式", async () => {
    const grid: FormFieldSchema[] = [
      {
        name: "layout",
        container: "grid",
        children: [
          { name: "half", label: "半行", span: 12 },
          { name: "full", label: "整行", span: 24 },
        ],
      },
    ];

    const wrapper = mountComponent(SchemaFields, {
      props: { fields: grid, state: {}, columns: 24 },
    });
    await settle();

    const spans = wrapper.findAll(".schema-span");
    expect(spans.some((node) => node.attributes("style")?.includes("--span: 12"))).toBe(true);
    expect(spans.some((node) => node.attributes("style")?.includes("--span: 24"))).toBe(true);
  });

  it("columns 与 span 非有限值时回退为有效栅格值", async () => {
    const grid: FormFieldSchema[] = [
      {
        name: "layout",
        container: "grid",
        columns: Number.NaN as never,
        children: [{ name: "odd", label: "异常跨度", span: Number.NaN }],
      },
    ];

    const wrapper = mountComponent(SchemaFields, {
      props: { fields: grid, state: {}, columns: Number.NaN },
    });
    await settle();

    const html = wrapper.html();
    expect(html).not.toContain("NaN");
    expect(html).not.toContain("Infinity");
    expect(wrapper.find('input[name="odd"]').exists()).toBe(true);
  });
});
