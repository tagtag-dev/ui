import { shallowRef } from "vue";
import type { FlowApprovalMode, FlowNodeDefinition, FlowNodeTone, FlowNodeType } from "./types";

/** 内置流程节点：覆盖常见审批与并行编排场景。 */
export const FLOW_NODE_DEFINITIONS: FlowNodeDefinition[] = [
  {
    type: "start",
    label: "开始",
    description: "流程发起入口",
    icon: "i-lucide-play",
    tone: "success",
  },
  {
    type: "end",
    label: "结束",
    description: "流程终止节点",
    icon: "i-lucide-flag",
    tone: "neutral",
  },
  {
    type: "task",
    label: "任务",
    description: "需人工处理的事项",
    icon: "i-lucide-clipboard-list",
    tone: "primary",
  },
  {
    type: "approval",
    label: "审批",
    description: "按审批人推进",
    icon: "i-lucide-user-check",
    tone: "primary",
    defaults: { assignee: "" },
  },
  {
    type: "condition",
    label: "条件分支",
    description: "按表达式分流",
    icon: "i-lucide-git-branch",
    tone: "warning",
    defaults: { expression: "" },
  },
  {
    type: "fork",
    label: "并行分支",
    description: "同时激活所有出边",
    icon: "i-lucide-git-fork",
    tone: "info",
  },
  {
    type: "join",
    label: "并行汇聚",
    description: "等待所有入边到达",
    icon: "i-lucide-git-merge",
    tone: "info",
  },
  {
    type: "cc",
    label: "抄送",
    description: "通知相关人员",
    icon: "i-lucide-send",
    tone: "info",
  },
  {
    type: "service",
    label: "服务调用",
    description: "调用接口或自动化",
    icon: "i-lucide-webhook",
    tone: "success",
  },
];

const DEFINITION_MAP = new Map<FlowNodeType, FlowNodeDefinition>(
  FLOW_NODE_DEFINITIONS.map((definition) => [definition.type, definition]),
);

const BUILTIN_TYPES = new Set<string>(FLOW_NODE_DEFINITIONS.map((definition) => definition.type));

const customDefinitions = shallowRef<FlowNodeDefinition[]>([]);

export interface FlowNodeDefinitionQuery {
  /** 仅返回显示在物料面板的节点（过滤 palette: false）。 */
  paletteOnly?: boolean;
}

export function getFlowNodeDefinitions(query: FlowNodeDefinitionQuery = {}): FlowNodeDefinition[] {
  const all = [...FLOW_NODE_DEFINITIONS, ...customDefinitions.value];
  return query.paletteOnly ? all.filter((definition) => definition.palette !== false) : all;
}

export function getFlowNodeDefinition(type: FlowNodeType): FlowNodeDefinition | undefined {
  return DEFINITION_MAP.get(type) ?? customDefinitions.value.find((item) => item.type === type);
}

export function isFlowNodeType(value: unknown): value is FlowNodeType {
  return typeof value === "string" && getFlowNodeDefinition(value) !== undefined;
}

/**
 * 注册自定义流程节点定义。
 *
 * <p>内置类型不可覆盖；同名自定义类型重复注册会替换旧定义。返回注销函数，
 * 便于组件卸载或插件热更新时回收。
 */
export function registerFlowNodeDefinition(definition: FlowNodeDefinition): () => void {
  if (typeof definition.type !== "string" || !definition.type.trim()) {
    throw new Error("自定义节点类型不能为空");
  }
  if (BUILTIN_TYPES.has(definition.type)) {
    throw new Error(`不能覆盖内置节点类型 “${definition.type}”`);
  }
  customDefinitions.value = [
    ...customDefinitions.value.filter((item) => item.type !== definition.type),
    definition,
  ];
  return () => {
    if (!customDefinitions.value.includes(definition)) return;
    customDefinitions.value = customDefinitions.value.filter((item) => item !== definition);
  };
}

/** 注销指定自定义节点类型；不存在时返回 false。 */
export function unregisterFlowNodeDefinition(type: FlowNodeType): boolean {
  const next = customDefinitions.value.filter((item) => item.type !== type);
  if (next.length === customDefinitions.value.length) return false;
  customDefinitions.value = next;
  return true;
}

/** 清空全部自定义节点定义（用于测试隔离或热重载）。 */
export function resetFlowNodeRegistry(): void {
  customDefinitions.value = [];
}

/** 节点是否有输入端口（开始节点没有，可由定义 inputs 覆盖）。 */
export function hasFlowInput(type: FlowNodeType): boolean {
  const definition = getFlowNodeDefinition(type);
  if (definition?.inputs !== undefined) return definition.inputs;
  return type !== "start";
}

/** 节点是否有输出端口（结束节点没有，可由定义 outputs 覆盖）。 */
export function hasFlowOutput(type: FlowNodeType): boolean {
  const definition = getFlowNodeDefinition(type);
  if (definition?.outputs !== undefined) return definition.outputs;
  return type !== "end";
}

export interface FlowNodeToneClasses {
  badge: string;
  accent: string;
}

const TONE_CLASSES: Record<FlowNodeTone, FlowNodeToneClasses> = {
  neutral: { badge: "bg-elevated text-muted ring-default", accent: "bg-muted" },
  primary: { badge: "bg-primary/10 text-primary ring-primary/20", accent: "bg-primary" },
  success: { badge: "bg-success/10 text-success ring-success/20", accent: "bg-success" },
  info: { badge: "bg-info/10 text-info ring-info/20", accent: "bg-info" },
  warning: { badge: "bg-warning/10 text-warning ring-warning/20", accent: "bg-warning" },
  error: { badge: "bg-error/10 text-error ring-error/20", accent: "bg-error" },
};

/** 根据节点定义的 tone 返回徽标与强调条样式类；未注册类型回退 primary。 */
export function flowNodeToneClasses(type: FlowNodeType): FlowNodeToneClasses {
  return TONE_CLASSES[getFlowNodeDefinition(type)?.tone ?? "primary"];
}

/** 审批模式选项：供属性面板复用。 */
export const FLOW_APPROVAL_MODES: Array<{ label: string; value: FlowApprovalMode }> = [
  { label: "或签（一人通过即可）", value: "any" },
  { label: "会签（全部通过）", value: "all" },
  { label: "依次审批", value: "sequential" },
];

export function isFlowApprovalMode(value: unknown): value is FlowApprovalMode {
  return value === "any" || value === "all" || value === "sequential";
}
