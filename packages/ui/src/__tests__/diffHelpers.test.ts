import { describe, expect, it } from "vite-plus/test";
import {
  buildDiffSplitRows,
  computeLineDiff,
  diffStats,
  splitDiffLines,
} from "../components/data/diff";

describe("diff helpers", () => {
  it("拆分文本行：统一换行符并去掉末尾单个换行", () => {
    expect(splitDiffLines("")).toEqual([]);
    expect(splitDiffLines("a\nb")).toEqual(["a", "b"]);
    expect(splitDiffLines("a\r\nb\r\n")).toEqual(["a", "b"]);
    expect(splitDiffLines("a\n\n")).toEqual(["a", ""]);
  });

  it("相同文本全部标记为 equal 并保留新旧行号", () => {
    const lines = computeLineDiff("a\nb", "a\nb");
    expect(lines).toEqual([
      { kind: "equal", content: "a", oldLine: 1, newLine: 1 },
      { kind: "equal", content: "b", oldLine: 2, newLine: 2 },
    ]);
    expect(diffStats(lines)).toEqual({ added: 0, removed: 0, unchanged: 2 });
  });

  it("识别新增、删除与修改并给出行号", () => {
    const lines = computeLineDiff("a\nb\nc", "a\nB\nc\nd");
    expect(lines.map((line) => `${line.kind}:${line.content}`)).toEqual([
      "equal:a",
      "remove:b",
      "add:B",
      "equal:c",
      "add:d",
    ]);
    expect(diffStats(lines)).toEqual({ added: 2, removed: 1, unchanged: 2 });
    expect(lines.find((line) => line.kind === "remove")).toMatchObject({ oldLine: 2 });
    expect(lines.find((line) => line.content === "B")).toMatchObject({ newLine: 2 });
  });

  it("空文本与空文本返回空数组，纯新增 / 纯删除正常工作", () => {
    expect(computeLineDiff("", "")).toEqual([]);
    expect(computeLineDiff("", "x\ny")).toEqual([
      { kind: "add", content: "x", newLine: 1 },
      { kind: "add", content: "y", newLine: 2 },
    ]);
    expect(computeLineDiff("x\ny", "")).toEqual([
      { kind: "remove", content: "x", oldLine: 1 },
      { kind: "remove", content: "y", oldLine: 2 },
    ]);
  });

  it("并排视图把连续变更块左右配对，缺失侧留空", () => {
    const lines = computeLineDiff("a\nb\nc", "a\nB\nc\nd");
    const rows = buildDiffSplitRows(lines);
    expect(rows).toHaveLength(4);
    expect(rows[0]).toMatchObject({ left: { kind: "equal" }, right: { kind: "equal" } });
    expect(rows[1]).toMatchObject({
      left: { kind: "remove", content: "b" },
      right: { kind: "add", content: "B" },
    });
    expect(rows[2]).toMatchObject({ left: { content: "c" }, right: { content: "c" } });
    expect(rows[3]?.left).toBeUndefined();
    expect(rows[3]?.right).toMatchObject({ kind: "add", content: "d" });
  });

  it("并排视图处理删除多于新增的变更块", () => {
    const rows = buildDiffSplitRows(computeLineDiff("a\nb\nc", "a\nd"));
    expect(rows).toHaveLength(3);
    expect(rows[1]?.left).toMatchObject({ content: "b" });
    expect(rows[1]?.right).toMatchObject({ content: "d" });
    expect(rows[2]?.left).toMatchObject({ content: "c" });
    expect(rows[2]?.right).toBeUndefined();
  });
});
