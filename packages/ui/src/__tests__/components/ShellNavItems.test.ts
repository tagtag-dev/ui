import { describe, expect, it, vi } from "vite-plus/test";
import { RouterLinkStub } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import UApp from "@nuxt/ui/components/App.vue";
import type { TagTagNavItem } from "@tagjs/core";
import ShellNavItems from "../../components/ShellNavItems.vue";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/Popover.vue", async () => {
  const { defineComponent: definePopup, h: render } = await import("vue");
  return {
    default: definePopup({
      name: "UPopover",
      setup(_, { slots }) {
        return () =>
          render("div", { class: "popover" }, [
            slots.default?.(),
            slots.content?.({ close: () => {} }),
          ]);
      },
    }),
  };
});

const items: TagTagNavItem[] = [
  { label: "首页", to: "/home", icon: "i-lucide-house" },
  { label: "报表", to: "/report", icon: "i-lucide-chart", badge: 120 },
  { label: "通知", to: "/notice", icon: "i-lucide-bell", badge: 3 },
  { label: "归档", to: "/archive", icon: "i-lucide-archive", badge: 0 },
  {
    label: "权限",
    to: "",
    icon: "i-lucide-shield",
    children: [
      { label: "用户", to: "/users", icon: "i-lucide-user" },
      {
        label: "角色",
        to: "",
        icon: "i-lucide-users",
        children: [{ label: "授权", to: "/roles/perm", icon: "i-lucide-key" }],
      },
    ],
  },
];

const stubs = {
  UTooltip: { template: "<span><slot /></span>" },
  RouterLink: RouterLinkStub,
};

function mountNav(props: Record<string, unknown> = {}) {
  const merged = {
    items,
    active: (to: string) => to === "/home",
    collapsed: false,
    variant: "sidebar",
    depth: 0,
    ...props,
  };
  const Harness = defineComponent({
    render: () =>
      h(UApp, null, {
        default: () => h(ShellNavItems, merged as never),
      }),
  });
  return mountComponent(Harness, { global: { stubs } });
}

function links(wrapper: ReturnType<typeof mountNav>) {
  return wrapper.findAllComponents(RouterLinkStub);
}

function linkByText(wrapper: ReturnType<typeof mountNav>, text: string) {
  return links(wrapper).find((link) => link.text().includes(text));
}

function linkByTo(wrapper: ReturnType<typeof mountNav>, to: string) {
  return links(wrapper).find((link) => link.props("to") === to);
}

describe("ShellNavItems", () => {
  it("渲染叶子链接、激活态与徽标超限文案", () => {
    const wrapper = mountNav();

    const home = linkByText(wrapper, "首页");
    expect(home?.classes()).toContain("text-primary");
    expect(home?.attributes("data-sidebar-active")).toBeDefined();

    const report = linkByText(wrapper, "报表");
    expect(report?.classes()).toContain("text-muted");
    expect(report?.text()).toContain("99+");

    expect(linkByText(wrapper, "通知")?.text()).toContain("3");
    expect(linkByText(wrapper, "归档")?.text()).not.toContain("0");

    expect(linkByText(wrapper, "用户")).toBeUndefined();
  });

  it("点击叶子项抛出 navigate", async () => {
    const wrapper = mountNav();

    await linkByText(wrapper, "报表")?.trigger("click");
    expect(wrapper.findComponent(ShellNavItems).emitted("navigate")).toEqual([["/report"]]);
  });

  it("分组默认收起，点击后展开并可逐级导航", async () => {
    const wrapper = mountNav();

    const groupButton = wrapper.findAll("button").find((button) => button.text().includes("权限"));
    expect(groupButton?.find('[class*="-rotate-90"]').exists()).toBe(true);
    expect(linkByText(wrapper, "用户")).toBeUndefined();

    await groupButton?.trigger("click");
    expect(groupButton?.find('[class*="-rotate-90"]').exists()).toBe(false);
    expect(linkByText(wrapper, "用户")).toBeDefined();
    expect(linkByText(wrapper, "授权")).toBeUndefined();

    const rolesButton = wrapper.findAll("button").find((button) => button.text().includes("角色"));
    await rolesButton?.trigger("click");

    await linkByText(wrapper, "授权")?.trigger("click");
    expect(wrapper.findComponent(ShellNavItems).emitted("navigate")?.at(-1)).toEqual([
      "/roles/perm",
    ]);

    await groupButton?.trigger("click");
    expect(linkByText(wrapper, "用户")).toBeUndefined();
  });

  it("存在激活子项时逐级自动展开", () => {
    const wrapper = mountNav({ active: (to: string) => to === "/roles/perm" });

    const perm = linkByText(wrapper, "授权");
    expect(perm?.classes()).toContain("text-primary");
    expect(linkByText(wrapper, "用户")).toBeDefined();

    const groupButton = wrapper.findAll("button").find((button) => button.text().includes("权限"));
    expect(groupButton?.classes()).toContain("text-highlighted");
  });

  it("收起态使用图标入口、浮层内容与徽标覆盖点", () => {
    const wrapper = mountNav({
      collapsed: true,
      active: (to: string) => to === "/roles/perm",
    });

    const groupTrigger = wrapper.find('button[aria-label="权限"]');
    expect(groupTrigger.exists()).toBe(true);
    expect(groupTrigger.classes()).toContain("text-primary");

    const popover = wrapper.find(".popover");
    expect(popover.exists()).toBe(true);
    expect(popover.text()).toContain("用户");
    expect(linkByText(wrapper, "用户")).toBeDefined();

    const home = linkByTo(wrapper, "/home");
    expect(home?.classes()).toContain("size-10");
    expect(home?.text()).not.toContain("首页");

    const report = linkByTo(wrapper, "/report");
    expect(report?.text()).toContain("99+");
    expect(report?.find(".absolute").exists()).toBe(true);
  });

  it("drawer 变体使用大号触达尺寸，深度子项缩进", () => {
    const wrapper = mountNav({ variant: "drawer", depth: 1 });

    const home = linkByText(wrapper, "首页");
    expect(home?.classes()).toContain("min-h-11");
    expect(home?.classes()).toContain("px-3");
    expect(home?.classes()).toContain("py-2");
    expect(home?.find(".absolute").exists()).toBe(false);

    const archived = linkByText(wrapper, "归档");
    expect(archived?.classes()).toContain("text-muted");
  });

  it("深度子项在侧栏变体下使用紧凑内边距", () => {
    const wrapper = mountNav({ depth: 1 });

    const home = linkByText(wrapper, "首页");
    expect(home?.classes()).toContain("px-2");
    expect(home?.classes()).toContain("py-1.5");
    expect(home?.find(".absolute").exists()).toBe(false);
  });
});
