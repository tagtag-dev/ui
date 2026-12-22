import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { defineComponent, nextTick } from "vue";
import TreeSelect from "../../components/form/TreeSelect.vue";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/Popover.vue", async () => {
  const { defineComponent: define, h } = await import("vue");
  return {
    default: define({
      name: "UPopover",
      setup(_, { slots }) {
        return () =>
          h("div", { "data-popover": "" }, [
            slots.default?.(),
            slots.content?.({ close: () => {} }),
          ]);
      },
    }),
  };
});

const TreeStub = defineComponent({
  name: "Tree",
  props: {
    items: { type: Array, default: () => [] },
    modelValue: { default: undefined },
    multiple: Boolean,
    checkable: Boolean,
    searchable: Boolean,
    labelKey: { type: String, default: "label" },
    getKey: { type: Function, default: undefined },
    size: { type: String, default: undefined },
    color: { type: String, default: undefined },
    disabled: Boolean,
  },
  emits: ["update:modelValue"],
  template: `<div
    data-tree
    :data-multiple="String(multiple)"
    :data-checkable="String(checkable)"
    :data-searchable="String(searchable)"
  />`,
});

const items = [
  {
    key: "root",
    label: "总部",
    children: [
      { key: "rd", label: "研发部" },
      { key: "ops", label: "运营部" },
    ],
  },
];

function mountSelect(props: Record<string, unknown> = {}) {
  return mountComponent(TreeSelect, {
    props: { items, ...props },
    global: { stubs: { Tree: TreeStub } },
  });
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("TreeSelect", () => {
  it("单选时在触发区展示选中节点的标签", () => {
    const wrapper = mountSelect({ modelValue: "rd" });
    expect(wrapper.find('[data-slot="trigger"]').text()).toContain("研发部");
    expect(wrapper.find('[data-slot="clear"]').exists()).toBe(true);
  });

  it("多选时拼接多个标签并用分隔符连接", () => {
    const wrapper = mountSelect({ modelValue: ["rd", "ops"], multiple: true });
    const text = wrapper.find('[data-slot="trigger"]').text();
    expect(text).toContain("研发部");
    expect(text).toContain("运营部");
  });

  it("无选中值时展示占位文案", () => {
    const wrapper = mountSelect({ modelValue: "", placeholder: "选择部门" });
    expect(wrapper.find('[data-slot="placeholder"]').text()).toBe("选择部门");
    expect(wrapper.find('[data-slot="clear"]').exists()).toBe(false);
  });

  it("checkable 自动启用多选与勾选框", () => {
    const wrapper = mountSelect({ modelValue: [], checkable: true });
    const tree = wrapper.find("[data-tree]");
    expect(tree.attributes("data-multiple")).toBe("true");
    expect(tree.attributes("data-checkable")).toBe("true");
  });

  it("Tree 回传值后写回模型并抛出 change", async () => {
    const single = mountSelect({ modelValue: "rd" });
    single.findComponent(TreeStub).vm.$emit("update:modelValue", "ops");
    await nextTick();
    expect(single.emitted("update:modelValue")?.at(-1)).toEqual(["ops"]);
    expect(single.emitted("change")?.at(-1)).toEqual(["ops"]);

    const multi = mountSelect({ modelValue: ["rd"], multiple: true });
    multi.findComponent(TreeStub).vm.$emit("update:modelValue", ["rd", "ops"]);
    await nextTick();
    expect(multi.emitted("update:modelValue")?.at(-1)).toEqual([["rd", "ops"]]);
  });

  it("点击清空按钮时单选回传空串、多选回传空数组", async () => {
    const single = mountSelect({ modelValue: "rd" });
    await single.find('[data-slot="clear"]').trigger("click");
    expect(single.emitted("update:modelValue")?.at(-1)).toEqual([""]);
    expect(single.emitted("clear")).toHaveLength(1);

    const multi = mountSelect({ modelValue: ["rd"], multiple: true });
    await multi.find('[data-slot="clear"]').trigger("click");
    expect(multi.emitted("update:modelValue")?.at(-1)).toEqual([[]]);
  });

  it("clearable=false 时不显示清空按钮", () => {
    const wrapper = mountSelect({ modelValue: "rd", clearable: false });
    expect(wrapper.find('[data-slot="clear"]').exists()).toBe(false);
  });

  it("items 为空时展示空态文案", () => {
    const wrapper = mountSelect({ items: [], emptyText: "暂无部门" });
    expect(wrapper.find('[data-slot="empty"]').text()).toBe("暂无部门");
  });

  it("支持自定义 getKey 与 labelKey", () => {
    const custom = [{ id: "a", name: "自定义节点" }];
    const wrapper = mountSelect({
      items: custom,
      modelValue: "a",
      labelKey: "name",
      getKey: (item: Record<string, unknown>) => String(item.id),
    });
    expect(wrapper.find('[data-slot="trigger"]').text()).toContain("自定义节点");
  });
});
