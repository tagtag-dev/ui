import type {
  FlowHistoryEntry,
  FlowInstance,
  FlowInstanceStatus,
  FlowOutcome,
  FlowRuntimeIssue,
  FlowRuntimeIssueCode,
  FlowTask,
} from "./types";

/** 实例的持久化形态；`version` 用于未来迁移。 */
export interface SerializedFlowInstance {
  version: 1;
  id: string;
  schemaId: string;
  status: FlowInstanceStatus;
  currentNodeKey: string | null;
  completedNodeKeys: string[];
  variables: Record<string, unknown>;
  tasks: FlowTask[];
  history: FlowHistoryEntry[];
  issues: FlowRuntimeIssue[];
  startedAt: number;
  updatedAt: number;
}

const STATUSES: FlowInstanceStatus[] = ["running", "completed", "cancelled"];
const OUTCOMES: FlowOutcome[] = ["approve", "reject", "submit", "skip"];
const HISTORY_TYPES: FlowHistoryEntry["type"][] = [
  "start",
  "enter",
  "auto",
  "complete",
  "reject",
  "end",
  "cancel",
  "error",
];
const ISSUE_CODES: FlowRuntimeIssueCode[] = [
  "missing-start",
  "unknown-node",
  "dead-end",
  "no-branch",
  "expression-error",
  "task-not-found",
  "task-not-pending",
  "loop-guard",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function finite(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim() !== "");
}

function cloneTask(task: FlowTask): FlowTask {
  return { ...task };
}

function cloneHistory(entry: FlowHistoryEntry): FlowHistoryEntry {
  return { ...entry };
}

function cloneIssue(issue: FlowRuntimeIssue): FlowRuntimeIssue {
  return { ...issue };
}

function parseTask(value: unknown): FlowTask | null {
  if (!isRecord(value)) return null;
  const key = text(value.key);
  const nodeKey = text(value.nodeKey);
  const label = text(value.label);
  if (!key || !nodeKey || !label) return null;
  const status = value.status === "completed" ? "completed" : "pending";
  const outcome = OUTCOMES.includes(value.outcome as FlowOutcome)
    ? (value.outcome as FlowOutcome)
    : undefined;
  const task: FlowTask = {
    key,
    nodeKey,
    label,
    status,
    createdAt: finite(value.createdAt, 0),
  };
  const assignee = text(value.assignee);
  if (assignee) task.assignee = assignee;
  const formId = text(value.formId);
  if (formId) task.formId = formId;
  if (typeof value.completedAt === "number" && Number.isFinite(value.completedAt)) {
    task.completedAt = value.completedAt;
  }
  if (outcome) task.outcome = outcome;
  const operator = text(value.operator);
  if (operator) task.operator = operator;
  const comment = text(value.comment);
  if (comment) task.comment = comment;
  return task;
}

function parseHistory(value: unknown): FlowHistoryEntry | null {
  if (!isRecord(value) || !HISTORY_TYPES.includes(value.type as FlowHistoryEntry["type"])) {
    return null;
  }
  const message = text(value.message);
  if (!message) return null;
  const entry: FlowHistoryEntry = {
    at: finite(value.at, 0),
    type: value.type as FlowHistoryEntry["type"],
    message,
  };
  const nodeKey = text(value.nodeKey);
  if (nodeKey) entry.nodeKey = nodeKey;
  return entry;
}

function parseIssue(value: unknown): FlowRuntimeIssue | null {
  if (!isRecord(value) || !ISSUE_CODES.includes(value.code as FlowRuntimeIssueCode)) return null;
  const message = text(value.message);
  if (!message) return null;
  const issue: FlowRuntimeIssue = {
    code: value.code as FlowRuntimeIssueCode,
    message,
  };
  const nodeKey = text(value.nodeKey);
  if (nodeKey) issue.nodeKey = nodeKey;
  return issue;
}

/** 导出实例快照（可直接 JSON.stringify 持久化）。 */
export function serializeFlowInstance(instance: FlowInstance): SerializedFlowInstance {
  return {
    version: 1,
    id: instance.id,
    schemaId: instance.schemaId,
    status: instance.status,
    currentNodeKey: instance.currentNodeKey,
    completedNodeKeys: [...instance.completedNodeKeys],
    variables: { ...instance.variables },
    tasks: instance.tasks.map(cloneTask),
    history: instance.history.map(cloneHistory),
    issues: instance.issues.map(cloneIssue),
    startedAt: instance.startedAt,
    updatedAt: instance.updatedAt,
  };
}

export function serializeFlowInstanceToString(instance: FlowInstance, space = 2): string {
  return JSON.stringify(serializeFlowInstance(instance), null, space);
}

/**
 * 恢复实例快照：白名单字段 + 元素级校验，非法任务 / 轨迹 / 问题会被丢弃。
 *
 * <p>instance key 与任务 key 不做重排，保证与已保存的轨迹一致；调用方应确保 Schema 未变。
 */
export function parseFlowInstance(input: unknown): FlowInstance {
  let raw: unknown = input;
  if (typeof input === "string") {
    try {
      raw = JSON.parse(input);
    } catch {
      throw new Error("实例 JSON 格式无效");
    }
  }
  if (!isRecord(raw)) throw new Error("流程实例必须是对象");
  if (raw.version !== 1) throw new Error("仅支持 version 1 的流程实例");
  if (!STATUSES.includes(raw.status as FlowInstanceStatus)) {
    throw new Error("流程实例状态无效");
  }
  const id = text(raw.id);
  const schemaId = text(raw.schemaId);
  if (!id || !schemaId) throw new Error("流程实例缺少 id 或 schemaId");

  const tasks: FlowTask[] = [];
  for (const item of Array.isArray(raw.tasks) ? raw.tasks : []) {
    const task = parseTask(item);
    if (task) tasks.push(task);
  }
  const history: FlowHistoryEntry[] = [];
  for (const item of Array.isArray(raw.history) ? raw.history : []) {
    const entry = parseHistory(item);
    if (entry) history.push(entry);
  }
  const issues: FlowRuntimeIssue[] = [];
  for (const item of Array.isArray(raw.issues) ? raw.issues : []) {
    const issue = parseIssue(item);
    if (issue) issues.push(issue);
  }

  const currentNodeKey = text(raw.currentNodeKey) ?? null;
  return {
    id,
    schemaId,
    status: raw.status as FlowInstanceStatus,
    currentNodeKey,
    completedNodeKeys: stringList(raw.completedNodeKeys),
    variables: isRecord(raw.variables) ? { ...raw.variables } : {},
    tasks,
    history,
    issues,
    startedAt: finite(raw.startedAt, 0),
    updatedAt: finite(raw.updatedAt, 0),
  };
}
