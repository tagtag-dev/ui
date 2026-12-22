import { describe, expect, it } from "vite-plus/test";
import type { DataTableColumn } from "../ui";
import {
  computeColumnSummary,
  computeSummary,
  reorderRows,
  resolveRowIndent,
  rowCanExpand,
  rowDepth,
  rowIsExpanded,
  toggleRowExpanded,
  widthToSize,
} from "../components/ui/dataTableModel";

describe("computeSummary / computeColumnSummary", () => {
  const rows = [
    { id: 1, amount: 1200, score: 5 },
    { id: 2, amount: 800, score: null },
    { id: 3, amount: 1300.5, score: Number.NaN },
    { id: 4, amount: "n/a" },
  ];

  it("支持 sum / avg / count / min / max 并只统计有限数字", () => {
    expect(computeSummary("sum", rows, "amount")).toBe(3300.5);
    expect(computeSummary("avg", rows, "amount")).toBe(1100.167);
    expect(computeSummary("count", rows, "amount")).toBe(4);
    expect(computeSummary("min", rows, "amount")).toBe(800);
    expect(computeSummary("max", rows, "amount")).toBe(1300.5);
  });

  it("没有数字时返回空串", () => {
    expect(computeSummary("sum", rows, "missing")).toBe("");
    expect(computeSummary("sum", rows, "score")).toBe(5);
    expect(computeSummary("sum", [], "amount")).toBe("");
  });

  it("列配置为自定义函数时传入当前行与列", () => {
    const column: DataTableColumn = {
      key: "amount",
      summary: (list, current) => `${current.key}:${list.length}`,
    };
    expect(computeColumnSummary(column, rows)).toBe("amount:4");
    expect(computeColumnSummary({ key: "amount" }, rows)).toBe("");
    expect(computeColumnSummary({ key: "amount", summary: "count" }, rows)).toBe(4);
  });
});

describe("reorderRows", () => {
  it("向后与向前移动行并返回新数组", () => {
    const rows = ["a", "b", "c", "d"];
    expect(reorderRows(rows, 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(reorderRows(rows, 3, 1)).toEqual(["a", "d", "b", "c"]);
    expect(rows).toEqual(["a", "b", "c", "d"]);
  });

  it("原地或越界时返回原数组引用", () => {
    const rows = ["a", "b"];
    expect(reorderRows(rows, 1, 1)).toBe(rows);
    expect(reorderRows(rows, -1, 0)).toBe(rows);
    expect(reorderRows(rows, 0, 2)).toBe(rows);
    expect(reorderRows(rows, 1.5, 0)).toBe(rows);
  });
});

describe("行辅助函数", () => {
  it("widthToSize 换算 px / rem", () => {
    expect(widthToSize("200px")).toBe(200);
    expect(widthToSize("10rem")).toBe(160);
    expect(widthToSize("120")).toBe(120);
    expect(widthToSize(undefined)).toBeUndefined();
    expect(widthToSize("auto")).toBeUndefined();
  });

  it("展开与深度读取容错", () => {
    let expanded = true;
    const row = {
      getCanExpand: () => true,
      getIsExpanded: () => true,
      toggleExpanded: () => {
        expanded = !expanded;
      },
      depth: 2,
    };
    expect(rowCanExpand(row, false)).toBe(true);
    expect(rowIsExpanded(row)).toBe(true);
    toggleRowExpanded(row);
    expect(expanded).toBe(false);
    expect(rowDepth(row)).toBe(2);
    expect(rowDepth(null)).toBe(0);
    expect(resolveRowIndent(24)).toBe(24);
    expect(resolveRowIndent(Number.NaN)).toBe(20);
  });
});
