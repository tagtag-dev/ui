/**
 * 二维码纯函数核心：把文本编码为模块矩阵，并生成可直接内嵌的 SVG。
 *
 * <p>编码交给 `uqr`，渲染由本文件自绘，便于控制路径合并、尺寸与下载产物；
 * 不触碰 DOM，可在任意环境单测。传入非法/超长内容时 `buildQrMatrix` 会抛错，
 * 由组件捕获并降级为错误态。
 */
import { encode } from "uqr";

export type QrCodeLevel = "L" | "M" | "Q" | "H";

export interface QrCodeOptions {
  /** 纠错等级，默认 `M`（约 15% 容错）。 */
  level?: QrCodeLevel;
  /** 静区宽度（模块数），默认 2。 */
  margin?: number;
  minVersion?: number;
  maxVersion?: number;
  maskPattern?: number;
  boostEcc?: boolean;
  invert?: boolean;
}

export interface QrCodeMatrix {
  version: number;
  /** 含静区的边长（模块数）。 */
  size: number;
  /** 含静区的矩阵，`true` 为深色模块。 */
  modules: boolean[][];
}

export interface QrCodeSvgOptions {
  size: number;
  path: string;
  foreground?: string;
  background?: string;
  title?: string;
}

/** 编码文本并返回带静区的矩阵。 */
export function buildQrMatrix(value: string, options: QrCodeOptions = {}): QrCodeMatrix {
  const result = encode(value, {
    ecc: options.level ?? "M",
    border: options.margin ?? 2,
    minVersion: options.minVersion,
    maxVersion: options.maxVersion,
    maskPattern: options.maskPattern,
    boostEcc: options.boostEcc,
    invert: options.invert,
  });
  return { version: result.version, size: result.size, modules: result.data };
}

/** 把矩阵逐行合并为连续色块的 SVG path，减少节点数量。 */
export function buildQrPath(modules: boolean[][]): string {
  const commands: string[] = [];
  modules.forEach((row, y) => {
    let start = -1;
    for (let x = 0; x <= row.length; x += 1) {
      const filled = row[x] === true;
      if (filled && start < 0) {
        start = x;
      } else if (!filled && start >= 0) {
        const width = x - start;
        commands.push(`M${start} ${y}h${width}v1h-${width}z`);
        start = -1;
      }
    }
  });
  return commands.join("");
}

/** 转义 XML 文本/属性，避免标题或颜色值破坏 SVG 结构。 */
export function escapeQrXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** 生成可独立保存的 SVG 字符串（下载产物与页面渲染保持一致）。 */
export function buildQrSvg(options: QrCodeSvgOptions): string {
  const { size, path } = options;
  const foreground = options.foreground ?? "#000000";
  const background = options.background ?? "#ffffff";
  const title = options.title ? `<title>${escapeQrXml(options.title)}</title>` : "";
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" shape-rendering="crispEdges" role="img">`,
    title,
    `<rect width="${size}" height="${size}" fill="${escapeQrXml(background)}"/>`,
    `<path d="${path}" fill="${escapeQrXml(foreground)}"/>`,
    "</svg>",
  ].join("");
}
