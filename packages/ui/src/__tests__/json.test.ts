import { describe, expect, it } from "vite-plus/test";
import {
  appendJsonPath,
  buildJsonRows,
  collectJsonPaths,
  isJsonExpandable,
  jsonKind,
  jsonPreview,
} from "../components/data/json";

describe("jsonKind", () => {
  it("区分对象 / 数组 / 基本类型，undefined 归入 null", () => {
    expect(jsonKind({})).toBe("object");
    expect(jsonKind([1])).toBe("array");
    expect(jsonKind("text")).toBe("string");
    expect(jsonKind(42)).toBe("number");
    expect(jsonKind(false)).toBe("boolean");
    expect(jsonKind(null)).toBe("null");
    expect(jsonKind(undefined)).toBe("null");
  });
});

describe("jsonPreview", () => {
  it("对象与数组显示元素数量，空容器不显示数量", () => {
    expect(jsonPreview({ a: 1, b: 2 })).toBe("{ 2 }");
    expect(jsonPreview([1, 2, 3])).toBe("[ 3 ]");
    expect(jsonPreview({})).toBe("{}");
    expect(jsonPreview([])).toBe("[]");
  });

  it("字符串带引号并在超长时截断", () => {
    expect(jsonPreview("hi")).toBe('"hi"');
    expect(jsonPreview("abcdef", 4)).toBe('"ab…');
  });

  it("基本类型原样输出，undefined 单独展示", () => {
    expect(jsonPreview(12)).toBe("12");
    expect(jsonPreview(true)).toBe("true");
    expect(jsonPreview(null)).toBe("null");
    expect(jsonPreview(undefined)).toBe("undefined");
  });
});

describe("isJsonExpandable", () => {
  it("只有非空对象与数组可展开", () => {
    expect(isJsonExpandable({ a: 1 })).toBe(true);
    expect(isJsonExpandable([1])).toBe(true);
    expect(isJsonExpandable({})).toBe(false);
    expect(isJsonExpandable([])).toBe(false);
    expect(isJsonExpandable("x")).toBe(false);
    expect(isJsonExpandable(null)).toBe(false);
  });
});

describe("appendJsonPath", () => {
  it("合法标识符用点号，其余用方括号", () => {
    expect(appendJsonPath("$", "user")).toBe("$.user");
    expect(appendJsonPath("$", "first-name")).toBe('$["first-name"]');
    expect(appendJsonPath("$", "0start")).toBe('$["0start"]');
  });
});

describe("collectJsonPaths", () => {
  const value = { user: { name: "Lin", address: { city: "SH" } }, list: [1, 2] };

  it("按层数收集展开路径", () => {
    expect(collectJsonPaths(value, 0)).toEqual([]);
    expect(collectJsonPaths(value, 1)).toEqual(["$"]);
    expect(collectJsonPaths(value, 2)).toEqual(["$", "$.user", "$.list"]);
    expect(collectJsonPaths(value, 3)).toEqual(["$", "$.user", "$.user.address", "$.list"]);
  });

  it("循环引用与非法层数不会无限递归", () => {
    const circular: Record<string, unknown> = { name: "loop" };
    circular.self = circular;
    expect(collectJsonPaths(circular, 4)).toEqual(["$"]);
    expect(collectJsonPaths(circular, Number.NaN)).toEqual([]);
    expect(collectJsonPaths(circular, Number.POSITIVE_INFINITY)).toEqual([]);
  });
});

describe("buildJsonRows", () => {
  const value = { user: { name: "Lin", age: 30 }, tags: ["a"] };

  it("只输出展开节点的子行", () => {
    const collapsed = buildJsonRows(value, []);
    expect(collapsed).toHaveLength(1);
    expect(collapsed[0]).toMatchObject({
      path: "$",
      label: "root",
      depth: 0,
      kind: "object",
      expandable: true,
      expanded: false,
    });

    const rows = buildJsonRows(value, ["$"]);
    expect(rows.map((row) => row.path)).toEqual(["$", "$.user", "$.tags"]);
    expect(rows[1]).toMatchObject({ label: "user", depth: 1, expandable: true, expanded: false });
  });

  it("展开子节点后继续下钻并保留数组索引标签", () => {
    const rows = buildJsonRows(value, ["$", "$.user", "$.tags"]);
    expect(rows.map((row) => `${row.label}@${row.depth}`)).toEqual([
      "root@0",
      "user@1",
      "name@2",
      "age@2",
      "tags@1",
      "[0]@2",
    ]);
    expect(rows[5]).toMatchObject({ path: "$.tags[0]", preview: '"a"', expandable: false });
  });

  it("循环引用显示 Circular 且不再展开", () => {
    const circular: Record<string, unknown> = { name: "loop" };
    circular.self = circular;
    const rows = buildJsonRows(circular, ["$", "$.self"]);
    expect(rows.map((row) => row.preview)).toContain("[Circular]");
    expect(rows.find((row) => row.preview === "[Circular]")?.expandable).toBe(false);
  });

  it("基本类型根节点也能生成一行", () => {
    const rows = buildJsonRows(42, [], { rootLabel: "value" });
    expect(rows).toEqual([
      {
        path: "$",
        label: "value",
        depth: 0,
        kind: "number",
        preview: "42",
        expandable: false,
        expanded: false,
      },
    ]);
  });
});
