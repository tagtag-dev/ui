import { describe, expect, it } from "vite-plus/test";
import Tree from "../../components/data/Tree.vue";
import { mountComponent, settle } from "../helpers/mount";

const items = [
  { label: "研发", value: "rd", children: [{ label: "前端", value: "fe" }] },
  { label: "运营", value: "ops" },
];

function treeItems(wrapper: ReturnType<typeof mountComponent>) {
  return wrapper.findAll('button[role="treeitem"]');
}

describe("Tree", () => {
  it("渲染顶层节点，子节点默认折叠", async () => {
    const wrapper = mountComponent(Tree, { props: { items } });
    await settle();

    expect(wrapper.text()).toContain("研发");
    expect(wrapper.text()).toContain("运营");
    expect(wrapper.text()).not.toContain("前端");
    expect(treeItems(wrapper)[0].attributes("aria-expanded")).toBe("false");
  });

  it("点击节点抛更新并展开子级", async () => {
    const wrapper = mountComponent(Tree, { props: { items } });
    await settle();

    await treeItems(wrapper)[0].trigger("click");
    await settle(2);

    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([items[0]]);
    expect(wrapper.emitted("update:expanded")?.[0]).toEqual([["研发"]]);
    expect(wrapper.text()).toContain("前端");
    expect(treeItems(wrapper)[0].attributes("aria-expanded")).toBe("true");
  });

  it("disabled 时点击不抛更新", async () => {
    const wrapper = mountComponent(Tree, { props: { items, disabled: true } });
    await settle();

    await treeItems(wrapper)[0].trigger("click");
    await settle(2);

    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(wrapper.emitted("update:expanded")).toBeUndefined();
  });

  it("labelKey 读取自定义字段", async () => {
    const wrapper = mountComponent(Tree, {
      props: {
        items: [{ name: "组织架构", id: "org" }],
        labelKey: "name",
      },
    });
    await settle();

    expect(wrapper.text()).toContain("组织架构");
  });

  it("class 与 ui.root 合并到根节点", async () => {
    const wrapper = mountComponent(Tree, {
      props: { items, class: "tree-extra", ui: { root: "tree-ui" } },
    });
    await settle();

    const classes = wrapper.find('[data-slot="root"]').classes();
    expect(classes).toContain("tree-extra");
    expect(classes).toContain("tree-ui");
  });

  it("item-label 插槽覆盖节点标签", async () => {
    const wrapper = mountComponent(Tree, {
      props: { items },
      slots: { "item-label": '<span class="custom-label">自定义节点</span>' },
    });
    await settle();

    expect(wrapper.find(".custom-label").text()).toBe("自定义节点");
  });
});
