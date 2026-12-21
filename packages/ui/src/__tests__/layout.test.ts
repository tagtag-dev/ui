import { describe, expect, it } from "vite-plus/test";
import {
  colGapClass,
  gapClass,
  gridAlignClass,
  gridColumnsClass,
  rowGapClass,
  stackAlignClass,
  stackJustifyClass,
} from "../components/layout/spacing";

describe("布局间距", () => {
  it("双向/横向/纵向间距映射为字面量类名", () => {
    expect(gapClass(0)).toBe("gap-0");
    expect(gapClass(4)).toBe("gap-4");
    expect(colGapClass(2)).toBe("gap-x-2");
    expect(rowGapClass(6)).toBe("gap-y-6");
  });
});

describe("栅格列数", () => {
  it("基准列数按字面量输出", () => {
    expect(gridColumnsClass(1)).toBe("grid-cols-1");
    expect(gridColumnsClass(12)).toBe("grid-cols-12");
  });

  it("非法列数回退单列而不抛错", () => {
    expect(gridColumnsClass(0 as never)).toBe("grid-cols-1");
    expect(gridColumnsClass(13 as never, "md:")).toBe("md:grid-cols-1");
    expect(gridColumnsClass(Number.NaN as never)).toBe("grid-cols-1");
  });

  it("断点覆盖带前缀且为字面量", () => {
    expect(gridColumnsClass(2, "sm:")).toBe("sm:grid-cols-2");
    expect(gridColumnsClass(3, "md:")).toBe("md:grid-cols-3");
    expect(gridColumnsClass(6, "lg:")).toBe("lg:grid-cols-6");
  });
});

describe("对齐映射", () => {
  it("堆叠轴对齐与分布", () => {
    expect(stackAlignClass("center")).toBe("items-center");
    expect(stackAlignClass("baseline")).toBe("items-baseline");
    expect(stackJustifyClass("between")).toBe("justify-between");
    expect(stackJustifyClass("evenly")).toBe("justify-evenly");
  });

  it("栅格交叉轴对齐", () => {
    expect(gridAlignClass("start")).toBe("items-start");
    expect(gridAlignClass("stretch")).toBe("items-stretch");
  });
});
