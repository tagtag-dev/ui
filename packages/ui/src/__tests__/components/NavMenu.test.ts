import { describe, expect, it } from "vite-plus/test";
import { defineComponent, h } from "vue";
import UApp from "@nuxt/ui/components/App.vue";
import UNavigationMenu from "@nuxt/ui/components/NavigationMenu.vue";
import NavMenu from "../../components/nav/NavMenu.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

const items = [
  { label: "首页", icon: "i-lucide-house" },
  {
    label: "系统",
    icon: "i-lucide-settings",
    children: [{ label: "用户", icon: "i-lucide-users" }],
  },
];

function flat(value: unknown): string {
  if (Array.isArray(value)) return value.map(flat).join(" ");
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    return Object.entries(value)
      .map(([key, nested]) => (typeof nested === "boolean" ? (nested ? key : "") : flat(nested)))
      .join(" ");
  }
  return "";
}

function mountNav(props: Record<string, unknown> = {}) {
  const Harness = defineComponent({
    render: () => h(UApp, null, { default: () => h(NavMenu, { items, ...props }) }),
  });
  return mountComponent(Harness);
}

function navProps(wrapper: ReturnType<typeof mountNav>): Record<string, unknown> {
  return (
    wrapper.findComponent(UNavigationMenu) as unknown as { props: () => Record<string, unknown> }
  ).props();
}

function navAriaLabel(wrapper: ReturnType<typeof mountNav>): string | null {
  return wrapper.find('[data-slot="root"]').attributes("aria-label") ?? null;
}

describe("NavMenu", () => {
  it("默认使用 nav 语义与「导航」读屏名称", () => {
    const wrapper = mountNav();
    const props = navProps(wrapper);

    expect(props.as).toBe("nav");
    expect(navAriaLabel(wrapper)).toBe(uiConfig.shell.navLabel);
    expect(props.items).toEqual(items);
    expect(props.orientation).toBe("horizontal");
    expect(props.variant).toBe("pill");
    expect(props.type).toBe("multiple");
  });

  it("ariaLabel / as / orientation 可覆盖", () => {
    const wrapper = mountNav({ ariaLabel: "主导航", as: "div", orientation: "vertical" });
    const props = navProps(wrapper);

    expect(navAriaLabel(wrapper)).toBe("主导航");
    expect(props.as).toBe("div");
    expect(props.orientation).toBe("vertical");
  });

  it("横向默认左对齐，between 推开两侧", () => {
    expect(flat(navProps(mountNav()).ui).includes("justify-start")).toBe(true);

    const between = mountNav({ align: "between" });
    expect(flat(navProps(between).ui)).toContain("justify-between");
  });

  it("block 横向让每项等分并撑满列表", () => {
    const wrapper = mountNav({ block: true });
    const ui = navProps(wrapper).ui as Record<string, unknown>;

    expect(flat(ui.list)).toContain("w-full");
    expect(flat(ui.item)).toContain("flex-1");
    expect(flat(ui.link)).toContain("justify-center");
  });

  it("折叠竖向时默认开启 tooltip 与 popover", () => {
    const wrapper = mountNav({ collapsed: true, orientation: "vertical" });
    const props = navProps(wrapper);

    expect(props.tooltip).toBe(true);
    expect(props.popover).toBe(true);
    expect(flat(props.ui)).toContain("flex-col");
  });

  it("非折叠时 tooltip / popover 关闭，显式值优先", () => {
    expect(navProps(mountNav()).tooltip).toBe(false);
    expect(navProps(mountNav()).popover).toBe(false);
    expect(navProps(mountNav({ tooltip: true })).tooltip).toBe(true);
  });

  it("surface 追加描边外壳", () => {
    const wrapper = mountNav({ surface: true });
    const ui = navProps(wrapper).ui as Record<string, unknown>;
    expect(flat(ui.root)).toContain("border-default");
  });

  it("尺寸档位映射字号与图标尺寸", () => {
    const sm = navProps(mountNav({ size: "sm" })).ui as Record<string, unknown>;
    expect(flat(sm.link)).toContain("text-[13px]");
    expect(flat(sm.linkLeadingIcon)).toBe("size-4");

    const lg = navProps(mountNav({ size: "lg" })).ui as Record<string, unknown>;
    expect(flat(lg.link)).toContain("text-[15px]");
    expect(flat(lg.linkLeadingIcon)).toBe("size-5");
  });

  it("空浮层视口隐藏，避免横向导航下方出现描边线；浮层只保留单层外壳", () => {
    const ui = navProps(mountNav()).ui as Record<string, unknown>;
    expect(flat(ui.viewport)).toContain("empty:hidden");
    expect(flat(ui.viewport)).toContain("rounded-xl");
    expect(flat(ui.viewport)).toContain("border-default");
    expect(flat(ui.viewport)).toContain("shadow-none");
    expect(flat(ui.content)).not.toContain("border-default");
    expect(flat(ui.content)).not.toContain("shadow-lg");
  });

  it("受控 v-model 下移除 defaultOpen，保证展开后可再次收起", () => {
    const treeItems = [
      { label: "首页" },
      { label: "系统", defaultOpen: true, children: [{ label: "用户" }] },
    ];
    const controlled = navProps(
      mountNav({ items: treeItems, modelValue: "home", "onUpdate:modelValue": () => {} }),
    );
    const controlledItems = controlled.items as Array<Record<string, unknown>>;
    expect(controlledItems[1]?.defaultOpen).toBeUndefined();
    expect(controlledItems[1]?.children).toEqual([{ label: "用户" }]);

    const uncontrolled = navProps(mountNav({ items: treeItems }));
    expect((uncontrolled.items as Array<Record<string, unknown>>)[1]?.defaultOpen).toBe(true);
  });

  it("disabled / valueKey / labelKey 透传", () => {
    const props = navProps(
      mountNav({ disabled: true, valueKey: "id", labelKey: "text", type: "single" }),
    );

    expect(props.disabled).toBe(true);
    expect(props.valueKey).toBe("id");
    expect(props.labelKey).toBe("text");
    expect(props.type).toBe("single");
  });
});
