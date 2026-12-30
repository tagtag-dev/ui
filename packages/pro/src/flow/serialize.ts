import { cloneFlowSchema, createFlowSchema } from "./operations";
import { FLOW_ASSIGNEE_RULE_TYPE_VALUES, assigneeRuleNeedsValue } from "./runtime/assignee";
import { isFlowNodeType } from "./registry";
import type {
  FlowAssigneeRule,
  FlowFieldAccess,
  FlowFormBinding,
  FlowEdge,
  FlowNode,
  FlowSchemaV1,
} from "./types";

const FIELD_ACCESS: FlowFieldAccess[] = ["visible", "readonly", "required", "hidden"];

function parseAssignees(value: unknown): FlowAssigneeRule[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const rules: FlowAssigneeRule[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const type = item.type as FlowAssigneeRule["type"];
    if (!FLOW_ASSIGNEE_RULE_TYPE_VALUES.includes(type)) continue;
    const ruleValue = text(item.value);
    if (assigneeRuleNeedsValue(type) && !ruleValue) continue;
    rules.push(ruleValue ? { type, value: ruleValue } : { type });
  }
  return rules.length > 0 ? rules : undefined;
}

function parseFormBinding(value: unknown): FlowFormBinding | undefined {
  if (!isRecord(value)) return undefined;
  const binding: FlowFormBinding = {};
  const formId = text(value.formId);
  if (formId) binding.formId = formId;
  if (value.mode === "create" || value.mode === "edit" || value.mode === "readonly") {
    binding.mode = value.mode;
  }
  if (isRecord(value.fieldPermissions)) {
    const permissions: Record<string, FlowFieldAccess> = {};
    for (const [field, access] of Object.entries(value.fieldPermissions)) {
      if (FIELD_ACCESS.includes(access as FlowFieldAccess)) {
        permissions[field] = access as FlowFieldAccess;
      }
    }
    if (Object.keys(permissions).length > 0) binding.fieldPermissions = permissions;
  }
  return Object.keys(binding).length > 0 ? binding : undefined;
}

export interface SerializedFlowSchema {
  version: 1;
  id: string;
  title?: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function numberOrUndefined(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

/** 导出流程 Schema（保留节点 key，因为连线依赖它）。 */
export function serializeFlowSchema(schema: FlowSchemaV1): SerializedFlowSchema {
  return cloneFlowSchema({
    version: 1,
    id: schema.id,
    ...(schema.title ? { title: schema.title } : {}),
    nodes: schema.nodes,
    edges: schema.edges,
  });
}

export function serializeFlowSchemaToString(schema: FlowSchemaV1, space = 2): string {
  return JSON.stringify(serializeFlowSchema(schema), null, space);
}

/**
 * 导入流程 Schema：只保留白名单字段，丢弃未知节点类型与非法连线。
 *
 * <p>节点 key 会由 `createFlowSchema` 重新归一化，连线随之重映射。
 */
export function parseFlowSchema(input: unknown): FlowSchemaV1 {
  let raw: unknown = input;
  if (typeof input === "string") {
    try {
      raw = JSON.parse(input);
    } catch {
      throw new Error("JSON 格式无效");
    }
  }
  if (!isRecord(raw)) throw new Error("流程 Schema 必须是对象");
  if (raw.version !== 1) throw new Error("仅支持 version 1 的流程 Schema");

  const nodes: Partial<FlowNode>[] = [];
  for (const item of Array.isArray(raw.nodes) ? raw.nodes : []) {
    if (!isRecord(item) || !isFlowNodeType(item.type)) continue;
    const node: Partial<FlowNode> = { type: item.type };
    const key = text(item.key);
    if (key) node.key = key;
    const label = text(item.label);
    if (label) node.label = label;
    const description = text(item.description);
    if (description) node.description = description;
    const x = numberOrUndefined(item.x);
    if (x !== undefined) node.x = x;
    const y = numberOrUndefined(item.y);
    if (y !== undefined) node.y = y;
    const assignee = text(item.assignee);
    if (assignee) node.assignee = assignee;
    const assignees = parseAssignees(item.assignees);
    if (assignees) node.assignees = assignees;
    if (
      item.approvalMode === "any" ||
      item.approvalMode === "all" ||
      item.approvalMode === "sequential"
    ) {
      node.approvalMode = item.approvalMode;
    }
    const dueInMinutes = numberOrUndefined(item.dueInMinutes);
    if (dueInMinutes !== undefined && dueInMinutes > 0) node.dueInMinutes = dueInMinutes;
    const formId = text(item.formId);
    if (formId) node.formId = formId;
    const formBinding = parseFormBinding(item.formBinding);
    if (formBinding) node.formBinding = formBinding;
    const expression = text(item.expression);
    if (expression) node.expression = expression;
    if (isRecord(item.props)) node.props = item.props;
    nodes.push(node);
  }

  const edges: Partial<FlowEdge>[] = [];
  for (const item of Array.isArray(raw.edges) ? raw.edges : []) {
    if (!isRecord(item)) continue;
    const from = text(item.from);
    const to = text(item.to);
    if (!from || !to) continue;
    const edge: Partial<FlowEdge> = { from, to };
    const key = text(item.key);
    if (key) edge.key = key;
    const label = text(item.label);
    if (label) edge.label = label;
    const condition = text(item.condition);
    if (condition) edge.condition = condition;
    edges.push(edge);
  }

  const title = text(raw.title);
  return createFlowSchema({
    id: text(raw.id) ?? "flow",
    ...(title ? { title } : {}),
    nodes,
    edges,
  } as Partial<FlowSchemaV1>);
}
