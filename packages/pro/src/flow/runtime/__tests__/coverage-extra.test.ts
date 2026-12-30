import { describe, expect, it } from "vite-plus/test";
import {
  FLOW_ASSIGNEE_RULE_TYPE_VALUES,
  assigneeRuleNeedsValue,
  resolveFlowAssignees,
  validateAssigneeRules,
} from "../assignee";
import {
  evaluateFlowExpression,
  evaluateFlowExpressionValue,
  tryEvaluateFlowExpression,
  tryEvaluateFlowExpressionValue,
} from "../expression";

describe("处理人规则边界", () => {
  it("自定义解析器支持数组、对象、issue 与非 Error 异常", () => {
    const context = { variables: {} };
    expect(
      resolveFlowAssignees(
        [{ type: "user", value: "x" }],
        context,
        () => [" a ", 1, " ", {}] as unknown as string[],
      ),
    ).toEqual({ users: ["a", "1"], issues: [] });
    expect(
      resolveFlowAssignees([{ type: "user", value: "x" }], context, () => ({
        users: "a,b" as unknown as string[],
        issue: "部分失败",
      })),
    ).toEqual({ users: ["a", "b"], issues: [{ ruleIndex: 0, message: "部分失败" }] });
    expect(
      resolveFlowAssignees([{ type: "user", value: "x" }], context, () => {
        throw new Error("炸了");
      }),
    ).toEqual({ users: [], issues: [{ ruleIndex: 0, message: "炸了" }] });
    expect(
      resolveFlowAssignees([{ type: "user", value: "x" }], context, () => {
        throw "字符串错误";
      }),
    ).toEqual({ users: [], issues: [{ ruleIndex: 0, message: "处理人解析失败" }] });
  });

  it("各类规则缺少配置、空值与空目录都会产生 issue", () => {
    const result = resolveFlowAssignees(
      [
        { type: "user", value: "  " },
        { type: "role", value: " " },
        { type: "role", value: "manager" },
        { type: "dept", value: "" },
        { type: "dept", value: "dev" },
        { type: "initiator" },
        { type: "initiatorLeader" },
        { type: "formField", value: "" },
        { type: "formField", value: "a.b" },
        { type: "expression", value: " " },
        { type: "expression", value: "1 +" },
        { type: "expression", value: "[]" },
        { type: "unknown" as never, value: "x" },
      ],
      { variables: { a: 5 } },
    );
    expect(result.users).toEqual([]);
    expect(result.issues.length).toBeGreaterThanOrEqual(12);

    const withEmptyDirectory = resolveFlowAssignees(
      [
        { type: "role", value: "manager" },
        { type: "dept", value: "dev" },
        { type: "initiatorLeader" },
      ],
      {
        initiator: "u1",
        variables: {},
        directory: {
          expandRole: () => [],
          expandDept: () => [],
          getLeader: () => "   ",
        },
      },
    );
    expect(withEmptyDirectory.users).toEqual([]);
    expect(withEmptyDirectory.issues).toHaveLength(3);
  });

  it("发起人可从变量回退，数字与数组取值会被规范化", () => {
    const fromVariables = resolveFlowAssignees(
      [
        { type: "initiator" },
        { type: "initiatorLeader" },
        { type: "formField", value: "users" },
        { type: "formField", value: "single" },
        { type: "formField", value: "nested.deep" },
      ],
      {
        variables: {
          initiator: "var-init",
          users: ["u1", 2, " ", true],
          single: 3,
          nested: { deep: " deepUser " },
        },
        directory: {
          getLeader: () => " boss ",
        },
      },
    );
    expect(fromVariables.users).toEqual(["var-init", "boss", "u1", "2", "3", "deepUser"]);
    expect(fromVariables.issues).toEqual([]);

    const fallbackValues = resolveFlowAssignees([{ type: "formField", value: "value" }], {
      variables: { value: "a,,b " },
    });
    expect(fallbackValues.users).toEqual(["a", "b"]);

    expect(
      resolveFlowAssignees([{ type: "initiatorLeader" }], {
        initiator: "u1",
        variables: {},
        directory: { getLeader: () => "" },
      }).issues,
    ).toHaveLength(1);

    expect(
      resolveFlowAssignees([{ type: "initiatorLeader" }], { initiator: "u1", variables: {} })
        .issues,
    ).toHaveLength(1);
    expect(
      resolveFlowAssignees([{ type: "initiatorLeader" }], {
        initiator: "u1",
        variables: {},
        directory: {},
      }).issues,
    ).toHaveLength(1);
    expect(
      resolveFlowAssignees([{ type: "expression", value: "emptyUsers" }], {
        variables: { emptyUsers: [] },
      }),
    ).toEqual({
      users: [],
      issues: [{ ruleIndex: 0, message: expect.stringContaining("没有返回用户") }],
    });
    expect(resolveFlowAssignees(undefined, { variables: {} })).toEqual({ users: [], issues: [] });
  });

  it("校验规则结构：未知类型、缺值与非法项", () => {
    expect(assigneeRuleNeedsValue("initiator")).toBe(false);
    expect(assigneeRuleNeedsValue("initiatorLeader")).toBe(false);
    expect(assigneeRuleNeedsValue("user")).toBe(true);
    expect(FLOW_ASSIGNEE_RULE_TYPE_VALUES).toContain("expression");
    expect(validateAssigneeRules("bad")).toEqual([]);
    expect(validateAssigneeRules([{ type: "user", value: "a" }, { type: "initiator" }])).toEqual(
      [],
    );
    expect(
      validateAssigneeRules([
        "bad",
        { type: "bogus" },
        { type: "user", value: " " },
        { type: "role" },
      ]),
    ).toEqual([
      "第 1 条处理人规则格式无效",
      "第 2 条处理人规则类型无效",
      "第 3 条处理人规则缺少取值",
      "第 4 条处理人规则缺少取值",
    ]);
  });
});

describe("表达式额外分支", () => {
  it("支持等于 / 不等于的边界比较", () => {
    expect(evaluateFlowExpression("a != b", { a: 1, b: 2 })).toBe(true);
    expect(evaluateFlowExpression("a != b", { a: 1, b: 1 })).toBe(false);
    expect(evaluateFlowExpression("a == b", { a: null, b: 1 })).toBe(false);
    expect(evaluateFlowExpression("a == b", { a: { x: 1 }, b: { x: 1 } })).toBe(true);
    expect(evaluateFlowExpression("a == b", { a: {}, b: {} })).toBe(true);
  });

  it("原始值求值在空表达式、语法错误与非 Error 异常下行为稳定", () => {
    expect(evaluateFlowExpressionValue("  ")).toBe(true);
    expect(evaluateFlowExpressionValue("users", { users: ["a"] })).toEqual(["a"]);
    expect(tryEvaluateFlowExpressionValue("1 +")).toMatchObject({
      ok: false,
      issue: { code: "expression-error" },
    });
    const throwing = new Proxy(
      {},
      {
        get() {
          throw "raw";
        },
      },
    );
    expect(tryEvaluateFlowExpressionValue("a", throwing as Record<string, unknown>)).toMatchObject({
      ok: false,
      issue: { code: "expression-error", message: expect.stringContaining("raw") },
    });
    expect(tryEvaluateFlowExpression("a", throwing as Record<string, unknown>)).toMatchObject({
      ok: false,
      issue: { code: "expression-error", message: expect.stringContaining("raw") },
    });
    expect(evaluateFlowExpression("")).toBe(true);
  });
});
