import { describe, expect, it } from "vite-plus/test";
import { buildQrMatrix, buildQrPath, buildQrSvg, escapeQrXml } from "../components/data/qrcode";

describe("buildQrMatrix", () => {
  it("编码文本并返回含静区的方阵", () => {
    const matrix = buildQrMatrix("hello", { margin: 0 });
    expect(matrix.version).toBe(1);
    expect(matrix.size).toBe(21);
    expect(matrix.modules).toHaveLength(21);
    expect(matrix.modules.every((row) => row.length === 21)).toBe(true);
  });

  it("静区计入边长，且边框模块为浅色", () => {
    const matrix = buildQrMatrix("hello", { margin: 4 });
    expect(matrix.size).toBe(29);
    expect(matrix.modules[0].every((cell) => cell === false)).toBe(true);
    expect(matrix.modules[28].every((cell) => cell === false)).toBe(true);
    expect(matrix.modules.every((row) => row[0] === false)).toBe(true);
  });

  it("超出容量时抛错，交由组件降级", () => {
    expect(() => buildQrMatrix("x".repeat(5000))).toThrow();
  });
});

describe("buildQrPath", () => {
  it("按行合并连续色块", () => {
    expect(
      buildQrPath([
        [true, false],
        [false, true],
      ]),
    ).toBe("M0 0h1v1h-1zM1 1h1v1h-1z");
  });

  it("连续的深色模块合并为一条路径", () => {
    expect(buildQrPath([[true, true, false, true]])).toBe("M0 0h2v1h-2zM3 0h1v1h-1z");
  });

  it("全浅色矩阵返回空路径", () => {
    expect(buildQrPath([[false, false]])).toBe("");
  });
});

describe("escapeQrXml", () => {
  it("转义 XML 特殊字符", () => {
    expect(escapeQrXml(`<a href="x">'&'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;",
    );
  });
});

describe("buildQrSvg", () => {
  it("生成带标题、背景与路径的独立 SVG", () => {
    const svg = buildQrSvg({
      size: 21,
      path: "M0 0h1v1h-1z",
      foreground: "#111111",
      background: "#ffffff",
      title: "扫码 <进入>",
    });
    expect(svg).toContain('viewBox="0 0 21 21"');
    expect(svg).toContain("<title>扫码 &lt;进入&gt;</title>");
    expect(svg).toContain('fill="#ffffff"');
    expect(svg).toContain('fill="#111111"');
    expect(svg).toContain('d="M0 0h1v1h-1z"');
    expect(svg).toContain('shape-rendering="crispEdges"');
  });

  it("缺省颜色回退为黑白", () => {
    const svg = buildQrSvg({ size: 21, path: "" });
    expect(svg).toContain('fill="#ffffff"');
    expect(svg).toContain('fill="#000000"');
    expect(svg).not.toContain("<title>");
  });
});
