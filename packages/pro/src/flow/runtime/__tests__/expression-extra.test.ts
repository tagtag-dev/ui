import { describe, expect, it } from "vite-plus/test";
import {
  FlowExpressionError,
  evaluateFlowExpression,
  tryEvaluateFlowExpression,
} from "../expression";

describe("evaluateFlowExpression 词法与转义", () => {
  it("字符串支持常见转义与单双引号", () => {
    expect(evaluateFlowExpression('text == "a\\nb"', { text: "a\nb" })).toBe(true);
    expect(evaluateFlowExpression('text == "a\\tb"', { text: "a\tb" })).toBe(true);
    expect(evaluateFlowExpression('text == "a\\rb"', { text: "a\rb" })).toBe(true);
    expect(evaluateFlowExpression('text == "a\\"b"', { text: 'a"b' })).toBe(true);
    expect(evaluateFlowExpression('text == "a\\qb"', { text: "aqb" })).toBe(true);
    expect(evaluateFlowExpression("text == 'a\\\\b'", { text: "a\\b" })).toBe(true);
    expect(() => evaluateFlowExpression('text == "abc\\')).toThrow(FlowExpressionError);
  });

  it("无法识别的字符与尾随符号抛出错误", () => {
    expect(() => evaluateFlowExpression("a @ b")).toThrow("无法识别的字符");
    expect(() => evaluateFlowExpression("a.")).toThrow("无法识别的字符");
    expect(() => evaluateFlowExpression("1 2")).toThrow("多余的符号");
    expect(() => evaluateFlowExpression(")")).toThrow("意外的符号");
    expect(() => evaluateFlowExpression("(")).toThrow("表达式意外结束");
  });

  it("支持一元负号、小数与 undefined 字面量", () => {
    expect(evaluateFlowExpression("-days < -1", { days: 2 })).toBe(true);
    expect(evaluateFlowExpression("1.5 > 1")).toBe(true);
    expect(evaluateFlowExpression("x == undefined", {})).toBe(true);
  });
});

describe("evaluateFlowExpression 比较分支", () => {
  it("严格相等、字符串数值比较与字典序比较", () => {
    expect(evaluateFlowExpression('type === "leave"', { type: "leave" })).toBe(true);
    expect(evaluateFlowExpression('type !== "leave"', { type: "other" })).toBe(true);
    expect(evaluateFlowExpression("days === 3", { days: 3 })).toBe(true);
    expect(evaluateFlowExpression("days === '3'", { days: 3 })).toBe(false);
    expect(evaluateFlowExpression("days !== '3'", { days: 3 })).toBe(true);
    expect(evaluateFlowExpression("flag === 1", { flag: true })).toBe(false);
    expect(evaluateFlowExpression('a === "5"', { a: 5n })).toBe(false);
    expect(evaluateFlowExpression("a == b", { a: { x: 1 }, b: { x: 1 } })).toBe(true);
    expect(evaluateFlowExpression("a === b", { a: { x: 1 }, b: { x: 1 } })).toBe(false);
    expect(evaluateFlowExpression("a < b", { a: "2", b: "10" })).toBe(true);
    expect(evaluateFlowExpression("a >= b", { a: "10", b: "2" })).toBe(true);
    expect(evaluateFlowExpression('name <= "a"', { name: "a" })).toBe(true);
    expect(evaluateFlowExpression('name > "a"', { name: "b" })).toBe(true);
    expect(evaluateFlowExpression('name >= "b"', { name: "b" })).toBe(true);
  });

  it("布尔、数字字符串、空白与空值转换", () => {
    expect(evaluateFlowExpression("flag > 0", { flag: true })).toBe(true);
    expect(evaluateFlowExpression("flag > 0", { flag: false })).toBe(false);
    expect(evaluateFlowExpression("a > 2", { a: "3" })).toBe(true);
    expect(evaluateFlowExpression("a > 0", { a: "  " })).toBe(false);
    expect(evaluateFlowExpression("a > 0", { a: null })).toBe(false);
  });

  it("对象与特殊值比较", () => {
    expect(evaluateFlowExpression("a == b", { a: { x: 1 }, b: { x: 1 } })).toBe(true);
    expect(evaluateFlowExpression("a == b", { a: { x: 1 }, b: { x: 2 } })).toBe(false);
    expect(evaluateFlowExpression("a == b", { a: { x: 1n }, b: { x: 1n } })).toBe(false);
    expect(evaluateFlowExpression('v == "5"', { v: 5n })).toBe(true);
    expect(evaluateFlowExpression('fn == "x"', { fn: () => 1 })).toBe(false);
  });

  it("嵌套路径遇到非对象返回 undefined", () => {
    expect(evaluateFlowExpression("user.role", { user: null })).toBe(false);
    expect(evaluateFlowExpression("user.role == null", { user: { role: null } })).toBe(true);
  });

  it("tryEvaluate 成功返回布尔值", () => {
    expect(tryEvaluateFlowExpression("true")).toEqual({ ok: true, value: true });
  });
});
