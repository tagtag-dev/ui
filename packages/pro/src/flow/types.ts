import type { Component } from "vue";

/** 内置流程节点类型。 */
export type BuiltinFlowNodeType =
  | "start"
  | "end"
  | "task"
  | "approval"
  | "condition"
  | "cc"
  | "service"
  | "fork"
  | "join";

/** 流程节点类型：内置类型或通过注册表扩展的自定义类型。 */
export type FlowNodeType = BuiltinFlowNodeType | (string & {});

/** 节点视觉色调。 */
export type FlowNodeTone = "neutral" | "primary" | "success" | "info" | "warning" | "error";

/** 人工节点审批模式：any 或签、all 会签、sequential 依次审批。 */
export type FlowApprovalMode = "any" | "all" | "sequential";

/** 处理人规则类型。 */
export type FlowAssigneeRuleType =
  | "user"
  | "role"
  | "dept"
  | "initiator"
  | "initiatorLeader"
  | "formField"
  | "expression";

/** 处理人规则：每一条规则解析后与其它规则合并去重。 */
export interface FlowAssigneeRule {
  type: FlowAssigneeRuleType;
  /** user 为账号；role / dept 为角色或部门标识；formField 为变量路径；expression 为表达式。 */
  value?: string;
}

/** 表单字段在节点上的访问权限。 */
export type FlowFieldAccess = "visible" | "readonly" | "required" | "hidden";

/** 节点级表单绑定：绑定表单并声明字段权限。 */
export interface FlowFormBinding {
  /** 未填写时回退到节点 `formId`。 */
  formId?: string;
  mode?: "create" | "edit" | "readonly";
  /** 以表单字段 `name` 为键。 */
  fieldPermissions?: Record<string, FlowFieldAccess>;
}

/** 流程节点：坐标是画布平面坐标，单位 px。 */
export interface FlowNode {
  key: string;
  type: FlowNodeType;
  label: string;
  description?: string;
  x: number;
  y: number;
  /** 审批人 / 处理人（兼容旧数据；新数据建议使用 `assignees`）。 */
  assignee?: string;
  /** 处理人规则列表。 */
  assignees?: FlowAssigneeRule[];
  /** 人工节点审批模式，默认 `any`。 */
  approvalMode?: FlowApprovalMode;
  /** 待办超时时间（分钟），用于计算 `dueAt`。 */
  dueInMinutes?: number;
  /** 绑定的表单 Schema id（task、approval）。 */
  formId?: string;
  /** 节点级表单绑定与字段权限。 */
  formBinding?: FlowFormBinding;
  /** 条件表达式（condition）。 */
  expression?: string;
  /** 透传给运行态引擎的扩展配置。 */
  props?: Record<string, unknown>;
}

/** 流程连线。 */
export interface FlowEdge {
  key: string;
  from: string;
  to: string;
  label?: string;
  /** 分支条件（condition 节点的出边常用）。 */
  condition?: string;
}

/** 流程 Schema v1：设计器与流程引擎之间的唯一协议。 */
export interface FlowSchemaV1 {
  version: 1;
  id: string;
  title?: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export type FlowSchema = FlowSchemaV1;

/** 当前选中项：支持单选节点 / 连线，以及框选或 Shift 多选的节点集合。 */
export type FlowSelection =
  | { kind: "node"; key: string }
  | { kind: "edge"; key: string }
  | { kind: "nodes"; keys: string[] }
  | null;

/** 节点定义：物料面板、画布与属性面板由它驱动；可注册自定义类型扩展。 */
export interface FlowNodeDefinition {
  type: FlowNodeType;
  label: string;
  description: string;
  icon: string;
  defaults?: Partial<Omit<FlowNode, "key" | "type" | "label" | "x" | "y">>;
  /** 节点色调，默认 primary。 */
  tone?: FlowNodeTone;
  /** 是否有输入端口；未设置时开始节点以外均为 true。 */
  inputs?: boolean;
  /** 是否有输出端口；未设置时结束节点以外均为 true。 */
  outputs?: boolean;
  /** 是否显示在物料面板，默认 true。 */
  palette?: boolean;
  /** 自定义画布节点内容组件，接收 node 与 definition props。 */
  renderer?: Component;
  /** 自定义属性面板组件，接收 node、definition props，并 emit `update` 节点补丁。 */
  inspector?: Component;
  /** 自定义校验：返回问题文案数组，作为 `custom-node` 问题展示。 */
  validate?: (node: FlowNode, schema: FlowSchemaV1) => string[];
}

/** 拖拽载荷：从物料面板拖到画布。 */
export interface FlowDragPayload {
  type: "node";
  nodeType: FlowNodeType;
}

/** 运行态叠加：由 FlowInstance 派生，用于在画布上高亮节点与路径。 */
export interface FlowRuntimeOverlay {
  /** 当前节点（单令牌兼容字段）。 */
  activeKey?: string | null;
  /** 当前所有活动节点（并行分支可能有多个）。 */
  activeKeys?: string[];
  /** 已完成节点。 */
  completedKeys?: string[];
  /** 有运行问题的节点。 */
  issueKeys?: string[];
}

/** 校验流程 Schema 时发现的问题。 */
export interface FlowIssue {
  code:
    | "duplicate-node"
    | "unknown-node"
    | "self-loop"
    | "duplicate-edge"
    | "missing-start"
    | "multiple-start"
    | "missing-end"
    | "unreachable-node"
    | "empty-label"
    | "fork-degree"
    | "join-degree"
    | "invalid-assignee"
    | "default-branch"
    | "invalid-condition"
    | "custom-node";
  path: string;
  message: string;
}
