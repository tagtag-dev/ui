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

describe("AuthLayout 变体与插槽", () => {
  it("splitAt 与 maxWidth 生成对应响应式布局类", async () => {
    const lg = mountComponent(AuthLayout, {
      props: { splitAt: "lg", maxWidth: "lg", brand: "TAGTAG" },
    });
    await settle();
    expect(lg.find('[data-slot="frame"]').classes()).toContain("@4xl:grid-cols-[1.05fr_1fr]");
    expect(lg.find('[data-slot="brand-inner"]').classes()).toContain("@4xl:p-10");
    expect(lg.find('[data-slot="content"]').classes()).toContain("max-w-lg");

    const xl = mountComponent(AuthLayout, {
      props: { splitAt: "xl", maxWidth: "xl", brand: "TAGTAG" },
    });
    await settle();
    expect(xl.find('[data-slot="frame"]').classes()).toContain("@5xl:grid-cols-[1.05fr_1fr]");
    expect(xl.find('[data-slot="brand-inner"]').classes()).toContain("@5xl:p-10");
    expect(xl.find('[data-slot="content"]').classes()).toContain("max-w-xl");

    const md = mountComponent(AuthLayout, {
      props: { splitAt: "md", maxWidth: "md", brand: "TAGTAG" },
    });
    await settle();
    expect(md.find('[data-slot="frame"]').classes()).toContain("@2xl:grid-cols-[1.05fr_1fr]");
    expect(md.find('[data-slot="brand-inner"]').classes()).toContain("@2xl:p-8");
    expect(md.find('[data-slot="content"]').classes()).toContain("max-w-md");
  });

  it("品牌面渲染副标题、眉题、说明与能力列表，并支持品牌插槽", async () => {
    const wrapper = mountComponent(AuthLayout, {
      props: {
        brand: "TAGTAG",
        tagline: "企业级框架",
        brandEyebrow: "统一工作台",
        brandHeadline: "统一后台外壳",
        brandDescription: "一套配置驱动门户与后台",
        features: [
          { title: "权限", description: "细粒度控制", icon: "i-lucide-shield" },
          { title: "主题" },
        ],
      },
      slots: {
        "brand-mark": "<span data-test='custom-mark'>标记</span>",
        "brand-header": "<span data-test='brand-header-extra'>扩展</span>",
        "brand-footer": "<span data-test='custom-footer'>自定义页脚</span>",
      },
    });
    await settle();

    expect(wrapper.find('[data-slot="brand-tagline"]').text()).toBe("企业级框架");
    expect(wrapper.find('[data-slot="brand-eyebrow"]').text()).toContain("统一工作台");
    expect(wrapper.find('[data-slot="brand-headline"]').text()).toBe("统一后台外壳");
    expect(wrapper.find('[data-slot="brand-description"]').text()).toBe("一套配置驱动门户与后台");
    expect(wrapper.find('[data-test="custom-mark"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="brand-header-extra"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="custom-footer"]').exists()).toBe(true);
    expect(wrapper.text()).not.toContain("安全连接");

    const features = wrapper.findAll('[data-slot="brand-feature"]');
    expect(features).toHaveLength(2);
    expect(features[0]!.find('[data-slot="brand-feature-icon"]').exists()).toBe(true);
    expect(features[0]!.find('[data-slot="brand-feature-description"]').text()).toBe("细粒度控制");
    expect(features[1]!.find('[data-slot="brand-feature-icon"]').exists()).toBe(false);
    expect(features[1]!.find('[data-slot="brand-feature-description"]').exists()).toBe(false);
  });

  it("品牌面默认页脚包含年份与品牌名，无内容时展示装饰标记", async () => {
    const wrapper = mountComponent(AuthLayout, { props: { brand: "TAGTAG" } });
    await settle();

    expect(wrapper.find('[data-slot="brand-footer"]').text()).toContain(
      `© ${new Date().getFullYear()} TAGTAG`,
    );
    expect(wrapper.find('[data-slot="brand-footer"]').text()).toContain("安全连接");
    expect(wrapper.find('[data-slot="brand-headline"]').exists()).toBe(false);
    expect(wrapper.find('[data-slot="brand-features"]').exists()).toBe(false);
  });

  it("centered 模式可关闭卡片外壳并支持标题、描述、页眉页脚插槽", async () => {
    const wrapper = mountComponent(AuthLayout, {
      props: {
        mode: "centered",
        card: false,
        title: "登录",
        description: "欢迎回来",
      },
      slots: {
        default: "<div data-test='form'>表单</div>",
        footer: "<div data-test='footer-slot'>页脚</div>",
      },
    });
    await settle();

    expect(wrapper.find('[data-slot="backdrop"]').exists()).toBe(true);
    expect(wrapper.find('[data-slot="card"]').exists()).toBe(false);
    expect(wrapper.find('[data-slot="title"]').text()).toBe("登录");
    expect(wrapper.find('[data-slot="description"]').text()).toBe("欢迎回来");
    expect(wrapper.find('[data-test="form"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="footer-slot"]').exists()).toBe(true);

    const customHeader = mountComponent(AuthLayout, {
      props: { mode: "centered", title: "登录" },
      slots: { header: "<div data-test='custom-header'>自定义页眉</div>" },
    });
    await settle();
    expect(customHeader.find('[data-test="custom-header"]').exists()).toBe(true);
    expect(customHeader.find('[data-slot="title"]').exists()).toBe(false);
  });
});
