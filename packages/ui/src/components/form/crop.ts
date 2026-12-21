import type { CropLayout, CropLayoutInput, FileCropOptions, FileUploadCrop } from "../../ui";

export interface ResolvedCropOptions {
  aspectRatio: number;
  quality: number;
  outputWidth?: number;
  outputHeight?: number;
  type?: string;
}

/** 有限数值归一化，非法值回退默认。 */
function finiteOr(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) ? value : fallback;
}

/** 归一化裁剪配置；关闭时返回 `undefined`。 */
export function resolveCropOptions(
  crop: FileUploadCrop | undefined,
): ResolvedCropOptions | undefined {
  if (!crop) return undefined;
  const options: FileCropOptions = crop === true ? {} : crop;
  const aspectRatio =
    typeof options.aspectRatio === "number" &&
    Number.isFinite(options.aspectRatio) &&
    options.aspectRatio > 0
      ? options.aspectRatio
      : 1;
  const quality =
    typeof options.quality === "number" && Number.isFinite(options.quality) && options.quality > 0
      ? Math.min(1, options.quality)
      : 0.92;
  return {
    aspectRatio,
    quality,
    outputWidth:
      typeof options.outputWidth === "number" &&
      Number.isFinite(options.outputWidth) &&
      options.outputWidth > 0
        ? Math.round(options.outputWidth)
        : undefined,
    outputHeight:
      typeof options.outputHeight === "number" &&
      Number.isFinite(options.outputHeight) &&
      options.outputHeight > 0
        ? Math.round(options.outputHeight)
        : undefined,
    type: options.type,
  };
}

/** 给定缩放时让图片居中铺满裁剪框所需的偏移。 */
export function centerCropOffset(input: {
  naturalWidth: number;
  naturalHeight: number;
  frameWidth: number;
  frameHeight: number;
  zoom: number;
}): { offsetX: number; offsetY: number; scale: number } {
  const naturalWidth = Math.max(1, finiteOr(input.naturalWidth, 1));
  const naturalHeight = Math.max(1, finiteOr(input.naturalHeight, 1));
  const frameWidth = Math.max(1, finiteOr(input.frameWidth, 1));
  const frameHeight = Math.max(1, finiteOr(input.frameHeight, 1));
  const zoom = Math.max(0.01, finiteOr(input.zoom, 1));
  const scale = Math.max(frameWidth / naturalWidth, frameHeight / naturalHeight) * zoom;
  return {
    scale,
    offsetX: (frameWidth - naturalWidth * scale) / 2,
    offsetY: (frameHeight - naturalHeight * scale) / 2,
  };
}

/** 计算裁剪预览布局：限制拖动边界，并换算原始图选区与输出像素。 */
export function createCropLayout(input: CropLayoutInput): CropLayout {
  const naturalWidth = Math.max(1, finiteOr(input.naturalWidth, 1));
  const naturalHeight = Math.max(1, finiteOr(input.naturalHeight, 1));
  const frameWidth = Math.max(1, finiteOr(input.frameWidth, 1));
  const frameHeight = Math.max(1, finiteOr(input.frameHeight, 1));
  const zoom = Math.max(0.01, finiteOr(input.zoom, 1));
  const scale = Math.max(frameWidth / naturalWidth, frameHeight / naturalHeight) * zoom;
  const displayWidth = naturalWidth * scale;
  const displayHeight = naturalHeight * scale;
  const minX = Math.min(0, frameWidth - displayWidth);
  const minY = Math.min(0, frameHeight - displayHeight);
  const offsetX = Math.min(0, Math.max(minX, finiteOr(input.offsetX, 0)));
  const offsetY = Math.min(0, Math.max(minY, finiteOr(input.offsetY, 0)));

  const sourceWidth = Math.min(naturalWidth, frameWidth / scale);
  const sourceHeight = Math.min(naturalHeight, frameHeight / scale);
  const sourceX = Math.min(naturalWidth - sourceWidth, Math.max(0, -offsetX / scale));
  const sourceY = Math.min(naturalHeight - sourceHeight, Math.max(0, -offsetY / scale));

  const outputWidth =
    typeof input.outputWidth === "number" &&
    Number.isFinite(input.outputWidth) &&
    input.outputWidth > 0
      ? Math.round(input.outputWidth)
      : Math.max(1, Math.round(sourceWidth));
  const outputHeight =
    typeof input.outputHeight === "number" &&
    Number.isFinite(input.outputHeight) &&
    input.outputHeight > 0
      ? Math.round(input.outputHeight)
      : Math.max(1, Math.round((outputWidth * sourceHeight) / sourceWidth));

  return {
    scale,
    displayWidth,
    displayHeight,
    offsetX,
    offsetY,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    outputWidth,
    outputHeight,
  };
}

/** 加载图片元素（浏览器环境）；失败时 reject。 */
export function loadCropImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image-load-failed"));
    image.src = src;
  });
}

function dataUrlToBlob(dataUrl: string, fallbackType: string): Blob {
  const [meta, payload = ""] = dataUrl.split(",");
  const type = /data:([^;]+)/.exec(meta ?? "")?.[1] ?? fallbackType;
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type });
}

/** Canvas → Blob；优先 `toBlob`，缺失或失败时回退 `toDataURL`。 */
export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob> {
  if (typeof canvas.toBlob === "function") {
    return new Promise((resolve, reject) => {
      try {
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
              return;
            }
            if (typeof canvas.toDataURL === "function") {
              try {
                resolve(dataUrlToBlob(canvas.toDataURL(type, quality), type));
              } catch (error) {
                reject(error);
              }
              return;
            }
            reject(new Error("canvas-export-failed"));
          },
          type,
          quality,
        );
      } catch (error) {
        reject(error);
      }
    });
  }
  return new Promise((resolve, reject) => {
    if (typeof canvas.toDataURL !== "function") {
      reject(new Error("canvas-export-failed"));
      return;
    }
    try {
      resolve(dataUrlToBlob(canvas.toDataURL(type, quality), type));
    } catch (error) {
      reject(error);
    }
  });
}

/** 按布局选区把原图绘制到新 canvas；无 DOM 或 2d 上下文时抛错。 */
export function drawCropCanvas(image: HTMLImageElement, layout: CropLayout): HTMLCanvasElement {
  if (typeof document === "undefined") throw new Error("canvas-unavailable");
  const canvas = document.createElement("canvas");
  canvas.width = layout.outputWidth;
  canvas.height = layout.outputHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas-unavailable");
  context.drawImage(
    image,
    layout.sourceX,
    layout.sourceY,
    layout.sourceWidth,
    layout.sourceHeight,
    0,
    0,
    layout.outputWidth,
    layout.outputHeight,
  );
  return canvas;
}

/** 独立裁剪结果：data URL、Blob 与输出尺寸。 */
export interface CropImageOutput {
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
}

/** 按布局选区导出裁剪结果（data URL + Blob）。 */
export async function cropImageOutput(
  image: HTMLImageElement,
  layout: CropLayout,
  options: ResolvedCropOptions,
): Promise<CropImageOutput> {
  const canvas = drawCropCanvas(image, layout);
  const type = options.type || "image/png";
  const blob = await canvasToBlob(canvas, type, options.quality);
  if (typeof canvas.toDataURL !== "function") throw new Error("canvas-export-failed");
  const dataUrl = canvas.toDataURL(type, options.quality);
  return { dataUrl, blob, width: canvas.width, height: canvas.height };
}

/** 按布局选区从原图导出新的 File。 */
export async function cropImageFile(
  source: File,
  image: HTMLImageElement,
  layout: CropLayout,
  options: ResolvedCropOptions,
): Promise<File> {
  const canvas = drawCropCanvas(image, layout);
  const type = options.type || source.type || "image/png";
  const blob = await canvasToBlob(canvas, type, options.quality);
  return new File([blob], source.name, {
    type: blob.type || type,
    lastModified: Date.now(),
  });
}
