import type { FormBinding } from "../../designer/types";
import type { FlowNode, FlowRuntimeOverlay, FlowSchemaV1 } from "../types";
import { completeFlowTask, getPendingTasks } from "./engine";
import type { CompleteTaskOptions, FlowInstance, FlowNodeDataEntry, FlowTask } from "./types";

/** 由实例派生画布运行态叠加：高亮活动 / 完成 / 异常节点。 */
export function buildFlowRuntimeOverlay(instance: FlowInstance): FlowRuntimeOverlay {
  const activeKeys = [...new Set((instance.tokens ?? []).map((token) => token.nodeKey))];
  const issueKeys = [
    ...new Set(
      (instance.issues ?? [])
        .map((issue) => issue.nodeKey)
        .filter((key): key is string => Boolean(key)),
    ),
  ];
  return {
    activeKey: instance.currentNodeKey ?? activeKeys[0] ?? null,
    activeKeys,
    completedKeys: [...instance.completedNodeKeys],
    issueKeys,
  };
}

export type FlowTaskFilterStatus =
  | "all"
  | "open"
  | "pending"
  | "claimed"
  | "completed"
  | "cancelled";

export interface FlowTaskFilter {
  status?: FlowTaskFilterStatus;
  /** 关键词：匹配标题、节点、处理人、候选人与意见。 */
  keyword?: string;
  /** 处理人：命中 owner / candidates / assignee。 */
  assignee?: string;
  nodeKey?: string;
}

function taskMatchesActor(task: FlowTask, user: string): boolean {
  return (
    task.owner === user || task.assignee === user || (task.candidates?.includes(user) ?? false)
  );
}

function taskHaystack(task: FlowTask): string {
  return [
    task.key,
    task.nodeKey,
    task.label,
    task.comment ?? "",
    task.opinion ?? "",
    task.assignee ?? "",
    task.owner ?? "",
    ...(task.candidates ?? []),
  ]
    .join("\n")
    .toLowerCase();
}

/** 待办 / 已办筛选：状态、处理人、节点与关键词组合过滤。 */
export function filterFlowTasks<T extends FlowTask>(
  tasks: readonly T[],
  filter: FlowTaskFilter = {},
): T[] {
  const status = filter.status ?? "all";
  const keyword = (filter.keyword ?? "").trim().toLowerCase();
  const assignee = (filter.assignee ?? "").trim();
  const nodeKey = (filter.nodeKey ?? "").trim();
  return tasks.filter((task) => {
    if (status === "open") {
      if (task.status !== "pending" && task.status !== "claimed") return false;
    } else if (status !== "all" && task.status !== status) {
      return false;
    }
    if (assignee && !taskMatchesActor(task, assignee)) return false;
    if (nodeKey && task.nodeKey !== nodeKey) return false;
    if (keyword && !taskHaystack(task).includes(keyword)) return false;
    return true;
  });
}

/** 某节点可驳回的上游人工节点（按由近到远顺序去重）。 */
export function findFlowRejectTargets(
  schema: Pick<FlowSchemaV1, "nodes" | "edges">,
  nodeKey: string,
): FlowNode[] {
  const nodeIndex = new Map(schema.nodes.map((node) => [node.key, node]));
  const visited = new Set<string>([nodeKey]);
  const targets: FlowNode[] = [];
  let frontier = [nodeKey];
  while (frontier.length > 0) {
    const upcoming: string[] = [];
    for (const key of frontier) {
      for (const edge of schema.edges) {
        if (edge.to !== key || visited.has(edge.from)) continue;
        visited.add(edge.from);
        const node = nodeIndex.get(edge.from);
        if (!node) continue;
        if (node.type === "task" || node.type === "approval") targets.push(node);
        upcoming.push(edge.from);
      }
    }
    frontier = upcoming;
  }
  return targets;
}

/** 解析节点绑定的表单 ID：节点级 bindings 覆盖优先于旧 formId。 */
export function resolveFlowNodeFormId(
  node: Pick<FlowNode, "formId" | "formBinding"> | null | undefined,
): string | undefined {
  const id = node?.formBinding?.formId ?? node?.formId;
  return id && id.trim() ? id.trim() : undefined;
}

/** 把流程节点表单绑定转换为 SchemaRenderer 使用的 FormBinding。 */
export function toFlowFormBinding(
  node: Pick<FlowNode, "formId" | "formBinding"> | null | undefined,
): FormBinding | undefined {
  if (!node) return undefined;
  const binding = node.formBinding;
  const formId = resolveFlowNodeFormId(node);
  const permissions = binding?.fieldPermissions;
  const permissionCount = permissions ? Object.keys(permissions).length : 0;
  if (!formId && !binding?.mode && permissionCount === 0) return undefined;
  const result: FormBinding = {};
  if (formId) result.formId = formId;
  if (binding?.mode) result.mode = binding.mode;
  if (permissions && permissionCount > 0) {
    result.permissions = { ...permissions };
  }
  return result;
}

/** 取某节点最近一次提交的表单数据（可选按审批结果过滤）。 */
export function getNodeLatestData(
  instance: FlowInstance,
  nodeKey: string,
): FlowNodeDataEntry | undefined {
  const list = instance.nodeData?.[nodeKey] ?? [];
  return list.length > 0 ? list[list.length - 1] : undefined;
}

export interface FlowBatchResult {
  taskKey: string;
  ok: boolean;
  error?: string;
}

export interface FlowBatchCompleteResult {
  instance: FlowInstance;
  results: FlowBatchResult[];
}

/** 批量处理待办：逐个调用引擎，单个失败不阻断其它待办。 */
export function batchCompleteFlowTasks(
  instance: FlowInstance,
  schema: FlowSchemaV1,
  taskKeys: readonly string[],
  options: CompleteTaskOptions = {},
): FlowBatchCompleteResult {
  let current = instance;
  const results: FlowBatchResult[] = [];
  const unique = [...new Set(taskKeys)];
  for (const taskKey of unique) {
    try {
      current = completeFlowTask(current, schema, taskKey, options);
      results.push({ taskKey, ok: true });
    } catch (error) {
      results.push({
        taskKey,
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return { instance: current, results };
}

export interface FlowInstanceSummary {
  pendingCount: number;
  pendingKeys: string[];
  completedTaskCount: number;
  activeNodeKeys: string[];
  issueCount: number;
}

/** 运行态概览：供任务面板 / 进度图顶部统计使用。 */
export function summarizeFlowInstance(instance: FlowInstance): FlowInstanceSummary {
  const pending = getPendingTasks(instance);
  return {
    pendingCount: pending.length,
    pendingKeys: pending.map((task) => task.key),
    completedTaskCount: instance.tasks.filter((task) => task.status === "completed").length,
    activeNodeKeys: [...new Set(instance.tokens.map((token) => token.nodeKey))],
    issueCount: instance.issues.length,
  };
}
