import { computed, ref } from "vue";
import { autoLayoutFlow } from "../layout";
import {
  addFlowEdge,
  addFlowNode,
  canConnectFlow,
  cloneFlowSchema,
  createFlowNode,
  createFlowSchema,
  duplicateFlowNode,
  moveFlowNode,
  nextNodeKey,
  removeFlowEdge,
  removeFlowNode,
  updateFlowEdge,
  updateFlowNode,
  validateFlowSchema,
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
  const selectedNode = computed<FlowNode | null>(() =>
    selection.value?.kind === "node"
      ? (nodes.value.find((node) => node.key === selection.value?.key) ?? null)
      : null,
  );
  const selectedEdge = computed<FlowEdge | null>(() =>
    selection.value?.kind === "edge"
      ? (edges.value.find((edge) => edge.key === selection.value?.key) ?? null)
      : null,
  );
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

  function selectionExists(next: FlowSchemaV1, current: FlowSelection): boolean {
    if (!current) return false;
    return current.kind === "node"
      ? next.nodes.some((node) => node.key === current.key)
      : next.edges.some((edge) => edge.key === current.key);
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
    if (selection.value && !selectionExists(next, selection.value)) selection.value = null;
    notify();
  }

  function select(next: FlowSelection): void {
    selection.value = next;
  }

  function selectNode(key: string): void {
    selection.value = { kind: "node", key };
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

  /** 拖动节点：默认按节点 key 合并连续位置更新。 */
  function moveNode(key: string, x: number, y: number, tag = `move:${key}`): void {
    const at = now();
    const coalesce = lastEdit?.tag === tag && at - lastEdit.at <= editWindowMs;
    lastEdit = { tag, at };
    setSchema(moveFlowNode(schema.value, key, x, y), true, coalesce);
  }

  function removeSelection(): void {
    const current = selection.value;
    if (!current) return;
    breakEdit();
    setSchema(
      current.kind === "node"
        ? removeFlowNode(schema.value, current.key)
        : removeFlowEdge(schema.value, current.key),
    );
    selection.value = null;
  }

  function duplicateSelection(): void {
    const node = selectedNode.value;
    if (!node) return;
    breakEdit();
    const key = nextNodeKey(schema.value);
    setSchema(duplicateFlowNode(schema.value, node.key));
    selection.value = { kind: "node", key };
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

  /** 用方向键微调节点位置；每次按键单独记一步历史。 */
  function nudgeSelection(dx: number, dy: number): void {
    const node = selectedNode.value;
    if (!node) return;
    moveNode(node.key, node.x + dx, node.y + dy, `nudge:${node.key}`);
    breakEdit();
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
    if (selection.value && !selectionExists(previous, selection.value)) selection.value = null;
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
    if (selection.value && !selectionExists(next, selection.value)) selection.value = null;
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
    selectedEdge,
    issues,
    canUndo,
    canRedo,
    select,
    selectNode,
    selectEdge,
    clearSelection,
    addNode,
    updateNode,
    moveNode,
    removeSelection,
    duplicateSelection,
    connect,
    updateEdge,
    removeEdge,
    nudgeSelection,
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
