import type { FlowEdge, FlowNode, FlowSchemaV1 } from "../types";
import { tryEvaluateFlowExpression } from "./expression";
import {
  FlowRuntimeError,
  type CompleteTaskOptions,
  type FlowHistoryEntry,
  type FlowInstance,
  type FlowRuntimeIssue,
  type FlowTask,
  type StartFlowOptions,
} from "./types";

const MAX_AUTO_STEPS = 200;

/**
 * 复制实例快照。
 *
 * <p>不使用 structuredClone：调用方常把实例放进 Vue 的 ref，拿到的是响应式代理，
 * 浏览器会因代理无法克隆而抛错。这里显式复制，保证与框架无关。
 */
function cloneInstance(instance: FlowInstance): FlowInstance {
  return {
    ...instance,
    completedNodeKeys: [...instance.completedNodeKeys],
    variables: { ...instance.variables },
    tasks: instance.tasks.map((task) => ({ ...task })),
    history: instance.history.map((entry) => ({ ...entry })),
    issues: instance.issues.map((issue) => ({ ...issue })),
  };
}

function nodeIndex(schema: FlowSchemaV1): Map<string, FlowNode> {
  return new Map(schema.nodes.map((node) => [node.key, node]));
}

function outgoingEdges(schema: FlowSchemaV1, key: string): FlowEdge[] {
  return schema.edges.filter((edge) => edge.from === key);
}

function record(instance: FlowInstance, entry: Omit<FlowHistoryEntry, "at">, at: number): void {
  instance.history.push({ ...entry, at });
}

function addIssue(instance: FlowInstance, issue: FlowRuntimeIssue, at: number): void {
  instance.issues.push(issue);
  record(instance, { type: "error", nodeKey: issue.nodeKey, message: issue.message }, at);
}

function markCompleted(instance: FlowInstance, key: string): void {
  if (!instance.completedNodeKeys.includes(key)) instance.completedNodeKeys.push(key);
}

function pendingTaskFor(instance: FlowInstance, nodeKey: string): FlowTask | undefined {
  return instance.tasks.find((task) => task.nodeKey === nodeKey && task.status === "pending");
}

function createTask(instance: FlowInstance, node: FlowNode, at: number): FlowTask {
  const task: FlowTask = {
    key: `t${instance.tasks.length + 1}`,
    nodeKey: node.key,
    label: node.label,
    assignee: node.assignee,
    formId: node.formId,
    status: "pending",
    createdAt: at,
  };
  instance.tasks.push(task);
  record(instance, { type: "enter", nodeKey: node.key, message: `等待处理：${node.label}` }, at);
  return task;
}

/**
 * 选择下一条连线。
 *
 * <p>优先级：连线条件为真 → 无条件连线（默认分支）→ 条件节点表达式（真取第一条、假取最后一条）→ 第一条。
 */
function selectNextEdge(
  schema: FlowSchemaV1,
  node: FlowNode,
  variables: Record<string, unknown>,
): { edge?: FlowEdge; issue?: FlowRuntimeIssue } {
  const edges = outgoingEdges(schema, node.key);
  if (edges.length === 0) {
    return {
      issue: { code: "dead-end", nodeKey: node.key, message: `节点「${node.label}」没有出边` },
    };
  }
  const conditional = edges.filter((edge) => (edge.condition ?? "").trim() !== "");
  const defaults = edges.filter((edge) => (edge.condition ?? "").trim() === "");
  for (const edge of conditional) {
    const result = tryEvaluateFlowExpression(edge.condition ?? "", variables);
    if (!result.ok) return { issue: { ...result.issue, nodeKey: node.key } };
    if (result.value) return { edge };
  }
  if (conditional.length > 0) {
    if (defaults[0]) return { edge: defaults[0] };
    if ((node.expression ?? "").trim() !== "") {
      const result = tryEvaluateFlowExpression(node.expression ?? "", variables);
      if (!result.ok) return { issue: { ...result.issue, nodeKey: node.key } };
      return { edge: result.value ? conditional[0] : conditional[conditional.length - 1] };
    }
    return {
      issue: {
        code: "no-branch",
        nodeKey: node.key,
        message: `节点「${node.label}」没有命中的分支条件`,
      },
    };
  }
  if (node.type === "condition" && (node.expression ?? "").trim() !== "") {
    const result = tryEvaluateFlowExpression(node.expression ?? "", variables);
    if (!result.ok) return { issue: { ...result.issue, nodeKey: node.key } };
    return { edge: result.value ? edges[0] : edges[edges.length - 1] };
  }
  return { edge: edges[0] };
}

/** 从目标节点出发，把可达节点的完成标记全部清空，供驳回回退使用。 */
function resetFromNode(instance: FlowInstance, schema: FlowSchemaV1, targetKey: string): void {
  const reachable = new Set<string>([targetKey]);
  const queue = [targetKey];
  while (queue.length > 0) {
    const key = queue.shift()!;
    for (const edge of schema.edges) {
      if (edge.from !== key || reachable.has(edge.to)) continue;
      reachable.add(edge.to);
      queue.push(edge.to);
    }
  }
  instance.completedNodeKeys = instance.completedNodeKeys.filter((key) => !reachable.has(key));
}

function autoAdvance(instance: FlowInstance, schema: FlowSchemaV1, at: number): void {
  const index = nodeIndex(schema);
  let steps = 0;
  while (instance.status === "running" && instance.currentNodeKey) {
    if (steps >= MAX_AUTO_STEPS) {
      addIssue(instance, { code: "loop-guard", message: "自动推进步数超出上限，可能存在环路" }, at);
      return;
    }
    steps += 1;
    const node = index.get(instance.currentNodeKey);
    if (!node) {
      addIssue(
        instance,
        { code: "unknown-node", nodeKey: instance.currentNodeKey, message: "当前节点不存在" },
        at,
      );
      instance.currentNodeKey = null;
      return;
    }
    if (node.type === "task" || node.type === "approval") {
      if (!pendingTaskFor(instance, node.key)) createTask(instance, node, at);
      return;
    }
    if (node.type === "end") {
      markCompleted(instance, node.key);
      instance.currentNodeKey = null;
      instance.status = "completed";
      instance.updatedAt = at;
      record(instance, { type: "end", nodeKey: node.key, message: `流程结束：${node.label}` }, at);
      return;
    }
    const { edge, issue } = selectNextEdge(schema, node, instance.variables);
    if (issue) {
      addIssue(instance, issue, at);
      return;
    }
    if (!edge) return;
    markCompleted(instance, node.key);
    const targetLabel = index.get(edge.to)?.label ?? edge.to;
    record(
      instance,
      { type: "auto", nodeKey: node.key, message: `自动通过：${node.label} → ${targetLabel}` },
      at,
    );
    instance.currentNodeKey = edge.to;
    instance.updatedAt = at;
  }
}

/** 启动流程实例；缺少开始节点时抛出 FlowRuntimeError。 */
export function startFlowInstance(
  schema: FlowSchemaV1,
  options: StartFlowOptions = {},
): FlowInstance {
  const at = options.now ?? Date.now();
  const start = schema.nodes.find((node) => node.type === "start");
  if (!start) throw new FlowRuntimeError("missing-start", "流程缺少开始节点");
  const instance: FlowInstance = {
    id: options.id ?? `flow-${at}`,
    schemaId: schema.id,
    status: "running",
    currentNodeKey: start.key,
    completedNodeKeys: [],
    variables: { ...options.variables },
    tasks: [],
    history: [],
    issues: [],
    startedAt: at,
    updatedAt: at,
  };
  record(instance, { type: "start", nodeKey: start.key, message: `流程启动：${start.label}` }, at);
  if (options.autoAdvance !== false) autoAdvance(instance, schema, at);
  return instance;
}

/** 完成当前待办；拒绝且提供 rejectTo 时回退到目标审批节点，否则取消流程。 */
export function completeFlowTask(
  instance: FlowInstance,
  schema: FlowSchemaV1,
  taskKey: string,
  options: CompleteTaskOptions = {},
): FlowInstance {
  const at = options.now ?? Date.now();
  const next = cloneInstance(instance);
  const task = next.tasks.find((item) => item.key === taskKey);
  if (!task) throw new FlowRuntimeError("task-not-found", `待办 ${taskKey} 不存在`);
  if (task.status !== "pending" || next.status !== "running") {
    throw new FlowRuntimeError("task-not-pending", `待办 ${taskKey} 已处理或流程已结束`);
  }
  const node = schema.nodes.find((item) => item.key === task.nodeKey);
  if (!node) throw new FlowRuntimeError("unknown-node", `节点 ${task.nodeKey} 不存在`);
  const outcome = options.outcome ?? "approve";
  task.status = "completed";
  task.completedAt = at;
  task.outcome = outcome;
  task.operator = options.operator;
  task.comment = options.comment;
  if (options.variables) next.variables = { ...next.variables, ...options.variables };
  record(
    next,
    { type: "complete", nodeKey: node.key, message: `处理完成：${node.label}（${outcome}）` },
    at,
  );
  if (outcome === "reject" && options.rejectTo) {
    const target = schema.nodes.find((item) => item.key === options.rejectTo);
    if (!target) {
      throw new FlowRuntimeError("invalid-reject-target", `驳回目标 ${options.rejectTo} 不存在`);
    }
    if (target.type !== "task" && target.type !== "approval") {
      throw new FlowRuntimeError(
        "invalid-reject-target",
        `驳回目标必须是任务或审批节点：${target.label}`,
      );
    }
    resetFromNode(next, schema, target.key);
    next.currentNodeKey = target.key;
    next.updatedAt = at;
    record(
      next,
      { type: "reject", nodeKey: node.key, message: `驳回：${node.label} → ${target.label}` },
      at,
    );
    autoAdvance(next, schema, at);
    return next;
  }
  if (outcome === "reject") {
    next.status = "cancelled";
    next.currentNodeKey = null;
    next.updatedAt = at;
    record(
      next,
      { type: "cancel", nodeKey: node.key, message: `审批拒绝，流程取消：${node.label}` },
      at,
    );
    return next;
  }
  markCompleted(next, node.key);
  const { edge, issue } = selectNextEdge(schema, node, next.variables);
  if (issue) {
    addIssue(next, issue, at);
    next.updatedAt = at;
    return next;
  }
  if (!edge) {
    next.updatedAt = at;
    return next;
  }
  next.currentNodeKey = edge.to;
  next.updatedAt = at;
  autoAdvance(next, schema, at);
  return next;
}

/** 手动取消流程。 */
export function cancelFlowInstance(
  instance: FlowInstance,
  reason = "手动取消",
  now = Date.now(),
): FlowInstance {
  const next = cloneInstance(instance);
  if (next.status !== "running") return next;
  next.status = "cancelled";
  next.currentNodeKey = null;
  next.updatedAt = now;
  record(next, { type: "cancel", message: reason }, now);
  return next;
}

export function getPendingTask(instance: FlowInstance): FlowTask | undefined {
  return instance.tasks.find((task) => task.status === "pending");
}

export function getCurrentNode(instance: FlowInstance, schema: FlowSchemaV1): FlowNode | undefined {
  if (!instance.currentNodeKey) return undefined;
  return schema.nodes.find((node) => node.key === instance.currentNodeKey);
}

export function isFlowFinished(instance: FlowInstance): boolean {
  return instance.status !== "running";
}
