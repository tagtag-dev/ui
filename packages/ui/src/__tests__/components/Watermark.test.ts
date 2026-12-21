import { describe, expect, it } from "vite-plus/test";
import Watermark from "../../components/layout/Watermark.vue";
import {
  buildWatermarkDataUrl,
  buildWatermarkSvg,
  escapeXml,
  resolveWatermarkOptions,
} from "../../components/layout/watermark";
import { mountComponent } from "../helpers/mount";

describe("Watermark", () => {
  it("渲染 aria-hidden 的水印层并默认 absolute", () => {
    const wrapper = mountComponent(Watermark, { props: { text: "机密" } });

    expect(wrapper.attributes("aria-hidden")).toBe("true");
    const style = wrapper.attributes("style") ?? "";
    expect(style).toContain("position: absolute");
    expect(style).toContain("z-index: 10");
    expect(style).toContain("background-repeat: repeat");
    expect(style).toContain("background-size: 160px 160px");
    expect(wrapper.classes()).toContain("pointer-events-none");
    expect(wrapper.classes()).toContain("select-none");
  });

  it("position / zIndex / 间距可覆盖", () => {
    const wrapper = mountComponent(Watermark, {
      props: { text: "内部", position: "fixed", zIndex: 30, gapX: 80, gapY: 100 },
    });

    const style = wrapper.attributes("style") ?? "";
    expect(style).toContain("position: fixed");
    expect(style).toContain("z-index: 30");
    expect(style).toContain("background-size: 80px 100px");
  });

  it("ui 与 class 合并到根节点", () => {
    const wrapper = mountComponent(Watermark, {
      props: { text: "x", ui: { root: "custom-wm" }, class: "extra-wm" },
    });

    expect(wrapper.classes()).toContain("custom-wm");
    expect(wrapper.classes()).toContain("extra-wm");
  });

  it("非有限间距回退默认尺寸并同步 background-size", () => {
    const wrapper = mountComponent(Watermark, {
      props: { text: "x", gapX: Number.NaN, gapY: Number.POSITIVE_INFINITY },
    });

    const style = wrapper.attributes("style") ?? "";
    expect(style).toContain("background-size: 160px 160px");
    expect(style).not.toContain("NaN");
    expect(style).not.toContain("Infinity");
  });
});

describe("watermark 纯函数", () => {
  it("escapeXml 转义特殊字符", () => {
    expect(escapeXml(`<a & "b">`)).toBe("&lt;a &amp; &quot;b&quot;&gt;");
    expect(escapeXml("it's")).toBe("it&apos;s");
  });

  it("resolveWatermarkOptions 应用默认值并做下限保护", () => {
    expect(resolveWatermarkOptions({ text: "t" })).toEqual({
      text: "t",
      fontSize: 14,
      color: "#000000",
      opacity: 0.08,
      rotate: -22,
      gapX: 160,
      gapY: 160,
    });

    const clamped = resolveWatermarkOptions({
      text: "t",
      fontSize: 0,
      opacity: 2,
      gapX: 0,
      gapY: -5,
    });
    expect(clamped.fontSize).toBe(1);
    expect(clamped.opacity).toBe(1);
    expect(clamped.gapX).toBe(1);
    expect(clamped.gapY).toBe(1);
  });

  it("buildWatermarkSvg 写入转义文本与旋转角", () => {
    const svg = buildWatermarkSvg({ text: "A&B", rotate: 30 });

    expect(svg).toContain("A&amp;B");
    expect(svg).toContain("rotate(30)");
    expect(svg).toContain('fill-opacity="0.08"');
    expect(svg.startsWith("<svg")).toBe(true);
  });

  it("buildWatermarkDataUrl 生成可编码的 data URL", () => {
    const url = buildWatermarkDataUrl({ text: "水印" });

    expect(url.startsWith("data:image/svg+xml,")).toBe(true);
    expect(decodeURIComponent(url.slice("data:image/svg+xml,".length))).toContain("水印");
  });
});
