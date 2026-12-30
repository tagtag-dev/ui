import type {
  FlowApprovalMode,
  FlowAssigneeRule,
  FlowFormBinding,
  FlowNode,
  FlowSchemaV1,
} from "../types";

/** 流程实例状态。 */
export type FlowInstanceStatus = "running" | "completed" | "cancelled";

/** 人工节点（任务 / 审批）的处理结果。 */
export type FlowOutcome = "approve" | "reject" | "submit" | "skip";

/** 任务状态：pending 待认领，claimed 已认领，completed / cancelled。 */
export type FlowTaskStatus = "pending" | "claimed" | "completed" | "cancelled";

/** 令牌状态：active 待自动推进，waiting 等待人工处理或并行汇聚。 */
export type FlowTokenStatus = "active" | "waiting";

/** 并行令牌：多令牌引擎的执行位置。 */
export interface FlowToken {
  id: string;
  nodeKey: string;
  /** 进入当前节点所经过的连线；并行汇聚据此判断入边是否到齐。 */
  viaEdgeKey?: string;
  attempt: number;
  status: FlowTokenStatus;
  /** 依次审批时尚未生成的后续候选人。 */
  candidates?: string[];
}

/** 附件（审批意见、表单附件）。 */
export interface FlowAttachment {
  id?: string;
  name: string;
  url?: string;
}

/** 运行态任务：由 task / approval 节点生成。 */
export interface FlowTask {
  key: string;
  nodeKey: string;
  label: string;
  assignee?: string;
  formId?: string;
  status: FlowTaskStatus;
  createdAt: number;
  completedAt?: number;
  outcome?: FlowOutcome;
  operator?: string;
  comment?: string;
  /** 审批意见（与 comment 同步保存，便于新代码使用）。 */
  opinion?: string;
  /** 候选处理人；或签可能包含多人。 */
  candidates?: string[];
  /** 已认领 / 实际处理人。 */
  owner?: string;
  /** 转办或委派前的处理人。 */
  originalAssignee?: string;
  /** 委派来源：被委派人处理后需返回给该用户。 */
  delegatedFrom?: string;
  /** 超时截止时间（毫秒时间戳）。 */
  dueAt?: number;
  /** 节点审批模式快照。 */
  mode?: FlowApprovalMode;
  /** 节点第几轮处理（驳回重办会递增）。 */
  attempt?: number;
  /** 所属令牌 id。 */
  tokenId?: string;
  /** 本次提交的表单数据快照。 */
  formData?: Record<string, unknown>;
  attachments?: FlowAttachment[];
}

/** 抄送记录：支持已读回执。 */
export interface FlowCcRecord {
  key: string;
  nodeKey: string;
  label: string;
  recipients: string[];
  readBy: string[];
  formId?: string;
  createdAt: number;
}

/** 节点某轮提交的表单数据快照。 */
export interface FlowNodeDataEntry {
  attempt: number;
  taskKey?: string;
  operator?: string;
  data: Record<string, unknown>;
  submittedAt: number;
  outcome?: FlowOutcome;
  comment?: string;
  attachments?: FlowAttachment[];
}

/** 运行轨迹，按时间顺序追加。 */
export interface FlowHistoryEntry {
  at: number;
  type:
    | "start"
    | "enter"
    | "auto"
    | "complete"
    | "reject"
    | "end"
    | "cancel"
    | "error"
    | "claim"
    | "transfer"
    | "delegate"
    | "addSign"
    | "withdraw"
    | "expire"
    | "cc"
    | "cc-read";
  nodeKey?: string;
  message: string;
}

/** 运行态问题：不阻断已有轨迹，供上层提示或告警。 */
export type FlowRuntimeIssueCode =
  | "missing-start"
  | "unknown-node"
  | "dead-end"
  | "no-branch"
  | "expression-error"
  | "task-not-found"
  | "task-not-pending"
  | "loop-guard"
  | "unresolved-assignee"
  | "join-dead-path"
  | "service-error";

export interface FlowRuntimeIssue {
  code: FlowRuntimeIssueCode;
  nodeKey?: string;
  message: string;
}

/** 领域事件：供宿主发通知、写 outbox 或审计。 */
export type FlowEventType =
  | "instance-started"
  | "instance-completed"
  | "instance-cancelled"
  | "instance-withdrawn"
  | "node-entered"
  | "task-created"
  | "task-claimed"
  | "task-completed"
  | "task-cancelled"
  | "task-transferred"
  | "task-delegated"
  | "task-added"
  | "task-expired"
  | "cc-created"
  | "cc-read"
  | "service-executed"
  | "service-failed"
  | "assignee-unresolved";

export interface FlowEvent {
  seq: number;
  type: FlowEventType;
  at: number;
  instanceId: string;
  nodeKey?: string;
  taskKey?: string;
  actor?: string;
  message?: string;
  data?: Record<string, unknown>;
}

/** 组织目录提供器：pro 不直接发请求，由宿主注入。 */
export interface FlowDirectoryProvider {
  expandRole?(role: string): string[];
  expandDept?(dept: string): string[];
  getLeader?(userId: string): string | undefined;
}

export interface FlowAssigneeContext {
  initiator?: string;
  variables: Record<string, unknown>;
  directory?: FlowDirectoryProvider;
}

/** 自定义处理人解析器；返回用户列表或带 issue 的结果。 */
export type FlowAssigneeResolver = (
  rule: FlowAssigneeRule,
  context: FlowAssigneeContext,
) => string[] | { users: string[]; issue?: string };

/** 服务节点执行上下文：透传节点配置、实例变量与实例标识。 */
export interface FlowServiceContext {
  instanceId: string;
  nodeKey: string;
  variables: Record<string, unknown>;
}

/** 服务节点执行结果：可写回变量并附带审计输出。 */
export interface FlowServiceResult {
  variables?: Record<string, unknown>;
  output?: Record<string, unknown>;
  message?: string;
}

/**
 * 前端服务节点执行器：同步调用，可调用宿主接口 / 写回变量。
 *
 * <p>注册键优先取节点 `props.handler`，未配置时回退到节点 key。
 * 抛错会记录 `service-error` 问题并暂停当前令牌，等待宿主修正后重试。
 */
export type FlowServiceHandler = (
  node: FlowNode,
  context: FlowServiceContext,
) => FlowServiceResult | void;

/** 流程实例：设计态 Schema 之外的运行态快照，可直接 JSON 持久化。 */
export interface FlowInstance {
  id: string;
  schemaId: string;
  definitionVersion?: number;
  status: FlowInstanceStatus;
  initiator?: string;
  /** 当前节点（多令牌下的代表节点，保持旧接口兼容）。 */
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
  /** 存储层乐观锁版本号。 */
  revision: number;
}

export interface StartFlowOptions {
  id?: string;
  variables?: Record<string, unknown>;
  now?: number;
  /** 是否自动推进开始节点后的自动节点，默认 true。 */
  autoAdvance?: boolean;
  initiator?: string;
  definitionVersion?: number;
  directory?: FlowDirectoryProvider;
  resolver?: FlowAssigneeResolver;
  /** 服务节点执行器表：键为节点 `props.handler` 或节点 key。 */
  services?: Record<string, FlowServiceHandler>;
}

export interface CompleteTaskOptions {
  outcome?: FlowOutcome;
  /** 驳回目标节点 key；必须是 task / approval，缺省时驳回即取消流程。 */
  rejectTo?: string;
  variables?: Record<string, unknown>;
  operator?: string;
  comment?: string;
  attachments?: FlowAttachment[];
  formData?: Record<string, unknown>;
  now?: number;
  directory?: FlowDirectoryProvider;
  resolver?: FlowAssigneeResolver;
  services?: Record<string, FlowServiceHandler>;
}

export interface FlowActorOptions {
  operator?: string;
  now?: number;
}

export type ClaimTaskOptions = FlowActorOptions;

export interface TransferTaskOptions extends FlowActorOptions {
  to: string;
}

export interface DelegateTaskOptions extends FlowActorOptions {
  to: string;
}

export interface AddSignTaskOptions extends FlowActorOptions {
  to: string;
  position?: "before" | "after";
}

export interface WithdrawFlowOptions extends FlowActorOptions {
  reason?: string;
}

export interface MarkCcReadOptions extends FlowActorOptions {
  reader?: string;
}

export interface ExpireTaskOptions extends FlowActorOptions {
  action?: "cancel" | "approve" | "skip";
  comment?: string;
}

export interface FlowRuntimeContext {
  schema: FlowSchemaV1;
  now: () => number;
}

/** 运行态查询：待办 + 所属实例。 */
export interface FlowPendingTask extends FlowTask {
  instanceId: string;
  schemaId: string;
}

/** 引擎内部使用：错误码。 */
export type FlowRuntimeErrorCode =
  | "missing-start"
  | "unknown-node"
  | "task-not-found"
  | "task-not-pending"
  | "invalid-reject-target"
  | "task-permission"
  | "invalid-sign-target";

export class FlowRuntimeError extends Error {
  readonly code: FlowRuntimeErrorCode;

  constructor(code: FlowRuntimeErrorCode, message: string) {
    super(message);
    this.name = "FlowRuntimeError";
    this.code = code;
  }
}

export type { FlowApprovalMode, FlowAssigneeRule, FlowFormBinding };
