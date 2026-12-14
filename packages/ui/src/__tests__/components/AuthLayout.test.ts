import { describe, expect, it } from "vite-plus/test";
import AuthLayout from "../../components/layout/AuthLayout.vue";
import { mountComponent, settle } from "../helpers/mount";

describe("AuthLayout", () => {
  it("默认品牌面渲染在带内边距的 brand-inner 中", async () => {
    const wrapper = mountComponent(AuthLayout, {
      props: { brand: "TAGTAG", brandHeadline: "统一后台外壳" },
    });
    await settle();

    const inner = wrapper.find('[data-slot="brand-inner"]');
    expect(inner.exists()).toBe(true);
    expect(inner.classes()).toContain("p-6");
    expect(inner.text()).toContain("TAGTAG");
    expect(inner.text()).toContain("统一后台外壳");
  });

  it("自定义 #brand 插槽仍包在 brand-inner 内，保留外侧留白", async () => {
    const wrapper = mountComponent(AuthLayout, {
      props: { brand: "TAGTAG" },
      slots: { brand: '<div data-test="custom-brand">自定义品牌面</div>' },
    });
    await settle();

    const inner = wrapper.find('[data-slot="brand-inner"]');
    expect(inner.find('[data-test="custom-brand"]').exists()).toBe(true);
    expect(inner.classes()).toContain("p-6");
    expect(wrapper.find('[data-slot="brand-header"]').exists()).toBe(false);
  });

  it("centered 模式渲染卡片外壳", async () => {
    const wrapper = mountComponent(AuthLayout, {
      props: { mode: "centered", title: "登录" },
    });
    await settle();

    expect(wrapper.find('[data-slot="card"]').exists()).toBe(true);
    expect(wrapper.text()).toContain("登录");
  });
});
