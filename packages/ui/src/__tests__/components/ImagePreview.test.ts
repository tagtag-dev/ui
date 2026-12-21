import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import ImagePreview from "../../components/data/ImagePreview.vue";
import { mountComponent, settle } from "../helpers/mount";

function q<T extends HTMLElement = HTMLElement>(selector: string): T {
  const element = document.body.querySelector(selector);
  if (!element) throw new Error(`未找到元素：${selector}`);
  return element as T;
}

function imageTransform(): string {
  return q('[data-slot="image"]').style.transform;
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("ImagePreview", () => {
  it("关闭时不渲染，打开后展示图片与工具栏", async () => {
    const wrapper = mountComponent(ImagePreview, {
      props: { src: "/demo.png", alt: "示例图片" },
    });
    await settle();
    expect(document.body.querySelector('[data-slot="root"]')).toBeNull();

    await wrapper.setProps({ open: true });
    await settle();

    expect(q('[data-slot="root"]').getAttribute("role")).toBe("dialog");
    expect(q('[data-slot="root"]').getAttribute("aria-label")).toBe("示例图片");
    expect(q<HTMLImageElement>('[data-slot="image"]').getAttribute("src")).toBe("/demo.png");
    expect(document.body.querySelector('[data-slot="download"]')).not.toBeNull();
  });

  it("缩放、旋转与重置更新图片变换", async () => {
    const wrapper = mountComponent(ImagePreview, {
      props: { open: true, src: "/demo.png", zoomStep: 3, maxScale: 2, minScale: 0.5 },
    });
    await settle();

    expect(imageTransform()).toContain("scale(1)");
    q('[data-slot="zoom-in"]').click();
    await settle();
    expect(imageTransform()).toContain("scale(2)");
    expect(q<HTMLButtonElement>('[data-slot="zoom-in"]').disabled).toBe(true);

    q('[data-slot="zoom-out"]').click();
    await settle();
    expect(imageTransform()).toContain("scale(0.5)");
    expect(q<HTMLButtonElement>('[data-slot="zoom-out"]').disabled).toBe(true);

    q('[data-slot="rotate"]').click();
    await settle();
    expect(imageTransform()).toContain("rotate(90deg)");

    q('[data-slot="reset"]').click();
    await settle();
    expect(imageTransform()).toContain("scale(1)");
    expect(imageTransform()).toContain("rotate(0deg)");

    wrapper.unmount();
  });

  it("关闭按钮、遮罩点击与 Esc 均可关闭并抛事件", async () => {
    const wrapper = mountComponent(ImagePreview, {
      props: { open: true, src: "/demo.png" },
    });
    await settle();

    q('[data-slot="close"]').click();
    await settle();
    expect(wrapper.emitted("update:open")?.at(-1)).toEqual([false]);
    expect(wrapper.emitted("close")).toHaveLength(1);

    await wrapper.setProps({ open: false });
    await settle();
    await wrapper.setProps({ open: true });
    await settle();
    q('[data-slot="stage"]').dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await settle();
    expect(wrapper.emitted("close")).toHaveLength(2);

    await wrapper.setProps({ open: false });
    await settle();
    await wrapper.setProps({ open: true });
    await settle();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await settle();
    expect(wrapper.emitted("close")).toHaveLength(3);
  });

  it("closeOnOverlay=false 时点击遮罩不关闭", async () => {
    const wrapper = mountComponent(ImagePreview, {
      props: { open: true, src: "/demo.png", closeOnOverlay: false, downloadable: false },
    });
    await settle();
    expect(document.body.querySelector('[data-slot="download"]')).toBeNull();

    q('[data-slot="root"]').dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await settle();
    expect(wrapper.emitted("close")).toBeUndefined();
    expect(document.body.querySelector('[data-slot="root"]')).not.toBeNull();

    wrapper.unmount();
  });

  it("下载按钮创建下载链接触发点击", async () => {
    let attachedOnClick = false;
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      attachedOnClick = this.parentElement === document.body;
    });
    const wrapper = mountComponent(ImagePreview, {
      props: { open: true, src: "/demo.png", alt: "封面" },
    });
    await settle();

    q('[data-slot="download"]').click();
    await settle();
    expect(click).toHaveBeenCalledTimes(1);
    expect(attachedOnClick).toBe(true);
    expect(document.body.querySelector("a")).toBeNull();

    wrapper.unmount();
  });

  it("非有限缩放参数回退默认值，不产生 NaN 变换", async () => {
    const wrapper = mountComponent(ImagePreview, {
      props: {
        open: true,
        src: "/demo.png",
        zoomStep: Number.NaN,
        minScale: -1,
        maxScale: Number.POSITIVE_INFINITY,
        rotateStep: Number.NaN,
      },
    });
    await settle();

    q('[data-slot="zoom-in"]').click();
    await settle();
    expect(imageTransform()).toContain("scale(1.25)");
    expect(imageTransform()).not.toContain("NaN");

    q('[data-slot="zoom-out"]').click();
    q('[data-slot="zoom-out"]').click();
    q('[data-slot="zoom-out"]').click();
    await settle();
    expect(imageTransform()).toContain("scale(0.5)");
    expect(q<HTMLButtonElement>('[data-slot="zoom-out"]').disabled).toBe(true);

    q('[data-slot="rotate"]').click();
    await settle();
    expect(imageTransform()).toContain("rotate(90deg)");

    wrapper.unmount();
  });
});
