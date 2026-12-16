/** 流程节点类型。 */
export type FlowNodeType = "start" | "end" | "task" | "approval" | "condition" | "cc" | "service";

/** 流程节点：坐标是画布平面坐标，单位 px。 */
export interface FlowNode {
  key: string;
  type: FlowNodeType;
  label: string;
  description?: string;
  x: number;
  y: number;
  /** 审批人 / 处理人（approval、task）。 */
  assignee?: string;
  /** 绑定的表单 Schema id（task、approval）。 */
  formId?: string;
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

/** 流程 Schema v1：设计器与后续流程引擎之间的唯一协议。 */
export interface FlowSchemaV1 {
  version: 1;
  id: string;
  title?: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export type FlowSchema = FlowSchemaV1;

/** 当前选中项。 */
export type FlowSelection = { kind: "node"; key: string } | { kind: "edge"; key: string } | null;

/** 节点定义：物料面板与新建节点由它驱动。 */
export interface FlowNodeDefinition {
  type: FlowNodeType;
  label: string;
  description: string;
  icon: string;
  defaults?: Partial<Omit<FlowNode, "key" | "type" | "label" | "x" | "y">>;
}

/** 拖拽载荷：从物料面板拖到画布。 */
export interface FlowDragPayload {
  type: "node";
  nodeType: FlowNodeType;
}

/** 运行态叠加：由 FlowInstance 派生，用于在画布上高亮节点与路径。 */
export interface FlowRuntimeOverlay {
  /** 当前节点。 */
  activeKey?: string | null;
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
    | "empty-label";
  path: string;
  message: string;
}
