import type { FlowEdge, FlowIssue, FlowNode, FlowNodeType, FlowSchemaV1 } from "./types";
import { getFlowNodeDefinition, hasFlowInput, hasFlowOutput, isFlowNodeType } from "./registry";

/** 深拷贝纯 JSON Schema，避免历史栈之间共享引用。 */
export function cloneFlowSchema<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function finite(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/** 从零创建流程 Schema：补齐节点 key、默认标签与合法连线。 */
export function createFlowSchema(input: Partial<FlowSchemaV1> = {}): FlowSchemaV1 {
  const usedNodeKeys = new Set<string>();
  const keyMap = new Map<string, string>();
  const nodes = (input.nodes ?? []).map((raw, index) => {
    const copy = cloneFlowSchema(raw) as Partial<FlowNode>;
    const type = isFlowNodeType(copy.type) ? copy.type : "task";
    let key = typeof copy.key === "string" && copy.key.trim() ? copy.key.trim() : `n${index + 1}`;
    while (usedNodeKeys.has(key)) key = `${key}_${index + 1}`;
    usedNodeKeys.add(key);
    if (typeof copy.key === "string" && !keyMap.has(copy.key)) keyMap.set(copy.key, key);
    return {
      ...copy,
      key,
      type,
      label:
        typeof copy.label === "string" && copy.label.trim()
          ? copy.label.trim()
          : (getFlowNodeDefinition(type)?.label ?? type),
      x: finite(copy.x, 40 + (index % 3) * 240),
      y: finite(copy.y, 60 + Math.floor(index / 3) * 120),
    } as FlowNode;
  });

  const usedEdgeKeys = new Set<string>();
  const usedPairs = new Set<string>();
  const edges: FlowEdge[] = [];
  for (const raw of input.edges ?? []) {
    const copy = cloneFlowSchema(raw) as Partial<FlowEdge>;
    const from = (typeof copy.from === "string" ? (keyMap.get(copy.from) ?? copy.from) : "") || "";
    const to = (typeof copy.to === "string" ? (keyMap.get(copy.to) ?? copy.to) : "") || "";
    if (!usedNodeKeys.has(from) || !usedNodeKeys.has(to) || from === to) continue;
    const pair = `${from}->${to}`;
    if (usedPairs.has(pair)) continue;
    usedPairs.add(pair);
    let key =
      typeof copy.key === "string" && copy.key.trim() ? copy.key.trim() : `e${edges.length + 1}`;
    while (usedEdgeKeys.has(key)) key = `${key}_${edges.length + 1}`;
    usedEdgeKeys.add(key);
    const edge: FlowEdge = { key, from, to };
    if (typeof copy.label === "string" && copy.label) edge.label = copy.label;
    if (typeof copy.condition === "string" && copy.condition) edge.condition = copy.condition;
    edges.push(edge);
  }

  return {
    version: 1,
    id: input.id ?? "flow",
    ...(input.title ? { title: input.title } : {}),
    nodes,
    edges,
  };
}

/** 生成下一个节点 key（n1、n2…）。 */
export function nextNodeKey(schema: Pick<FlowSchemaV1, "nodes">): string {
  let max = 0;
  for (const node of schema.nodes) {
    const matched = /^n(\d+)$/.exec(node.key);
    if (matched) max = Math.max(max, Number(matched[1]));
  }
  return `n${max + 1}`;
}

/** 生成下一个连线 key（e1、e2…）。 */
export function nextEdgeKey(schema: Pick<FlowSchemaV1, "edges">): string {
  let max = 0;
  for (const edge of schema.edges) {
    const matched = /^e(\d+)$/.exec(edge.key);
    if (matched) max = Math.max(max, Number(matched[1]));
  }
  return `e${max + 1}`;
}

/** 新节点的默认落点：按已有节点数量错开，避免完全重叠。 */
export function defaultNodePosition(schema: Pick<FlowSchemaV1, "nodes">): { x: number; y: number } {
  const index = schema.nodes.length;
  return { x: 40 + (index % 3) * 240, y: 60 + Math.floor(index / 3) * 120 };
}

/** 按类型创建节点（不修改 Schema）。 */
export function createFlowNode(
  type: FlowNodeType,
  schema: Pick<FlowSchemaV1, "nodes">,
  position?: { x?: number; y?: number },
): FlowNode | undefined {
  const definition = getFlowNodeDefinition(type);
  if (!definition) return undefined;
  const fallback = defaultNodePosition(schema);
  return {
    key: nextNodeKey(schema),
    type,
    label: definition.label,
    ...cloneFlowSchema(definition.defaults ?? {}),
    x: finite(position?.x, fallback.x),
    y: finite(position?.y, fallback.y),
  };
}

/** 追加节点。 */
export function addFlowNode(schema: FlowSchemaV1, node: FlowNode): FlowSchemaV1 {
  return { ...schema, nodes: [...schema.nodes, node] };
}

/** 局部更新节点（保持 key 不变）。 */
export function updateFlowNode(
  schema: FlowSchemaV1,
  key: string,
  patch: Partial<Omit<FlowNode, "key">>,
): FlowSchemaV1 {
  let changed = false;
  const nodes = schema.nodes.map((node) => {
    if (node.key !== key) return node;
    changed = true;
    return { ...node, ...patch, key: node.key };
  });
  return changed ? { ...schema, nodes } : schema;
}

/** 移动节点到画布坐标；非有限坐标保留原位置，避免把 NaN / Infinity 写进 Schema。 */
export function moveFlowNode(
  schema: FlowSchemaV1,
  key: string,
  x: number,
  y: number,
): FlowSchemaV1 {
  const node = schema.nodes.find((item) => item.key === key);
  if (!node) return schema;
  const nextX = finite(x, node.x);
  const nextY = finite(y, node.y);
  return updateFlowNode(schema, key, {
    x: Number.isFinite(nextX) ? Math.max(0, Math.round(nextX)) : 0,
    y: Number.isFinite(nextY) ? Math.max(0, Math.round(nextY)) : 0,
  });
}

/** 删除节点，并移除与它相连的所有连线。 */
export function removeFlowNode(schema: FlowSchemaV1, key: string): FlowSchemaV1 {
  if (!schema.nodes.some((node) => node.key === key)) return schema;
  return {
    ...schema,
    nodes: schema.nodes.filter((node) => node.key !== key),
    edges: schema.edges.filter((edge) => edge.from !== key && edge.to !== key),
  };
}

/** 复制节点：新 key，位置偏移，插到原节点之后。 */
export function duplicateFlowNode(schema: FlowSchemaV1, key: string): FlowSchemaV1 {
  const index = schema.nodes.findIndex((node) => node.key === key);
  if (index < 0) return schema;
  const source = schema.nodes[index];
  if (!source) return schema;
  const copy: FlowNode = {
    ...cloneFlowSchema(source),
    key: nextNodeKey(schema),
    label: `${source.label} 副本`,
    x: Math.max(0, finite(source.x, 0) + 32),
    y: Math.max(0, finite(source.y, 0) + 32),
  };
  const nodes = [...schema.nodes];
  nodes.splice(index + 1, 0, copy);
  return { ...schema, nodes };
}

/** 是否允许建立一条连线。 */
export function canConnectFlow(schema: FlowSchemaV1, from: string, to: string): boolean {
  if (from === to) return false;
  const source = schema.nodes.find((node) => node.key === from);
  const target = schema.nodes.find((node) => node.key === to);
  if (!source || !target) return false;
  if (!hasFlowOutput(source.type) || !hasFlowInput(target.type)) return false;
  return !schema.edges.some((edge) => edge.from === from && edge.to === to);
}

/** 新建连线；非法连接（自环、重复、开始/结束端口不匹配）返回原 Schema。 */
export function addFlowEdge(
  schema: FlowSchemaV1,
  from: string,
  to: string,
  options: { label?: string; condition?: string } = {},
): FlowSchemaV1 {
  if (!canConnectFlow(schema, from, to)) return schema;
  const edge: FlowEdge = { key: nextEdgeKey(schema), from, to };
  if (options.label) edge.label = options.label;
  if (options.condition) edge.condition = options.condition;
  return { ...schema, edges: [...schema.edges, edge] };
}

/** 更新连线的标签或条件。 */
export function updateFlowEdge(
  schema: FlowSchemaV1,
  key: string,
  patch: Partial<Pick<FlowEdge, "label" | "condition">>,
): FlowSchemaV1 {
  let changed = false;
  const edges = schema.edges.map((edge) => {
    if (edge.key !== key) return edge;
    changed = true;
    return { ...edge, ...patch, key: edge.key };
  });
  return changed ? { ...schema, edges } : schema;
}

/** 删除连线。 */
export function removeFlowEdge(schema: FlowSchemaV1, key: string): FlowSchemaV1 {
  if (!schema.edges.some((edge) => edge.key === key)) return schema;
  return { ...schema, edges: schema.edges.filter((edge) => edge.key !== key) };
}

/** 校验节点、连线与连通性，供设计器实时提示。 */
export function validateFlowSchema(schema: FlowSchemaV1): FlowIssue[] {
  const issues: FlowIssue[] = [];
  const nodeKeys = new Set<string>();
  const seenNodes = new Map<string, number>();

  schema.nodes.forEach((node, index) => {
    const first = seenNodes.get(node.key);
    if (first !== undefined) {
      issues.push({
        code: "duplicate-node",
        path: `nodes[${index}].key`,
        message: `节点 key “${node.key}” 与第 ${first + 1} 个节点重复`,
      });
    } else {
      seenNodes.set(node.key, index);
    }
    nodeKeys.add(node.key);
    if (!node.label.trim()) {
      issues.push({
        code: "empty-label",
        path: `nodes[${index}].label`,
        message: "节点标题不能为空",
      });
    }
  });

  const pairSeen = new Map<string, number>();
  schema.edges.forEach((edge, index) => {
    const base = `edges[${index}]`;
    if (!nodeKeys.has(edge.from)) {
      issues.push({
        code: "unknown-node",
        path: `${base}.from`,
        message: `连线起点 “${edge.from}” 不存在`,
      });
    }
    if (!nodeKeys.has(edge.to)) {
      issues.push({
        code: "unknown-node",
        path: `${base}.to`,
        message: `连线终点 “${edge.to}” 不存在`,
      });
    }
    if (edge.from === edge.to) {
      issues.push({ code: "self-loop", path: base, message: "节点不能连接到自己" });
    }
    const pair = `${edge.from}->${edge.to}`;
    const first = pairSeen.get(pair);
    if (first !== undefined) {
      issues.push({
        code: "duplicate-edge",
        path: base,
        message: `与第 ${first + 1} 条连线重复`,
      });
    } else {
      pairSeen.set(pair, index);
    }
  });

  const starts = schema.nodes.filter((node) => node.type === "start");
  const ends = schema.nodes.filter((node) => node.type === "end");
  if (starts.length === 0) {
    issues.push({ code: "missing-start", path: "nodes", message: "流程缺少开始节点" });
  } else if (starts.length > 1) {
    issues.push({ code: "multiple-start", path: "nodes", message: "流程只能有一个开始节点" });
  }
  if (ends.length === 0) {
    issues.push({ code: "missing-end", path: "nodes", message: "流程缺少结束节点" });
  }

  if (starts.length > 0) {
    const reached = new Set<string>();
    const queue = starts.map((node) => node.key);
    for (const key of queue) reached.add(key);
    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const edge of schema.edges) {
        if (edge.from !== current || edge.from === edge.to) continue;
        if (!nodeKeys.has(edge.to) || reached.has(edge.to)) continue;
        reached.add(edge.to);
        queue.push(edge.to);
      }
    }
    schema.nodes.forEach((node, index) => {
      if (reached.has(node.key)) return;
      issues.push({
        code: "unreachable-node",
        path: `nodes[${index}]`,
        message: `节点 “${node.label}” 从开始节点不可达`,
      });
    });
  }

  return issues;
}
