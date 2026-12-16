import type { FlowSchemaV1 } from "../types";

/** 流程实例状态。 */
export type FlowInstanceStatus = "running" | "completed" | "cancelled";

/** 人工节点（任务 / 审批）的处理结果。 */
export type FlowOutcome = "approve" | "reject" | "submit" | "skip";

/** 运行态任务：由 task / approval 节点生成。 */
export interface FlowTask {
  key: string;
  nodeKey: string;
  label: string;
  assignee?: string;
  formId?: string;
  status: "pending" | "completed";
  createdAt: number;
  completedAt?: number;
  outcome?: FlowOutcome;
  operator?: string;
  comment?: string;
}

/** 运行轨迹，按时间顺序追加。 */
export interface FlowHistoryEntry {
  at: number;
  type: "start" | "enter" | "auto" | "complete" | "reject" | "end" | "cancel" | "error";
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
  | "loop-guard";

export interface FlowRuntimeIssue {
  code: FlowRuntimeIssueCode;
  nodeKey?: string;
  message: string;
}

/** 流程实例：设计态 Schema 之外的运行态快照，可直接 JSON 持久化。 */
export interface FlowInstance {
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

export interface StartFlowOptions {
  id?: string;
  variables?: Record<string, unknown>;
  now?: number;
  /** 是否自动推进开始节点后的自动节点，默认 true。 */
  autoAdvance?: boolean;
}

export interface CompleteTaskOptions {
  outcome?: FlowOutcome;
  /** 驳回目标节点 key；必须是 task / approval，缺省时驳回即取消流程。 */
  rejectTo?: string;
  variables?: Record<string, unknown>;
  operator?: string;
  comment?: string;
  now?: number;
}

export interface FlowRuntimeContext {
  schema: FlowSchemaV1;
  now: () => number;
}

/** 引擎内部使用：当前节点与出边。 */
export type FlowRuntimeErrorCode =
  | "missing-start"
  | "unknown-node"
  | "task-not-found"
  | "task-not-pending"
  | "invalid-reject-target";

export class FlowRuntimeError extends Error {
  readonly code: FlowRuntimeErrorCode;

  constructor(code: FlowRuntimeErrorCode, message: string) {
    super(message);
    this.name = "FlowRuntimeError";
    this.code = code;
  }
}
