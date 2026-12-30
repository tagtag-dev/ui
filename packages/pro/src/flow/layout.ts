import type { FlowNode, FlowSchemaV1 } from "./types";

/** 画布节点尺寸（与 FlowCanvas 的卡片保持一致）。 */
export const FLOW_NODE_WIDTH = 184;
export const FLOW_NODE_HEIGHT = 76;

export interface AutoLayoutOptions {
  originX?: number;
  originY?: number;
  gapX?: number;
  gapY?: number;
}

/** 连线与节点边框之间保留的留白，避免线条与卡片贴在一起。 */
export const FLOW_EDGE_GAP = 6;

/** 生成节点之间带箭头的三次贝塞尔路径。 */
export function flowEdgePath(
  from: Pick<FlowNode, "x" | "y">,
  to: Pick<FlowNode, "x" | "y">,
): string {
  const x1 = finiteCoord(from.x) + FLOW_NODE_WIDTH + FLOW_EDGE_GAP;
  const y1 = finiteCoord(from.y) + FLOW_NODE_HEIGHT / 2;
  const x2 = finiteCoord(to.x) - FLOW_EDGE_GAP;
  const y2 = finiteCoord(to.y) + FLOW_NODE_HEIGHT / 2;
  const delta = Math.max(36, Math.abs(x2 - x1) * 0.5);
  return `M ${x1} ${y1} C ${x1 + delta} ${y1}, ${x2 - delta} ${y2}, ${x2} ${y2}`;
}

/** 连线的标签位置（水平方向取两端中点）。 */
export function flowEdgeLabelPoint(
  from: Pick<FlowNode, "x" | "y">,
  to: Pick<FlowNode, "x" | "y">,
): { x: number; y: number } {
  return {
    x: (finiteCoord(from.x) + FLOW_NODE_WIDTH + finiteCoord(to.x)) / 2,
    y: (finiteCoord(from.y) + finiteCoord(to.y) + FLOW_NODE_HEIGHT) / 2,
  };
}

function finiteCoord(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

/**
 * 按可达层级自动布局：开始节点在左，后继依次向右展开。
 *
 * <p>存在环时，未参与拓扑排序的节点会落在最右侧，避免覆盖已有层级。
 */
export function autoLayoutFlow(
  schema: FlowSchemaV1,
  options: AutoLayoutOptions = {},
): FlowSchemaV1 {
  if (schema.nodes.length === 0) return schema;
  const finiteOr = (value: number | undefined, fallback: number): number =>
    Number.isFinite(value) ? (value as number) : fallback;
  const originX = finiteOr(options.originX, 40);
  const originY = finiteOr(options.originY, 60);
  const gapX = finiteOr(options.gapX, 260);
  const gapY = finiteOr(options.gapY, 120);

  const nodes = schema.nodes;
  const known = new Set(nodes.map((node) => node.key));
  const order = new Map(nodes.map((node, index) => [node.key, index]));
  const outgoing = new Map<string, string[]>();
  const indegree = new Map<string, number>();
  for (const node of nodes) {
    outgoing.set(node.key, []);
    indegree.set(node.key, 0);
  }
  for (const edge of schema.edges) {
    if (!known.has(edge.from) || !known.has(edge.to) || edge.from === edge.to) continue;
    outgoing.get(edge.from)!.push(edge.to);
    indegree.set(edge.to, indegree.get(edge.to)! + 1);
  }

  const layer = new Map<string, number>();
  const starts = nodes.filter((node) => node.type === "start").map((node) => node.key);
  const roots = starts.length
    ? starts
    : nodes.filter((node) => indegree.get(node.key) === 0).map((node) => node.key);
  const queue = [...(roots.length ? roots : [nodes[0]!.key])];
  for (const key of queue) layer.set(key, 0);

  while (queue.length > 0) {
    const key = queue.shift()!;
    for (const next of outgoing.get(key)!) {
      const depth = layer.get(key)! + 1;
      if ((layer.get(next) ?? -1) < depth) layer.set(next, depth);
      const remaining = indegree.get(next)! - 1;
      indegree.set(next, remaining);
      if (remaining === 0) queue.push(next);
    }
  }

  const maxLayer = Math.max(0, ...layer.values());
  for (const node of nodes) {
    if (!layer.has(node.key)) layer.set(node.key, maxLayer + 1);
  }

  const grouped = new Map<number, FlowNode[]>();
  for (const node of nodes) {
    const depth = layer.get(node.key)!;
    const list = grouped.get(depth) ?? [];
    list.push(node);
    grouped.set(depth, list);
  }

  const positioned = new Map<string, Pick<FlowNode, "x" | "y">>();
  for (const [depth, list] of grouped) {
    list.sort((a, b) => order.get(a.key)! - order.get(b.key)!);
    list.forEach((node, index) => {
      positioned.set(node.key, {
        x: originX + depth * gapX,
        y: originY + index * gapY,
      });
    });
  }

  return {
    ...schema,
    nodes: nodes.map((node) => ({ ...node, ...positioned.get(node.key) })),
  };
}
