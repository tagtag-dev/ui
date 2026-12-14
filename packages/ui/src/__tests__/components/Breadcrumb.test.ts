import { describe, expect, it } from "vite-plus/test";
import { RouterLinkStub } from "@vue/test-utils";
import Breadcrumb from "../../components/nav/Breadcrumb.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

const items = [{ label: "组件", to: "/docs/components" }, { label: "面包屑" }];

function mountBreadcrumb(props: Record<string, unknown>) {
  return mountComponent(Breadcrumb, {
    props: { items, ...props },
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
}

describe("Breadcrumb", () => {
  it("home 为 true 时使用语言包的首页文案", () => {
    const wrapper = mountBreadcrumb({ home: true });

    expect(wrapper.text()).toContain(uiConfig.breadcrumb.home);
    expect(wrapper.text()).toContain("组件");
    expect(wrapper.text()).toContain("面包屑");
  });

  it("home 对象可覆盖文案、地址与图标", () => {
    const wrapper = mountBreadcrumb({
      home: { label: "控制台", to: "/admin", icon: "i-lucide-layout-dashboard" },
    });

    expect(wrapper.text()).toContain("控制台");
    expect(wrapper.text()).not.toContain(uiConfig.breadcrumb.home);
    expect(
      wrapper.findAllComponents(RouterLinkStub).some((link) => link.props("to") === "/admin"),
    ).toBe(true);
  });

  it("home 为 false 时不插入前置节点", () => {
    const wrapper = mountBreadcrumb({ home: false });

    expect(wrapper.text()).not.toContain(uiConfig.breadcrumb.home);
    expect(wrapper.text()).toContain("组件");
  });
});
