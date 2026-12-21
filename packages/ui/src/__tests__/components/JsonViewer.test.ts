import { describe, expect, it } from "vite-plus/test";
import JsonViewer from "../../components/data/JsonViewer.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

describe("JsonViewer", () => {
  it("默认展开根节点并渲染子键", () => {
    const wrapper = mountComponent(JsonViewer, {
      props: { value: { name: "Ada", age: 36 } },
    });

    const rows = wrapper.findAll('[data-slot="row"]');
    expect(rows).toHaveLength(3);
    expect(rows[0]?.text()).toContain("root");
    expect(rows[0]?.text()).toContain("{ 2 }");
    expect(wrapper.text()).toContain("name");
    expect(wrapper.text()).toContain('"Ada"');
    expect(wrapper.text()).toContain("36");
  });

  it("折叠态只显示根行，点击按钮展开并切换 aria 状态", async () => {
    const wrapper = mountComponent(JsonViewer, {
      props: { value: { a: 1 }, defaultExpandedDepth: 0 },
    });

    expect(wrapper.findAll('[data-slot="row"]')).toHaveLength(1);
    const toggle = wrapper.find('[data-slot="row"] button');
    expect(toggle.attributes("aria-expanded")).toBe("false");
    expect(toggle.attributes("aria-label")).toBe(uiConfig.jsonViewer.expand);

    await toggle.trigger("click");

    expect(wrapper.findAll('[data-slot="row"]')).toHaveLength(2);
    expect(wrapper.text()).toContain("a");
    expect(wrapper.find('[data-slot="row"] button').attributes("aria-expanded")).toBe("true");
    expect(wrapper.find('[data-slot="row"] button').attributes("aria-label")).toBe(
      uiConfig.jsonViewer.collapse,
    );
  });

  it("复制按钮抛出格式化后的 JSON 文本，copyable=false 时隐藏工具栏", async () => {
    const value = { id: 1, ok: true };
    const wrapper = mountComponent(JsonViewer, { props: { value } });

    const toolbar = wrapper.find('[data-slot="toolbar"]');
    expect(toolbar.exists()).toBe(true);
    const copy = toolbar
      .findAll("button")
      .find((button) => button.text().includes(uiConfig.jsonViewer.copy));
    await copy?.trigger("click");

    expect(wrapper.emitted("copy")?.[0]?.[0]).toBe(JSON.stringify(value, null, 2));

    await wrapper.setProps({ copyable: false });
    expect(wrapper.find('[data-slot="toolbar"]').exists()).toBe(false);
  });

  it("基本类型正常预览，无展开按钮", () => {
    const wrapper = mountComponent(JsonViewer, { props: { value: null } });

    const rows = wrapper.findAll('[data-slot="row"]');
    expect(rows).toHaveLength(1);
    expect(rows[0]?.text()).toContain("null");
    expect(rows[0]?.find("button").exists()).toBe(false);
  });

  it("复制循环引用数据时降级为 [Circular] 而不抛错", async () => {
    const value: Record<string, unknown> = { id: 1 };
    value.self = value;
    const wrapper = mountComponent(JsonViewer, { props: { value } });

    const copy = wrapper
      .find('[data-slot="toolbar"]')
      .findAll("button")
      .find((button) => button.text().includes(uiConfig.jsonViewer.copy));
    await copy?.trigger("click");

    const text = wrapper.emitted("copy")?.[0]?.[0] as string;
    expect(text).toContain("[Circular]");
  });
});
