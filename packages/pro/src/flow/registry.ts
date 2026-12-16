import type { FlowNodeDefinition, FlowNodeType } from "./types";

/** 内置流程节点：覆盖常见 BPM 编排场景。 */
export const FLOW_NODE_DEFINITIONS: FlowNodeDefinition[] = [
  {
    type: "start",
    label: "开始",
    description: "流程发起入口",
    icon: "i-lucide-play",
  },
  {
    type: "end",
    label: "结束",
    description: "流程终止节点",
    icon: "i-lucide-flag",
  },
  {
    type: "task",
    label: "任务",
    description: "需人工处理的事项",
    icon: "i-lucide-clipboard-list",
  },
  {
    type: "approval",
    label: "审批",
    description: "按审批人推进",
    icon: "i-lucide-user-check",
    defaults: { assignee: "" },
  },
  {
    type: "condition",
    label: "条件分支",
    description: "按表达式分流",
    icon: "i-lucide-git-branch",
    defaults: { expression: "" },
  },
  {
    type: "cc",
    label: "抄送",
    description: "通知相关人员",
    icon: "i-lucide-send",
  },
  {
    type: "service",
    label: "服务调用",
    description: "调用接口或自动化",
    icon: "i-lucide-webhook",
  },
];

const DEFINITION_MAP = new Map<FlowNodeType, FlowNodeDefinition>(
  FLOW_NODE_DEFINITIONS.map((definition) => [definition.type, definition]),
);

export function getFlowNodeDefinition(type: FlowNodeType): FlowNodeDefinition | undefined {
  return DEFINITION_MAP.get(type);
}

export function isFlowNodeType(value: unknown): value is FlowNodeType {
  return typeof value === "string" && DEFINITION_MAP.has(value as FlowNodeType);
}

/** 节点是否有输入端口（开始节点没有）。 */
export function hasFlowInput(type: FlowNodeType): boolean {
  return type !== "start";
}

/** 节点是否有输出端口（结束节点没有）。 */
export function hasFlowOutput(type: FlowNodeType): boolean {
  return type !== "end";
}
