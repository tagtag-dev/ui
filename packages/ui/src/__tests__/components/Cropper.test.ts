import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import Cropper from "../../components/form/Cropper.vue";
import type { CropImageOutput } from "../../components/form/crop";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

const cropMocks = vi.hoisted(() => ({
  loadCropImage: vi.fn(),
  cropImageOutput: vi.fn(),
}));

vi.mock("../../components/form/crop", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../components/form/crop")>();
  return {
    ...actual,
    loadCropImage: cropMocks.loadCropImage,
    cropImageOutput: cropMocks.cropImageOutput,
  };
});

const fakeImage = {
  naturalWidth: 400,
  naturalHeight: 200,
  width: 400,
  height: 200,
} as HTMLImageElement;

const output: CropImageOutput = {
  dataUrl: "data:image/png;base64,Y3JvcA==",
  blob: new Blob(["crop"], { type: "image/png" }),
  width: 200,
  height: 100,
};

type ExposedCropper = {
  reset: () => void;
  confirm: () => Promise<CropImageOutput | null>;
  getLayout: () => unknown;
};

function exposed(wrapper: ReturnType<typeof mountComponent>): ExposedCropper {
  return wrapper.vm as unknown as ExposedCropper;
}

beforeEach(() => {
  cropMocks.loadCropImage.mockReset().mockResolvedValue(fakeImage);
  cropMocks.cropImageOutput.mockReset().mockResolvedValue(output);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Cropper", () => {
  it("加载图片后渲染裁剪框、图片与默认控件", async () => {
    const wrapper = mountComponent(Cropper, { props: { src: "photo.png" } });
    await settle(2);

    expect(cropMocks.loadCropImage).toHaveBeenCalledWith("photo.png");
    expect(wrapper.get('[data-slot="root"]').attributes("aria-label")).toBe(uiConfig.cropper.label);
    const frame = wrapper.get('[data-slot="frame"]') as unknown as { element: HTMLElement };
    expect(frame.element.style.width).toBe("320px");
    expect(frame.element.style.height).toBe("320px");

    const image = wrapper.get('[data-slot="image"]');
    expect(image.attributes("src")).toBe("photo.png");
    expect(image.attributes("alt")).toBe(uiConfig.cropper.label);
    expect(image.attributes("draggable")).toBe("false");
    expect((image.element as HTMLElement).style.width).toBe("640px");
    expect((image.element as HTMLElement).style.height).toBe("320px");
    expect((image.element as HTMLElement).style.transform).toBe("translate(-160px, 0px)");

    expect(wrapper.emitted("ready")?.at(-1)).toEqual([{ naturalWidth: 400, naturalHeight: 200 }]);
    expect(wrapper.find('[data-slot="spinner"]').exists()).toBe(false);
    expect(wrapper.text()).toContain(uiConfig.cropper.zoom);
    expect(wrapper.text()).toContain(uiConfig.cropper.reset);
    expect(wrapper.text()).toContain(uiConfig.cropper.confirm);
    expect(exposed(wrapper).getLayout()).toMatchObject({
      sourceWidth: 200,
      sourceHeight: 200,
      outputWidth: 200,
      outputHeight: 200,
    });
  });

  it("aspectRatio、frameWidth、自定义文案与样式槽位生效", async () => {
    const wrapper = mountComponent(Cropper, {
      props: {
        src: "photo.png",
        alt: "封面",
        aspectRatio: 2,
        frameWidth: 240,
        zoomLabel: "Zoom!",
        resetLabel: "Reset!",
        confirmLabel: "Apply!",
        ui: { root: "gap-6" },
      },
    });
    await settle(2);

    const frame = wrapper.get('[data-slot="frame"]') as unknown as { element: HTMLElement };
    expect(frame.element.style.width).toBe("240px");
    expect(frame.element.style.height).toBe("120px");
    expect(wrapper.get('[data-slot="image"]').attributes("alt")).toBe("封面");
    expect(wrapper.text()).toContain("Zoom!");
    expect(wrapper.text()).toContain("Reset!");
    expect(wrapper.text()).toContain("Apply!");
    expect(wrapper.get('[data-slot="root"]').classes()).toContain("gap-6");
  });

  it("确认裁剪调用导出工具并抛出 confirm 结果与布局", async () => {
    const wrapper = mountComponent(Cropper, {
      props: {
        src: "photo.png",
        outputWidth: 200,
        outputHeight: 100,
        quality: 0.5,
        type: "image/webp",
      },
    });
    await settle(2);

    const button = wrapper.get('[data-slot="confirm"]');
    await button.trigger("click");
    await settle(2);

    expect(cropMocks.cropImageOutput).toHaveBeenCalledTimes(1);
    const [image, layout, options] = cropMocks.cropImageOutput.mock.calls[0] as unknown[];
    expect(image).toBe(fakeImage);
    expect(layout).toMatchObject({ outputWidth: 200, outputHeight: 100 });
    expect(options).toEqual({
      aspectRatio: 1,
      quality: 0.5,
      outputWidth: 200,
      outputHeight: 100,
      type: "image/webp",
    });
    const confirmed = wrapper.emitted("confirm")?.at(-1) as [CropImageOutput, unknown];
    expect(confirmed[0]).toBe(output);
    expect(confirmed[1]).toMatchObject({ outputWidth: 200, outputHeight: 100 });
  });

  it("支持缩放、拖拽平移与重置", async () => {
    const wrapper = mountComponent(Cropper, { props: { src: "photo.png" } });
    await settle(2);

    const frame = wrapper.get('[data-slot="frame"]').element as HTMLElement;
    const image = wrapper.get('[data-slot="image"]').element as HTMLElement;
    const zoom = wrapper.get('[data-slot="zoom-input"]').element as HTMLInputElement;

    zoom.value = "2";
    zoom.dispatchEvent(new Event("input", { bubbles: true }));
    await settle(2);
    expect(image.style.width).toBe("1280px");
    expect(wrapper.emitted("change")?.length).toBeGreaterThan(0);

    frame.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, clientX: 10, clientY: 10 }));
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 50, clientY: 30 }));
    await settle(1);
    expect(image.style.transform).toBe("translate(-120px, 0px)");
    window.dispatchEvent(new MouseEvent("pointerup"));
    const afterUp = image.style.transform;
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 200, clientY: 200 }));
    expect(image.style.transform).toBe(afterUp);

    await wrapper.get('[data-slot="reset"]').trigger("click");
    await settle(2);
    expect(zoom.value).toBe("1");
    expect(image.style.width).toBe("640px");
    expect(image.style.transform).toBe("translate(-160px, 0px)");
    expect(wrapper.emitted("reset")?.length).toBe(1);
  });

  it("暴露 reset / confirm / getLayout 方法", async () => {
    const wrapper = mountComponent(Cropper, { props: { src: "photo.png" } });
    await settle(2);

    const api = exposed(wrapper);
    const result = await api.confirm();
    expect(result).toBe(output);
    api.reset();
    expect(wrapper.emitted("reset")?.length).toBe(1);
    expect(api.getLayout()).toMatchObject({ scale: 1.6, offsetX: -160, offsetY: 0 });
  });

  it("加载失败时展示错误并抛出 error 事件", async () => {
    cropMocks.loadCropImage.mockRejectedValue(new Error("bad-image"));
    const wrapper = mountComponent(Cropper, { props: { src: "broken.png" } });
    await settle(2);

    expect(wrapper.find('[data-slot="image"]').exists()).toBe(false);
    expect(wrapper.get('[data-slot="error"]').text()).toBe(uiConfig.cropper.failed);
    expect(wrapper.emitted("error")?.at(-1)).toEqual([uiConfig.cropper.failed]);
    expect(wrapper.emitted("ready")).toBeUndefined();
    expect(await exposed(wrapper).confirm()).toBeNull();
    expect(cropMocks.cropImageOutput).not.toHaveBeenCalled();
  });

  it("导出失败时展示 exportFailed 并保持可重试", async () => {
    cropMocks.cropImageOutput.mockRejectedValue(new Error("canvas"));
    const wrapper = mountComponent(Cropper, { props: { src: "photo.png", errorText: "失败啦" } });
    await settle(2);

    const result = await exposed(wrapper).confirm();
    expect(result).toBeNull();
    expect(wrapper.get('[data-slot="error"]').text()).toBe("失败啦");
    expect(wrapper.emitted("error")?.at(-1)).toEqual(["失败啦"]);
    expect(wrapper.emitted("confirm")).toBeUndefined();

    cropMocks.cropImageOutput.mockResolvedValue(output);
    const retried = await exposed(wrapper).confirm();
    expect(retried).toBe(output);
    expect(wrapper.find('[data-slot="error"]').exists()).toBe(false);
  });

  it("禁用态阻止拖拽、重置与确认", async () => {
    const wrapper = mountComponent(Cropper, { props: { src: "photo.png", disabled: true } });
    await settle(2);

    const frame = wrapper.get('[data-slot="frame"]').element as HTMLElement;
    const image = wrapper.get('[data-slot="image"]').element as HTMLElement;
    const before = image.style.transform;
    frame.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, clientX: 10, clientY: 10 }));
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 60, clientY: 60 }));
    expect(image.style.transform).toBe(before);

    exposed(wrapper).reset();
    expect(wrapper.emitted("reset")).toBeUndefined();
    expect(await exposed(wrapper).confirm()).toBeNull();
    expect(cropMocks.cropImageOutput).not.toHaveBeenCalled();
    expect(wrapper.get('[data-slot="confirm"]').attributes("disabled")).toBeDefined();
    expect(wrapper.get('[data-slot="reset"]').attributes("disabled")).toBeDefined();
  });

  it("frameWidth 与缩放参数非有限值时回退有效值", async () => {
    const wrapper = mountComponent(Cropper, {
      props: {
        src: "photo.png",
        frameWidth: Number.NaN,
        aspectRatio: Number.POSITIVE_INFINITY,
        minZoom: Number.NaN,
        maxZoom: Number.NaN,
        zoomStep: Number.POSITIVE_INFINITY,
      },
    });
    await settle(2);

    const frame = wrapper.get('[data-slot="frame"]') as unknown as { element: HTMLElement };
    expect(frame.element.style.width).toBe("320px");
    expect(frame.element.style.height).toBe("320px");
    const zoom = wrapper.get('[data-slot="zoom-input"]');
    expect(zoom.attributes("min")).toBe("1");
    expect(zoom.attributes("max")).toBe("3");
    expect(zoom.attributes("step")).toBe("0.05");
  });

  it("src 变化重新加载并重置缩放，清空 src 移除图片", async () => {
    const wrapper = mountComponent(Cropper, { props: { src: "one.png" } });
    await settle(2);

    const zoom = wrapper.get('[data-slot="zoom-input"]').element as HTMLInputElement;
    zoom.value = "2";
    zoom.dispatchEvent(new Event("input", { bubbles: true }));
    await settle(2);
    expect((wrapper.get('[data-slot="image"]').element as HTMLElement).style.width).toBe("1280px");

    await wrapper.setProps({ src: "two.png" });
    await settle(2);
    expect(cropMocks.loadCropImage).toHaveBeenLastCalledWith("two.png");
    expect((wrapper.get('[data-slot="image"]').element as HTMLElement).style.width).toBe("640px");

    await wrapper.setProps({ src: "" });
    await settle(2);
    expect(wrapper.find('[data-slot="image"]').exists()).toBe(false);
    expect(wrapper.find('[data-slot="spinner"]').exists()).toBe(true);
    expect(exposed(wrapper).getLayout()).toBeNull();
  });

  it("并发加载时丢弃过期结果", async () => {
    let resolveFirst: (value: HTMLImageElement) => void = () => {};
    const first = new Promise<HTMLImageElement>((resolve) => {
      resolveFirst = resolve;
    });
    cropMocks.loadCropImage.mockReturnValueOnce(first).mockResolvedValueOnce(fakeImage);
    const wrapper = mountComponent(Cropper, { props: { src: "slow.png" } });
    await wrapper.setProps({ src: "fast.png" });
    await settle(2);

    resolveFirst({
      naturalWidth: 100,
      naturalHeight: 100,
      width: 100,
      height: 100,
    } as HTMLImageElement);
    await settle(2);
    expect(wrapper.emitted("ready")?.length).toBe(1);
    expect(exposed(wrapper).getLayout()).toMatchObject({ sourceWidth: 200, sourceHeight: 200 });
  });

  it("导出期间切换图片时丢弃过期结果", async () => {
    let resolveOutput: (value: CropImageOutput) => void = () => {};
    cropMocks.cropImageOutput.mockReturnValueOnce(
      new Promise<CropImageOutput>((resolve) => {
        resolveOutput = resolve;
      }),
    );
    const wrapper = mountComponent(Cropper, { props: { src: "one.png" } });
    await settle(2);

    const pending = exposed(wrapper).confirm();
    await settle(1);
    await wrapper.setProps({ src: "two.png" });
    await settle(2);
    resolveOutput(output);

    expect(await pending).toBeNull();
    expect(wrapper.emitted("confirm")).toBeUndefined();
  });

  it("隐藏默认控件并支持自定义 actions 插槽", async () => {
    const hidden = mountComponent(Cropper, {
      props: { src: "photo.png", showControls: false },
    });
    await settle(2);
    expect(hidden.find('[data-slot="controls"]').exists()).toBe(false);
    expect(hidden.find('[data-slot="zoom-input"]').exists()).toBe(false);

    const custom = mountComponent(Cropper, {
      props: { src: "photo.png", showControls: false },
      slots: {
        actions: `<template #actions="{ reset, loaded }">
          <button data-slot="custom" :data-loaded="String(loaded)" @click="reset">custom</button>
        </template>`,
      },
    });
    await settle(2);
    const button = custom.get('[data-slot="custom"]');
    expect(button.attributes("data-loaded")).toBe("true");
    await button.trigger("click");
    expect(custom.emitted("reset")?.length).toBe(1);
  });

  it("无 src 时不加载图片且确认返回 null", async () => {
    const wrapper = mountComponent(Cropper);
    await settle(2);
    expect(cropMocks.loadCropImage).not.toHaveBeenCalled();
    expect(wrapper.find('[data-slot="image"]').exists()).toBe(false);
    expect(await exposed(wrapper).confirm()).toBeNull();
  });
});
