import { describe, expect, it } from "vite-plus/test";
import { nextTick } from "vue";
import TreeTransfer from "../../components/form/TreeTransfer.vue";
import type { TreeNode } from "../../ui";
import { mountComponent } from "../helpers/mount";

const tree: TreeNode[] = [
  {
    label: "总部",
    value: "hq",
    children: [
      { label: "研发", value: "rd" },
      { label: "停用部门", value: "off", disabled: true },
      {
        label: "平台",
        value: "platform",
        children: [{ label: "前端", value: "fe" }],
      },
    ],
  },
  { label: "分部", value: "branch" },
];

function mountTransfer(props: Record<string, unknown> = {}) {
  return mountComponent(TreeTransfer, {
    props: { items: tree, modelValue: ["branch"], ...props },
  });
}

function labels(wrapper: ReturnType<typeof mountTransfer>, side: "source" | "target"): string[] {
  return wrapper
    .findAll(`[data-side="${side}"] [data-slot="item"]`)
    .map((item) => item.text().trim());
}

describe("TreeTransfer", () => {
  it("按模型值分配两栏并保留树形层级缩进", () => {
    const wrapper = mountTransfer();
    expect(labels(wrapper, "source")).toEqual(["总部", "研发", "停用部门", "平台", "前端"]);
    expect(labels(wrapper, "target")).toEqual(["分部"]);

    const nested = wrapper.find('[data-key="fe"]');
    expect(nested.attributes("data-depth")).toBe("2");
    expect(nested.attributes("style")).toContain("padding-left: 40px");
  });

  it("勾选父节点会联动后代并排除禁用节点，移入后追加到模型", async () => {
    const wrapper = mountTransfer();
    const hq = wrapper.find('[data-side="source"] [data-key="hq"]');
    await hq.find('input[type="checkbox"]').setValue(true);
    await wrapper.find('[data-action="move-right"]').trigger("click");

    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([
      ["branch", "hq", "rd", "platform", "fe"],
    ]);
    expect(wrapper.emitted("change")?.at(-1)).toEqual([["branch", "hq", "rd", "platform", "fe"]]);
  });

  it("已选节点可移回，移回父节点同时移除后代", async () => {
    const wrapper = mountTransfer({ modelValue: ["hq", "rd", "platform", "fe"] });
    const target = wrapper.find('[data-side="target"] [data-key="hq"]');
    await target.find('input[type="checkbox"]').setValue(true);
    await wrapper.find('[data-action="move-left"]').trigger("click");

    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([[]]);
  });

  it("搜索待选栏时保留匹配节点及其祖先与后代", async () => {
    const wrapper = mountTransfer();
    const search = wrapper.find('[data-side="source"] [data-slot="search"] input');
    await search.setValue("研发");
    await nextTick();

    expect(labels(wrapper, "source")).toEqual(["总部", "研发"]);
  });

  it("全选仅包含当前可选节点，禁用节点不可勾选", async () => {
    const wrapper = mountTransfer();
    const disabled = wrapper.find('[data-side="source"] [data-key="off"]');
    expect(disabled.find('input[type="checkbox"]').attributes("disabled")).toBeDefined();

    await wrapper.find('[data-side="source"] [data-slot="header"] input').trigger("change");
    await wrapper.find('[data-action="move-right"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([
      ["branch", "hq", "rd", "platform", "fe"],
    ]);
  });

  it("支持自定义标题、getKey 与禁用整组", async () => {
    const items: TreeNode[] = [
      {
        label: "华东",
        id: "east",
        children: [{ label: "上海", id: "sh" }],
      },
    ];
    const wrapper = mountComponent(TreeTransfer, {
      props: {
        items,
        modelValue: [],
        titles: ["可选组织", "已选组织"],
        getKey: (node: TreeNode) => String(node.id),
        searchable: false,
        disabled: true,
      },
    });

    expect(wrapper.text()).toContain("可选组织");
    expect(wrapper.text()).toContain("已选组织");
    expect(wrapper.find('[data-slot="search"]').exists()).toBe(false);
    expect(wrapper.find('[data-action="move-right"]').attributes("disabled")).toBeDefined();
    expect(wrapper.find('[data-key="sh"]').exists()).toBe(true);
    expect(wrapper.find('[data-key="sh"]').attributes("data-depth")).toBe("1");
  });
});
