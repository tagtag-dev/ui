import { describe, expect, it } from "vite-plus/test";
import type { DataTableColumn } from "../ui";
import {
  createEditState,
  isSameEditValue,
  resolveEditOptions,
  resolveEditValue,
  resolveEditorKind,
  toEditNumber,
} from "../components/ui/dataTableEdit";

function column(patch: Partial<DataTableColumn> = {}): DataTableColumn {
  return { key: "amount", ...patch };
}

describe("resolveEditorKind", () => {
  it("缺省、true、false 都回退为 text", () => {
    expect(resolveEditorKind(undefined)).toBe("text");
    expect(resolveEditorKind(column())).toBe("text");
    expect(resolveEditorKind(column({ editable: true }))).toBe("text");
    expect(resolveEditorKind(column({ editable: false }))).toBe("text");
  });

  it("显式控件类型原样返回", () => {
    expect(resolveEditorKind(column({ editable: "number" }))).toBe("number");
    expect(resolveEditorKind(column({ editable: "select" }))).toBe("select");
  });
});

describe("resolveEditOptions", () => {
  it("未配置时返回空数组", () => {
    expect(resolveEditOptions(undefined)).toEqual([]);
    expect(resolveEditOptions(column())).toEqual([]);
  });

  it("返回列上配置的选项", () => {
    const options = [{ label: "启用", value: "on" }];
    expect(resolveEditOptions(column({ editOptions: options }))).toEqual(options);
  });
});

describe("toEditNumber", () => {
  it("空值归一化为 null", () => {
    expect(toEditNumber(undefined)).toBeNull();
    expect(toEditNumber(null)).toBeNull();
    expect(toEditNumber("")).toBeNull();
  });

  it("合法数字转 number，非法值转 null", () => {
    expect(toEditNumber("12.5")).toBe(12.5);
    expect(toEditNumber(3)).toBe(3);
    expect(toEditNumber("abc")).toBeNull();
    expect(toEditNumber(Number.NaN)).toBeNull();
  });
});

describe("createEditState / resolveEditValue", () => {
  it("文本列保留原类型，空值转空串", () => {
    expect(createEditState("text", "hello")).toEqual({ value: "hello", number: null });
    expect(createEditState("text", null)).toEqual({ value: "", number: null });
  });

  it("数字列同时给出 number | null", () => {
    expect(createEditState("number", "42")).toEqual({ value: "42", number: 42 });
    expect(createEditState("number", null)).toEqual({ value: "", number: null });
  });

  it("提交时按控件类型取值", () => {
    expect(resolveEditValue("number", { value: "ignored", number: 7 })).toBe(7);
    expect(resolveEditValue("text", { value: "kept", number: 7 })).toBe("kept");
    expect(resolveEditValue("select", { value: false, number: null })).toBe(false);
  });
});

describe("isSameEditValue", () => {
  it("null、undefined 与空串视为相同", () => {
    expect(isSameEditValue(null, "")).toBe(true);
    expect(isSameEditValue(undefined, "")).toBe(true);
  });

  it("数字与同值字符串视为相同", () => {
    expect(isSameEditValue(1, "1")).toBe(true);
    expect(isSameEditValue(false, "false")).toBe(true);
  });

  it("不同值返回 false", () => {
    expect(isSameEditValue("a", "b")).toBe(false);
    expect(isSameEditValue(1, 2)).toBe(false);
  });

  it("循环引用值不抛错", () => {
    const circular: Record<string, unknown> = { id: 1 };
    circular.self = circular;
    expect(() => isSameEditValue(circular, "x")).not.toThrow();
    expect(isSameEditValue(circular, "x")).toBe(false);
  });
});
