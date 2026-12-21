import { describe, expect, it } from "vite-plus/test";
import {
  buildWatermarkDataUrl,
  buildWatermarkSvg,
  escapeXml,
  resolveWatermarkOptions,
} from "../components/layout/watermark";

describe("escapeXml", () => {
  it("转义属性与文本中的特殊字符", () => {
    expect(escapeXml(`<a href="x">'&'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;",
    );
  });
});

describe("resolveWatermarkOptions", () => {
  it("补齐默认值", () => {
    expect(resolveWatermarkOptions({ text: "内部资料" })).toEqual({
      text: "内部资料",
      fontSize: 14,
      color: "#000000",
      opacity: 0.08,
      rotate: -22,
      gapX: 160,
      gapY: 160,
    });
  });

  it("字号 / 间距做下限保护，透明度收敛到 0–1", () => {
    const resolved = resolveWatermarkOptions({
      text: "x",
      fontSize: 0,
      gapX: -5,
      gapY: 0,
      opacity: 2,
    });
    expect(resolved.fontSize).toBe(1);
    expect(resolved.gapX).toBe(1);
    expect(resolved.gapY).toBe(1);
    expect(resolved.opacity).toBe(1);
  });

  it("非有限数值回退默认值，避免生成 NaN / Infinity 的 SVG", () => {
    const resolved = resolveWatermarkOptions({
      text: "x",
      fontSize: Number.NaN,
      gapX: Number.POSITIVE_INFINITY,
      gapY: Number.NaN,
      rotate: Number.NaN,
      opacity: Number.NaN,
    });
    expect(resolved.fontSize).toBe(14);
    expect(resolved.gapX).toBe(160);
    expect(resolved.gapY).toBe(160);
    expect(resolved.rotate).toBe(-22);
    expect(resolved.opacity).toBe(0.08);

    const svg = buildWatermarkSvg({ text: "x", gapX: Number.NaN, gapY: Number.POSITIVE_INFINITY });
    expect(svg).not.toContain("NaN");
    expect(svg).not.toContain("Infinity");
  });
});

describe("buildWatermarkSvg", () => {
  it("生成带尺寸、旋转与透明度的单块 SVG", () => {
    const svg = buildWatermarkSvg({
      text: "机密",
      gapX: 200,
      gapY: 100,
      rotate: -30,
      opacity: 0.2,
    });
    expect(svg).toContain('width="200"');
    expect(svg).toContain('height="100"');
    expect(svg).toContain("translate(100 50)");
    expect(svg).toContain("rotate(-30)");
    expect(svg).toContain('fill-opacity="0.2"');
    expect(svg).toContain("<text>机密</text>");
  });

  it("文本与颜色都经过转义", () => {
    const svg = buildWatermarkSvg({ text: "<b>&", color: '"red"' });
    expect(svg).toContain("&lt;b&gt;&amp;");
    expect(svg).toContain("&quot;red&quot;");
  });
});

describe("buildWatermarkDataUrl", () => {
  it("输出可直接用于 background-image 的 data URL", () => {
    const url = buildWatermarkDataUrl({ text: "内部" });
    expect(url.startsWith("data:image/svg+xml,")).toBe(true);
    expect(decodeURIComponent(url.slice("data:image/svg+xml,".length))).toContain(
      "<text>内部</text>",
    );
  });
});
