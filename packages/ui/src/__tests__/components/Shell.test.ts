import { describe, expect, it } from "vite-plus/test";
import { RouterLinkStub } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import UApp from "@nuxt/ui/components/App.vue";
import ShellMobileHeader from "../../components/shell/ShellMobileHeader.vue";
import ShellSidebar from "../../components/shell/ShellSidebar.vue";
import ShellUserMenu from "../../components/ShellUserMenu.vue";
import { uiConfig } from "../../config";
import type { ShellBrand, ShellNav } from "../../components/shell/shell-types";
import { mountComponent } from "../helpers/mount";

const brand: ShellBrand = {
  to: "/admin/dashboard",
  title: "TagTag 后台",
  subtitle: "企业级前端框架",
};

const nav: ShellNav = {
  sections: [
    {
      key: "workspace",
      title: "工作台",
      items: [{ label: "数据看板", to: "/admin/dashboard", icon: "i-lucide-layout-dashboard" }],
    },
  ],
  active: (to: string) => to === "/admin/dashboard",
  label: "后台导航",
};

const user = {
  name: "林知远",
  username: "linzhiyuan",
  role: "管理员",
  items: [],
};

const stubs = {
  RouterLink: RouterLinkStub,
  NotificationBell: { template: '<span data-test="bell" />' },
};

function mountSidebar(props: Record<string, unknown>) {
  const Harness = defineComponent({
    render: () =>
      h(UApp, null, {
        default: () =>
          h(ShellSidebar, props as unknown as InstanceType<typeof ShellSidebar>["$props"]),
      }),
  });
  const wrapper = mountComponent(Harness, { global: { stubs } });
  return { wrapper, sidebar: wrapper.findComponent(ShellSidebar) };
}

describe("ShellMobileHeader", () => {
  it("渲染品牌与副标题，并提供搜索 / 菜单入口", () => {
    const wrapper = mountComponent(ShellMobileHeader, {
      props: { brand, subtitle: brand.subtitle, merged: false },
      global: { stubs },
    });

    expect(wrapper.find("header").classes()).toContain("lg:hidden");
    expect(wrapper.text()).toContain(brand.title);
    expect(wrapper.text()).toContain(brand.subtitle);
    expect(wrapper.find('[data-test="bell"]').exists()).toBe(true);

    const buttons = wrapper.findAll("button");
    expect(
      buttons.find((button) => button.attributes("aria-label") === uiConfig.common.search),
    ).toBeTruthy();
    expect(
      buttons.find((button) => button.attributes("aria-label") === uiConfig.shell.openMenu),
    ).toBeTruthy();
  });

  it("搜索与菜单按钮分别抛 search / menu", async () => {
    const wrapper = mountComponent(ShellMobileHeader, {
      props: { brand, merged: true },
      global: { stubs },
    });

    const buttons = wrapper.findAll("button");
    await buttons
      .find((button) => button.attributes("aria-label") === uiConfig.common.search)
      ?.trigger("click");
    await buttons
      .find((button) => button.attributes("aria-label") === uiConfig.shell.openMenu)
      ?.trigger("click");

    expect(wrapper.emitted("search")).toHaveLength(1);
    expect(wrapper.emitted("menu")).toHaveLength(1);
  });
});

describe("ShellSidebar", () => {
  it("渲染品牌、导航与用户菜单，拖拽把手暴露可访问语义", async () => {
    const { wrapper, sidebar } = mountSidebar({
      brand,
      nav,
      user,
      collapsed: false,
      width: "248px",
      widthPx: 248,
      minWidth: 216,
      maxWidth: 340,
      resizing: false,
      fixed: false,
    });

    expect(wrapper.find("aside").attributes("style")).toContain("width: 248px");
    expect(wrapper.text()).toContain(brand.title);
    expect(wrapper.text()).toContain(brand.subtitle);
    expect(wrapper.find(`nav[aria-label="${nav.label}"]`).exists()).toBe(true);
    expect(wrapper.text()).toContain(user.name);
    expect(wrapper.text()).toContain(user.role);
    expect(
      wrapper.findAll("button").some((button) => button.text().includes(uiConfig.shell.userMenu)),
    ).toBe(true);

    const resizer = wrapper.find('[role="separator"]');
    expect(resizer.exists()).toBe(true);
    expect(resizer.attributes("aria-orientation")).toBe("vertical");
    expect(resizer.attributes("aria-label")).toBe(uiConfig.shell.resizeSidebar);
    expect(resizer.attributes("aria-valuenow")).toBe("248");
    expect(resizer.attributes("aria-valuemin")).toBe("216");
    expect(resizer.attributes("aria-valuemax")).toBe("340");
    expect(resizer.attributes("tabindex")).toBe("0");

    await resizer.trigger("keydown", { key: "ArrowRight" });
    await resizer.trigger("dblclick");

    expect(sidebar.emitted("resizeKey")).toHaveLength(1);
    expect(sidebar.emitted("reset")).toHaveLength(1);
  });

  it("折叠时隐藏拖拽把手与品牌文字", () => {
    const { wrapper } = mountSidebar({
      brand,
      nav,
      user,
      collapsed: true,
      width: "248px",
      widthPx: 248,
      minWidth: 216,
      resizing: false,
      fixed: false,
    });

    expect(wrapper.find('[role="separator"]').exists()).toBe(false);
    expect(wrapper.find("aside").text()).not.toContain(brand.subtitle);
  });
});

describe("ShellUserMenu", () => {
  it("默认按语言包提供菜单按钮名称，并展示姓名与角色", () => {
    const wrapper = mountComponent(ShellUserMenu, {
      props: { items: [], name: user.name, username: user.username, role: user.role },
    });

    const trigger = wrapper.find("button");
    expect(trigger.attributes("aria-label")).toBeUndefined();
    const text = wrapper.text();
    expect(text).toContain(uiConfig.shell.userMenu);
    expect(text).toContain(user.name);
    expect(text).toContain(user.role);
  });

  it("支持覆盖 aria-label，折叠时只保留头像", () => {
    const wrapper = mountComponent(ShellUserMenu, {
      props: {
        items: [],
        name: user.name,
        username: user.username,
        role: user.role,
        collapsed: true,
        ariaLabel: "账户设置",
      },
    });

    expect(wrapper.find("button").attributes("aria-label")).toBe("账户设置");
    expect(wrapper.text()).not.toContain(user.name);
    expect(wrapper.text()).not.toContain(user.role);
  });
});
