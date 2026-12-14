import { describe, expect, it } from "vite-plus/test";
import { clampPage, pageCount, slicePage } from "../components/ui/tablePaging";

describe("pageCount", () => {
  it("空数据或非法页大小返回 0", () => {
    expect(pageCount(0, 10)).toBe(0);
    expect(pageCount(-1, 10)).toBe(0);
    expect(pageCount(10, 0)).toBe(0);
  });

  it("向上取整", () => {
    expect(pageCount(10, 10)).toBe(1);
    expect(pageCount(11, 10)).toBe(2);
    expect(pageCount(1, 20)).toBe(1);
  });
});

describe("clampPage", () => {
  it("页码小于 1 时回到第 1 页", () => {
    expect(clampPage(0, 25, 10)).toBe(1);
    expect(clampPage(-3, 25, 10)).toBe(1);
  });

  it("页码超过总页数时收敛到最后一页", () => {
    expect(clampPage(99, 25, 10)).toBe(3);
  });

  it("无数据时保持第 1 页", () => {
    expect(clampPage(5, 0, 10)).toBe(1);
  });
});

describe("slicePage", () => {
  const rows = Array.from({ length: 10 }, (_, index) => index);

  it("按 1 起始页切片", () => {
    expect(slicePage(rows, 1, 3)).toEqual([0, 1, 2]);
    expect(slicePage(rows, 3, 3)).toEqual([6, 7, 8]);
    expect(slicePage(rows, 4, 3)).toEqual([9]);
  });

  it("页码或页大小非法时按 1 处理", () => {
    expect(slicePage(rows, 0, 3)).toEqual([0, 1, 2]);
    expect(slicePage(rows, 2, 0)).toEqual([1]);
  });
});
