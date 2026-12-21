import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import {
  canvasToBlob,
  centerCropOffset,
  createCropLayout,
  cropImageFile,
  cropImageOutput,
  drawCropCanvas,
  loadCropImage,
  resolveCropOptions,
} from "../components/form/crop";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function asCanvas(value: Record<string, unknown>): HTMLCanvasElement {
  return value as unknown as HTMLCanvasElement;
}

describe("crop helpers", () => {
  it("resolveCropOptions 归一化配置并关闭时返回 undefined", () => {
    expect(resolveCropOptions(undefined)).toBeUndefined();
    expect(resolveCropOptions(true)).toEqual({
      aspectRatio: 1,
      quality: 0.92,
      outputWidth: undefined,
      outputHeight: undefined,
      type: undefined,
    });
    expect(
      resolveCropOptions({
        aspectRatio: 0,
        quality: 2,
        outputWidth: 100.4,
        outputHeight: 50.6,
        type: "image/webp",
      }),
    ).toEqual({
      aspectRatio: 1,
      quality: 1,
      outputWidth: 100,
      outputHeight: 51,
      type: "image/webp",
    });
    expect(resolveCropOptions({ quality: -1 })).toMatchObject({
      aspectRatio: 1,
      quality: 0.92,
    });
    expect(
      resolveCropOptions({
        aspectRatio: Number.POSITIVE_INFINITY,
        quality: Number.NaN,
        outputWidth: Number.POSITIVE_INFINITY,
        outputHeight: Number.NaN,
      }),
    ).toEqual({
      aspectRatio: 1,
      quality: 0.92,
      outputWidth: undefined,
      outputHeight: undefined,
      type: undefined,
    });
  });

  it("crop helpers 对非有限几何参数回退为有效值", () => {
    const offset = centerCropOffset({
      naturalWidth: Number.NaN,
      naturalHeight: Number.POSITIVE_INFINITY,
      frameWidth: Number.NaN,
      frameHeight: 0,
      zoom: Number.POSITIVE_INFINITY,
    });
    expect(Number.isFinite(offset.scale)).toBe(true);
    expect(Number.isFinite(offset.offsetX)).toBe(true);
    expect(Number.isFinite(offset.offsetY)).toBe(true);

    const layout = createCropLayout({
      naturalWidth: Number.NaN,
      naturalHeight: Number.NaN,
      frameWidth: Number.NaN,
      frameHeight: Number.NaN,
      zoom: Number.NaN,
      offsetX: Number.NaN,
      offsetY: Number.POSITIVE_INFINITY,
      outputWidth: Number.POSITIVE_INFINITY,
      outputHeight: Number.NaN,
    });
    expect(Number.isFinite(layout.scale)).toBe(true);
    expect(Number.isFinite(layout.outputWidth)).toBe(true);
    expect(Number.isFinite(layout.outputHeight)).toBe(true);
  });

  it("centerCropOffset 按铺满与缩放计算居中偏移", () => {
    const result = centerCropOffset({
      naturalWidth: 400,
      naturalHeight: 200,
      frameWidth: 200,
      frameHeight: 200,
      zoom: 1,
    });
    expect(result.scale).toBe(1);
    expect(result.offsetX).toBe(-100);
    expect(result.offsetY).toBe(0);
  });

  it("createCropLayout 约束位移并换算选区与输出尺寸", () => {
    const base = createCropLayout({
      naturalWidth: 400,
      naturalHeight: 400,
      frameWidth: 200,
      frameHeight: 200,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
    });
    expect(base).toMatchObject({
      scale: 0.5,
      displayWidth: 200,
      displayHeight: 200,
      offsetX: 0,
      offsetY: 0,
      sourceX: 0,
      sourceY: 0,
      sourceWidth: 400,
      sourceHeight: 400,
      outputWidth: 400,
      outputHeight: 400,
    });

    const zoomed = createCropLayout({
      naturalWidth: 400,
      naturalHeight: 400,
      frameWidth: 200,
      frameHeight: 200,
      zoom: 2,
      offsetX: -500,
      offsetY: 50,
      outputWidth: 100,
    });
    expect(zoomed.scale).toBe(1);
    expect(zoomed.offsetX).toBe(-200);
    expect(zoomed.offsetY).toBe(0);
    expect(zoomed.sourceX).toBe(200);
    expect(zoomed.sourceWidth).toBe(200);
    expect(zoomed.outputWidth).toBe(100);
    expect(zoomed.outputHeight).toBe(100);
  });

  it("canvasToBlob 优先 toBlob 并在失败时回退 toDataURL", async () => {
    const blob = new Blob(["ok"], { type: "image/png" });
    await expect(
      canvasToBlob(
        asCanvas({ toBlob: (callback: (value: Blob | null) => void) => callback(blob) }),
        "image/png",
        0.9,
      ),
    ).resolves.toBe(blob);

    const fallback = await canvasToBlob(
      asCanvas({
        toBlob: (callback: (value: Blob | null) => void) => callback(null),
        toDataURL: () => "data:image/png;base64,aGVsbG8=",
      }),
      "image/png",
      0.9,
    );
    expect(fallback.type).toBe("image/png");

    const direct = await canvasToBlob(
      asCanvas({ toDataURL: () => "data:image/webp;base64,aGVsbG8=" }),
      "image/png",
      0.9,
    );
    expect(direct.type).toBe("image/webp");
  });

  it("canvasToBlob 在缺少导出能力或抛错时拒绝", async () => {
    await expect(canvasToBlob(asCanvas({}), "image/png", 0.9)).rejects.toThrow(
      "canvas-export-failed",
    );
    await expect(
      canvasToBlob(
        asCanvas({ toBlob: (callback: (value: Blob | null) => void) => callback(null) }),
        "image/png",
        0.9,
      ),
    ).rejects.toThrow("canvas-export-failed");
    await expect(
      canvasToBlob(
        asCanvas({
          toBlob: () => {
            throw new Error("boom");
          },
        }),
        "image/png",
        0.9,
      ),
    ).rejects.toThrow("boom");
    await expect(
      canvasToBlob(
        asCanvas({
          toBlob: (callback: (value: Blob | null) => void) => callback(null),
          toDataURL: () => {
            throw new Error("data-failed");
          },
        }),
        "image/png",
        0.9,
      ),
    ).rejects.toThrow("data-failed");
  });

  it("loadCropImage 在图片加载成功或失败时正确结算", async () => {
    class FakeImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      width = 0;
      height = 0;
      naturalWidth = 0;
      naturalHeight = 0;
      set src(value: string) {
        queueMicrotask(() => {
          if (value.includes("bad")) this.onerror?.();
          else this.onload?.();
        });
      }
    }
    vi.stubGlobal("Image", FakeImage);

    await expect(loadCropImage("ok.png")).resolves.toBeInstanceOf(FakeImage);
    await expect(loadCropImage("bad.png")).rejects.toThrow("image-load-failed");
  });

  it("cropImageFile 按选区导出新文件并处理画布不可用", async () => {
    const drawImage = vi.fn();
    const blob = new Blob(["crop"], { type: "image/jpeg" });
    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage }),
      toBlob: (callback: (value: Blob | null) => void) => callback(blob),
    };
    const original = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
      if (tag === "canvas") return fakeCanvas as unknown as HTMLElement;
      return original(tag);
    }) as typeof document.createElement);

    const source = new File(["src"], "photo.png", { type: "image/png" });
    const image = { naturalWidth: 400, naturalHeight: 400 } as HTMLImageElement;
    const layout = createCropLayout({
      naturalWidth: 400,
      naturalHeight: 400,
      frameWidth: 200,
      frameHeight: 200,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
    });
    const options = resolveCropOptions({ type: "image/jpeg", quality: 0.8 })!;
    const result = await cropImageFile(source, image, layout, options);

    expect(drawImage).toHaveBeenCalledTimes(1);
    expect(result.name).toBe("photo.png");
    expect(result.type).toBe("image/jpeg");
    expect(fakeCanvas.width).toBe(400);
    expect(fakeCanvas.height).toBe(400);
  });

  it("cropImageOutput 导出 data URL、Blob 与输出尺寸", async () => {
    const drawImage = vi.fn();
    const blob = new Blob(["crop"], { type: "image/png" });
    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage }),
      toBlob: (callback: (value: Blob | null) => void) => callback(blob),
      toDataURL: () => "data:image/png;base64,Y3JvcA==",
    };
    const original = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
      if (tag === "canvas") return fakeCanvas as unknown as HTMLElement;
      return original(tag);
    }) as typeof document.createElement);

    const image = { naturalWidth: 400, naturalHeight: 400 } as HTMLImageElement;
    const layout = createCropLayout({
      naturalWidth: 400,
      naturalHeight: 400,
      frameWidth: 200,
      frameHeight: 200,
      zoom: 2,
      offsetX: -200,
      offsetY: 0,
      outputWidth: 100,
    });
    const options = resolveCropOptions({ quality: 0.8 })!;
    const result = await cropImageOutput(image, layout, options);

    expect(drawImage).toHaveBeenCalledTimes(1);
    expect(fakeCanvas.width).toBe(100);
    expect(fakeCanvas.height).toBe(100);
    expect(result).toEqual({
      dataUrl: "data:image/png;base64,Y3JvcA==",
      blob,
      width: 100,
      height: 100,
    });
  });

  it("cropImageOutput 在缺少画布上下文或 toDataURL 时拒绝", async () => {
    const original = document.createElement.bind(document);
    const image = { naturalWidth: 10, naturalHeight: 10 } as HTMLImageElement;
    const layout = createCropLayout({
      naturalWidth: 10,
      naturalHeight: 10,
      frameWidth: 10,
      frameHeight: 10,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
    });
    const options = resolveCropOptions(true)!;

    vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
      if (tag === "canvas") {
        return { width: 0, height: 0, getContext: () => null } as unknown as HTMLElement;
      }
      return original(tag);
    }) as typeof document.createElement);
    await expect(cropImageOutput(image, layout, options)).rejects.toThrow("canvas-unavailable");

    const blob = new Blob(["crop"], { type: "image/png" });
    vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
      if (tag === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: () => ({ drawImage: vi.fn() }),
          toBlob: (callback: (value: Blob | null) => void) => callback(blob),
        } as unknown as HTMLElement;
      }
      return original(tag);
    }) as typeof document.createElement);
    await expect(cropImageOutput(image, layout, options)).rejects.toThrow("canvas-export-failed");
  });

  it("drawCropCanvas 在无 DOM 环境抛错", () => {
    const image = { naturalWidth: 10, naturalHeight: 10 } as HTMLImageElement;
    const layout = createCropLayout({
      naturalWidth: 10,
      naturalHeight: 10,
      frameWidth: 10,
      frameHeight: 10,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
    });
    vi.stubGlobal("document", undefined);
    expect(() => drawCropCanvas(image, layout)).toThrow("canvas-unavailable");
  });

  it("cropImageFile 在缺少画布上下文时抛错", async () => {
    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: () => null,
    };
    const original = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
      if (tag === "canvas") return fakeCanvas as unknown as HTMLElement;
      return original(tag);
    }) as typeof document.createElement);

    const source = new File(["src"], "photo.png", { type: "image/png" });
    const image = { naturalWidth: 10, naturalHeight: 10 } as HTMLImageElement;
    const layout = createCropLayout({
      naturalWidth: 10,
      naturalHeight: 10,
      frameWidth: 10,
      frameHeight: 10,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
    });
    const options = resolveCropOptions(true)!;
    await expect(cropImageFile(source, image, layout, options)).rejects.toThrow(
      "canvas-unavailable",
    );
  });
});
