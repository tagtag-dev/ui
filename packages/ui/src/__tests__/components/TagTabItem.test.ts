import { describe, expect, it } from "vite-plus/test";
import { defineComponent, h } from "vue";
import UApp from "@nuxt/ui/components/App.vue";
import type { TagTab } from "@tagjs/core";
import TagTabItem from "../../components/tabs/TagTabItem.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

const tab: TagTab = {
  path: "/admin/users",
  title: "用户管理",
  icon: "i-lucide-users",
};

function mountItem(props: Record<string, unknown> = {}) {
  const merged = {
    tab,
    inline: false,
    active: false,
    affix: false,
    dragging: false,
    dropTarget: false,
    items: [],
    ...props,
  };
  const Harness = defineComponent({
    render: () => h(UApp, null, { default: () => h(TagTabItem, merged as never) }),
  });
  const root = mountComponent(Harness);
  return root.findComponent(TagTabItem);
}

function findCloseButton(item: ReturnType<typeof mountItem>) {
  return item.find(`button[aria-label="${uiConfig.tabs.closeTab.replace("{title}", "用户管理")}"]`);
}

describe("TagTabItem", () => {
  it("渲染标题、图标与关闭按钮，并标记激活态", () => {
    const item = mountItem({ active: true });

    expect(item.attributes("title")).toBe("用户管理");
    expect(item.text()).toContain("用户管理");
    expect(item.findComponent({ name: "Icon" }).exists()).toBe(true);

    const main = item
      .findAll("button")
      .find((button) => button.attributes("data-tab-path") === "/admin/users");
    expect(main?.attributes("aria-current")).toBe("page");
    expect(main?.attributes("aria-keyshortcuts")).toBe("Alt+ArrowLeft Alt+ArrowRight");

    const close = findCloseButton(item);
    expect(close.exists()).toBe(true);
    expect(item.find(".bg-primary").exists()).toBe(true);
  });

  it("固定标签不渲染关闭按钮、不可拖拽且不参与键盘排序", async () => {
    const item = mountItem({ affix: true });

    expect(item.attributes("draggable")).toBe("false");
    expect(findCloseButton(item).exists()).toBe(false);

    const main = item.find("button[data-tab-path='/admin/users']");
    expect(main.attributes("aria-keyshortcuts")).toBeUndefined();

    await main.trigger("keydown", { key: "ArrowRight", altKey: true });
    expect(item.emitted("move")).toBeUndefined();
  });

  it("普通标签可拖拽，并通过点击选择与关闭", async () => {
    const item = mountItem();

    expect(item.attributes("draggable")).toBe("true");

    const main = item.find("button[data-tab-path='/admin/users']");
    await main.trigger("click");
    expect(item.emitted("select")).toHaveLength(1);

    await findCloseButton(item).trigger("click");
    expect(item.emitted("close")).toHaveLength(1);
  });

  it("鼠标中键点击触发关闭", async () => {
    const item = mountItem();

    await item.trigger("mousedown", { button: 1 });
    expect(item.emitted("close")).toHaveLength(1);
  });

  it("Alt + 左右方向键抛出排序指令，其他组合不触发", async () => {
    const item = mountItem();
    const main = item.find("button[data-tab-path='/admin/users']");

    await main.trigger("keydown", { key: "ArrowRight", altKey: true });
    await main.trigger("keydown", { key: "ArrowLeft", altKey: true });
    expect(item.emitted("move")).toEqual([[1], [-1]]);

    await main.trigger("keydown", { key: "ArrowRight" });
    await main.trigger("keydown", { key: "ArrowRight", altKey: true, ctrlKey: true });
    await main.trigger("keydown", { key: "ArrowRight", altKey: true, metaKey: true });
    await main.trigger("keydown", { key: "a", altKey: true });
    expect(item.emitted("move")).toHaveLength(2);
  });

  it("拖拽事件与拖拽态样式按属性透传", async () => {
    const item = mountItem({ dragging: true, dropTarget: true });

    expect(item.classes()).toContain("opacity-40");
    expect(item.classes()).toContain("ring-2");
    expect(item.classes()).toContain("ring-primary/50");

    await item.trigger("dragstart");
    await item.trigger("dragover");
    await item.trigger("drop");
    await item.trigger("dragend");
    expect(item.emitted("dragstart")).toHaveLength(1);
    expect(item.emitted("dragover")).toHaveLength(1);
    expect(item.emitted("drop")).toHaveLength(1);
    expect(item.emitted("dragend")).toHaveLength(1);
  });

  it("inline 模式使用紧凑高度与圆角样式", () => {
    const item = mountItem({ inline: true, active: true });

    expect(item.classes()).toContain("h-8");
    expect(item.classes()).not.toContain("h-7");
    expect(item.classes()).toContain("bg-primary/[0.12]");
    expect(item.find(".size-1\\.5").exists()).toBe(false);
  });

  it("非 inline 模式展示状态圆点", () => {
    const item = mountItem();

    expect(item.classes()).toContain("h-7");
    expect(item.find(".size-1\\.5").exists()).toBe(true);
    expect(findCloseButton(item).classes()).toContain("opacity-0");
  });
});
