import { describe, expect, it } from "vite-plus/test";
import {
  alignJustifyClass,
  clampColumnSize,
  cssWidthValue,
  isPinnedColumn,
  resolveColumnBounds,
  resolveColumnWidth,
  widthValueToPx,
} from "../components/ui/dataTableColumn";

describe("dataTableColumn", () => {
  it("列宽数值与 CSS 长度换算", () => {
    expect(widthValueToPx(120.6, {})).toBe(121);
    expect(widthValueToPx(-1, {})).toBeUndefined();
    expect(widthValueToPx(Number.NaN, {})).toBeUndefined();
    expect(widthValueToPx(undefined, {})).toBeUndefined();
    expect(widthValueToPx("10rem", {})).toBe(160);
    expect(widthValueToPx("120px", {})).toBe(120);
  });

  it("列宽上下界在 max < min 时以 min 为准并做夹取", () => {
    const bounds = resolveColumnBounds({ key: "a", label: "A", minWidth: 100, maxWidth: 60 }, {});
    expect(bounds).toEqual({ min: 100, max: 100 });
    expect(clampColumnSize(undefined, bounds)).toBeUndefined();
    expect(clampColumnSize(80, bounds)).toBe(100);
    expect(clampColumnSize(140, { min: 100, max: 120 })).toBe(120);
    expect(clampColumnSize(110, { min: 100, max: 120 })).toBe(110);
  });

  it("CSS 宽度与对齐类名映射", () => {
    expect(cssWidthValue(80)).toBe("80px");
    expect(cssWidthValue("50%")).toBe("50%");
    expect(alignJustifyClass("right")).toBe("justify-end");
    expect(alignJustifyClass("center")).toBe("justify-center");
    expect(alignJustifyClass("left")).toBe("justify-start");
    expect(alignJustifyClass(undefined)).toBe("justify-start");
  });

  it("固定列识别同时支持列级与表格级 pinning", () => {
    expect(isPinnedColumn({ key: "a", label: "A", pinned: "left" }, {})).toBe(true);
    expect(isPinnedColumn({ key: "a", label: "A" }, { right: ["a"] })).toBe(true);
    expect(isPinnedColumn({ key: "a", label: "A" }, { left: ["b"] })).toBe(false);
  });

  it("固定列收敛为像素宽度且受上下界约束", () => {
    const pinned = resolveColumnWidth(
      { key: "a", label: "A", pinned: "left", width: "20%" },
      undefined,
      { containerWidth: 1000 },
      {},
    );
    expect(pinned).toEqual({ width: "200px", size: 200 });

    const unbounded = resolveColumnWidth(
      { key: "a", label: "A", pinned: "right" },
      undefined,
      {},
      {},
    );
    expect(unbounded).toEqual({});

    const bounded = resolveColumnWidth(
      { key: "a", label: "A", pinned: "left", width: "20%", minWidth: 150, maxWidth: 180 },
      undefined,
      { containerWidth: 1000 },
      {},
    );
    expect(bounded).toEqual({ width: "180px", size: 180 });
  });

  it("非固定列保留 CSS 长度，仅在超出上下界或拖动尺寸时输出 px", () => {
    expect(
      resolveColumnWidth(
        { key: "a", label: "A", width: "25%" },
        undefined,
        { containerWidth: 800 },
        {},
      ),
    ).toEqual({ width: "25%", size: 200 });

    expect(resolveColumnWidth({ key: "a", label: "A" }, 160, {}, {})).toEqual({
      width: "160px",
      size: 160,
    });

    expect(resolveColumnWidth({ key: "a", label: "A" }, undefined, {}, {})).toEqual({});

    expect(
      resolveColumnWidth(
        { key: "a", label: "A", width: "10%", minWidth: 120 },
        undefined,
        { containerWidth: 800 },
        {},
      ),
    ).toEqual({ width: "120px", size: 120 });
  });
});
