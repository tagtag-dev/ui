import { describe, expect, it } from "vite-plus/test";
import { nextTick } from "vue";
import Transfer from "../../components/form/Transfer.vue";
import { mountComponent } from "../helpers/mount";

const items = [
  { label: "林可", value: "lin", description: "研发" },
  { label: "周然", value: "zhou" },
  { label: "停用账号", value: "off", disabled: true },
];

function mountTransfer(props: Record<string, unknown> = {}) {
  return mountComponent(Transfer, {
    props: { items, modelValue: ["zhou"], ...props },
  });
}

describe("Transfer", () => {
  it("按模型值把条目分配到待选与已选两栏", () => {
    const wrapper = mountTransfer();
    const source = wrapper.find('[data-side="source"]');
    const target = wrapper.find('[data-side="target"]');
    expect(source.text()).toContain("林可");
    expect(source.text()).not.toContain("周然");
    expect(target.text()).toContain("周然");
    expect(target.text()).not.toContain("林可");
  });

  it("勾选待选条目后点击移入，追加到已选数组", async () => {
    const wrapper = mountTransfer();
    const sourceItems = wrapper.findAll('[data-side="source"] [data-slot="item"]');
    const linItem = sourceItems.find((item) => item.text().includes("林可"))!;
    await linItem.find('input[type="checkbox"]').setValue(true);

    const moveRight = wrapper.find('[data-action="move-right"]');
    expect(moveRight.attributes("disabled")).toBeUndefined();
    await moveRight.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([["zhou", "lin"]]);
    expect(wrapper.emitted("change")?.at(-1)).toEqual([["zhou", "lin"]]);
  });

  it("勾选已选条目后点击移出，从模型中移除", async () => {
    const wrapper = mountTransfer();
    const targetItems = wrapper.findAll('[data-side="target"] [data-slot="item"]');
    await targetItems[0]!.find('input[type="checkbox"]').setValue(true);

    const moveLeft = wrapper.find('[data-action="move-left"]');
    await moveLeft.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([[]]);
  });

  it("禁用条目不可勾选，也不会被移动", async () => {
    const wrapper = mountTransfer();
    const disabled = wrapper
      .findAll('[data-side="source"] [data-slot="item"]')
      .find((item) => item.text().includes("停用账号"))!;
    const checkbox = disabled.find('input[type="checkbox"]');
    expect(checkbox.attributes("disabled")).toBeDefined();

    await wrapper.find('[data-side="source"] [data-slot="header"] input').trigger("change");
    await wrapper.find('[data-action="move-right"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([["zhou", "lin"]]);
  });

  it("搜索框按标签与描述过滤当前栏", async () => {
    const wrapper = mountTransfer();
    const search = wrapper.find('[data-side="source"] [data-slot="search"] input');
    await search.setValue("研发");
    await nextTick();

    const labels = wrapper
      .findAll('[data-side="source"] [data-slot="item"]')
      .map((item) => item.text());
    expect(labels).toHaveLength(1);
    expect(labels[0]).toContain("林可");
  });

  it("searchable=false 时不渲染搜索框", () => {
    const wrapper = mountTransfer({ searchable: false });
    expect(wrapper.find('[data-slot="search"]').exists()).toBe(false);
  });

  it("支持自定义标题与禁用整组", () => {
    const wrapper = mountTransfer({
      titles: ["候选成员", "已选成员"],
      disabled: true,
    });
    expect(wrapper.text()).toContain("候选成员");
    expect(wrapper.text()).toContain("已选成员");
    expect(wrapper.find('[data-action="move-left"]').attributes("disabled")).toBeDefined();
  });

  it("待选栏为空时展示空态", () => {
    const wrapper = mountTransfer({
      items: [{ label: "周然", value: "zhou" }],
      modelValue: ["zhou"],
    });
    expect(wrapper.find('[data-side="source"] [data-slot="empty"]').exists()).toBe(true);
  });
});
