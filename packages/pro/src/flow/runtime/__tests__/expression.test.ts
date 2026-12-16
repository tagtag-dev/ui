import { describe, expect, it } from "vite-plus/test";
import {
  FlowExpressionError,
  evaluateFlowExpression,
  tryEvaluateFlowExpression,
} from "../expression";

describe("evaluateFlowExpression", () => {
  it("比较数字", () => {
    expect(evaluateFlowExpression("days > 3", { days: 5 })).toBe(true);
    expect(evaluateFlowExpression("days > 3", { days: 2 })).toBe(false);
    expect(evaluateFlowExpression("amount >= 1000 && amount <= 5000", { amount: 2000 })).toBe(true);
  });

  it("字符串比较与引号", () => {
    expect(evaluateFlowExpression('type == "leave"', { type: "leave" })).toBe(true);
    expect(evaluateFlowExpression("type == 'leave'", { type: "leave" })).toBe(true);
    expect(evaluateFlowExpression('name < "b"', { name: "a" })).toBe(true);
  });

  it("逻辑运算与括号", () => {
    expect(evaluateFlowExpression("a || b", { a: false, b: true })).toBe(true);
    expect(evaluateFlowExpression("!(a && b)", { a: true, b: false })).toBe(true);
    expect(evaluateFlowExpression("(a || b) && c", { a: false, b: true, c: true })).toBe(true);
  });

  it("读取嵌套路径", () => {
    expect(evaluateFlowExpression('user.role == "hr"', { user: { role: "hr" } })).toBe(true);
    expect(evaluateFlowExpression("user.role", { user: { role: "" } })).toBe(false);
    expect(evaluateFlowExpression("user.missing", { user: {} })).toBe(false);
  });

  it("空表达式视为 true", () => {
    expect(evaluateFlowExpression("")).toBe(true);
    expect(evaluateFlowExpression("   ")).toBe(true);
  });

  it("支持布尔与 null 字面量", () => {
    expect(evaluateFlowExpression("true")).toBe(true);
    expect(evaluateFlowExpression("false")).toBe(false);
    expect(evaluateFlowExpression("value == null", { value: null })).toBe(true);
  });

  it("语法错误抛出 FlowExpressionError", () => {
    expect(() => evaluateFlowExpression("days >")).toThrow(FlowExpressionError);
    expect(() => evaluateFlowExpression("(days > 1")).toThrow(FlowExpressionError);
    expect(() => evaluateFlowExpression('name == "x')).toThrow(FlowExpressionError);
  });

  it("tryEvaluate 返回结构化问题", () => {
    const result = tryEvaluateFlowExpression("days >");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issue.code).toBe("expression-error");
      expect(result.issue.message).toContain("条件表达式");
    }
  });
});
