import { describe, expect, it } from "vite-plus/test";
import { RouterLinkStub } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import UApp from "@nuxt/ui/components/App.vue";
import type { TagTagNavSection } from "@tagtag/core";
import ShellNavList from "../../components/ShellNavList.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

const sections: TagTagNavSection[] = [
  {
    key: "main",
    title: "主菜单",
    items: [
      { label: "首页", to: "/home", icon: "i-lucide-house" },
      { label: "报表", to: "/report", icon: "i-lucide-chart", badge: 120 },
    ],
  },
  {
    key: "other",
    title: "其他",
    items: [{ label: "设置", to: "/settings", icon: "i-lucide-settings", badge: 3 }],
  },
];

const groupSections: TagTagNavSection[] = [
  {
    key: "system",
    title: "系统",
    items: [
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
    ],
  },
];

const stubs = {
  UTooltip: { template: "<span><slot /></span>" },
  UPopover: { template: '<div class="popover"><slot /><slot name="content" /></div>' },
  RouterLink: RouterLinkStub,
};

function mountNav(props: Record<string, unknown> = {}) {
  const merged = {
    sections,
    active: (to: string) => to === "/home",
    variant: "sidebar",
    collapsed: false,
    ...props,
  };
  const Harness = defineComponent({
    render: () =>
      h(UApp, null, {
        default: () =>
          h(ShellNavList, merged as unknown as InstanceType<typeof ShellNavList>["$props"]),
      }),
  });
  return mountComponent(Harness, { global: { stubs } });
}

function links(wrapper: ReturnType<typeof mountNav>) {
  return wrapper.findAllComponents(RouterLinkStub);
}

describe("ShellNavList", () => {
  it("侧栏版式渲染分组标题、分隔线与激活项", () => {
    const wrapper = mountNav();
    const nav = wrapper.find("nav");

    expect(nav.attributes("aria-label")).toBe(uiConfig.shell.navLabel);
    expect(wrapper.text()).toContain("主菜单");
    expect(wrapper.text()).toContain("其他");
    expect(wrapper.findAll('[role="separator"]')).toHaveLength(1);

    const home = links(wrapper).find((link) => link.text().includes("首页"));
    expect(home?.classes()).toContain("text-primary");
    expect(home?.attributes("data-sidebar-active")).toBeDefined();

    const report = links(wrapper).find((link) => link.text().includes("报表"));
    expect(report?.classes()).toContain("text-muted");
    expect(wrapper.text()).toContain("99+");
    expect(wrapper.text()).toContain("3");
  });

  it("点击叶子项抛出 navigate", async () => {
    const wrapper = mountNav();
    const report = links(wrapper).find((link) => link.text().includes("报表"));

    await report?.trigger("click");

    expect(wrapper.findComponent(ShellNavList).emitted("navigate")).toEqual([["/report"]]);
  });

  it("折叠时隐藏标题与文字，保留图标角标", () => {
    const wrapper = mountNav({ collapsed: true });
    const nav = wrapper.find("nav");

    expect(nav.classes()).toContain("px-1.5");
    expect(nav.classes()).toContain("overflow-x-hidden");
    expect(wrapper.text()).not.toContain("主菜单");
    expect(wrapper.text()).not.toContain("首页");
    expect(wrapper.text()).toContain("99+");
  });

  it("抽屉版式使用自定义 aria-label 且始终展示分组标题", () => {
    const wrapper = mountNav({ variant: "drawer", collapsed: true, ariaLabel: "移动导航" });
    const nav = wrapper.find("nav");

    expect(nav.attributes("aria-label")).toBe("移动导航");
    expect(nav.classes()).toContain("overflow-x-hidden");
    expect(wrapper.text()).toContain("主菜单");
    expect(wrapper.text()).toContain("设置");
  });

  it("分组在子项命中时默认展开，点击可折叠/展开", async () => {
    const wrapper = mountNav({
      sections: groupSections,
      active: (to: string) => to === "/roles/perm",
    });

    expect(wrapper.text()).toContain("授权");
    const groupButton = wrapper.findAll("button").find((button) => button.text().includes("权限"));
    expect(groupButton).toBeTruthy();

    await groupButton?.trigger("click");
    expect(wrapper.text()).not.toContain("授权");

    await groupButton?.trigger("click");
    expect(wrapper.text()).toContain("授权");
  });

  it("折叠分组用弹出层承载子项，按钮带无障碍名称", () => {
    const wrapper = mountNav({ sections: groupSections, collapsed: true });

    const trigger = wrapper.find(`button[aria-label="权限"]`);
    expect(trigger.exists()).toBe(true);
    expect(trigger.classes()).toContain("text-muted");
  });

  it("空分组列表只渲染空导航容器", () => {
    const wrapper = mountNav({ sections: [] });

    expect(wrapper.find("nav").exists()).toBe(true);
    expect(wrapper.findAll('[role="separator"]')).toHaveLength(0);
  });
});
