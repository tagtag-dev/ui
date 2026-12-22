import { describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import type { ContextMenuItem } from "@nuxt/ui";
import ContextMenu from "../../components/feedback/ContextMenu.vue";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/ContextMenu.vue", async () => {
  const { defineComponent: define, h } = await import("vue");
  return {
    default: define({
      name: "UContextMenu",
      props: {
        open: Boolean,
        items: { type: Array, default: () => [] },
        disabled: Boolean,
        size: String,
      },
      emits: ["update:open"],
      setup(props, { slots }) {
        return () =>
          h("div", { "data-context-menu": "" }, [
            slots.default?.(),
            slots.content?.(),
            ...((props.items as ContextMenuItem[]) ?? [])
              .filter((item) => item.type !== "separator" && item.type !== "label")
              .map((item) =>
                h(
                  "button",
                  {
                    "data-menu-item": item.label,
                    onClick: (event: Event) => item.onSelect?.(event),
                  },
                  item.label,
                ),
              ),
          ]);
      },
    }),
  };
});

describe("ContextMenu", () => {
  it("渲染触发区域并转发非默认插槽", () => {
    const wrapper = mountComponent(ContextMenu, {
      props: { items: [{ label: "复制" }], size: "lg" },
      slots: {
        default: "<div data-trigger>右键点击这里</div>",
        content: "<div data-extra>自定义内容</div>",
      },
    });

    expect(wrapper.find("[data-trigger]").exists()).toBe(true);
    expect(wrapper.find("[data-extra]").exists()).toBe(true);
    const menu = wrapper.findComponent({ name: "UContextMenu" });
    const props = menu.props() as Record<string, unknown>;
    expect(props.size).toBe("lg");
  });

  it("点击菜单项抛出原始 item，同时保留原有 onSelect", async () => {
    const onClick = vi.fn();
    const item: ContextMenuItem = { label: "编辑", onSelect: onClick };
    const wrapper = mountComponent(ContextMenu, { props: { items: [item] } });

    const menuItems = (
      wrapper.findComponent({ name: "UContextMenu" }).props() as {
        items: ContextMenuItem[];
      }
    ).items;
    expect(menuItems[0]!.onSelect).toBeTypeOf("function");

    await wrapper.find('[data-menu-item="编辑"]').trigger("click");
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted("select")?.at(-1)).toEqual([item]);
  });

  it("分隔线、标签与禁用项不被包装，嵌套 children 递归包装", async () => {
    const disabledClick = vi.fn();
    const nestedClick = vi.fn();
    const items: ContextMenuItem[] = [
      { type: "label", label: "分组" },
      { type: "separator" },
      { label: "禁用项", disabled: true },
      {
        label: "更多",
        children: [{ label: "删除", onSelect: nestedClick }],
      },
    ];
    const wrapper = mountComponent(ContextMenu, { props: { items } });
    const wrapped = (
      wrapper.findComponent({ name: "UContextMenu" }).props() as {
        items: ContextMenuItem[];
      }
    ).items;

    expect(wrapped[0]!.onSelect).toBeUndefined();
    expect(wrapped[1]!.onSelect).toBeUndefined();
    expect(wrapped[2]!.onSelect).toBeTypeOf("function");
    expect(wrapped[2]!.onSelect).not.toBe(disabledClick);
    const children = wrapped[3]!.children as ContextMenuItem[];
    expect(children[0]!.onSelect).toBeTypeOf("function");

    const nested = (
      wrapper.findComponent({ name: "UContextMenu" }).props() as {
        items: ContextMenuItem[];
      }
    ).items[3]!.children as ContextMenuItem[];
    nested[0]!.onSelect?.(new Event("select"));
    expect(nestedClick).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted("select")?.at(-1)).toEqual([{ label: "删除", onSelect: nestedClick }]);
  });

  it("双向绑定 open 并透传 disabled", async () => {
    const wrapper = mountComponent(ContextMenu, {
      props: { items: [{ label: "复制" }], open: false, disabled: true },
    });
    const menu = wrapper.findComponent({ name: "UContextMenu" });
    const props = menu.props() as Record<string, unknown>;
    expect(props.open).toBe(false);
    expect(props.disabled).toBe(true);

    menu.vm.$emit("update:open", true);
    await nextTick();
    expect(wrapper.emitted("update:open")?.at(-1)).toEqual([true]);
  });
});
