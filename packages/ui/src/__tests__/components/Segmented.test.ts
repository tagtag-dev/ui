import { describe, expect, it } from "vite-plus/test";
import Segmented from "../../components/ui/Segmented.vue";
import { mountComponent } from "../helpers/mount";

const items = [
  { label: "全部", value: "all" },
  { label: "运行中", value: "running", icon: "i-lucide-play" },
  { label: "已停用", value: "stopped", disabled: true },
];

describe("Segmented", () => {
  it("渲染所有分段并标记当前选中项", () => {
    const wrapper = mountComponent(Segmented, { props: { items, modelValue: "running" } });
    const buttons = wrapper.findAll('[role="radio"]');
    expect(buttons).toHaveLength(3);
    expect(buttons[0]!.attributes("aria-checked")).toBe("false");
    expect(buttons[1]!.attributes("aria-checked")).toBe("true");
  });

  it("点击未选中项时更新模型并抛出 change", async () => {
    const wrapper = mountComponent(Segmented, { props: { items, modelValue: "all" } });
    await wrapper.findAll('[role="radio"]')[1]!.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["running"]);
    expect(wrapper.emitted("change")?.at(-1)).toEqual(["running"]);
  });

  it("点击当前选中项不重复抛事件", async () => {
    const wrapper = mountComponent(Segmented, { props: { items, modelValue: "all" } });
    await wrapper.findAll('[role="radio"]')[0]!.trigger("click");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  it("禁用项与整组禁用时不可点击", async () => {
    const disabledItem = mountComponent(Segmented, { props: { items, modelValue: "all" } });
    const stopped = disabledItem.findAll('[role="radio"]')[2]!;
    expect(stopped.attributes("disabled")).toBeDefined();
    await stopped.trigger("click");
    expect(disabledItem.emitted("update:modelValue")).toBeUndefined();

    const disabledAll = mountComponent(Segmented, {
      props: { items, modelValue: "all", disabled: true },
    });
    await disabledAll.findAll('[role="radio"]')[1]!.trigger("click");
    expect(disabledAll.emitted("update:modelValue")).toBeUndefined();
  });

  it("block 模式下根节点铺满宽度", () => {
    const wrapper = mountComponent(Segmented, {
      props: { items, modelValue: "all", block: true },
    });
    expect(wrapper.classes()).toEqual(expect.arrayContaining(["flex", "w-full"]));
  });
});
