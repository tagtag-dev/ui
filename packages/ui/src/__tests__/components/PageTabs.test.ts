import { describe, expect, it } from "vite-plus/test";
import PageTabs from "../../components/ui/PageTabs.vue";
import { mountComponent } from "../helpers/mount";

const items = [
  { key: "all", label: "全部", icon: "i-lucide-list", count: 12 },
  { key: "active", label: "进行中", icon: "i-lucide-play" },
  { key: "done", label: "已完成", icon: "i-lucide-check" },
];

function tabs(wrapper: ReturnType<typeof mountComponent>) {
  return wrapper.findAll('[role="tab"]');
}

describe("PageTabs", () => {
  it("默认选中首项并渲染图标与计数", () => {
    const wrapper = mountComponent(PageTabs, { props: { items } });
    const buttons = tabs(wrapper);

    expect(buttons).toHaveLength(3);
    expect(wrapper.find('[role="tablist"]').attributes("aria-orientation")).toBe("horizontal");
    expect(buttons[0]?.attributes("aria-selected")).toBe("true");
    expect(buttons[0]?.attributes("tabindex")).toBe("0");
    expect(buttons[1]?.attributes("aria-selected")).toBe("false");
    expect(buttons[1]?.attributes("tabindex")).toBe("-1");
    expect(wrapper.text()).toContain("全部");
    expect(wrapper.text()).toContain("12");
  });

  it("受控 modelValue 决定选中项", () => {
    const wrapper = mountComponent(PageTabs, { props: { items, modelValue: "done" } });

    expect(tabs(wrapper)[2]?.attributes("aria-selected")).toBe("true");
    expect(tabs(wrapper)[0]?.attributes("aria-selected")).toBe("false");
  });

  it("点击非选中项抛出 update:modelValue，点击当前项不重复抛出", async () => {
    const wrapper = mountComponent(PageTabs, { props: { items, modelValue: "all" } });

    await tabs(wrapper)[1]?.trigger("click");
    expect(wrapper.emitted("update:modelValue")).toEqual([["active"]]);

    await tabs(wrapper)[0]?.trigger("click");
    expect(wrapper.emitted("update:modelValue")).toHaveLength(1);
  });

  it("方向键循环移动焦点并抛出选中项", async () => {
    const wrapper = mountComponent(PageTabs, { props: { items, modelValue: "all" } });

    await tabs(wrapper)[0]?.trigger("keydown", { key: "ArrowLeft" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["done"]);
    expect(document.activeElement).toBe(tabs(wrapper)[2]?.element);

    await tabs(wrapper)[0]?.trigger("keydown", { key: "ArrowRight" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["active"]);
    expect(document.activeElement).toBe(tabs(wrapper)[1]?.element);
  });

  it("Home / End 跳转首尾", async () => {
    const wrapper = mountComponent(PageTabs, { props: { items, modelValue: "active" } });

    await tabs(wrapper)[1]?.trigger("keydown", { key: "End" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["done"]);

    await tabs(wrapper)[1]?.trigger("keydown", { key: "Home" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["all"]);
  });

  it("忽略无关按键", async () => {
    const wrapper = mountComponent(PageTabs, { props: { items } });

    await tabs(wrapper)[0]?.trigger("keydown", { key: "Enter" });

    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  it("空列表不抛错", () => {
    const wrapper = mountComponent(PageTabs, { props: { items: [] } });

    expect(tabs(wrapper)).toHaveLength(0);
  });

  it("ui 与 class 合并到根节点", () => {
    const wrapper = mountComponent(PageTabs, {
      props: { items, ui: { root: "custom-tabs" }, class: "extra-tabs" },
    });

    expect(wrapper.classes()).toContain("custom-tabs");
    expect(wrapper.classes()).toContain("extra-tabs");
  });
});
