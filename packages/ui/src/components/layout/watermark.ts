/**
 * 水印的纯函数：把文本参数拼装成可平铺的 SVG data URL。
 *
 * <p>背景图与组件解耦，便于单测；SVG 中的文本与颜色都会做 XML 转义。
 */

export interface WatermarkOptions {
  text: string;
  /** 字号（px），默认 14。 */
  fontSize?: number;
  /** 文本颜色，默认 `#000000`。 */
  color?: string;
  /** 文本透明度，默认 0.08。 */
  opacity?: number;
  /** 旋转角度（度），默认 -22。 */
  rotate?: number;
  /** 横向平铺间距（px），默认 160。 */
  gapX?: number;
  /** 纵向平铺间距（px），默认 160。 */
  gapY?: number;
}

export type ResolvedWatermarkOptions = Required<WatermarkOptions>;

/** XML 属性 / 文本转义，避免颜色或文案破坏 SVG 结构。 */
export function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** 有限数值归一化，非法值回退默认。 */
function finiteOr(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) ? value : fallback;
}

/** 合并默认值；字号与间距做下限保护，避免生成非法或 0 尺寸画布。 */
export function resolveWatermarkOptions(options: WatermarkOptions): ResolvedWatermarkOptions {
  const opacity = options.opacity ?? 0.08;
  return {
    text: options.text,
    fontSize: Math.max(1, finiteOr(options.fontSize, 14)),
    color: options.color ?? "#000000",
    opacity: Number.isNaN(opacity) ? 0.08 : Math.min(1, Math.max(0, opacity)),
    rotate: finiteOr(options.rotate, -22),
    gapX: Math.max(1, finiteOr(options.gapX, 160)),
    gapY: Math.max(1, finiteOr(options.gapY, 160)),
  };
}

/** 生成单块 SVG 源文本。 */
export function buildWatermarkSvg(options: WatermarkOptions): string {
  const resolved = resolveWatermarkOptions(options);
  const centerX = resolved.gapX / 2;
  const centerY = resolved.gapY / 2;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${resolved.gapX}" height="${resolved.gapY}" viewBox="0 0 ${resolved.gapX} ${resolved.gapY}">`,
    `<g transform="translate(${centerX} ${centerY}) rotate(${resolved.rotate})" fill="${escapeXml(resolved.color)}" fill-opacity="${resolved.opacity}" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${resolved.fontSize}" text-anchor="middle" dominant-baseline="middle">`,
    `<text>${escapeXml(resolved.text)}</text>`,
    "</g>",
    "</svg>",
  ].join("");
}

/** 生成可直接用于 `background-image` 的 data URL。 */
export function buildWatermarkDataUrl(options: WatermarkOptions): string {
  return `data:image/svg+xml,${encodeURIComponent(buildWatermarkSvg(options))}`;
}
