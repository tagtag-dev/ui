import { describe, expect, it } from "vite-plus/test";
import {
  fromConditionDraft,
  fromRuleDraft,
  isValuelessOp,
  ruleFieldsFor,
  toConditionDraft,
  toRuleDraft,
  type ConditionDraft,
  type RuleDraft,
} from "../inspector";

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

describe("ruleFieldsFor", () => {
  it("数字类型提供范围字段", () => {
    expect(ruleFieldsFor("number").map((item) => item.name)).toEqual(["min", "max", "message"]);
  });

  it("文本类型提供长度与正则字段", () => {
    expect(ruleFieldsFor("text").map((item) => item.name)).toEqual([
      "minLength",
      "maxLength",
      "pattern",
      "message",
    ]);
  });

  it("不支持校验的类型返回空数组", () => {
    expect(ruleFieldsFor("choice")).toEqual([]);
    expect(ruleFieldsFor("boolean")).toEqual([]);
  });
});

describe("fromRuleDraft", () => {
  it("写入有效数字与正则", () => {
    expect(
      fromRuleDraft(
        ruleDraft({ minLength: 2, maxLength: 20, pattern: "^\\d+$", message: "格式不对" }),
        "text",
      ),
    ).toEqual({ minLength: 2, maxLength: 20, pattern: "^\\d+$", message: "格式不对" });
  });

  it("忽略空值与不适用的字段", () => {
    expect(fromRuleDraft(ruleDraft({ min: 3 }), "text")).toBeUndefined();
    expect(fromRuleDraft(ruleDraft(), "number")).toBeUndefined();
  });

  it("编辑态往返", () => {
    const rules = { min: 1, max: 9, message: "范围 1-9" };
    expect(fromRuleDraft(toRuleDraft(rules), "number")).toEqual(rules);
  });
});

describe("condition draft", () => {
  it("识别无值运算符", () => {
    expect(isValuelessOp("empty")).toBe(true);
    expect(isValuelessOp("notEmpty")).toBe(true);
    expect(isValuelessOp("eq")).toBe(false);
  });

  it("布尔 false 视为未启用", () => {
    expect(toConditionDraft(false)).toMatchObject({ enabled: false });
    expect(toConditionDraft(undefined)).toMatchObject({ enabled: false });
  });

  it("回填已有条件", () => {
    expect(toConditionDraft({ field: "type", op: "in", value: ["a", "b"] })).toMatchObject({
      enabled: true,
      field: "type",
      op: "in",
      value: "a, b",
    });
  });

  it("生成 eq 与无值条件", () => {
    expect(fromConditionDraft(conditionDraft())).toEqual({
      field: "type",
      op: "eq",
      value: "sick",
    });
    expect(fromConditionDraft(conditionDraft({ op: "empty", value: "ignored" }))).toEqual({
      field: "type",
      op: "empty",
    });
  });

  it("in 按逗号拆分并忽略空项", () => {
    expect(fromConditionDraft(conditionDraft({ op: "in", value: "a， b, ,c" }))).toEqual({
      field: "type",
      op: "in",
      value: ["a", "b", "c"],
    });
  });

  it("gt/lt 尽量转数字，否则保留原文", () => {
    expect(fromConditionDraft(conditionDraft({ op: "gt", value: "3" }))).toMatchObject({
      value: 3,
    });
    expect(fromConditionDraft(conditionDraft({ op: "lt", value: "abc" }))).toMatchObject({
      value: "abc",
    });
  });

  it("未启用或缺少字段时返回 undefined", () => {
    expect(fromConditionDraft(conditionDraft({ enabled: false }))).toBeUndefined();
    expect(fromConditionDraft(conditionDraft({ field: "  " }))).toBeUndefined();
  });
});
