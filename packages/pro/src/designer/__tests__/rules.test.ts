import { describe, expect, it } from "vite-plus/test";
import {
  createFormState,
  evaluateFieldRule,
  evaluateSchemaRule,
  toFormField,
  toFormFields,
} from "../rules";
import type { DesignField } from "../types";

function field(patch: Partial<DesignField> = {}): DesignField {
  return { key: "f1", name: "name", widget: "input", ...patch };
}

describe("evaluateSchemaRule", () => {
  const state = {
    status: "open",
    count: 3,
    tags: ["a", "b"],
    note: "",
    empty: null,
  };

  it("按运算符求值", () => {
    expect(evaluateSchemaRule({ field: "status", op: "eq", value: "open" }, state)).toBe(true);
    expect(evaluateSchemaRule({ field: "status", op: "neq", value: "open" }, state)).toBe(false);
    expect(evaluateSchemaRule({ field: "count", op: "gt", value: 2 }, state)).toBe(true);
    expect(evaluateSchemaRule({ field: "count", op: "lt", value: 2 }, state)).toBe(false);
    expect(evaluateSchemaRule({ field: "tags", op: "contains", value: "b" }, state)).toBe(true);
    expect(evaluateSchemaRule({ field: "note", op: "empty" }, state)).toBe(true);
    expect(evaluateSchemaRule({ field: "empty", op: "notEmpty" }, state)).toBe(false);
  });

  it("in / notIn 支持数组匹配", () => {
    expect(
      evaluateSchemaRule({ field: "status", op: "in", value: ["open", "pending"] }, state),
    ).toBe(true);
    expect(evaluateSchemaRule({ field: "status", op: "notIn", value: ["closed"] }, state)).toBe(
      true,
    );
    expect(evaluateSchemaRule({ field: "status", op: "in", value: "open" }, state)).toBe(false);
  });

  it("数字与字符串按值比较", () => {
    expect(evaluateSchemaRule({ field: "count", op: "eq", value: "3" }, state)).toBe(true);
  });
});

describe("evaluateFieldRule", () => {
  it("未声明规则时使用兜底值", () => {
    expect(evaluateFieldRule(undefined, {}, true)).toBe(true);
    expect(evaluateFieldRule(undefined, {}, false)).toBe(false);
  });

  it("布尔值与声明式规则都可用", () => {
    expect(evaluateFieldRule(false, {}, true)).toBe(false);
    expect(evaluateFieldRule({ field: "a", op: "eq", value: 1 }, { a: 1 }, false)).toBe(true);
  });
});

describe("toFormField", () => {
  it("把声明式规则编译为函数", () => {
    const compiled = toFormField(
      field({
        visible: { field: "kind", op: "eq", value: "custom" },
        disabled: { field: "kind", op: "neq", value: "custom" },
      }),
    );
    expect(typeof compiled.visible).toBe("function");
    expect(typeof compiled.disabled).toBe("function");
    expect((compiled.visible as (s: Record<string, unknown>) => boolean)({ kind: "custom" })).toBe(
      true,
    );
    expect((compiled.disabled as (s: Record<string, unknown>) => boolean)({ kind: "custom" })).toBe(
      false,
    );
  });

  it("剥离设计期 key", () => {
    const compiled = toFormField(field({ rules: { minLength: 2 } })) as unknown as Record<
      string,
      unknown
    >;
    expect("key" in compiled).toBe(false);
  });

  it("长度、范围与正则校验", () => {
    const length = toFormField(field({ rules: { minLength: 3, message: "太短" } }));
    expect(length.validate?.("ab", {})).toBe("太短");
    expect(length.validate?.("abc", {})).toBeUndefined();

    const range = toFormField(field({ widget: "number", rules: { min: 1, max: 5 } }));
    expect(range.validate?.(0, {})).toBe("不能小于 1");
    expect(range.validate?.(6, {})).toBe("不能大于 5");
    expect(range.validate?.(3, {})).toBeUndefined();

    const pattern = toFormField(field({ rules: { pattern: "^\\d+$" } }));
    expect(pattern.validate?.("abc", {})).toBe("格式不正确");
    expect(pattern.validate?.("123", {})).toBeUndefined();
  });

  it("必填字段空值时返回必填文案", () => {
    const required = toFormField(
      field({ required: true, rules: { minLength: 2, message: "必填" } }),
    );
    expect(required.validate?.("", {})).toBe("必填");
    expect(required.validate?.("   ", {})).toBe("必填");
  });
});

describe("toFormFields", () => {
  it("批量编译并保持顺序", () => {
    const compiled = toFormFields([field(), field({ key: "f2", name: "age", widget: "number" })]);
    expect(compiled.map((item) => item.name)).toEqual(["name", "age"]);
  });
});

describe("createFormState", () => {
  it("按控件类型生成初始值", () => {
    const state = createFormState([
      field(),
      field({ key: "f2", name: "enabled", widget: "switch" }),
      field({ key: "f3", name: "tags", widget: "tags" }),
      field({ key: "f4", name: "age", widget: "number" }),
    ]);
    expect(state).toEqual({ name: "", enabled: false, tags: [], age: null });
  });
});

describe("toFormField maxLength 分支", () => {
  it("超出上限时返回默认提示，可自定义消息", () => {
    const compiled = toFormField(field({ rules: { maxLength: 3 } }));
    expect(compiled.validate?.("abcd", {})).toBe("最多输入 3 个字符");
    expect(compiled.validate?.("abc", {})).toBeUndefined();
    expect(compiled.validate?.("", {})).toBeUndefined();

    const custom = toFormField(field({ rules: { maxLength: 2, message: "太长" } }));
    expect(custom.validate?.("abc", {})).toBe("太长");
  });
});
