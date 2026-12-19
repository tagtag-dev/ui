import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import UFileUpload from "@nuxt/ui/components/FileUpload.vue";
import FileUpload from "../../components/form/FileUpload.vue";
import { uiConfig } from "../../config";
import { bodyText, findBodyButton, mountComponent, settle } from "../helpers/mount";

const cropMocks = vi.hoisted(() => ({
  loadCropImage: vi.fn(),
  cropImageFile: vi.fn(),
}));

const urlMocks = vi.hoisted(() => ({
  create: vi.fn((_url: string | URL) => "blob:crop"),
  revoke: vi.fn((_url: string) => {}),
}));

const originalCreateObjectURL = URL.createObjectURL.bind(URL);
const originalRevokeObjectURL = URL.revokeObjectURL.bind(URL);

vi.mock("../../components/form/crop", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../components/form/crop")>();
  return {
    ...actual,
    loadCropImage: cropMocks.loadCropImage,
    cropImageFile: cropMocks.cropImageFile,
  };
});

function makeFile(name: string, type: string): File {
  return new File(["x"], name, { type });
}

const fakeImage = {
  naturalWidth: 400,
  naturalHeight: 200,
  width: 400,
  height: 200,
} as HTMLImageElement;

beforeEach(() => {
  cropMocks.loadCropImage.mockReset().mockResolvedValue(fakeImage);
  cropMocks.cropImageFile.mockReset();
  urlMocks.create.mockClear();
  urlMocks.revoke.mockClear();
  Object.defineProperty(URL, "createObjectURL", {
    value: urlMocks.create,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(URL, "revokeObjectURL", {
    value: urlMocks.revoke,
    configurable: true,
    writable: true,
  });
});

afterEach(() => {
  Object.defineProperty(URL, "createObjectURL", {
    value: originalCreateObjectURL,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(URL, "revokeObjectURL", {
    value: originalRevokeObjectURL,
    configurable: true,
    writable: true,
  });
  vi.restoreAllMocks();
});

describe("FileUpload 图片裁剪", () => {
  it("图片文件打开裁剪弹窗且不立即提交新值", async () => {
    const source = makeFile("photo.png", "image/png");
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, crop: true } });
    await settle();

    wrapper.findComponent(UFileUpload).vm.$emit("update:modelValue", source);
    await settle(3);

    expect(urlMocks.create).toHaveBeenCalledWith(source);
    expect(cropMocks.loadCropImage).toHaveBeenCalledWith("blob:crop");
    expect(bodyText()).toContain(uiConfig.fileUpload.cropTitle);
    expect(bodyText()).toContain(uiConfig.fileUpload.cropDescription);
    const frame = document.body.querySelector('[data-slot="crop-frame"]') as HTMLElement;
    expect(frame.style.width).toBe("320px");
    expect(frame.style.height).toBe("320px");
    const image = document.body.querySelector('[data-slot="crop-image"]') as HTMLImageElement;
    expect(image.getAttribute("src")).toBe("blob:crop");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  it("确认裁剪提交新文件并抛出 crop / change", async () => {
    const source = makeFile("photo.png", "image/png");
    const cropped = makeFile("photo.png", "image/png");
    cropMocks.cropImageFile.mockResolvedValue(cropped);
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, crop: true } });
    await settle();

    wrapper.findComponent(UFileUpload).vm.$emit("update:modelValue", source);
    await settle(3);
    findBodyButton(uiConfig.fileUpload.cropConfirm)?.click();
    await settle(3);

    expect(cropMocks.cropImageFile).toHaveBeenCalledTimes(1);
    const [file, image, , options] = cropMocks.cropImageFile.mock.calls[0] as unknown[];
    expect(file).toBe(source);
    expect(image).toBe(fakeImage);
    expect(options).toMatchObject({ aspectRatio: 1, quality: 0.92 });
    const cropEvent = wrapper.emitted("crop")?.at(-1) as [File, File];
    expect(cropEvent[0]).toBe(cropped);
    expect(cropEvent[1]).toBe(source);
    expect(wrapper.emitted("update:modelValue")?.at(-1)?.[0]).toBe(cropped);
    expect(wrapper.emitted("change")?.at(-1)?.[0]).toBe(cropped);
    expect(urlMocks.revoke).toHaveBeenCalledWith("blob:crop");
    expect(document.body.querySelector('[data-slot="crop-frame"]')).toBeNull();
  });

  it("取消裁剪恢复旧值并抛出 crop-cancel", async () => {
    const existing = makeFile("old.png", "image/png");
    const source = makeFile("new.png", "image/png");
    const wrapper = mountComponent(FileUpload, {
      props: { modelValue: existing, crop: true },
    });
    await settle();

    wrapper.findComponent(UFileUpload).vm.$emit("update:modelValue", source);
    await settle(3);
    findBodyButton(uiConfig.fileUpload.cropCancel)?.click();
    await settle(3);

    expect(wrapper.emitted("crop-cancel")?.at(-1)).toEqual([source]);
    expect(wrapper.emitted("crop")).toBeUndefined();
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(wrapper.emitted("change")).toBeUndefined();
    expect(document.body.querySelector('[data-slot="crop-frame"]')).toBeNull();
  });

  it("非图片文件跳过裁剪直接提交", async () => {
    const text = makeFile("note.txt", "text/plain");
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, crop: true } });
    await settle();

    wrapper.findComponent(UFileUpload).vm.$emit("update:modelValue", text);
    await settle(2);

    expect(cropMocks.loadCropImage).not.toHaveBeenCalled();
    expect(wrapper.emitted("crop")).toBeUndefined();
    expect(wrapper.emitted("update:modelValue")?.at(-1)?.[0]).toBe(text);
    expect(wrapper.emitted("change")?.at(-1)?.[0]).toBe(text);
  });

  it("多选时逐个裁剪图片并保留其他文件", async () => {
    const image = makeFile("a.jpg", "image/jpeg");
    const note = makeFile("b.txt", "text/plain");
    const cropped = makeFile("a.jpg", "image/jpeg");
    cropMocks.cropImageFile.mockResolvedValue(cropped);
    const wrapper = mountComponent(FileUpload, {
      props: { modelValue: null, multiple: true, crop: true },
    });
    await settle();

    wrapper.findComponent(UFileUpload).vm.$emit("update:modelValue", [image, note]);
    await settle(3);
    expect(cropMocks.loadCropImage).toHaveBeenCalledTimes(1);
    findBodyButton(uiConfig.fileUpload.cropConfirm)?.click();
    await settle(3);

    const updated = wrapper.emitted("update:modelValue")?.at(-1)?.[0] as File[];
    expect(updated[0]).toBe(cropped);
    expect(updated[1]).toBe(note);
    const changed = wrapper.emitted("change")?.at(-1)?.[0] as File[];
    expect(changed[0]).toBe(cropped);
    expect(changed[1]).toBe(note);
  });

  it("裁剪配置控制宽高比、输出尺寸与类型", async () => {
    const source = makeFile("photo.png", "image/png");
    const cropped = makeFile("photo.webp", "image/webp");
    cropMocks.cropImageFile.mockResolvedValue(cropped);
    const wrapper = mountComponent(FileUpload, {
      props: {
        modelValue: null,
        crop: { aspectRatio: 2, outputWidth: 200, quality: 0.5, type: "image/webp" },
      },
    });
    await settle();

    wrapper.findComponent(UFileUpload).vm.$emit("update:modelValue", source);
    await settle(3);
    const frame = document.body.querySelector('[data-slot="crop-frame"]') as HTMLElement;
    expect(frame.style.height).toBe("160px");

    findBodyButton(uiConfig.fileUpload.cropConfirm)?.click();
    await settle(3);

    const [, , layout, options] = cropMocks.cropImageFile.mock.calls[0] as unknown[];
    expect(layout).toMatchObject({ outputWidth: 200 });
    expect(options).toEqual({
      aspectRatio: 2,
      quality: 0.5,
      outputWidth: 200,
      outputHeight: undefined,
      type: "image/webp",
    });
  });

  it("导出失败时展示错误并保持弹窗", async () => {
    const source = makeFile("photo.png", "image/png");
    cropMocks.cropImageFile.mockRejectedValue(new Error("canvas"));
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, crop: true } });
    await settle();

    wrapper.findComponent(UFileUpload).vm.$emit("update:modelValue", source);
    await settle(3);
    findBodyButton(uiConfig.fileUpload.cropConfirm)?.click();
    await settle(3);

    expect(document.body.querySelector('[data-slot="crop-error"]')?.textContent).toContain(
      uiConfig.fileUpload.cropFailed,
    );
    expect(document.body.querySelector('[data-slot="crop-frame"]')).not.toBeNull();
    expect(wrapper.emitted("crop")).toBeUndefined();
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  it("图片加载失败展示错误，确认时按取消处理", async () => {
    const source = makeFile("broken.png", "image/png");
    cropMocks.loadCropImage.mockRejectedValue(new Error("bad-image"));
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, crop: true } });
    await settle();

    wrapper.findComponent(UFileUpload).vm.$emit("update:modelValue", source);
    await settle(3);

    expect(document.body.querySelector('[data-slot="crop-image"]')).toBeNull();
    expect(document.body.querySelector('[data-slot="crop-error"]')?.textContent).toContain(
      uiConfig.fileUpload.cropFailed,
    );

    findBodyButton(uiConfig.fileUpload.cropConfirm)?.click();
    await settle(2);

    expect(wrapper.emitted("crop-cancel")?.at(-1)).toEqual([source]);
    expect(wrapper.emitted("crop")).toBeUndefined();
    expect(document.body.querySelector('[data-slot="crop-frame"]')).toBeNull();
  });

  it("支持拖拽平移与缩放预览", async () => {
    const source = makeFile("photo.png", "image/png");
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, crop: true } });
    await settle();

    wrapper.findComponent(UFileUpload).vm.$emit("update:modelValue", source);
    await settle(3);

    const frame = document.body.querySelector('[data-slot="crop-frame"]') as HTMLElement;
    const image = document.body.querySelector('[data-slot="crop-image"]') as HTMLElement;
    const before = image.style.transform;
    expect(before).toContain("translate(");
    expect(image.style.width).toBe("640px");

    frame.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, clientX: 10, clientY: 10 }));
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 50, clientY: 30 }));
    await settle(1);
    expect(image.style.transform).not.toBe(before);
    window.dispatchEvent(new MouseEvent("pointerup"));
    const afterUp = image.style.transform;
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 100, clientY: 100 }));
    expect(image.style.transform).toBe(afterUp);

    const zoom = document.body.querySelector('[data-slot="crop-zoom"]') as HTMLInputElement;
    zoom.value = "2";
    zoom.dispatchEvent(new Event("input", { bubbles: true }));
    await settle(2);
    expect(image.style.width).toBe("1280px");
  });

  it("图片加载未完成时保持弹窗且不提交", async () => {
    const source = makeFile("photo.png", "image/png");
    cropMocks.loadCropImage.mockReturnValue(new Promise(() => {}));
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, crop: true } });
    await settle();

    wrapper.findComponent(UFileUpload).vm.$emit("update:modelValue", source);
    await settle(2);

    expect(document.body.querySelector('[data-slot="crop-frame"]')).not.toBeNull();
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });
});
