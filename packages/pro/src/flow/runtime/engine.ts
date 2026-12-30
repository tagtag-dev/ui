import type {
  FlowApprovalMode,
  FlowAssigneeRule,
  FlowEdge,
  FlowNode,
  FlowSchemaV1,
} from "../types";
import { resolveFlowAssignees } from "./assignee";
import { tryEvaluateFlowExpression } from "./expression";
import {
  FlowRuntimeError,
  type AddSignTaskOptions,
  type ClaimTaskOptions,
  type CompleteTaskOptions,
  type DelegateTaskOptions,
  type ExpireTaskOptions,
  type FlowAttachment,
  type FlowCcRecord,
  type FlowDirectoryProvider,
  type FlowEvent,
  type FlowEventType,
  type FlowHistoryEntry,
  type FlowInstance,
  type FlowNodeDataEntry,
  type FlowOutcome,
  type FlowPendingTask,
  type FlowRuntimeIssue,
  type FlowTask,
  type FlowToken,
  type MarkCcReadOptions,
  type StartFlowOptions,
  type TransferTaskOptions,
  type WithdrawFlowOptions,
} from "./types";

const MAX_AUTO_STEPS = 200;

function cloneAttachments(attachments: FlowAttachment[] | undefined): FlowAttachment[] | undefined {
  return attachments?.map((item) => ({ ...item }));
}

function cloneTask(task: FlowTask): FlowTask {
  return {
    ...task,
    ...(task.candidates ? { candidates: [...task.candidates] } : {}),
    ...(task.attachments ? { attachments: cloneAttachments(task.attachments) } : {}),
    ...(task.formData ? { formData: cloneData(task.formData) } : {}),
  };
}

function cloneData(data: Record<string, unknown>): Record<string, unknown> {
  return JSON.parse(JSON.stringify(data)) as Record<string, unknown>;
}

function cloneNodeDataEntry(entry: FlowNodeDataEntry): FlowNodeDataEntry {
  return {
    ...entry,
    data: cloneData(entry.data),
    ...(entry.attachments ? { attachments: cloneAttachments(entry.attachments) } : {}),
  };
}

function cloneCc(record: FlowCcRecord): FlowCcRecord {
  return { ...record, recipients: [...record.recipients], readBy: [...record.readBy] };
}

function cloneEvent(event: FlowEvent): FlowEvent {
  return {
    ...event,
    ...(event.data ? { data: cloneData(event.data) } : {}),
  };
}

/**
 * 复制实例快照。
 *
 * <p>不使用 structuredClone：调用方常把实例放进 Vue 的 ref，拿到的是响应式代理，
 * 浏览器会因代理无法克隆而抛错。这里显式复制，保证与框架无关。
 */
function cloneInstance(instance: FlowInstance): FlowInstance {
  const nodeData: Record<string, FlowNodeDataEntry[]> = {};
  for (const [nodeKey, list] of Object.entries(instance.nodeData ?? {})) {
    nodeData[nodeKey] = list.map(cloneNodeDataEntry);
  }
  return {
    ...instance,
    ...(instance.definitionVersion !== undefined
      ? { definitionVersion: instance.definitionVersion }
      : {}),
    ...(instance.initiator !== undefined ? { initiator: instance.initiator } : {}),
    tokens: (instance.tokens ?? []).map((token) => ({
      ...token,
      ...(token.candidates ? { candidates: [...token.candidates] } : {}),
    })),
    completedNodeKeys: [...instance.completedNodeKeys],
    variables: { ...instance.variables },
    tasks: (instance.tasks ?? []).map(cloneTask),
    ccs: (instance.ccs ?? []).map(cloneCc),
    nodeData,
    history: (instance.history ?? []).map((entry) => ({ ...entry })),
    issues: (instance.issues ?? []).map((issue) => ({ ...issue })),
    events: (instance.events ?? []).map(cloneEvent),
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

function emitEvent(
  instance: FlowInstance,
  type: FlowEventType,
  at: number,
  extra: {
    nodeKey?: string;
    taskKey?: string;
    actor?: string;
    message?: string;
    data?: Record<string, unknown>;
  } = {},
): void {
  const event: FlowEvent = {
    seq: instance.events.length + 1,
    type,
    at,
    instanceId: instance.id,
  };
  if (extra.nodeKey !== undefined) event.nodeKey = extra.nodeKey;
  if (extra.taskKey !== undefined) event.taskKey = extra.taskKey;
  if (extra.actor !== undefined) event.actor = extra.actor;
  if (extra.message !== undefined) event.message = extra.message;
  if (extra.data !== undefined) event.data = extra.data;
  instance.events.push(event);
}

function markCompleted(instance: FlowInstance, key: string): void {
  if (!instance.completedNodeKeys.includes(key)) instance.completedNodeKeys.push(key);
}

function removeToken(instance: FlowInstance, tokenId: string): void {
  instance.tokens = instance.tokens.filter((token) => token.id !== tokenId);
}

function syncCurrentNode(instance: FlowInstance): void {
  instance.currentNodeKey = instance.tokens[0]?.nodeKey ?? null;
}

function nextTokenId(instance: FlowInstance): string {
  let max = 0;
  const read = (id: string | undefined): void => {
    const matched = /^tk(\d+)$/.exec(id ?? "");
    if (matched) max = Math.max(max, Number(matched[1]));
  };
  for (const token of instance.tokens) read(token.id);
  for (const task of instance.tasks) read(task.tokenId);
  return `tk${max + 1}`;
}

function legacyRule(assignee: string | undefined): FlowAssigneeRule[] {
  const value = (assignee ?? "").trim();
  return value ? [{ type: "user", value }] : [];
}

interface AdvanceContext {
  directory?: FlowDirectoryProvider;
  resolver?: StartFlowOptions["resolver"];
  services?: StartFlowOptions["services"];
}

function executeService(
  instance: FlowInstance,
  node: FlowNode,
  ctx: AdvanceContext,
  at: number,
): boolean {
  if (node.type !== "service") return true;
  const handlerKey =
    typeof node.props?.handler === "string" && node.props.handler.trim()
      ? node.props.handler.trim()
      : node.key;
  const handler = ctx.services?.[handlerKey] ?? ctx.services?.[node.key];
  if (!handler) return true;
  try {
    const result = handler(node, {
      instanceId: instance.id,
      nodeKey: node.key,
      variables: { ...instance.variables },
    });
    if (result?.variables) {
      instance.variables = { ...instance.variables, ...result.variables };
    }
    const message = result?.message
      ? `服务调用：${node.label}（${result.message}）`
      : `服务调用：${node.label}`;
    record(instance, { type: "auto", nodeKey: node.key, message }, at);
    emitEvent(instance, "service-executed", at, {
      nodeKey: node.key,
      message,
      data: { handler: handlerKey, ...(result?.output ? { output: result.output } : {}) },
    });
    return true;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    const message = `服务节点「${node.label}」执行失败：${detail}`;
    addIssue(instance, { code: "service-error", nodeKey: node.key, message }, at);
    emitEvent(instance, "service-failed", at, {
      nodeKey: node.key,
      message,
      data: { handler: handlerKey },
    });
    return false;
  }
}

function resolveNodeAssignees(
  instance: FlowInstance,
  node: FlowNode,
  ctx: AdvanceContext,
  at: number,
): string[] {
  const explicit = node.assignees?.length ? node.assignees : undefined;
  const rules = explicit ?? legacyRule(node.assignee);
  if (rules.length === 0) return [];
  const result = resolveFlowAssignees(
    rules,
    {
      initiator: instance.initiator,
      variables: instance.variables,
      directory: ctx.directory,
    },
    ctx.resolver,
  );
  if (explicit) {
    for (const issue of result.issues) {
      const message = `节点「${node.label}」：${issue.message}`;
      addIssue(instance, { code: "unresolved-assignee", nodeKey: node.key, message }, at);
      emitEvent(instance, "assignee-unresolved", at, {
        nodeKey: node.key,
        message,
        data: { ruleIndex: issue.ruleIndex },
      });
    }
  }
  return result.users;
}

interface CreateTaskInput {
  candidate?: string;
  candidates?: string[];
  mode: FlowApprovalMode;
  attempt: number;
  tokenId: string;
  formId?: string;
  dueAt?: number;
}

function createTask(
  instance: FlowInstance,
  node: FlowNode,
  at: number,
  input: CreateTaskInput,
): FlowTask {
  const candidates = input.candidates ?? (input.candidate ? [input.candidate] : []);
  const assignee = input.candidate ?? (candidates.length === 1 ? candidates[0] : undefined);
  const task: FlowTask = {
    key: `t${instance.tasks.length + 1}`,
    nodeKey: node.key,
    label: node.label,
    status: "pending",
    createdAt: at,
    mode: input.mode,
    attempt: input.attempt,
    tokenId: input.tokenId,
  };
  if (assignee) task.assignee = assignee;
  if (candidates.length > 0) task.candidates = [...candidates];
  if (input.formId) task.formId = input.formId;
  if (input.dueAt !== undefined) task.dueAt = input.dueAt;
  instance.tasks.push(task);
  emitEvent(instance, "task-created", at, {
    nodeKey: node.key,
    taskKey: task.key,
    data: {
      assignee: task.assignee,
      candidates: task.candidates,
      mode: input.mode,
      attempt: input.attempt,
    },
  });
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
      const result = tryEvaluateFlowExpression(node.expression!, variables);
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
    const result = tryEvaluateFlowExpression(node.expression!, variables);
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

function nextAttempt(instance: FlowInstance, nodeKey: string): number {
  let max = 0;
  for (const task of instance.tasks) {
    if (task.nodeKey === nodeKey) max = Math.max(max, task.attempt ?? 1);
  }
  for (const entry of instance.nodeData[nodeKey] ?? []) {
    max = Math.max(max, entry.attempt);
  }
  for (const token of instance.tokens) {
    if (token.nodeKey === nodeKey) max = Math.max(max, token.attempt);
  }
  return max + 1;
}

function createCcRecord(
  instance: FlowInstance,
  node: FlowNode,
  recipients: string[],
  at: number,
): void {
  const recordItem: FlowCcRecord = {
    key: `c${instance.ccs.length + 1}`,
    nodeKey: node.key,
    label: node.label,
    recipients: [...recipients],
    readBy: [],
    createdAt: at,
  };
  const formId = node.formId ?? node.formBinding?.formId;
  if (formId) recordItem.formId = formId;
  instance.ccs.push(recordItem);
  if (recipients.length > 0) {
    record(instance, { type: "cc", nodeKey: node.key, message: `抄送：${node.label}` }, at);
  }
  emitEvent(instance, "cc-created", at, {
    nodeKey: node.key,
    data: { ccKey: recordItem.key, recipients: [...recipients] },
  });
}

function enterHumanNode(
  instance: FlowInstance,
  node: FlowNode,
  token: FlowToken,
  ctx: AdvanceContext,
  at: number,
): void {
  token.status = "waiting";
  const mode: FlowApprovalMode = node.approvalMode ?? "any";
  const hasOpen = instance.tasks.some(
    (task) =>
      task.tokenId === token.id &&
      task.attempt === token.attempt &&
      (task.status === "pending" || task.status === "claimed"),
  );
  if (hasOpen) return;
  const users = resolveNodeAssignees(instance, node, ctx, at);
  const formId = node.formId ?? node.formBinding?.formId;
  const dueAt =
    typeof node.dueInMinutes === "number" && node.dueInMinutes > 0
      ? at + node.dueInMinutes * 60_000
      : undefined;
  record(instance, { type: "enter", nodeKey: node.key, message: `等待处理：${node.label}` }, at);
  if (mode === "sequential") {
    token.candidates = [...users];
    const next = token.candidates.shift();
    createTask(instance, node, at, {
      candidate: next,
      candidates: next ? [next] : [],
      mode,
      attempt: token.attempt,
      tokenId: token.id,
      formId,
      dueAt,
    });
    return;
  }
  if (mode === "all" && users.length > 1) {
    for (const user of users) {
      createTask(instance, node, at, {
        candidate: user,
        candidates: [user],
        mode,
        attempt: token.attempt,
        tokenId: token.id,
        formId,
        dueAt,
      });
    }
    return;
  }
  const single = users.length === 1 ? users[0] : undefined;
  createTask(instance, node, at, {
    candidate: single,
    candidates: users,
    mode,
    attempt: token.attempt,
    tokenId: token.id,
    formId,
    dueAt,
  });
}

function tryCompleteJoin(
  instance: FlowInstance,
  node: FlowNode,
  schema: FlowSchemaV1,
  at: number,
): void {
  const incoming = schema.edges.filter((edge) => edge.to === node.key);
  if (incoming.length === 0) {
    addIssue(
      instance,
      { code: "dead-end", nodeKey: node.key, message: `汇聚节点「${node.label}」没有入边` },
      at,
    );
    syncCurrentNode(instance);
    return;
  }
  const waiting = instance.tokens.filter(
    (token) => token.nodeKey === node.key && token.status === "waiting",
  );
  const arrived = new Set(
    waiting.map((token) => token.viaEdgeKey).filter((key): key is string => Boolean(key)),
  );
  if (!incoming.every((edge) => arrived.has(edge.key))) {
    syncCurrentNode(instance);
    return;
  }
  const consumed = new Set(waiting.map((token) => token.id));
  instance.tokens = instance.tokens.filter((token) => !consumed.has(token.id));
  const attempt = Math.max(1, ...waiting.map((token) => token.attempt));
  markCompleted(instance, node.key);
  const selected = selectNextEdge(schema, node, instance.variables);
  if (selected.issue) {
    addIssue(instance, selected.issue, at);
    instance.tokens.push({
      id: nextTokenId(instance),
      nodeKey: node.key,
      attempt,
      status: "waiting",
    });
    instance.updatedAt = at;
    syncCurrentNode(instance);
    return;
  }
  const edge = selected.edge!;
  const index = nodeIndex(schema);
  const targetLabel = index.get(edge.to)?.label ?? edge.to;
  record(
    instance,
    { type: "auto", nodeKey: node.key, message: `并行汇聚：${node.label} → ${targetLabel}` },
    at,
  );
  instance.tokens.push({
    id: nextTokenId(instance),
    nodeKey: edge.to,
    viaEdgeKey: edge.key,
    attempt,
    status: "active",
  });
  instance.updatedAt = at;
  syncCurrentNode(instance);
}

function detectJoinDeadlock(instance: FlowInstance, schema: FlowSchemaV1, at: number): void {
  if (instance.tokens.length === 0) return;
  const index = nodeIndex(schema);
  const waitingJoin = instance.tokens.filter(
    (token) => token.status === "waiting" && index.get(token.nodeKey)?.type === "join",
  );
  if (waitingJoin.length === 0) return;
  const stillCanAdvance = instance.tokens.some((token) => {
    const node = index.get(token.nodeKey);
    return node?.type !== "join";
  });
  if (stillCanAdvance) return;
  const token = waitingJoin[0]!;
  const node = index.get(token.nodeKey)!;
  if (
    instance.issues.some((issue) => issue.code === "join-dead-path" && issue.nodeKey === node.key)
  ) {
    return;
  }
  addIssue(
    instance,
    {
      code: "join-dead-path",
      nodeKey: node.key,
      message: `并行汇聚「${node.label}」仍有入边未到达，流程无法继续`,
    },
    at,
  );
}

function autoAdvance(
  instance: FlowInstance,
  schema: FlowSchemaV1,
  ctx: AdvanceContext,
  at: number,
): void {
  const index = nodeIndex(schema);
  let steps = 0;
  while (instance.status === "running") {
    const token = instance.tokens.find((item) => item.status === "active");
    if (!token) {
      detectJoinDeadlock(instance, schema, at);
      syncCurrentNode(instance);
      return;
    }
    if (steps >= MAX_AUTO_STEPS) {
      addIssue(instance, { code: "loop-guard", message: "自动推进步数超出上限，可能存在环路" }, at);
      syncCurrentNode(instance);
      return;
    }
    steps += 1;
    const node = index.get(token.nodeKey);
    if (!node) {
      addIssue(
        instance,
        {
          code: "unknown-node",
          nodeKey: token.nodeKey,
          message: `当前节点不存在：${token.nodeKey}`,
        },
        at,
      );
      removeToken(instance, token.id);
      syncCurrentNode(instance);
      continue;
    }
    if (node.type === "task" || node.type === "approval") {
      enterHumanNode(instance, node, token, ctx, at);
      syncCurrentNode(instance);
      continue;
    }
    if (node.type === "end") {
      markCompleted(instance, node.key);
      removeToken(instance, token.id);
      record(instance, { type: "end", nodeKey: node.key, message: `流程结束：${node.label}` }, at);
      instance.updatedAt = at;
      if (instance.tokens.length === 0) {
        instance.status = "completed";
        emitEvent(instance, "instance-completed", at, { nodeKey: node.key });
      }
      syncCurrentNode(instance);
      continue;
    }
    if (node.type === "fork") {
      const edges = outgoingEdges(schema, node.key);
      if (edges.length === 0) {
        addIssue(
          instance,
          { code: "dead-end", nodeKey: node.key, message: `节点「${node.label}」没有出边` },
          at,
        );
        token.status = "waiting";
        syncCurrentNode(instance);
        return;
      }
      markCompleted(instance, node.key);
      const labels = edges.map((edge) => index.get(edge.to)?.label ?? edge.to);
      record(
        instance,
        {
          type: "auto",
          nodeKey: node.key,
          message: `并行分支：${node.label} → ${labels.join("、")}`,
        },
        at,
      );
      edges.forEach((edge, idx) => {
        if (idx === 0) {
          token.nodeKey = edge.to;
          token.viaEdgeKey = edge.key;
          token.status = "active";
          return;
        }
        instance.tokens.push({
          id: nextTokenId(instance),
          nodeKey: edge.to,
          viaEdgeKey: edge.key,
          attempt: token.attempt,
          status: "active",
        });
      });
      instance.updatedAt = at;
      syncCurrentNode(instance);
      continue;
    }
    if (node.type === "join") {
      token.status = "waiting";
      tryCompleteJoin(instance, node, schema, at);
      continue;
    }
    if (node.type === "service" && !executeService(instance, node, ctx, at)) {
      token.status = "waiting";
      syncCurrentNode(instance);
      return;
    }
    if (node.type === "cc") {
      const recipients = resolveNodeAssignees(instance, node, ctx, at);
      createCcRecord(instance, node, recipients, at);
    }
    markCompleted(instance, node.key);
    const selected = selectNextEdge(schema, node, instance.variables);
    if (selected.issue) {
      addIssue(instance, selected.issue, at);
      token.status = "waiting";
      syncCurrentNode(instance);
      return;
    }
    const edge = selected.edge!;
    const targetLabel = index.get(edge.to)?.label ?? edge.to;
    record(
      instance,
      { type: "auto", nodeKey: node.key, message: `自动通过：${node.label} → ${targetLabel}` },
      at,
    );
    token.nodeKey = edge.to;
    token.viaEdgeKey = edge.key;
    token.status = "active";
    instance.updatedAt = at;
    syncCurrentNode(instance);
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
    ...(options.definitionVersion !== undefined
      ? { definitionVersion: options.definitionVersion }
      : {}),
    status: "running",
    ...(options.initiator !== undefined ? { initiator: options.initiator } : {}),
    currentNodeKey: start.key,
    tokens: [{ id: "tk1", nodeKey: start.key, attempt: 1, status: "active" }],
    completedNodeKeys: [],
    variables: { ...options.variables },
    tasks: [],
    ccs: [],
    nodeData: {},
    history: [],
    issues: [],
    events: [],
    startedAt: at,
    updatedAt: at,
    revision: 0,
  };
  record(instance, { type: "start", nodeKey: start.key, message: `流程启动：${start.label}` }, at);
  emitEvent(instance, "instance-started", at, {
    nodeKey: start.key,
    actor: options.initiator,
    data: { definitionVersion: options.definitionVersion ?? null },
  });
  if (options.autoAdvance !== false) {
    autoAdvance(
      instance,
      schema,
      { directory: options.directory, resolver: options.resolver, services: options.services },
      at,
    );
  }
  return instance;
}

function eligiblePool(task: FlowTask): string[] {
  if (task.owner) return [task.owner];
  if (task.candidates && task.candidates.length > 0) return task.candidates;
  if (task.assignee) return [task.assignee];
  return [];
}

function assertCanAct(task: FlowTask, operator: string | undefined, action: string): void {
  if (!operator) return;
  const pool = eligiblePool(task);
  if (pool.length === 0) return;
  if (!pool.includes(operator)) {
    throw new FlowRuntimeError(
      "task-permission",
      `用户 ${operator} 无权${action}待办：${task.label}`,
    );
  }
}

function isOpenStatus(status: FlowTask["status"]): boolean {
  return status === "pending" || status === "claimed";
}

function findOpenTask(instance: FlowInstance, taskKey: string): FlowTask {
  const task = instance.tasks.find((item) => item.key === taskKey);
  if (!task) throw new FlowRuntimeError("task-not-found", `待办 ${taskKey} 不存在`);
  if (!isOpenStatus(task.status)) {
    throw new FlowRuntimeError("task-not-pending", `待办 ${taskKey} 已处理或已取消`);
  }
  return task;
}

function cancelOpenTasks(instance: FlowInstance, at: number, exceptKey?: string): void {
  for (const task of instance.tasks) {
    if (task.key === exceptKey) continue;
    if (!isOpenStatus(task.status)) continue;
    task.status = "cancelled";
    task.completedAt = at;
    emitEvent(instance, "task-cancelled", at, { nodeKey: task.nodeKey, taskKey: task.key });
  }
}

function appendNodeData(
  instance: FlowInstance,
  nodeKey: string,
  task: FlowTask,
  options: CompleteTaskOptions,
  outcome: FlowOutcome,
  at: number,
): void {
  const hasData =
    options.formData !== undefined ||
    (options.attachments?.length ?? 0) > 0 ||
    options.comment !== undefined;
  if (!hasData) return;
  const entry: FlowNodeDataEntry = {
    attempt: task.attempt ?? 1,
    taskKey: task.key,
    data: options.formData !== undefined ? cloneData(options.formData) : {},
    submittedAt: at,
    outcome,
  };
  if (task.operator) entry.operator = task.operator;
  if (options.comment !== undefined) entry.comment = options.comment;
  if (options.attachments) entry.attachments = cloneAttachments(options.attachments);
  const list = instance.nodeData[nodeKey] ?? [];
  list.push(entry);
  instance.nodeData[nodeKey] = list;
}

function findTaskToken(instance: FlowInstance, task: FlowTask): FlowToken | undefined {
  if (task.tokenId) {
    const byId = instance.tokens.find((token) => token.id === task.tokenId);
    if (byId) return byId;
  }
  return instance.tokens.find(
    (token) => token.nodeKey === task.nodeKey && token.status === "waiting",
  );
}

function rejectFlow(
  next: FlowInstance,
  task: FlowTask,
  node: FlowNode,
  schema: FlowSchemaV1,
  options: CompleteTaskOptions,
  at: number,
): FlowInstance {
  const targetKey = options.rejectTo;
  if (!targetKey) {
    next.tokens = [];
    cancelOpenTasks(next, at, task.key);
    next.status = "cancelled";
    next.currentNodeKey = null;
    next.updatedAt = at;
    record(
      next,
      { type: "cancel", nodeKey: node.key, message: `审批拒绝，流程取消：${node.label}` },
      at,
    );
    emitEvent(next, "instance-cancelled", at, {
      nodeKey: node.key,
      actor: options.operator,
      message: `审批拒绝，流程取消：${node.label}`,
      data: { reason: "reject" },
    });
    return next;
  }
  const target = schema.nodes.find((item) => item.key === targetKey)!;
  const attempt = nextAttempt(next, target.key);
  next.tokens = [];
  cancelOpenTasks(next, at, task.key);
  resetFromNode(next, schema, target.key);
  next.tokens.push({
    id: nextTokenId(next),
    nodeKey: target.key,
    attempt,
    status: "active",
  });
  next.updatedAt = at;
  record(
    next,
    { type: "reject", nodeKey: node.key, message: `驳回：${node.label} → ${target.label}` },
    at,
  );
  emitEvent(next, "node-entered", at, {
    nodeKey: target.key,
    actor: options.operator,
    message: `驳回重办：${target.label}`,
    data: { from: node.key },
  });
  autoAdvance(
    next,
    schema,
    { directory: options.directory, resolver: options.resolver, services: options.services },
    at,
  );
  return next;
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
  const task = findOpenTask(next, taskKey);
  if (next.status !== "running") {
    throw new FlowRuntimeError("task-not-pending", `待办 ${taskKey} 已处理或流程已结束`);
  }
  const node = schema.nodes.find((item) => item.key === task.nodeKey);
  if (!node) throw new FlowRuntimeError("unknown-node", `节点 ${task.nodeKey} 不存在`);
  assertCanAct(task, options.operator, "处理");
  const outcome = options.outcome ?? "approve";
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
  }
  if (outcome !== "reject" && task.delegatedFrom) {
    const from = task.delegatedFrom;
    delete task.delegatedFrom;
    task.owner = from;
    task.assignee = from;
    task.candidates = [from];
    task.status = "pending";
    if (options.comment !== undefined) {
      task.comment = options.comment;
      task.opinion = options.comment;
    }
    record(
      next,
      { type: "delegate", nodeKey: node.key, message: `委派返回：${node.label} → ${from}` },
      at,
    );
    emitEvent(next, "task-delegated", at, {
      nodeKey: node.key,
      taskKey: task.key,
      actor: options.operator,
      message: `委派返回：${from}`,
      data: { to: from },
    });
    next.updatedAt = at;
    return next;
  }
  task.status = "completed";
  task.completedAt = at;
  task.outcome = outcome;
  if (options.operator !== undefined) task.operator = options.operator;
  if (options.comment !== undefined) {
    task.comment = options.comment;
    task.opinion = options.comment;
  }
  if (options.attachments) task.attachments = cloneAttachments(options.attachments);
  if (options.formData !== undefined) task.formData = cloneData(options.formData);
  if (options.variables) next.variables = { ...next.variables, ...options.variables };
  appendNodeData(next, node.key, task, options, outcome, at);
  record(
    next,
    { type: "complete", nodeKey: node.key, message: `处理完成：${node.label}（${outcome}）` },
    at,
  );
  emitEvent(next, "task-completed", at, {
    nodeKey: node.key,
    taskKey: task.key,
    actor: options.operator,
    message: `处理完成：${node.label}`,
    data: { outcome },
  });
  if (outcome === "reject") {
    return rejectFlow(next, task, node, schema, options, at);
  }
  let token = findTaskToken(next, task);
  if (!token) {
    token = {
      id: nextTokenId(next),
      nodeKey: node.key,
      attempt: task.attempt ?? 1,
      status: "waiting",
    };
    if (task.tokenId) token.id = task.tokenId;
    next.tokens.push(token);
  }
  const attempt = task.attempt ?? token.attempt;
  const remaining = next.tasks.some(
    (item) =>
      item.key !== task.key &&
      item.tokenId === token.id &&
      (item.attempt ?? attempt) === attempt &&
      isOpenStatus(item.status),
  );
  if (remaining) {
    next.updatedAt = at;
    syncCurrentNode(next);
    return next;
  }
  if (token.candidates && token.candidates.length > 0) {
    const candidate = token.candidates[0]!;
    token.candidates = token.candidates.slice(1);
    const formId = node.formId ?? node.formBinding?.formId;
    const dueAt =
      typeof node.dueInMinutes === "number" && node.dueInMinutes > 0
        ? at + node.dueInMinutes * 60_000
        : undefined;
    createTask(next, node, at, {
      candidate,
      candidates: [candidate],
      mode: node.approvalMode ?? "sequential",
      attempt,
      tokenId: token.id,
      formId,
      dueAt,
    });
    next.updatedAt = at;
    syncCurrentNode(next);
    return next;
  }
  markCompleted(next, node.key);
  const selected = selectNextEdge(schema, node, next.variables);
  if (selected.issue) {
    addIssue(next, selected.issue, at);
    token.status = "waiting";
    next.updatedAt = at;
    syncCurrentNode(next);
    return next;
  }
  const edge = selected.edge!;
  token.candidates = undefined;
  token.nodeKey = edge.to;
  token.viaEdgeKey = edge.key;
  token.status = "active";
  next.updatedAt = at;
  autoAdvance(
    next,
    schema,
    { directory: options.directory, resolver: options.resolver, services: options.services },
    at,
  );
  return next;
}

/** 认领待办：仅候选人可认领，认领后由 owner 处理。 */
export function claimTask(
  instance: FlowInstance,
  taskKey: string,
  options: ClaimTaskOptions = {},
): FlowInstance {
  const at = options.now ?? Date.now();
  const next = cloneInstance(instance);
  const task = next.tasks.find((item) => item.key === taskKey);
  if (!task) throw new FlowRuntimeError("task-not-found", `待办 ${taskKey} 不存在`);
  if (task.status === "claimed") {
    throw new FlowRuntimeError("task-not-pending", `待办 ${taskKey} 已被认领`);
  }
  if (task.status !== "pending") {
    throw new FlowRuntimeError("task-not-pending", `待办 ${taskKey} 已处理或已取消`);
  }
  if (!options.operator) {
    throw new FlowRuntimeError("task-permission", "认领待办必须提供操作人");
  }
  assertCanAct(task, options.operator, "认领");
  task.owner = options.operator;
  task.status = "claimed";
  record(
    next,
    {
      type: "claim",
      nodeKey: task.nodeKey,
      message: `认领待办：${task.label}（${options.operator}）`,
    },
    at,
  );
  emitEvent(next, "task-claimed", at, {
    nodeKey: task.nodeKey,
    taskKey: task.key,
    actor: options.operator,
  });
  next.updatedAt = at;
  return next;
}

/** 转办：把待办转给其他人，保留原始处理人记录。 */
export function transferTask(
  instance: FlowInstance,
  taskKey: string,
  options: TransferTaskOptions,
): FlowInstance {
  const at = options.now ?? Date.now();
  const to = (options.to ?? "").trim();
  if (!to) throw new FlowRuntimeError("task-permission", "转办目标不能为空");
  const next = cloneInstance(instance);
  const task = findOpenTask(next, taskKey);
  assertCanAct(task, options.operator, "转办");
  const previous = task.owner ?? task.assignee ?? task.candidates?.[0];
  if (previous && task.originalAssignee === undefined) task.originalAssignee = previous;
  task.assignee = to;
  task.candidates = [to];
  task.owner = undefined;
  delete task.delegatedFrom;
  task.status = "pending";
  record(
    next,
    { type: "transfer", nodeKey: task.nodeKey, message: `转办：${task.label} → ${to}` },
    at,
  );
  emitEvent(next, "task-transferred", at, {
    nodeKey: task.nodeKey,
    taskKey: task.key,
    actor: options.operator,
    message: `转办给 ${to}`,
    data: { from: previous ?? null, to },
  });
  next.updatedAt = at;
  return next;
}

/** 委派：由目标用户处理后返回原处理人。 */
export function delegateTask(
  instance: FlowInstance,
  taskKey: string,
  options: DelegateTaskOptions,
): FlowInstance {
  const at = options.now ?? Date.now();
  const to = (options.to ?? "").trim();
  if (!to) throw new FlowRuntimeError("task-permission", "委派目标不能为空");
  const next = cloneInstance(instance);
  const task = findOpenTask(next, taskKey);
  assertCanAct(task, options.operator, "委派");
  const from = task.owner ?? task.assignee ?? task.candidates?.[0] ?? options.operator;
  if (!from) throw new FlowRuntimeError("task-permission", "待办没有当前处理人");
  if (task.delegatedFrom) {
    throw new FlowRuntimeError("task-permission", "待办已在委派中，不能重复委派");
  }
  if (task.originalAssignee === undefined) task.originalAssignee = from;
  task.delegatedFrom = from;
  task.assignee = to;
  task.candidates = [to];
  task.owner = to;
  task.status = "claimed";
  record(
    next,
    { type: "delegate", nodeKey: task.nodeKey, message: `委派：${task.label} ${from} → ${to}` },
    at,
  );
  emitEvent(next, "task-delegated", at, {
    nodeKey: task.nodeKey,
    taskKey: task.key,
    actor: options.operator ?? from,
    message: `委派给 ${to}`,
    data: { from, to },
  });
  next.updatedAt = at;
  return next;
}

/** 加签：在同一个节点追加一个处理任务。 */
export function addSignTask(
  instance: FlowInstance,
  schema: FlowSchemaV1,
  taskKey: string,
  options: AddSignTaskOptions,
): FlowInstance {
  const at = options.now ?? Date.now();
  const to = (options.to ?? "").trim();
  if (!to) throw new FlowRuntimeError("invalid-sign-target", "加签目标不能为空");
  const next = cloneInstance(instance);
  const task = findOpenTask(next, taskKey);
  const node = schema.nodes.find((item) => item.key === task.nodeKey);
  if (!node || (node.type !== "task" && node.type !== "approval")) {
    throw new FlowRuntimeError("invalid-sign-target", "只有任务或审批节点支持加签");
  }
  assertCanAct(task, options.operator, "加签");
  const token = findTaskToken(next, task);
  if (!token) throw new FlowRuntimeError("invalid-sign-target", "待办没有关联的执行令牌");
  const position = options.position ?? "after";
  const mode = node.approvalMode ?? "any";
  if (mode === "sequential" && position === "after") {
    token.candidates = [...(token.candidates ?? []), to];
  } else {
    const signTask = createTask(next, node, at, {
      candidate: to,
      candidates: [to],
      mode,
      attempt: task.attempt ?? token.attempt,
      tokenId: token.id,
      formId: node.formId ?? node.formBinding?.formId,
      dueAt: task.dueAt,
    });
    signTask.label = `${node.label}（${position === "before" ? "前加签" : "后加签"}）`;
  }
  record(
    next,
    {
      type: "addSign",
      nodeKey: node.key,
      message: `加签：${node.label} → ${to}（${position === "before" ? "前" : "后"}）`,
    },
    at,
  );
  emitEvent(next, "task-added", at, {
    nodeKey: node.key,
    taskKey: task.key,
    actor: options.operator,
    message: `加签给 ${to}`,
    data: { to, position },
  });
  next.updatedAt = at;
  return next;
}

/** 抄送已读回执。 */
export function markCcRead(
  instance: FlowInstance,
  ccKey: string,
  options: MarkCcReadOptions = {},
): FlowInstance {
  const at = options.now ?? Date.now();
  const reader = options.reader ?? options.operator;
  if (!reader) throw new FlowRuntimeError("task-permission", "已读回执必须提供阅读人");
  const next = cloneInstance(instance);
  const cc = next.ccs.find((item) => item.key === ccKey);
  if (!cc) throw new FlowRuntimeError("task-not-found", `抄送记录 ${ccKey} 不存在`);
  if (!cc.readBy.includes(reader)) cc.readBy.push(reader);
  record(
    next,
    { type: "cc-read", nodeKey: cc.nodeKey, message: `已读抄送：${cc.label}（${reader}）` },
    at,
  );
  emitEvent(next, "cc-read", at, {
    nodeKey: cc.nodeKey,
    actor: reader,
    message: `已读抄送：${cc.label}`,
    data: { ccKey: cc.key },
  });
  next.updatedAt = at;
  return next;
}

/** 待办超时：默认取消流程；也可按配置自动通过或跳过。 */
export function expireTask(
  instance: FlowInstance,
  schema: FlowSchemaV1,
  taskKey: string,
  options: ExpireTaskOptions = {},
): FlowInstance {
  const at = options.now ?? Date.now();
  const action = options.action ?? "cancel";
  if (action === "approve" || action === "skip") {
    return completeFlowTask(instance, schema, taskKey, {
      outcome: action,
      comment: options.comment ?? "待办超时自动处理",
      operator: options.operator,
      now: at,
    });
  }
  const next = cloneInstance(instance);
  const task = findOpenTask(next, taskKey);
  task.status = "cancelled";
  task.completedAt = at;
  record(next, { type: "expire", nodeKey: task.nodeKey, message: `待办超时：${task.label}` }, at);
  emitEvent(next, "task-expired", at, {
    nodeKey: task.nodeKey,
    taskKey: task.key,
    actor: options.operator,
  });
  next.tokens = [];
  cancelOpenTasks(next, at, task.key);
  next.status = "cancelled";
  next.currentNodeKey = null;
  next.updatedAt = at;
  record(
    next,
    { type: "cancel", nodeKey: task.nodeKey, message: `待办超时，流程取消：${task.label}` },
    at,
  );
  emitEvent(next, "instance-cancelled", at, {
    nodeKey: task.nodeKey,
    message: `待办超时，流程取消：${task.label}`,
    data: { reason: "expire" },
  });
  return next;
}

/** 撤回：默认仅发起人可撤回。 */
export function withdrawFlowInstance(
  instance: FlowInstance,
  options: WithdrawFlowOptions = {},
): FlowInstance {
  const at = options.now ?? Date.now();
  const next = cloneInstance(instance);
  if (next.status !== "running") return next;
  if (next.initiator && options.operator && next.initiator !== options.operator) {
    throw new FlowRuntimeError("task-permission", `只有发起人 ${next.initiator} 可以撤回流程`);
  }
  next.tokens = [];
  cancelOpenTasks(next, at);
  next.status = "cancelled";
  next.currentNodeKey = null;
  next.updatedAt = at;
  const reason = options.reason?.trim() || "发起人撤回";
  record(next, { type: "withdraw", message: `撤回：${reason}` }, at);
  emitEvent(next, "instance-withdrawn", at, {
    actor: options.operator,
    message: reason,
  });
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
  next.tokens = [];
  cancelOpenTasks(next, now);
  next.status = "cancelled";
  next.currentNodeKey = null;
  next.updatedAt = now;
  record(next, { type: "cancel", message: reason }, now);
  emitEvent(next, "instance-cancelled", now, { message: reason });
  return next;
}

export function getPendingTask(instance: FlowInstance): FlowTask | undefined {
  return instance.tasks.find((task) => isOpenStatus(task.status));
}

export function getPendingTasks(instance: FlowInstance): FlowTask[] {
  return instance.tasks.filter((task) => isOpenStatus(task.status));
}

function matchesTaskActor(task: FlowTask, user: string): boolean {
  if (task.owner) return task.owner === user;
  if (task.candidates && task.candidates.length > 0) return task.candidates.includes(user);
  if (task.assignee) return task.assignee === user;
  return false;
}

/** 某用户可处理的待办（候选人 / 已认领人 / 指派处理人）。 */
export function getPendingTasksFor(instance: FlowInstance, user: string): FlowTask[] {
  return getPendingTasks(instance).filter((task) => matchesTaskActor(task, user));
}

/** 跨实例待办查询；不传 user 返回全部待办。 */
export function listPendingTasks(instances: FlowInstance[], user?: string): FlowPendingTask[] {
  const result: FlowPendingTask[] = [];
  for (const instance of instances) {
    if (instance.status !== "running") continue;
    for (const task of getPendingTasks(instance)) {
      if (user !== undefined && !matchesTaskActor(task, user)) continue;
      result.push({
        ...cloneTask(task),
        instanceId: instance.id,
        schemaId: instance.schemaId,
      });
    }
  }
  return result;
}

export function getCurrentNode(instance: FlowInstance, schema: FlowSchemaV1): FlowNode | undefined {
  if (!instance.currentNodeKey) return undefined;
  return schema.nodes.find((node) => node.key === instance.currentNodeKey);
}

/** 当前所有活动 / 等待节点 key（并行多令牌时返回多个）。 */
export function getActiveNodeKeys(instance: FlowInstance): string[] {
  return [...new Set(instance.tokens.map((token) => token.nodeKey))];
}

export function isFlowFinished(instance: FlowInstance): boolean {
  return instance.status !== "running";
}
