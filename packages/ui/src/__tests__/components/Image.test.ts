import { describe, expect, it } from "vite-plus/test";
import Image from "../../components/data/Image.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

describe("Image", () => {
  it("默认展示加载态并在 load 后隐藏占位", async () => {
    const wrapper = mountComponent(Image, {
      props: { src: "/cover.png", alt: "封面" },
    });
    await settle();

    expect(wrapper.find('[data-slot="loading"]').exists()).toBe(true);
    const image = wrapper.get<HTMLImageElement>('[data-slot="image"]');
    expect(image.attributes("src")).toBe("/cover.png");
    expect(image.attributes("alt")).toBe("封面");
    expect(image.attributes("loading")).toBe("lazy");

    await image.trigger("load");
    await settle();

    expect(wrapper.find('[data-slot="loading"]').exists()).toBe(false);
    expect(wrapper.find('[data-slot="error"]').exists()).toBe(false);
    expect(wrapper.emitted("load")).toHaveLength(1);
  });

  it("加载失败回退错误态、移除图片并支持自定义错误插槽", async () => {
    const wrapper = mountComponent(Image, {
      props: { src: "/broken.png" },
      slots: { error: '<span class="error-slot">加载失败</span>' },
    });
    await settle();

    await wrapper.get('[data-slot="image"]').trigger("error");
    await settle();

    expect(wrapper.find('[data-slot="image"]').exists()).toBe(false);
    expect(wrapper.find('[data-slot="error"]').exists()).toBe(true);
    expect(wrapper.find(".error-slot").text()).toBe("加载失败");
    expect(wrapper.emitted("error")).toHaveLength(1);
  });

  it("无 src 时直接进入错误态", async () => {
    const wrapper = mountComponent(Image);
    await settle();

    expect(wrapper.find('[data-slot="image"]').exists()).toBe(false);
    expect(wrapper.find('[data-slot="error"]').exists()).toBe(true);
  });

  it("src 变化时重置为加载态", async () => {
    const wrapper = mountComponent(Image, { props: { src: "/first.png" } });
    await settle();
    await wrapper.get('[data-slot="image"]').trigger("error");
    await settle();
    expect(wrapper.find('[data-slot="error"]').exists()).toBe(true);

    await wrapper.setProps({ src: "/second.png" });
    await settle();

    expect(wrapper.find('[data-slot="error"]').exists()).toBe(false);
    expect(wrapper.find('[data-slot="loading"]').exists()).toBe(true);
    expect(wrapper.get('[data-slot="image"]').attributes("src")).toBe("/second.png");
  });

  it("尺寸、填充、圆角、占位背景与立即加载透传到样式", async () => {
    const wrapper = mountComponent(Image, {
      props: {
        src: "/cover.png",
        width: 120,
        height: "50%",
        fit: "contain",
        radius: "full",
        lazy: false,
        placeholder: "/placeholder.png",
      },
    });
    await settle();

    const root = wrapper.get('[data-slot="root"]');
    expect(root.attributes("style")).toContain("width: 120px");
    expect(root.attributes("style")).toContain("height: 50%");
    expect(root.attributes("style")).toContain("/placeholder.png");
    expect(root.classes()).toContain("rounded-full");
    expect(wrapper.get('[data-slot="image"]').classes()).toContain("object-contain");
    expect(wrapper.get('[data-slot="image"]').attributes("loading")).toBe("eager");
  });

  it("非法数字尺寸不输出 NaN/Infinity 样式", async () => {
    const wrapper = mountComponent(Image, {
      props: { src: "/cover.png", width: Number.NaN, height: Number.POSITIVE_INFINITY },
    });
    await settle();

    const style = wrapper.get('[data-slot="root"]').attributes("style") ?? "";
    expect(style).not.toContain("NaN");
    expect(style).not.toContain("Infinity");
  });

  it("preview 开启后点击打开灯箱并抛出 preview", async () => {
    const wrapper = mountComponent(Image, {
      props: { src: "/cover.png", alt: "封面", preview: true },
    });
    await settle();

    expect(wrapper.get('[data-slot="root"]').classes()).toContain("cursor-zoom-in");
    await wrapper.get('[data-slot="root"]').trigger("click");
    await settle();

    expect(wrapper.emitted("preview")).toHaveLength(1);
    expect(document.body.querySelector('[data-slot="root"][role="dialog"]')).not.toBeNull();
    expect(document.body.querySelector('[data-slot="image"]')).not.toBeNull();
  });

  it("错误态或未开启 preview 时点击不打开灯箱", async () => {
    const wrapper = mountComponent(Image, { props: { src: "/broken.png", preview: true } });
    await settle();
    await wrapper.get('[data-slot="image"]').trigger("error");
    await settle();

    await wrapper.get('[data-slot="root"]').trigger("click");
    await settle();
    expect(wrapper.emitted("preview")).toBeUndefined();
    expect(document.body.querySelector('[data-slot="root"][role="dialog"]')).toBeNull();

    const plain = mountComponent(Image, { props: { src: "/cover.png" } });
    await settle();
    await plain.get('[data-slot="root"]').trigger("click");
    expect(plain.emitted("preview")).toBeUndefined();
  });

  it("ui 与 class 合并到根节点", async () => {
    const wrapper = mountComponent(Image, {
      props: { src: "/cover.png", ui: { root: "image-ui" }, class: "image-extra" },
    });
    await settle();

    const root = wrapper.get('[data-slot="root"]');
    expect(root.classes()).toContain("image-ui");
    expect(root.classes()).toContain("image-extra");
  });

  it("错误态无障碍文案复用内置图标语义", async () => {
    const wrapper = mountComponent(Image);
    await settle();

    expect(wrapper.find('[data-slot="error"]').exists()).toBe(true);
    expect(wrapper.find('[data-slot="error"] svg').exists()).toBe(true);
    expect(uiConfig.image.error).toBeTruthy();
  });
});
