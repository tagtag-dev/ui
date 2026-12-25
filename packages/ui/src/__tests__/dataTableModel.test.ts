import { describe, expect, it } from "vite-plus/test";
import type { DataTableColumn } from "../ui";
import {
  computeColumnSummary,
  computeSummary,
  displayCellText,
  formatColumnValue,
  isCellSpanHidden,
  isColumnExportable,
  normalizeCellSpan,
  orderColumnTree,
  reorderRows,
  resolveColumnCellValue,
  resolveRowIndent,
  rowCanExpand,
  rowDepth,
  rowIsExpanded,
  toggleRowExpanded,
  widthToSize,
} from "../components/ui/dataTableModel";

describe("orderColumnTree", () => {
  it("按叶列 key 重排，未列出的列排在末尾并保持原顺序", () => {
    const columns: DataTableColumn[] = [{ key: "a" }, { key: "b" }, { key: "c" }];
    const result = orderColumnTree(columns, ["c", "a"]);
    expect(result.map((column) => (column as DataTableColumn).key)).toEqual(["c", "a", "b"]);
    expect(columns.map((column) => column.key)).toEqual(["a", "b", "c"]);
  });

  it("空顺序返回原数组引用", () => {
    const columns: DataTableColumn[] = [{ key: "a" }, { key: "b" }];
    expect(orderColumnTree(columns, [])).toBe(columns);
  });

  it("分组保持成组并递归排序子列，重复 key 以首次位置为准", () => {
    const columns = [
      { key: "a" },
      {
        key: "group",
        label: "分组",
        children: [{ key: "b" }, { key: "c" }, { key: "e" }],
      },
      { key: "d" },
    ];
    const result = orderColumnTree(columns, ["c", "d", "a", "c"]);
    expect(result.map((column) => column.key)).toEqual(["group", "d", "a"]);
    const group = result[0] as { children: DataTableColumn[] };
    expect(group.children.map((column) => column.key)).toEqual(["c", "b", "e"]);
    expect(group).not.toBe(columns[1]);
    expect((columns[1] as { children: DataTableColumn[] }).children[0]?.key).toBe("b");
  });
});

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
  it("widthToSize 换算 px / rem / em / 百分比 / vw / minmax", () => {
    expect(widthToSize("200px")).toBe(200);
    expect(widthToSize("10rem")).toBe(160);
    expect(widthToSize("10em")).toBe(160);
    expect(widthToSize("120")).toBe(120);
    expect(widthToSize("25%", { containerWidth: 800 })).toBe(200);
    expect(widthToSize("25%")).toBeUndefined();
    expect(widthToSize("10vw", { viewportWidth: 1200 })).toBe(120);
    expect(widthToSize("minmax(80px, 12rem)")).toBe(192);
    expect(widthToSize("minmax(40%, 250px)", { containerWidth: 800 })).toBe(250);
    expect(widthToSize("minmax(40%, 30%)", { containerWidth: 800 })).toBe(240);
    expect(widthToSize("minmax(auto, 20%)", { containerWidth: 800 })).toBe(160);
    expect(widthToSize(undefined)).toBeUndefined();
    expect(widthToSize("auto")).toBeUndefined();
    expect(widthToSize("-10px")).toBeUndefined();
  });

  it("normalizeCellSpan 归一化对象 / 数组返回值并标记隐藏单元格", () => {
    expect(normalizeCellSpan(undefined)).toEqual({ rowspan: 1, colspan: 1 });
    expect(normalizeCellSpan([2, 3])).toEqual({ rowspan: 2, colspan: 3 });
    expect(normalizeCellSpan({ rowspan: 2 })).toEqual({ rowspan: 2, colspan: 1 });
    expect(normalizeCellSpan({ colspan: 2 })).toEqual({ rowspan: 1, colspan: 2 });
    expect(normalizeCellSpan([0, 0])).toEqual({ rowspan: 0, colspan: 0 });
    expect(normalizeCellSpan([-1, "x"])).toEqual({ rowspan: 0, colspan: 1 });
    expect(isCellSpanHidden({ rowspan: 0, colspan: 1 })).toBe(true);
    expect(isCellSpanHidden({ rowspan: 1, colspan: 0 })).toBe(true);
    expect(isCellSpanHidden({ rowspan: 1, colspan: 1 })).toBe(false);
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
    expect(rowCanExpand({ getCanExpand: () => false }, true)).toBe(false);
    expect(rowCanExpand({}, true)).toBe(true);
    expect(rowIsExpanded(row)).toBe(true);
    toggleRowExpanded(row);
    expect(expanded).toBe(false);
    expect(rowDepth(row)).toBe(2);
    expect(rowDepth(null)).toBe(0);
    expect(resolveRowIndent(24)).toBe(24);
    expect(resolveRowIndent(Number.NaN)).toBe(20);
  });
});

describe("列模型格式化与语义列", () => {
  it("formatter 异常时回退原值，展示文本安全转换", () => {
    const column: DataTableColumn = {
      key: "amount",
      formatter: (value, row) => `${(row as { currency: string }).currency}${String(value)}`,
    };
    expect(formatColumnValue(column, 100, { currency: "¥" })).toBe("¥100");
    expect(formatColumnValue({ key: "x" }, 1, {})).toBe(1);
    expect(
      formatColumnValue(
        {
          key: "x",
          formatter: () => {
            throw new Error("boom");
          },
        },
        2,
        {},
      ),
    ).toBe(2);

    expect(displayCellText(null)).toBe("");
    expect(displayCellText(12)).toBe("12");
    expect(displayCellText({ a: 1 })).toBe('{"a":1}');
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(displayCellText(circular)).toBe("");
  });

  it("序号列按分页偏移续号，语义列默认不导出", () => {
    expect(resolveColumnCellValue({ key: "index", type: "index" }, undefined, 1, 20)).toBe(22);
    expect(resolveColumnCellValue({ key: "name" }, "张三", 1, 20)).toBe("张三");

    expect(isColumnExportable({ key: "name" })).toBe(true);
    expect(isColumnExportable({ key: "index", type: "index" })).toBe(false);
    expect(isColumnExportable({ key: "select", type: "selection" })).toBe(false);
    expect(isColumnExportable({ key: "name", exportable: true })).toBe(true);
    expect(isColumnExportable({ key: "select", type: "selection", exportable: true })).toBe(true);
  });
});
