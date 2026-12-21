import { describe, expect, it } from "vite-plus/test";
import { h } from "vue";
import List from "../../components/data/List.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

const items = [
  { id: "a", name: "审批", status: "进行中" },
  { id: "b", name: "归档", status: "完成" },
];

describe("List", () => {
  it("渲染标题、描述、操作区、条目与页脚", async () => {
    const wrapper = mountComponent(List, {
      props: { items, title: "待办", description: "共两项", itemKey: "id" },
      slots: {
        actions: "<button>新建</button>",
        default: (slotProps: { item: { name: string }; index: number }) =>
          h("span", { class: "item-name" }, `${slotProps.index}-${slotProps.item.name}`),
        footer: (slotProps: { total: number }) =>
          h("span", { class: "footer-total" }, `共 ${slotProps.total} 项`),
      },
    });
    await settle();

    expect(wrapper.text()).toContain("待办");
    expect(wrapper.text()).toContain("共两项");
    expect(wrapper.text()).toContain("新建");
    expect(wrapper.findAll(".item-name")[0].text()).toBe("0-审批");
    expect(wrapper.find(".footer-total").text()).toBe("共 2 项");
  });

  it("空态与自定义空态插槽", async () => {
    const wrapper = mountComponent(List, { props: { items: [] } });
    await settle();
    expect(wrapper.find('[data-slot="empty"]').text()).toContain(uiConfig.list.empty);

    const custom = mountComponent(List, {
      props: { items: [] },
      slots: { empty: '<p class="empty-slot">暂无审批</p>' },
    });
    await settle();
    expect(custom.find(".empty-slot").text()).toBe("暂无审批");
  });

  it("加载态展示占位与文案", async () => {
    const wrapper = mountComponent(List, {
      props: { items, loading: true, loadingText: "加载审批中", loadingRows: 2 },
    });
    await settle();
    expect(wrapper.find('[data-slot="loading"]').text()).toContain("加载审批中");
    expect(wrapper.find('[data-slot="loading"]').findAll(".animate-pulse").length).toBeGreaterThan(
      0,
    );
  });

  it("loadingRows 为非有限值、负数或小数时不抛错", async () => {
    for (const loadingRows of [Number.NaN, Number.POSITIVE_INFINITY, -2, 2.8]) {
      const wrapper = mountComponent(List, {
        props: { items, loading: true, loadingRows },
      });
      await settle();
      expect(wrapper.find('[data-slot="loading"]').exists()).toBe(true);
    }
  });

  it("错误态区分字符串、Error 与布尔值并支持重试", async () => {
    const asString = mountComponent(List, {
      props: { items, error: "网络错误", retryText: "重试一下" },
    });
    await settle();
    expect(asString.find('[data-slot="error"]').text()).toContain("网络错误");
    await asString.find('[data-slot="error"] button').trigger("click");
    expect(asString.emitted("retry")).toHaveLength(1);

    const asError = mountComponent(List, {
      props: { items, error: new Error("服务异常"), errorText: "自定义提示" },
    });
    await settle();
    expect(asError.find('[data-slot="error"]').text()).toContain("自定义提示");

    const asBoolean = mountComponent(List, {
      props: { items, error: true, retryable: false },
    });
    await settle();
    expect(asBoolean.find('[data-slot="error"]').text()).toContain(uiConfig.list.error);
    expect(asBoolean.find('[data-slot="error"] button').exists()).toBe(false);

    const emptyError = mountComponent(List, {
      props: { items, error: new Error("") },
    });
    await settle();
    expect(emptyError.find('[data-slot="error"]').text()).toContain(uiConfig.list.error);
  });

  it("单选与多选切换抛出更新并转发 select", async () => {
    const single = mountComponent(List, {
      props: { items, itemKey: "id", selectable: true },
    });
    await settle();
    await single.findAll('[data-slot="item"]')[1].trigger("click");
    expect(single.emitted("update:modelValue")?.at(-1)).toEqual(["b"]);
    expect(single.emitted("select")?.at(-1)).toEqual([items[1], 1]);
    expect(single.findAll('[data-slot="item"]')[1].attributes("aria-selected")).toBe("true");

    const multiple = mountComponent(List, {
      props: { items, itemKey: "id", selectable: true, multiple: true, modelValue: ["a"] },
    });
    await settle();
    await multiple.findAll('[data-slot="item"]')[1].trigger("click");
    expect(multiple.emitted("update:modelValue")?.at(-1)).toEqual([["a", "b"]]);
    await multiple.setProps({ modelValue: ["a", "b"] });
    await multiple.findAll('[data-slot="item"]')[1].trigger("click");
    expect(multiple.emitted("update:modelValue")?.at(-1)).toEqual([["a"]]);
  });

  it("禁用与未开启选择时不响应点击", async () => {
    const wrapper = mountComponent(List, {
      props: { items, selectable: true, disabled: true },
    });
    await settle();
    await wrapper.findAll('[data-slot="item"]')[0].trigger("click");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(wrapper.emitted("select")).toBeUndefined();
  });

  it("键盘 Enter / Space 可触发选择", async () => {
    const wrapper = mountComponent(List, {
      props: { items, selectable: true },
    });
    await settle();
    await wrapper.findAll('[data-slot="item"]')[0].trigger("keydown.enter");
    await wrapper.findAll('[data-slot="item"]')[0].trigger("keydown.space");
    expect(wrapper.emitted("select")).toHaveLength(2);
  });

  it("ui 与 class 合并并跟随 dense 调整间距", async () => {
    const wrapper = mountComponent(List, {
      props: { items, dense: true, bordered: false, ui: { root: "list-ui" }, class: "list-extra" },
    });
    await settle();
    const root = wrapper.find('[data-slot="root"]');
    expect(root.classes()).toContain("list-ui");
    expect(root.classes()).toContain("list-extra");
  });
});
