import type { FlowAssigneeRule, FlowAssigneeRuleType } from "../types";
import { tryEvaluateFlowExpressionValue } from "./expression";
import type { FlowAssigneeContext, FlowAssigneeResolver } from "./types";

export interface FlowAssigneeResolution {
  users: string[];
  issues: Array<{ ruleIndex: number; message: string }>;
}

/** 处理人规则类型选项：供属性面板复用。 */
export const FLOW_ASSIGNEE_RULE_TYPES: Array<{ label: string; value: FlowAssigneeRuleType }> = [
  { label: "指定用户", value: "user" },
  { label: "角色", value: "role" },
  { label: "部门", value: "dept" },
  { label: "发起人", value: "initiator" },
  { label: "发起人主管", value: "initiatorLeader" },
  { label: "表单字段", value: "formField" },
  { label: "表达式", value: "expression" },
];

export const FLOW_ASSIGNEE_RULE_TYPE_VALUES: FlowAssigneeRuleType[] = FLOW_ASSIGNEE_RULE_TYPES.map(
  (item) => item.value,
);

/** 规则是否需要填写 value。 */
export function assigneeRuleNeedsValue(type: FlowAssigneeRuleType): boolean {
  return type !== "initiator" && type !== "initiatorLeader";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getPath(source: Record<string, unknown>, path: string): unknown {
  let current: unknown = source;
  for (const part of path.split(".")) {
    if (!isRecord(current) || !(part in current)) return undefined;
    current = current[part];
  }
  return current;
}

function toStringList(value: unknown): string[] {
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value === "number" && Number.isFinite(value)) return [String(value)];
  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      if (typeof item === "string") return item.trim() ? [item.trim()] : [];
      if (typeof item === "number" && Number.isFinite(item)) return [String(item)];
      return [];
    });
  }
  return [];
}

/** 解析单条规则；不抛错，把无法解析的原因转成 issue。 */
function resolveRule(
  rule: FlowAssigneeRule,
  context: FlowAssigneeContext,
  custom?: FlowAssigneeResolver,
): { users: string[]; issue?: string } {
  if (custom) {
    try {
      const result = custom(rule, context);
      if (Array.isArray(result)) return { users: toStringList(result) };
      return { users: toStringList(result.users), issue: result.issue };
    } catch (error) {
      return { users: [], issue: error instanceof Error ? error.message : "处理人解析失败" };
    }
  }
  const value = (rule.value ?? "").trim();
  switch (rule.type) {
    case "user":
      if (!value) return { users: [], issue: "未填写用户账号" };
      return { users: toStringList(value) };
    case "role": {
      if (!value) return { users: [], issue: "未填写角色标识" };
      if (!context.directory?.expandRole) {
        return { users: [], issue: `未提供角色目录，无法解析角色「${value}」` };
      }
      const users = toStringList(context.directory.expandRole(value));
      return users.length > 0 ? { users } : { users: [], issue: `角色「${value}」下没有用户` };
    }
    case "dept": {
      if (!value) return { users: [], issue: "未填写部门标识" };
      if (!context.directory?.expandDept) {
        return { users: [], issue: `未提供部门目录，无法解析部门「${value}」` };
      }
      const users = toStringList(context.directory.expandDept(value));
      return users.length > 0 ? { users } : { users: [], issue: `部门「${value}」下没有用户` };
    }
    case "initiator": {
      const initiator = context.initiator ?? toStringList(context.variables.initiator)[0];
      if (!initiator) return { users: [], issue: "流程发起人为空" };
      return { users: [initiator] };
    }
    case "initiatorLeader": {
      const initiator = context.initiator ?? toStringList(context.variables.initiator)[0];
      if (!initiator) return { users: [], issue: "流程发起人为空，无法解析主管" };
      if (!context.directory?.getLeader) {
        return { users: [], issue: "未提供组织目录，无法解析发起人主管" };
      }
      const leader = context.directory.getLeader(initiator);
      return leader && leader.trim()
        ? { users: [leader.trim()] }
        : { users: [], issue: `找不到发起人「${initiator}」的主管` };
    }
    case "formField": {
      if (!value) return { users: [], issue: "未填写表单字段路径" };
      const users = toStringList(getPath(context.variables, value));
      return users.length > 0
        ? { users }
        : { users: [], issue: `表单字段「${value}」没有有效用户` };
    }
    case "expression": {
      if (!value) return { users: [], issue: "未填写处理人表达式" };
      const result = tryEvaluateFlowExpressionValue(value, context.variables);
      if (!result.ok) return { users: [], issue: result.issue.message };
      const users = toStringList(result.value);
      return users.length > 0 ? { users } : { users: [], issue: `表达式「${value}」没有返回用户` };
    }
    default:
      return {
        users: [],
        issue: `未知处理人规则类型：${String((rule as { type?: unknown }).type)}`,
      };
  }
}

/** 解析处理人规则，按顺序合并去重；解析失败写入 issues。 */
export function resolveFlowAssignees(
  rules: FlowAssigneeRule[] | undefined,
  context: FlowAssigneeContext,
  custom?: FlowAssigneeResolver,
): FlowAssigneeResolution {
  const users: string[] = [];
  const issues: Array<{ ruleIndex: number; message: string }> = [];
  const seen = new Set<string>();
  for (const [ruleIndex, rule] of (rules ?? []).entries()) {
    const result = resolveRule(rule, context, custom);
    if (result.issue) issues.push({ ruleIndex, message: result.issue });
    for (const user of result.users) {
      const trimmed = user.trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      users.push(trimmed);
    }
  }
  return { users, issues };
}

/** 校验处理人规则结构，供设计器提示。 */
export function validateAssigneeRules(rules: unknown): string[] {
  if (!Array.isArray(rules)) return [];
  const problems: string[] = [];
  rules.forEach((rule, index) => {
    if (!isRecord(rule)) {
      problems.push(`第 ${index + 1} 条处理人规则格式无效`);
      return;
    }
    const type = rule.type as FlowAssigneeRuleType;
    if (!FLOW_ASSIGNEE_RULE_TYPE_VALUES.includes(type)) {
      problems.push(`第 ${index + 1} 条处理人规则类型无效`);
      return;
    }
    if (assigneeRuleNeedsValue(type) && !(typeof rule.value === "string" && rule.value.trim())) {
      problems.push(`第 ${index + 1} 条处理人规则缺少取值`);
    }
  });
  return problems;
}
