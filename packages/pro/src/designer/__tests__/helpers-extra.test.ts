import { describe, expect, it } from "vite-plus/test";
import { CONTAINER_META } from "../containerMeta";
import { normalizeGridFields, normalizeSpanValue } from "../grid";
import {
  fromConditionDraft,
  fromRuleDraft,
  toConditionDraft,
  toRuleDraft,
  type ConditionDraft,
  type RuleDraft,
} from "../inspector";
import { createFormState, evaluateSchemaRule, toFormField } from "../rules";
import { parseFormSchema, serializeFormSchema, serializeFormSchemaToString } from "../serialize";
import type { DesignField, SchemaRuleOp } from "../types";

function field(patch: Partial<DesignField> = {}): DesignField {
  return { key: "f1", name: "name", widget: "input", ...patch };
}

function ruleDraft(patch: Partial<RuleDraft> = {}): RuleDraft {
  return {
    min: null,
    max: null,
    minLength: null,
    maxLength: null,
    pattern: "",
    message: "",
    ...patch,
  };
}

function conditionDraft(patch: Partial<ConditionDraft> = {}): ConditionDraft {
  return { enabled: true, field: "type", op: "eq", value: "sick", ...patch };
}

describe("容器元数据", () => {
  it("覆盖全部布局容器", () => {
    expect(Object.keys(CONTAINER_META)).toEqual(["group", "grid", "tabs", "collapse"]);
    expect(CONTAINER_META.tabs.description).toContain("标签页");
  });
});

describe("栅格归一化", () => {
  it("normalizeSpanValue 处理 full 与越界", () => {
    expect(normalizeSpanValue("full")).toBe(24);
    expect(normalizeSpanValue(12)).toBe(12);
    expect(normalizeSpanValue(undefined)).toBe(24);
    expect(normalizeSpanValue(100)).toBe(24);
    expect(normalizeSpanValue(0)).toBe(24);
    expect(normalizeSpanValue("auto")).toBe(24);
  });

  it("normalizeGridFields 递归处理容器子字段并移除列数", () => {
    const fields = normalizeGridFields([
      {
        key: "g1",
        name: "g1",
        widget: "group",
        container: "group",
        columns: 2,
        span: 1,
        children: [
          { key: "f1", name: "a", widget: "input", span: 1 },
          { key: "f2", name: "b", widget: "input", span: 2 },
        ],
      },
      {
        key: "g2",
        name: "g2",
        widget: "group",
        container: "group",
        children: [{ key: "f4", name: "d", widget: "input", span: 30 }],
      },
      {
        key: "x",
        name: "x",
        widget: "input",
        children: [{ key: "f5", name: "e", widget: "input" }],
      },
      { key: "f3", name: "c", widget: "input", span: "full" },
    ]);
    expect(fields[0]).not.toHaveProperty("columns");
    expect(fields[0]?.span).toBe(1);
    expect(fields[0]?.children?.map((item) => item.span)).toEqual([1, 2]);
    expect(fields[1]?.children?.[0]?.span).toBe(24);
    expect(fields[2]?.children?.[0]?.span).toBe(24);
    expect(fields[3]?.span).toBe(24);
  });
});

describe("rules 额外分支", () => {
  it("isBlank 支持数组、数字与空白字符串", () => {
    expect(evaluateSchemaRule({ field: "v", op: "empty" }, { v: [] })).toBe(true);
    expect(evaluateSchemaRule({ field: "v", op: "notEmpty" }, { v: [] })).toBe(false);
    expect(evaluateSchemaRule({ field: "v", op: "empty" }, { v: [1] })).toBe(false);
    expect(evaluateSchemaRule({ field: "v", op: "empty" }, { v: 0 })).toBe(false);
    expect(evaluateSchemaRule({ field: "v", op: "notEmpty" }, { v: undefined })).toBe(false);
    expect(evaluateSchemaRule({ field: "v", op: "empty" }, { v: "  " })).toBe(true);
  });

  it("looseEqual 覆盖对象、原始值字符串化与序列化异常", () => {
    expect(evaluateSchemaRule({ field: "v", op: "eq", value: { a: 1 } }, { v: { a: 1 } })).toBe(
      true,
    );
    expect(evaluateSchemaRule({ field: "v", op: "eq", value: { a: 2 } }, { v: { a: 1 } })).toBe(
      false,
    );
    expect(evaluateSchemaRule({ field: "v", op: "eq", value: "true" }, { v: true })).toBe(true);
    expect(evaluateSchemaRule({ field: "v", op: "eq", value: "5" }, { v: 5n })).toBe(true);
    expect(evaluateSchemaRule({ field: "v", op: "eq", value: null }, { v: "x" })).toBe(false);
    expect(evaluateSchemaRule({ field: "v", op: "eq", value: { a: 1n } }, { v: { a: 1n } })).toBe(
      false,
    );
  });

  it("contains 与未知运算符", () => {
    expect(evaluateSchemaRule({ field: "v", op: "contains", value: "ell" }, { v: "hello" })).toBe(
      true,
    );
    expect(evaluateSchemaRule({ field: "v", op: "contains", value: {} }, { v: "hello" })).toBe(
      false,
    );
    expect(evaluateSchemaRule({ field: "v", op: "contains", value: "z" }, { v: ["a"] })).toBe(
      false,
    );
    expect(evaluateSchemaRule({ field: "v", op: "contains", value: "a" }, { v: ["a", 1] })).toBe(
      true,
    );
    expect(evaluateSchemaRule({ field: "v", op: "contains", value: "1" }, { v: 123 })).toBe(false);
    expect(evaluateSchemaRule({ field: "v", op: "unknown" as SchemaRuleOp }, { v: 1 })).toBe(false);
  });

  it("校验器跳过空值、处理边界与非法正则", () => {
    expect(toFormField(field({ rules: {} })).validate).toBeUndefined();
    expect(toFormField(field({ rules: { minLength: 2 } })).validate?.("", {})).toBeUndefined();
    expect(toFormField(field({ rules: { minLength: 2 } })).validate?.(null, {})).toBeUndefined();
    expect(toFormField(field({ rules: { maxLength: 2 } })).validate?.("abc", {})).toBe(
      "最多输入 2 个字符",
    );
    expect(toFormField(field({ required: true, rules: { min: 1 } })).validate?.(null, {})).toBe(
      "此项为必填项",
    );
    expect(toFormField(field({ rules: { min: 5, message: "太小" } })).validate?.(1, {})).toBe(
      "太小",
    );
    expect(toFormField(field({ rules: { pattern: "[" } })).validate?.("x", {})).toBe(
      "校验规则无效",
    );
    expect(toFormField(field({ rules: { min: 1, max: 3 } })).validate?.(2, {})).toBeUndefined();
    expect(toFormField(field({ rules: { min: 1 } })).validate?.([1], {})).toBeUndefined();
  });

  it("子字段、布尔规则与空控件名", () => {
    const compiled = toFormField(
      field({
        widget: "",
        visible: true,
        disabled: false,
        children: [field({ key: "f2", name: "child" })],
      }),
    );
    expect(compiled.widget).toBe("input");
    expect(compiled.children).toHaveLength(1);
    expect((compiled.visible as (state: Record<string, unknown>) => boolean)({})).toBe(true);
    expect((compiled.disabled as (state: Record<string, unknown>) => boolean)({})).toBe(false);
  });

  it("createFormState 覆盖其余控件类型", () => {
    expect(
      createFormState([
        field({ key: "a", name: "agree", widget: "checkbox" }),
        field({ key: "b", name: "amount", widget: "amount" }),
        field({ key: "c", name: "rate", widget: "rating" }),
        field({ key: "d", name: "score", widget: "slider" }),
        field({ key: "e", name: "file", widget: "file" }),
      ]),
    ).toEqual({
      agree: false,
      amount: null,
      rate: null,
      score: null,
      file: null,
    });
  });
});

describe("inspector 额外分支", () => {
  it("toRuleDraft 无规则时返回空草稿", () => {
    expect(toRuleDraft()).toEqual({
      min: null,
      max: null,
      minLength: null,
      maxLength: null,
      pattern: "",
      message: "",
    });
  });

  it("fromRuleDraft 忽略非有限数字并保留自定义提示", () => {
    expect(fromRuleDraft(ruleDraft({ min: Number.NaN, max: Infinity }), "number")).toBeUndefined();
    expect(fromRuleDraft(ruleDraft({ min: 1, max: 5 }), "number")).toEqual({ min: 1, max: 5 });
    expect(fromRuleDraft(ruleDraft({ message: "  自定义 " }), "number")).toEqual({
      message: "自定义",
    });
    expect(fromRuleDraft(ruleDraft({ pattern: "   " }), "text")).toBeUndefined();
  });

  it("条件值格式化覆盖对象、数组、bigint、symbol 与函数", () => {
    expect(toConditionDraft({ field: "v", op: "eq", value: { a: 1 } }).value).toBe('{"a":1}');
    expect(toConditionDraft({ field: "v", op: "eq", value: [1, null, "a"] }).value).toBe("1, , a");
    expect(toConditionDraft({ field: "v", op: "eq", value: 5n }).value).toBe("5");
    expect(toConditionDraft({ field: "v", op: "eq", value: true }).value).toBe("true");
    expect(toConditionDraft({ field: "v", op: "eq", value: undefined }).value).toBe("");
    expect(toConditionDraft({ field: "v", op: "eq", value: Symbol("说明") }).value).toBe("说明");
    expect(toConditionDraft({ field: "v", op: "eq", value: Symbol() }).value).toBe("");
    expect(toConditionDraft({ field: "v", op: "eq", value: () => 1 }).value).toBe("");

    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(toConditionDraft({ field: "v", op: "eq", value: circular }).value).toBe(
      "[object Object]",
    );
    expect(toConditionDraft({ field: "v", op: "eq", value: { n: 1n } }).value).toBe(
      "[object Object]",
    );
    expect(toConditionDraft(true)).toMatchObject({ enabled: false, field: "" });
  });

  it("fromConditionDraft 处理 notIn、空数字与未裁剪等于值", () => {
    expect(fromConditionDraft(conditionDraft({ op: "notIn", value: "" }))).toEqual({
      field: "type",
      op: "notIn",
      value: [],
    });
    expect(fromConditionDraft(conditionDraft({ op: "gt", value: "  " }))).toEqual({
      field: "type",
      op: "gt",
      value: "",
    });
    expect(fromConditionDraft(conditionDraft({ op: "eq", value: " 保持 " }))).toEqual({
      field: "type",
      op: "eq",
      value: " 保持 ",
    });
  });
});

describe("serialize 额外分支", () => {
  it("解析 JSON 字符串、归一化 tabs 与缺省字段", () => {
    const parsed = parseFormSchema(
      JSON.stringify({
        version: 1,
        title: "T",
        columns: 2,
        fields: [
          {
            name: 123,
            widget: "",
            key: "ignored",
            tabs: [null, "bad", { key: "", label: "" }, { key: "t2", label: "扩展" }],
          },
        ],
      }),
    );
    expect(parsed.id).toBe("form");
    expect(parsed.title).toBe("T");
    expect(parsed.columns).toBe(24);
    const first = parsed.fields[0]!;
    expect(first.key).toBe("f1");
    expect(first.name).toBe("");
    expect(first.widget).toBe("input");
    expect(first.tabs).toEqual([
      { key: "tab1", label: "标签页 1" },
      { key: "t2", label: "扩展" },
    ]);
  });

  it("处理版本字符串、对象与缺失字段", () => {
    expect(() => parseFormSchema({ version: "2" })).toThrow("版本：2");
    expect(() => parseFormSchema({ version: { major: 1 } })).toThrow('版本：{"major":1}');
    const parsed = parseFormSchema({
      version: 1,
      id: "",
      title: 5,
      columns: "2",
      fields: "bad",
    });
    expect(parsed.id).toBe("form");
    expect(parsed).not.toHaveProperty("title");
    expect(parsed.columns).toBe(24);
    expect(parsed.fields).toEqual([]);
  });

  it("导出时深拷贝嵌套容器并支持默认缩进", () => {
    const schema = parseFormSchema({
      version: 1,
      fields: [
        {
          name: "g",
          widget: "group",
          container: "group",
          children: [{ name: "a", widget: "input" }],
        },
        { name: "empty", widget: "group", container: "group", children: [] },
      ],
    });
    const serialized = serializeFormSchema(schema);
    const first = serialized.fields[0] as Record<string, unknown>;
    expect(first.children).toHaveLength(1);
    expect(first.children).not.toBe(schema.fields[0]?.children);
    const json = serializeFormSchemaToString(schema);
    expect(json).toContain("\n");
  });
});
