import type {
  FlowAttachment,
  FlowCcRecord,
  FlowEvent,
  FlowEventType,
  FlowHistoryEntry,
  FlowInstance,
  FlowInstanceStatus,
  FlowNodeDataEntry,
  FlowOutcome,
  FlowRuntimeIssue,
  FlowRuntimeIssueCode,
  FlowTask,
  FlowTaskStatus,
  FlowToken,
} from "./types";

/** 实例的持久化形态；v2 起包含多令牌、抄送、节点数据与领域事件。 */
export interface SerializedFlowInstance {
  version: 2;
  id: string;
  schemaId: string;
  definitionVersion?: number;
  status: FlowInstanceStatus;
  initiator?: string;
  currentNodeKey: string | null;
  tokens: FlowToken[];
  completedNodeKeys: string[];
  variables: Record<string, unknown>;
  tasks: FlowTask[];
  ccs: FlowCcRecord[];
  nodeData: Record<string, FlowNodeDataEntry[]>;
  history: FlowHistoryEntry[];
  issues: FlowRuntimeIssue[];
  events: FlowEvent[];
  startedAt: number;
  updatedAt: number;
  revision: number;
}

const STATUSES: FlowInstanceStatus[] = ["running", "completed", "cancelled"];
const TASK_STATUSES: FlowTaskStatus[] = ["pending", "claimed", "completed", "cancelled"];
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
  "claim",
  "transfer",
  "delegate",
  "addSign",
  "withdraw",
  "expire",
  "cc",
  "cc-read",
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
  "unresolved-assignee",
  "join-dead-path",
  "service-error",
];
const EVENT_TYPES: FlowEventType[] = [
  "instance-started",
  "instance-completed",
  "instance-cancelled",
  "instance-withdrawn",
  "node-entered",
  "task-created",
  "task-claimed",
  "task-completed",
  "task-cancelled",
  "task-transferred",
  "task-delegated",
  "task-added",
  "task-expired",
  "cc-created",
  "cc-read",
  "service-executed",
  "service-failed",
  "assignee-unresolved",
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

function dataObject(value: unknown): Record<string, unknown> | undefined {
  return isRecord(value)
    ? (JSON.parse(JSON.stringify(value)) as Record<string, unknown>)
    : undefined;
}

function cloneAttachments(value: FlowAttachment[] | undefined): FlowAttachment[] | undefined {
  return value?.map((item) => ({ ...item }));
}

function parseAttachments(value: unknown): FlowAttachment[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const list: FlowAttachment[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const name = text(item.name);
    if (!name) continue;
    const attachment: FlowAttachment = { name };
    const id = text(item.id);
    if (id) attachment.id = id;
    const url = text(item.url);
    if (url) attachment.url = url;
    list.push(attachment);
  }
  return list.length > 0 ? list : undefined;
}

function cloneTask(task: FlowTask): FlowTask {
  return {
    ...task,
    ...(task.candidates ? { candidates: [...task.candidates] } : {}),
    ...(task.formData ? { formData: dataObject(task.formData) } : {}),
    ...(task.attachments ? { attachments: cloneAttachments(task.attachments) } : {}),
  };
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
  const status = TASK_STATUSES.includes(value.status as FlowTaskStatus)
    ? (value.status as FlowTaskStatus)
    : "pending";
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
  const opinion = text(value.opinion);
  if (opinion) task.opinion = opinion;
  const candidates = stringList(value.candidates);
  if (candidates.length > 0) task.candidates = candidates;
  const owner = text(value.owner);
  if (owner) task.owner = owner;
  const originalAssignee = text(value.originalAssignee);
  if (originalAssignee) task.originalAssignee = originalAssignee;
  const delegatedFrom = text(value.delegatedFrom);
  if (delegatedFrom) task.delegatedFrom = delegatedFrom;
  if (typeof value.dueAt === "number" && Number.isFinite(value.dueAt)) task.dueAt = value.dueAt;
  if (value.mode === "any" || value.mode === "all" || value.mode === "sequential") {
    task.mode = value.mode;
  }
  if (typeof value.attempt === "number" && Number.isFinite(value.attempt)) {
    task.attempt = value.attempt;
  }
  const tokenId = text(value.tokenId);
  if (tokenId) task.tokenId = tokenId;
  const formData = dataObject(value.formData);
  if (formData) task.formData = formData;
  const attachments = parseAttachments(value.attachments);
  if (attachments) task.attachments = attachments;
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

function parseToken(value: unknown): FlowToken | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const nodeKey = text(value.nodeKey);
  if (!id || !nodeKey) return null;
  const token: FlowToken = {
    id,
    nodeKey,
    attempt: Math.max(1, Math.round(finite(value.attempt, 1))),
    status: value.status === "active" ? "active" : "waiting",
  };
  const viaEdgeKey = text(value.viaEdgeKey);
  if (viaEdgeKey) token.viaEdgeKey = viaEdgeKey;
  const candidates = stringList(value.candidates);
  if (candidates.length > 0) token.candidates = candidates;
  return token;
}

function parseCc(value: unknown): FlowCcRecord | null {
  if (!isRecord(value)) return null;
  const key = text(value.key);
  const nodeKey = text(value.nodeKey);
  const label = text(value.label);
  if (!key || !nodeKey || !label) return null;
  const recordItem: FlowCcRecord = {
    key,
    nodeKey,
    label,
    recipients: stringList(value.recipients),
    readBy: stringList(value.readBy),
    createdAt: finite(value.createdAt, 0),
  };
  const formId = text(value.formId);
  if (formId) recordItem.formId = formId;
  return recordItem;
}

function parseNodeDataEntry(value: unknown): FlowNodeDataEntry | null {
  if (!isRecord(value)) return null;
  const data = dataObject(value.data);
  if (!data) return null;
  const outcome = OUTCOMES.includes(value.outcome as FlowOutcome)
    ? (value.outcome as FlowOutcome)
    : undefined;
  const entry: FlowNodeDataEntry = {
    attempt: Math.max(1, Math.round(finite(value.attempt, 1))),
    data,
    submittedAt: finite(value.submittedAt, 0),
  };
  const taskKey = text(value.taskKey);
  if (taskKey) entry.taskKey = taskKey;
  const operator = text(value.operator);
  if (operator) entry.operator = operator;
  if (outcome) entry.outcome = outcome;
  const comment = text(value.comment);
  if (comment) entry.comment = comment;
  const attachments = parseAttachments(value.attachments);
  if (attachments) entry.attachments = attachments;
  return entry;
}

function parseEvent(value: unknown): FlowEvent | null {
  if (!isRecord(value) || !EVENT_TYPES.includes(value.type as FlowEventType)) return null;
  const instanceId = text(value.instanceId);
  const seq = finite(value.seq, 0);
  if (!instanceId || seq <= 0) return null;
  const event: FlowEvent = {
    seq,
    type: value.type as FlowEventType,
    at: finite(value.at, 0),
    instanceId,
  };
  const nodeKey = text(value.nodeKey);
  if (nodeKey) event.nodeKey = nodeKey;
  const taskKey = text(value.taskKey);
  if (taskKey) event.taskKey = taskKey;
  const actor = text(value.actor);
  if (actor) event.actor = actor;
  const message = text(value.message);
  if (message) event.message = message;
  const data = dataObject(value.data);
  if (data) event.data = data;
  return event;
}

/** 导出实例快照（可直接 JSON.stringify 持久化）。 */
export function serializeFlowInstance(instance: FlowInstance): SerializedFlowInstance {
  const nodeData: Record<string, FlowNodeDataEntry[]> = {};
  for (const [nodeKey, list] of Object.entries(instance.nodeData ?? {})) {
    nodeData[nodeKey] = list.map((entry) => ({
      ...entry,
      data: dataObject(entry.data) ?? {},
      ...(entry.attachments ? { attachments: cloneAttachments(entry.attachments) } : {}),
    }));
  }
  return {
    version: 2,
    id: instance.id,
    schemaId: instance.schemaId,
    ...(instance.definitionVersion !== undefined
      ? { definitionVersion: instance.definitionVersion }
      : {}),
    status: instance.status,
    ...(instance.initiator !== undefined ? { initiator: instance.initiator } : {}),
    currentNodeKey: instance.currentNodeKey,
    tokens: (instance.tokens ?? []).map((token) => ({
      ...token,
      ...(token.candidates ? { candidates: [...token.candidates] } : {}),
    })),
    completedNodeKeys: [...instance.completedNodeKeys],
    variables: dataObject(instance.variables) ?? {},
    tasks: (instance.tasks ?? []).map(cloneTask),
    ccs: (instance.ccs ?? []).map((item) => ({
      ...item,
      recipients: [...item.recipients],
      readBy: [...item.readBy],
    })),
    nodeData,
    history: (instance.history ?? []).map(cloneHistory),
    issues: (instance.issues ?? []).map(cloneIssue),
    events: (instance.events ?? []).map((event) => ({
      ...event,
      ...(event.data ? { data: dataObject(event.data) } : {}),
    })),
    startedAt: instance.startedAt,
    updatedAt: instance.updatedAt,
    revision: instance.revision ?? 0,
  };
}

export function serializeFlowInstanceToString(instance: FlowInstance, space = 2): string {
  return JSON.stringify(serializeFlowInstance(instance), null, space);
}

function parseTasks(raw: unknown): FlowTask[] {
  const tasks: FlowTask[] = [];
  for (const item of Array.isArray(raw) ? raw : []) {
    const task = parseTask(item);
    if (task) tasks.push(task);
  }
  return tasks;
}

function parseHistoryList(raw: unknown): FlowHistoryEntry[] {
  const history: FlowHistoryEntry[] = [];
  for (const item of Array.isArray(raw) ? raw : []) {
    const entry = parseHistory(item);
    if (entry) history.push(entry);
  }
  return history;
}

function parseIssues(raw: unknown): FlowRuntimeIssue[] {
  const issues: FlowRuntimeIssue[] = [];
  for (const item of Array.isArray(raw) ? raw : []) {
    const issue = parseIssue(item);
    if (issue) issues.push(issue);
  }
  return issues;
}

function parseTokens(raw: unknown): FlowToken[] {
  const tokens: FlowToken[] = [];
  for (const item of Array.isArray(raw) ? raw : []) {
    const token = parseToken(item);
    if (token) tokens.push(token);
  }
  return tokens;
}

function parseCcs(raw: unknown): FlowCcRecord[] {
  const ccs: FlowCcRecord[] = [];
  for (const item of Array.isArray(raw) ? raw : []) {
    const cc = parseCc(item);
    if (cc) ccs.push(cc);
  }
  return ccs;
}

function parseEvents(raw: unknown): FlowEvent[] {
  const events: FlowEvent[] = [];
  for (const item of Array.isArray(raw) ? raw : []) {
    const event = parseEvent(item);
    if (event) events.push(event);
  }
  return events;
}

function parseNodeData(raw: unknown): Record<string, FlowNodeDataEntry[]> {
  const result: Record<string, FlowNodeDataEntry[]> = {};
  if (!isRecord(raw)) return result;
  for (const [nodeKey, value] of Object.entries(raw)) {
    if (!Array.isArray(value)) continue;
    const entries: FlowNodeDataEntry[] = [];
    for (const item of value) {
      const entry = parseNodeDataEntry(item);
      if (entry) entries.push(entry);
    }
    if (entries.length > 0) result[nodeKey] = entries;
  }
  return result;
}

function parseLegacyV1(raw: Record<string, unknown>): FlowInstance {
  const currentNodeKey = text(raw.currentNodeKey) ?? null;
  const tasks = parseTasks(raw.tasks);
  const tokens: FlowToken[] = [];
  if (currentNodeKey) {
    const waiting = tasks.some(
      (task) =>
        task.nodeKey === currentNodeKey && (task.status === "pending" || task.status === "claimed"),
    );
    tokens.push({
      id: "tk1",
      nodeKey: currentNodeKey,
      attempt: 1,
      status: waiting ? "waiting" : "active",
    });
  }
  return {
    id: text(raw.id)!,
    schemaId: text(raw.schemaId)!,
    status: raw.status as FlowInstanceStatus,
    currentNodeKey,
    tokens,
    completedNodeKeys: stringList(raw.completedNodeKeys),
    variables: isRecord(raw.variables) ? { ...raw.variables } : {},
    tasks,
    ccs: [],
    nodeData: {},
    history: parseHistoryList(raw.history),
    issues: parseIssues(raw.issues),
    events: [],
    startedAt: finite(raw.startedAt, 0),
    updatedAt: finite(raw.updatedAt, 0),
    revision: 0,
  };
}

/**
 * 恢复实例快照：白名单字段 + 元素级校验，非法任务 / 轨迹 / 问题会被丢弃。
 *
 * <p>支持 v1（单令牌旧快照，会迁移成单个令牌）与 v2（多令牌完整快照）。
 * instance key 与任务 key 不做重排，保证与已保存的轨迹一致；调用方应确保 Schema 未变。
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
  if (raw.version !== 1 && raw.version !== 2) throw new Error("仅支持 version 1 / 2 的流程实例");
  if (!STATUSES.includes(raw.status as FlowInstanceStatus)) {
    throw new Error("流程实例状态无效");
  }
  const id = text(raw.id);
  const schemaId = text(raw.schemaId);
  if (!id || !schemaId) throw new Error("流程实例缺少 id 或 schemaId");
  if (raw.version === 1) return parseLegacyV1(raw);

  const currentNodeKey = text(raw.currentNodeKey) ?? null;
  const instance: FlowInstance = {
    id,
    schemaId,
    status: raw.status as FlowInstanceStatus,
    currentNodeKey,
    tokens: parseTokens(raw.tokens),
    completedNodeKeys: stringList(raw.completedNodeKeys),
    variables: isRecord(raw.variables) ? { ...raw.variables } : {},
    tasks: parseTasks(raw.tasks),
    ccs: parseCcs(raw.ccs),
    nodeData: parseNodeData(raw.nodeData),
    history: parseHistoryList(raw.history),
    issues: parseIssues(raw.issues),
    events: parseEvents(raw.events),
    startedAt: finite(raw.startedAt, 0),
    updatedAt: finite(raw.updatedAt, 0),
    revision: Math.max(0, Math.round(finite(raw.revision, 0))),
  };
  if (typeof raw.definitionVersion === "number" && Number.isFinite(raw.definitionVersion)) {
    instance.definitionVersion = raw.definitionVersion;
  }
  const initiator = text(raw.initiator);
  if (initiator) instance.initiator = initiator;
  if (instance.tokens.length === 0 && currentNodeKey && instance.status === "running") {
    const waiting = instance.tasks.some(
      (task) =>
        task.nodeKey === currentNodeKey && (task.status === "pending" || task.status === "claimed"),
    );
    instance.tokens.push({
      id: "tk1",
      nodeKey: currentNodeKey,
      attempt: 1,
      status: waiting ? "waiting" : "active",
    });
  }
  return instance;
}
