import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import type { CommandPaletteGroup, CommandPaletteItem } from "@nuxt/ui";
import CommandPalette from "../../components/CommandPalette.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/DashboardSearch.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UDashboardSearch",
      props: {
        open: { type: Boolean, default: false },
        searchTerm: { type: String, default: "" },
        groups: { type: Array, default: () => [] },
        placeholder: { type: String, default: undefined },
        title: { type: String, default: undefined },
        description: { type: String, default: undefined },
        shortcut: { type: String, default: undefined },
        size: { type: String, default: undefined },
        loading: Boolean,
        colorMode: { type: Boolean, default: undefined },
        ui: { type: Object, default: undefined },
      },
      emits: ["update:open", "update:searchTerm"],
      setup() {
        return () => h("div", { "data-dashboard-search": "" });
      },
    }),
  };
});

type Wrapper = ReturnType<typeof mountComponent>;

function searchProps(wrapper: Wrapper): Record<string, unknown> {
  return wrapper.findComponent({ name: "UDashboardSearch" }).props() as Record<string, unknown>;
}

function makeGroups(onSelect?: (event: Event) => void): CommandPaletteGroup<CommandPaletteItem>[] {
  return [
    {
      id: "pages",
      label: "页面",
      items: [
        { id: "dashboard", label: "数据看板", onSelect },
        { id: "users", label: "用户管理" },
      ],
    },
  ];
}

function mountPalette(props: Record<string, unknown> = {}): Wrapper {
  return mountComponent(CommandPalette, { props: { groups: makeGroups(), ...props } });
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("CommandPalette", () => {
  it("透传分组与默认配置", () => {
    const groups = makeGroups();
    const props = searchProps(mountPalette({ groups }));
    const prepared = props.groups as CommandPaletteGroup<CommandPaletteItem>[];
    expect(prepared).toHaveLength(1);
    expect(prepared[0]!.id).toBe("pages");
    expect(prepared[0]!.label).toBe("页面");
    expect(prepared[0]!.items!.map((item) => item.id)).toEqual(["dashboard", "users"]);
    expect(props.open).toBe(false);
    expect(props.placeholder).toBe(uiConfig.common.search);
    expect(props.shortcut).toBe("meta_k");
    expect(props.size).toBe("md");
    expect(props.colorMode).toBe(false);
    expect(props.closeOnSelect).toBeUndefined();
  });

  it("透传标题、说明、快捷键、尺寸与加载态", () => {
    const props = searchProps(
      mountPalette({
        title: "命令面板",
        description: "搜索页面与操作",
        placeholder: "输入命令",
        shortcut: "ctrl_k",
        size: "lg",
        loading: true,
        open: true,
      }),
    );
    expect(props.title).toBe("命令面板");
    expect(props.description).toBe("搜索页面与操作");
    expect(props.placeholder).toBe("输入命令");
    expect(props.shortcut).toBe("ctrl_k");
    expect(props.size).toBe("lg");
    expect(props.loading).toBe(true);
    expect(props.open).toBe(true);
  });

  it("选中命令时保留原有回调、抛出 select 并默认关闭", async () => {
    const onSelect = vi.fn();
    const wrapper = mountPalette({ groups: makeGroups(onSelect), open: true });
    const prepared = searchProps(wrapper).groups as CommandPaletteGroup<CommandPaletteItem>[];
    const item = prepared[0]!.items![0]!;
    const event = new Event("select");

    item.onSelect?.(event);
    await nextTick();

    expect(onSelect).toHaveBeenCalledWith(event);
    expect(wrapper.emitted("select")?.at(-1)?.[0]).toMatchObject({ id: "dashboard" });
    expect(wrapper.findComponent({ name: "UDashboardSearch" }).props("open")).toBe(false);
  });

  it("closeOnSelect=false 时选中后保持打开", async () => {
    const wrapper = mountPalette({ closeOnSelect: false, open: true });
    const prepared = searchProps(wrapper).groups as CommandPaletteGroup<CommandPaletteItem>[];
    prepared[0]!.items![1]!.onSelect?.(new Event("select"));
    await nextTick();
    expect(wrapper.emitted("select")).toHaveLength(1);
    expect(wrapper.findComponent({ name: "UDashboardSearch" }).props("open")).toBe(true);
  });

  it("转发面板的 open 与 searchTerm 双向绑定", async () => {
    const wrapper = mountPalette();
    const search = wrapper.findComponent({ name: "UDashboardSearch" });
    search.vm.$emit("update:open", true);
    search.vm.$emit("update:searchTerm", "用户");
    await nextTick();
    expect(wrapper.emitted("update:open")?.at(-1)).toEqual([true]);
    expect(wrapper.emitted("update:searchTerm")?.at(-1)).toEqual(["用户"]);
  });
});
