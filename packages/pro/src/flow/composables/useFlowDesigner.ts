import { computed, ref } from "vue";
import { autoLayoutFlow } from "../layout";
import {
  addFlowEdge,
  addFlowNode,
  alignFlowNodes,
  canConnectFlow,
  cloneFlowSchema,
  createFlowNode,
  createFlowSchema,
  distributeFlowNodes,
  duplicateFlowNode,
  duplicateFlowNodes,
  moveFlowNode,
  moveFlowNodes,
  nextNodeKey,
  removeFlowEdge,
  removeFlowNode,
  removeFlowNodes,
  reconnectFlowEdge,
  updateFlowEdge,
  updateFlowNode,
  validateFlowSchema,
  type FlowAlignMode,
  type FlowDistributeAxis,
} from "../operations";
import {
  serializeFlowSchema,
  serializeFlowSchemaToString,
  parseFlowSchema,
  type SerializedFlowSchema,
} from "../serialize";
import type {
  FlowEdge,
  FlowIssue,
  FlowNode,
  FlowNodeType,
  FlowSchemaV1,
  FlowSelection,
} from "../types";

export interface UseFlowDesignerOptions {
  schema?: Partial<FlowSchemaV1>;
  historyLimit?: number;
  /** 连续编辑合并为一步撤销的时间窗口，默认 700ms。 */
  editWindowMs?: number;
  /** 可注入时钟，便于测试历史合并。 */
  now?: () => number;
  onChange?: (schema: FlowSchemaV1) => void;
}

/** 流程设计器状态与纯操作入口（不依赖 DOM，可独立测试）。 */
export function useFlowDesigner(options: UseFlowDesignerOptions = {}) {
  const historyLimit = Number.isFinite(options.historyLimit)
    ? Math.max(1, Math.floor(options.historyLimit as number))
    : 50;
  const editWindowMs =
    Number.isFinite(options.editWindowMs) && (options.editWindowMs as number) >= 0
      ? (options.editWindowMs as number)
      : 700;
  const now = options.now ?? Date.now;

  const schema = ref<FlowSchemaV1>(createFlowSchema(options.schema));
  const selection = ref<FlowSelection>(null);
  const past = ref<FlowSchemaV1[]>([]);
  const future = ref<FlowSchemaV1[]>([]);
  let lastEdit: { tag: string; at: number } | null = null;

  const nodes = computed(() => schema.value.nodes);
  const edges = computed(() => schema.value.edges);
  const selectedNode = computed<FlowNode | null>(() => {
    const current = selection.value;
    return current?.kind === "node"
      ? (nodes.value.find((node) => node.key === current.key) ?? null)
      : null;
  });
  const selectedNodes = computed<FlowNode[]>(() => {
    const current = selection.value;
    if (!current) return [];
    if (current.kind === "node") {
      return nodes.value.filter((node) => node.key === current.key);
    }
    if (current.kind === "nodes") {
      return current.keys.flatMap((key) => {
        const node = nodes.value.find((item) => item.key === key);
        return node ? [node] : [];
      });
    }
    return [];
  });
  const selectedEdge = computed<FlowEdge | null>(() => {
    const current = selection.value;
    return current?.kind === "edge"
      ? (edges.value.find((edge) => edge.key === current.key) ?? null)
      : null;
  });
  const issues = computed<FlowIssue[]>(() => validateFlowSchema(schema.value));
  const canUndo = computed(() => past.value.length > 0);
  const canRedo = computed(() => future.value.length > 0);

  function notify(): void {
    options.onChange?.(schema.value);
  }

  /** 结束当前编辑批次，下一次编辑会单独记一步历史。 */
  function breakEdit(): void {
    lastEdit = null;
  }

  function reconcileSelection(next: FlowSchemaV1, current: FlowSelection): FlowSelection {
    if (!current) return null;
    if (current.kind === "edge") {
      return next.edges.some((edge) => edge.key === current.key) ? current : null;
    }
    const keys = current.kind === "node" ? [current.key] : current.keys;
    const existing = keys.filter((key) => next.nodes.some((node) => node.key === key));
    if (existing.length === 0) return null;
    if (existing.length === 1) return { kind: "node", key: existing[0]! };
    return { kind: "nodes", keys: existing };
  }

  function setSchema(next: FlowSchemaV1, record = true, coalesce = false): void {
    if (next === schema.value) return;
    if (record) {
      if (!coalesce || past.value.length === 0) {
        past.value = [...past.value, cloneFlowSchema(schema.value)].slice(-historyLimit);
      }
      future.value = [];
    }
    schema.value = next;
    if (selection.value) selection.value = reconcileSelection(next, selection.value);
    notify();
  }

  function select(next: FlowSelection): void {
    selection.value = next;
  }

  function selectNode(key: string): void {
    selection.value = { kind: "node", key };
  }

  function selectNodes(keys: string[]): void {
    const unique = [...new Set(keys.filter((key) => nodes.value.some((node) => node.key === key)))];
    if (unique.length === 0) selection.value = null;
    else if (unique.length === 1) selection.value = { kind: "node", key: unique[0]! };
    else selection.value = { kind: "nodes", keys: unique };
  }

  function toggleNodeSelection(key: string): void {
    const current = selectedNodes.value.map((node) => node.key);
    if (current.includes(key)) {
      selectNodes(current.filter((item) => item !== key));
    } else {
      selectNodes([...current, key]);
    }
  }

  function selectEdge(key: string): void {
    selection.value = { kind: "edge", key };
  }

  function clearSelection(): void {
    selection.value = null;
  }

  function addNode(
    type: FlowNodeType,
    position?: { x?: number; y?: number },
  ): FlowNode | undefined {
    const node = createFlowNode(type, schema.value, position);
    if (!node) return undefined;
    breakEdit();
    setSchema(addFlowNode(schema.value, node));
    selection.value = { kind: "node", key: node.key };
    return node;
  }

  /** 局部更新节点；同一 `tag` 在时间窗口内的连续修改合并为一步撤销。 */
  function updateNode(
    key: string,
    patch: Partial<Omit<FlowNode, "key">>,
    tag: string | null = key,
  ): void {
    const at = now();
    const coalesce = tag !== null && lastEdit?.tag === tag && at - lastEdit.at <= editWindowMs;
    lastEdit = tag === null ? null : { tag, at };
    setSchema(updateFlowNode(schema.value, key, patch), true, coalesce);
  }

  /** 拖动节点：默认按节点 key 合并连续位置更新；多选时带动其它选中节点。 */
  function moveNode(key: string, x: number, y: number, tag = `move:${key}`): void {
    const at = now();
    const coalesce = lastEdit?.tag === tag && at - lastEdit.at <= editWindowMs;
    lastEdit = { tag, at };
    const current = nodes.value.find((node) => node.key === key);
    const multi =
      current && selection.value?.kind === "nodes" && selection.value.keys.includes(key);
    if (current && multi) {
      const dx = x - current.x;
      const dy = y - current.y;
      const positions: Record<string, { x: number; y: number }> = {};
      for (const node of selectedNodes.value) {
        positions[node.key] = { x: node.x + dx, y: node.y + dy };
      }
      setSchema(moveFlowNodes(schema.value, positions), true, coalesce);
      return;
    }
    setSchema(moveFlowNode(schema.value, key, x, y), true, coalesce);
  }

  /** 批量移动（画布拖动多选时一次写入全部坐标，合并为一步撤销）。 */
  function moveNodes(
    positions: Record<string, { x?: number; y?: number }>,
    tag = `move:${Object.keys(positions).sort().join(",")}`,
  ): void {
    const at = now();
    const coalesce = lastEdit?.tag === tag && at - lastEdit.at <= editWindowMs;
    lastEdit = { tag, at };
    setSchema(moveFlowNodes(schema.value, positions), true, coalesce);
  }

  function removeSelection(): void {
    const current = selection.value;
    if (!current) return;
    breakEdit();
    if (current.kind === "node") {
      setSchema(removeFlowNode(schema.value, current.key));
    } else if (current.kind === "nodes") {
      setSchema(removeFlowNodes(schema.value, current.keys));
    } else {
      setSchema(removeFlowEdge(schema.value, current.key));
    }
    selection.value = null;
  }

  function duplicateSelection(): void {
    const nodesToCopy = selectedNodes.value;
    if (nodesToCopy.length === 0) return;
    breakEdit();
    const before = new Set(nodes.value.map((node) => node.key));
    if (nodesToCopy.length === 1) {
      const source = nodesToCopy[0]!;
      const key = nextNodeKey(schema.value);
      setSchema(duplicateFlowNode(schema.value, source.key));
      selection.value = { kind: "node", key };
      return;
    }
    const next = duplicateFlowNodes(
      schema.value,
      nodesToCopy.map((node) => node.key),
    );
    setSchema(next);
    const created = next.nodes.map((node) => node.key).filter((key) => !before.has(key));
    selection.value =
      created.length === 1 ? { kind: "node", key: created[0]! } : { kind: "nodes", keys: created };
  }

  function connect(from: string, to: string): boolean {
    if (!canConnectFlow(schema.value, from, to)) return false;
    breakEdit();
    const next = addFlowEdge(schema.value, from, to);
    if (next === schema.value) return false;
    setSchema(next);
    const created = next.edges[next.edges.length - 1];
    if (created) selection.value = { kind: "edge", key: created.key };
    return true;
  }

  function updateEdge(
    key: string,
    patch: Partial<Pick<FlowEdge, "label" | "condition">>,
    tag: string | null = `edge:${key}`,
  ): void {
    const at = now();
    const coalesce = tag !== null && lastEdit?.tag === tag && at - lastEdit.at <= editWindowMs;
    lastEdit = tag === null ? null : { tag, at };
    setSchema(updateFlowEdge(schema.value, key, patch), true, coalesce);
  }

  function removeEdge(key: string): void {
    breakEdit();
    setSchema(removeFlowEdge(schema.value, key));
    if (selection.value?.kind === "edge" && selection.value.key === key) selection.value = null;
  }

  /** 重连连线起点 / 终点；非法改动返回 false 且不产生历史记录。 */
  function reconnectEdge(key: string, patch: { from?: string; to?: string }): boolean {
    const next = reconnectFlowEdge(schema.value, key, patch);
    if (next === schema.value) return false;
    breakEdit();
    setSchema(next);
    selection.value = { kind: "edge", key };
    return true;
  }

  /** 用方向键微调节点位置；每次按键单独记一步历史，多选时一起移动。 */
  function nudgeSelection(dx: number, dy: number): void {
    const selected = selectedNodes.value;
    if (selected.length === 0) return;
    if (selected.length === 1) {
      const node = selected[0]!;
      moveNode(node.key, node.x + dx, node.y + dy, `nudge:${node.key}`);
    } else {
      moveNodes(
        Object.fromEntries(selected.map((node) => [node.key, { x: node.x + dx, y: node.y + dy }])),
        "nudge",
      );
    }
    breakEdit();
  }

  function alignSelection(mode: FlowAlignMode): void {
    const keys = selectedNodes.value.map((node) => node.key);
    if (keys.length < 2) return;
    breakEdit();
    setSchema(alignFlowNodes(schema.value, keys, mode));
  }

  function distributeSelection(axis: FlowDistributeAxis): void {
    const keys = selectedNodes.value.map((node) => node.key);
    if (keys.length < 3) return;
    breakEdit();
    setSchema(distributeFlowNodes(schema.value, keys, axis));
  }

  function setTitle(title: string): void {
    if ((schema.value.title ?? "") === title) return;
    breakEdit();
    setSchema({ ...schema.value, title: title || undefined });
  }

  function replaceSchema(next: Partial<FlowSchemaV1>, record = true): void {
    breakEdit();
    if (!record) {
      past.value = [];
      future.value = [];
    }
    selection.value = null;
    setSchema(createFlowSchema(next), record);
  }

  function autoLayout(): void {
    breakEdit();
    setSchema(autoLayoutFlow(schema.value));
  }

  function undo(): void {
    const previous = past.value[past.value.length - 1];
    if (!previous) return;
    breakEdit();
    const current = cloneFlowSchema(schema.value);
    past.value = past.value.slice(0, -1);
    future.value = [current, ...future.value];
    schema.value = previous;
    if (selection.value) selection.value = reconcileSelection(previous, selection.value);
    notify();
  }

  function redo(): void {
    const next = future.value[0];
    if (!next) return;
    breakEdit();
    const current = cloneFlowSchema(schema.value);
    future.value = future.value.slice(1);
    past.value = [...past.value, current].slice(-historyLimit);
    schema.value = next;
    if (selection.value) selection.value = reconcileSelection(next, selection.value);
    notify();
  }

  function exportSchema(): SerializedFlowSchema {
    return serializeFlowSchema(schema.value);
  }

  function exportJSON(space = 2): string {
    return serializeFlowSchemaToString(schema.value, space);
  }

  function importSchema(input: unknown): FlowSchemaV1 {
    const parsed = parseFlowSchema(input);
    breakEdit();
    selection.value = null;
    setSchema(parsed);
    return parsed;
  }

  return {
    schema,
    nodes,
    edges,
    selection,
    selectedNode,
    selectedNodes,
    selectedEdge,
    issues,
    canUndo,
    canRedo,
    select,
    selectNode,
    selectNodes,
    toggleNodeSelection,
    selectEdge,
    clearSelection,
    addNode,
    updateNode,
    moveNode,
    moveNodes,
    removeSelection,
    duplicateSelection,
    connect,
    updateEdge,
    removeEdge,
    reconnectEdge,
    nudgeSelection,
    alignSelection,
    distributeSelection,
    setTitle,
    replaceSchema,
    autoLayout,
    undo,
    redo,
    breakEdit,
    exportSchema,
    exportJSON,
    importSchema,
  };
}

export type UseFlowDesignerReturn = ReturnType<typeof useFlowDesigner>;
