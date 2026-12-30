<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch, useTemplateRef } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import {
  FLOW_EDGE_GAP,
  FLOW_NODE_HEIGHT,
  FLOW_NODE_WIDTH,
  flowEdgeLabelPoint,
  flowEdgePath,
} from "../layout";
import {
  flowNodeToneClasses,
  getFlowNodeDefinition,
  hasFlowInput,
  hasFlowOutput,
} from "../registry";
import { flowConnectBlockReason } from "../operations";
import {
  FLOW_DEFAULT_VIEWPORT,
  FLOW_GRID_SIZE,
  FLOW_SNAP_THRESHOLD,
  FLOW_TOUCH_TAP_THRESHOLD,
  clampFlowZoom,
  computeFlowSnap,
  fitFlowViewport,
  flowRectsIntersect,
  flowTouchCenter,
  flowTouchDistance,
  isFlowTap,
  pinchFlowViewport,
  screenToFlowPoint,
  snapFlowPoint,
  zoomFlowViewport,
  type FlowGuide,
  type FlowPoint,
  type FlowViewport,
} from "../viewport";
import type {
  FlowEdge,
  FlowNode,
  FlowNodeType,
  FlowRuntimeOverlay,
  FlowSchemaV1,
  FlowSelection,
} from "../types";

const {
  runtime,
  readonly = false,
  snapToGrid = true,
  height = "560px",
  schema,
  selection,
} = defineProps<{
  schema: FlowSchemaV1;
  selection: FlowSelection;
  runtime?: FlowRuntimeOverlay;
  /** 只读进度图模式：禁用编辑交互，仅保留缩放 / 平移 / 适应画布。 */
  readonly?: boolean;
  /** 拖拽时是否吸附 8px 网格，默认开启。 */
  snapToGrid?: boolean;
  /** 画布视口高度，支持任意 CSS 长度。 */
  height?: string;
}>();

const emit = defineEmits<{
  "select-node": [key: string];
  "select-nodes": [keys: string[]];
  "toggle-node": [key: string];
  "select-edge": [key: string];
  clear: [];
  "move-node": [key: string, x: number, y: number];
  "move-nodes": [positions: Record<string, { x: number; y: number }>];
  "move-end": [];
  connect: [from: string, to: string];
  "add-node": [type: FlowNodeType, x: number, y: number];
  "view-change": [view: FlowViewport];
}>();

const viewport = useTemplateRef<HTMLElement | null>("viewport");
const connectingFrom = ref<string | null>(null);
const connectMessage = ref("");
const cursor = ref<FlowPoint | null>(null);
const view = ref<FlowViewport>({ ...FLOW_DEFAULT_VIEWPORT });
const guides = ref<FlowGuide[]>([]);
const spaceDown = ref(false);
const canvasUid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const arrowId = `tag-flow-arrow-${canvasUid}`;
const arrowActiveId = `tag-flow-arrow-active-${canvasUid}`;
const arrowDoneId = `tag-flow-arrow-done-${canvasUid}`;

const drag = ref<{
  pointerId: number;
  key: string;
  startX: number;
  startY: number;
  origins: Record<string, FlowPoint>;
} | null>(null);

const panState = ref<{
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  touch: boolean;
  moved: boolean;
  clearOnTap: boolean;
} | null>(null);

const marquee = ref<{
  pointerId: number;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  additive: boolean;
} | null>(null);

const touchPoints = new Map<number, FlowPoint>();
let touchWindowBound = false;
let pinch: {
  pointerA: number;
  pointerB: number;
  startView: FlowViewport;
  startDistance: number;
  startCenter: FlowPoint;
} | null = null;

const marqueeRect = computed(() => {
  const box = marquee.value;
  if (!box) return null;
  const left = Math.min(box.startX, box.currentX);
  const top = Math.min(box.startY, box.currentY);
  return {
    left,
    top,
    width: Math.abs(box.currentX - box.startX),
    height: Math.abs(box.currentY - box.startY),
  };
});

function finiteCoord(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

const planeSize = computed(() => {
  let maxX = 0;
  let maxY = 0;
  for (const node of schema.nodes) {
    maxX = Math.max(maxX, finiteCoord(node.x) + FLOW_NODE_WIDTH);
    maxY = Math.max(maxY, finiteCoord(node.y) + FLOW_NODE_HEIGHT);
  }
  return { width: Math.max(900, maxX + 160), height: Math.max(520, maxY + 140) };
});

const planeStyle = computed(() => ({
  width: `${planeSize.value.width}px`,
  height: `${planeSize.value.height}px`,
  transform: `translate(${view.value.panX}px, ${view.value.panY}px) scale(${view.value.zoom})`,
  transformOrigin: "0 0",
  backgroundImage: "radial-gradient(circle, var(--ui-border-accented) 0.75px, transparent 0.75px)",
  backgroundSize: `${22 * view.value.zoom}px ${22 * view.value.zoom}px`,
  backgroundPosition: `${view.value.panX}px ${view.value.panY}px`,
}));

const zoomLabel = computed(() => `${Math.round(view.value.zoom * 100)}%`);

const renderedEdges = computed(() =>
  schema.edges.flatMap((edge) => {
    const from = nodeByKey(edge.from);
    const to = nodeByKey(edge.to);
    if (!from || !to) return [];
    const label = flowEdgeLabelPoint(from, to);
    const text = edge.label || edge.condition || "";
    const labelWidth = Math.min(180, Math.max(38, text.length * 12 + 18));
    return [
      {
        edge,
        path: flowEdgePath(from, to),
        text,
        labelX: label.x,
        labelY: label.y,
        labelWidth,
      },
    ];
  }),
);

const connectPreview = computed(() => {
  const from = connectingFrom.value ? nodeByKey(connectingFrom.value) : null;
  if (!from || !cursor.value) return "";
  const x1 = finiteCoord(from.x) + FLOW_NODE_WIDTH + FLOW_EDGE_GAP;
  const y1 = finiteCoord(from.y) + FLOW_NODE_HEIGHT / 2;
  const x2 = finiteCoord(cursor.value.x) - FLOW_EDGE_GAP;
  const y2 = finiteCoord(cursor.value.y);
  const delta = Math.max(30, Math.abs(x2 - x1) / 2);
  return `M ${x1} ${y1} C ${x1 + delta} ${y1}, ${x2 - delta} ${y2}, ${x2} ${y2}`;
});

function nodeByKey(key: string): FlowNode | null {
  return schema.nodes.find((node) => node.key === key) ?? null;
}

function definition(type: FlowNodeType) {
  return getFlowNodeDefinition(type);
}

function selectionNodeKeys(): string[] {
  const current = selection;
  if (!current) return [];
  if (current.kind === "node") return [current.key];
  if (current.kind === "nodes") return current.keys;
  return [];
}

function isNodeSelected(node: FlowNode): boolean {
  return selectionNodeKeys().includes(node.key);
}

function isEdgeSelected(key: string): boolean {
  return selection?.kind === "edge" && selection.key === key;
}

type NodeRuntimeState = "active" | "completed" | "issue" | "idle";

function nodeRuntimeState(node: FlowNode): NodeRuntimeState {
  const overlay = runtime;
  if (!overlay) return "idle";
  if (overlay.issueKeys?.includes(node.key)) return "issue";
  if (overlay.activeKey === node.key || overlay.activeKeys?.includes(node.key)) return "active";
  if (overlay.completedKeys?.includes(node.key)) return "completed";
  return "idle";
}

type ConnectState = "idle" | "source" | "valid" | "invalid";

function connectionState(node: FlowNode): ConnectState {
  const from = connectingFrom.value;
  if (!from) return "idle";
  if (from === node.key) return "source";
  if (!hasFlowInput(node.type)) return "invalid";
  return flowConnectBlockReason(schema, from, node.key) ? "invalid" : "valid";
}

function connectStateClass(node: FlowNode): string {
  switch (connectionState(node)) {
    case "source":
      return "border-primary ring-2 ring-primary/40 shadow-card";
    case "valid":
      return "border-primary ring-2 ring-primary/25 shadow-card";
    case "invalid":
      return "opacity-40";
    default:
      return "";
  }
}

function nodeClass(node: FlowNode): string {
  switch (nodeRuntimeState(node)) {
    case "issue":
      return "border-error/70 ring-2 ring-error/20";
    case "active":
      return "border-primary ring-2 ring-primary/30 shadow-card";
    case "completed":
      return "border-success/50 ring-1 ring-success/15";
    default:
      return isNodeSelected(node)
        ? "border-primary ring-2 ring-primary/25 shadow-card"
        : "border-default hover:border-primary/40 hover:shadow-card";
  }
}

function stateIcon(state: NodeRuntimeState): string {
  if (state === "active") return "i-lucide-play";
  if (state === "completed") return "i-lucide-check";
  return "i-lucide-triangle-alert";
}

function stateTone(state: NodeRuntimeState): string {
  if (state === "active") return "text-primary";
  if (state === "completed") return "text-success";
  return "text-error";
}

function edgeWalked(edge: FlowEdge): boolean {
  const overlay = runtime;
  if (!overlay) return false;
  return (
    (overlay.completedKeys?.includes(edge.from) ?? false) &&
    ((overlay.completedKeys?.includes(edge.to) ?? false) || overlay.activeKey === edge.to)
  );
}

function edgeClass(edge: FlowEdge): string {
  if (isEdgeSelected(edge.key)) return "text-primary";
  return edgeWalked(edge) ? "text-success" : "text-dimmed";
}

function edgeMarker(edge: FlowEdge): string {
  if (isEdgeSelected(edge.key)) return `url(#${arrowActiveId})`;
  return edgeWalked(edge) ? `url(#${arrowDoneId})` : `url(#${arrowId})`;
}

function setView(next: FlowViewport): void {
  view.value = next;
  emit("view-change", next);
}

function viewportSize(): { width: number; height: number } {
  const rect = viewport.value?.getBoundingClientRect();
  return { width: rect?.width ?? 0, height: rect?.height ?? 0 };
}

function toViewportPoint(event: MouseEvent | PointerEvent | WheelEvent): FlowPoint {
  const rect = viewport.value?.getBoundingClientRect();
  if (!rect) return { x: 0, y: 0 };
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

function toPlane(event: MouseEvent | PointerEvent | WheelEvent): FlowPoint | null {
  if (!viewport.value) return null;
  const point = screenToFlowPoint(toViewportPoint(event), view.value);
  return { x: point.x, y: point.y };
}

function zoomBy(factor: number, anchor?: FlowPoint): void {
  const size = viewportSize();
  const center = anchor ?? { x: size.width / 2, y: size.height / 2 };
  setView(zoomFlowViewport(view.value, view.value.zoom * factor, center));
}

function zoomIn(): void {
  zoomBy(1.2);
}

function zoomOut(): void {
  zoomBy(1 / 1.2);
}

function resetView(): void {
  setView({ ...FLOW_DEFAULT_VIEWPORT });
}

function fitView(): void {
  const size = viewportSize();
  setView(fitFlowViewport(schema, size.width, size.height));
}

function focusNode(key: string, zoom?: number): void {
  const node = nodeByKey(key);
  const el = viewport.value;
  if (!node || !el) return;
  const size = viewportSize();
  const nextZoom = zoom === undefined ? view.value.zoom : clampFlowZoom(zoom);
  setView({
    zoom: nextZoom,
    panX: size.width / 2 - (finiteCoord(node.x) + FLOW_NODE_WIDTH / 2) * nextZoom,
    panY: size.height / 2 - (finiteCoord(node.y) + FLOW_NODE_HEIGHT / 2) * nextZoom,
  });
}

function onWheel(event: WheelEvent): void {
  if (!(event.ctrlKey || event.metaKey)) return;
  event.preventDefault();
  const factor = event.deltaY < 0 ? 1.1 : 1 / 1.1;
  zoomBy(factor, toViewportPoint(event));
}

function onPlanePointerMove(event: PointerEvent): void {
  if (!connectingFrom.value) return;
  cursor.value = toPlane(event);
}

function beginPan(
  pointerId: number,
  startX: number,
  startY: number,
  options: { touch?: boolean; clearOnTap?: boolean } = {},
): void {
  panState.value = {
    pointerId,
    startX,
    startY,
    originX: view.value.panX,
    originY: view.value.panY,
    touch: options.touch ?? false,
    moved: false,
    clearOnTap: options.clearOnTap ?? false,
  };
  window.addEventListener("pointermove", onPanMove);
  window.addEventListener("pointerup", endPan);
  window.addEventListener("pointercancel", endPan);
}

function startPan(event: PointerEvent, clearOnTap = false): void {
  const point = toViewportPoint(event);
  beginPan(event.pointerId, point.x, point.y, {
    touch: event.pointerType === "touch",
    clearOnTap,
  });
}

function onPanMove(event: PointerEvent): void {
  const state = panState.value;
  if (!state || event.pointerId !== state.pointerId) return;
  const point = toViewportPoint(event);
  const dx = point.x - state.startX;
  const dy = point.y - state.startY;
  if (
    !state.moved &&
    !isFlowTap({ x: state.startX, y: state.startY }, point, FLOW_TOUCH_TAP_THRESHOLD)
  ) {
    state.moved = true;
  }
  setView({
    ...view.value,
    panX: state.originX + dx,
    panY: state.originY + dy,
  });
}

function endPan(event?: PointerEvent): void {
  const state = panState.value;
  if (!state) return;
  if (event && event.pointerId !== state.pointerId) return;
  panState.value = null;
  window.removeEventListener("pointermove", onPanMove);
  window.removeEventListener("pointerup", endPan);
  window.removeEventListener("pointercancel", endPan);
  if (event?.type === "pointerup" && state.touch && state.clearOnTap && !state.moved && !readonly) {
    emit("clear");
  }
}

function startPinch(): void {
  const entries = [...touchPoints.entries()];
  if (entries.length < 2) return;
  const [first, second] = entries as [
    [number, FlowPoint],
    [number, FlowPoint],
    ...Array<[number, FlowPoint]>,
  ];
  endDrag();
  endPan();
  pinch = {
    pointerA: first[0],
    pointerB: second[0],
    startView: { ...view.value },
    startDistance: flowTouchDistance(first[1], second[1]),
    startCenter: flowTouchCenter(first[1], second[1]),
  };
}

function onTouchPointerDown(event: PointerEvent): void {
  if (event.pointerType !== "touch") return;
  touchPoints.set(event.pointerId, toViewportPoint(event));
  if (touchPoints.size === 1) {
    if (!touchWindowBound) {
      touchWindowBound = true;
      window.addEventListener("pointermove", onTouchMove);
      window.addEventListener("pointerup", onTouchEnd);
      window.addEventListener("pointercancel", onTouchEnd);
    }
  } else if (touchPoints.size === 2) {
    startPinch();
  }
}

function onTouchMove(event: PointerEvent): void {
  if (!touchPoints.has(event.pointerId)) return;
  touchPoints.set(event.pointerId, toViewportPoint(event));
  if (!pinch) return;
  const a = touchPoints.get(pinch.pointerA);
  const b = touchPoints.get(pinch.pointerB);
  if (!a || !b) return;
  setView(
    pinchFlowViewport({
      startView: pinch.startView,
      startDistance: pinch.startDistance,
      startCenter: pinch.startCenter,
      currentDistance: flowTouchDistance(a, b),
      currentCenter: flowTouchCenter(a, b),
    }),
  );
}

function onTouchEnd(event: PointerEvent): void {
  if (!touchPoints.delete(event.pointerId)) return;
  const wasPinching = pinch !== null;
  if (touchPoints.size < 2) pinch = null;
  if (wasPinching && touchPoints.size === 1) {
    const [[pointerId, point]] = [...touchPoints.entries()] as [[number, FlowPoint]];
    beginPan(pointerId, point.x, point.y, { touch: true });
  }
  if (touchPoints.size === 0 && touchWindowBound) {
    touchWindowBound = false;
    window.removeEventListener("pointermove", onTouchMove);
    window.removeEventListener("pointerup", onTouchEnd);
    window.removeEventListener("pointercancel", onTouchEnd);
  }
}

function startMarquee(event: PointerEvent): void {
  const point = toViewportPoint(event);
  marquee.value = {
    pointerId: event.pointerId,
    startX: point.x,
    startY: point.y,
    currentX: point.x,
    currentY: point.y,
    additive: event.shiftKey || event.metaKey || event.ctrlKey,
  };
  window.addEventListener("pointermove", onMarqueeMove);
  window.addEventListener("pointerup", endMarquee);
  window.addEventListener("pointercancel", endMarquee);
}

function onMarqueeMove(event: PointerEvent): void {
  const state = marquee.value;
  if (!state || event.pointerId !== state.pointerId) return;
  const point = toViewportPoint(event);
  state.currentX = point.x;
  state.currentY = point.y;
}

function endMarquee(event?: PointerEvent): void {
  const state = marquee.value;
  if (!state) return;
  if (event && event.pointerId !== state.pointerId) return;
  marquee.value = null;
  window.removeEventListener("pointermove", onMarqueeMove);
  window.removeEventListener("pointerup", endMarquee);
  window.removeEventListener("pointercancel", endMarquee);
  const width = Math.abs(state.currentX - state.startX);
  const height = Math.abs(state.currentY - state.startY);
  if (readonly) return;
  if (width < 4 && height < 4) {
    if (!state.additive) emit("clear");
    return;
  }
  const a = screenToFlowPoint({ x: state.startX, y: state.startY }, view.value);
  const b = screenToFlowPoint({ x: state.currentX, y: state.currentY }, view.value);
  const rect = {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(b.x - a.x),
    height: Math.abs(b.y - a.y),
  };
  const hits = schema.nodes
    .filter((node) =>
      flowRectsIntersect(rect, {
        x: finiteCoord(node.x),
        y: finiteCoord(node.y),
        width: FLOW_NODE_WIDTH,
        height: FLOW_NODE_HEIGHT,
      }),
    )
    .map((node) => node.key);
  const keys = state.additive ? [...new Set([...selectionNodeKeys(), ...hits])] : hits;
  if (keys.length > 0) emit("select-nodes", keys);
  else if (!state.additive) emit("clear");
}

function onViewportPointerDown(event: PointerEvent): void {
  if (pinch || touchPoints.size > 1) return;
  if (
    event.button === 1 ||
    (event.button === 0 && (spaceDown.value || event.pointerType === "touch"))
  ) {
    event.preventDefault();
    startPan(event, event.pointerType === "touch");
    return;
  }
  if (connectingFrom.value && event.button === 0) {
    event.preventDefault();
    cancelConnect();
    return;
  }
  if (readonly || event.button !== 0) return;
  const target = event.target as Element | null;
  if (target?.closest("[data-flow-node], [data-flow-edge], [data-flow-control], button")) return;
  event.preventDefault();
  startMarquee(event);
}

function onViewportDblClick(event: MouseEvent): void {
  const target = event.target as Element | null;
  if (target?.closest("[data-flow-node], [data-flow-edge], [data-flow-control], button")) return;
  resetView();
}

function startDrag(event: PointerEvent, node: FlowNode): void {
  if (readonly || event.button !== 0 || connectingFrom.value || drag.value) return;
  event.preventDefault();
  if (event.shiftKey || event.metaKey || event.ctrlKey) {
    emit("toggle-node", node.key);
    return;
  }
  const selectedKeys = selectionNodeKeys();
  const keys = selectedKeys.includes(node.key) ? selectedKeys : [node.key];
  if (!selectedKeys.includes(node.key)) emit("select-node", node.key);
  const origins: Record<string, FlowPoint> = {};
  for (const key of keys) {
    const item = nodeByKey(key);
    if (item) origins[key] = { x: finiteCoord(item.x), y: finiteCoord(item.y) };
  }
  if (!origins[node.key]) origins[node.key] = { x: finiteCoord(node.x), y: finiteCoord(node.y) };
  drag.value = {
    pointerId: event.pointerId,
    key: node.key,
    startX: event.clientX,
    startY: event.clientY,
    origins,
  };
  guides.value = [];
  window.addEventListener("pointermove", onDragMove);
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
}

function onDragMove(event: PointerEvent): void {
  const state = drag.value;
  if (!state || event.pointerId !== state.pointerId) return;
  const zoom = view.value.zoom;
  const primary = state.origins[state.key]!;
  const rawX = primary.x + (event.clientX - state.startX) / zoom;
  const rawY = primary.y + (event.clientY - state.startY) / zoom;
  const others = schema.nodes
    .filter((node) => !(node.key in state.origins))
    .map((node) => ({
      x: finiteCoord(node.x),
      y: finiteCoord(node.y),
      width: FLOW_NODE_WIDTH,
      height: FLOW_NODE_HEIGHT,
    }));
  const snapped = computeFlowSnap(
    { x: rawX, y: rawY, width: FLOW_NODE_WIDTH, height: FLOW_NODE_HEIGHT },
    others,
    {
      grid: snapToGrid ? FLOW_GRID_SIZE : null,
      threshold: FLOW_SNAP_THRESHOLD / zoom,
    },
  );
  guides.value = snapped.guides;
  const deltaX = snapped.point.x - primary.x;
  const deltaY = snapped.point.y - primary.y;
  const positions: Record<string, { x: number; y: number }> = {};
  for (const [key, origin] of Object.entries(state.origins)) {
    positions[key] = {
      x: Math.max(0, Math.round(origin.x + deltaX)),
      y: Math.max(0, Math.round(origin.y + deltaY)),
    };
  }
  emit("move-nodes", positions);
  emit("move-node", state.key, positions[state.key]!.x, positions[state.key]!.y);
}

function endDrag(event?: PointerEvent): void {
  const state = drag.value;
  if (!state) return;
  if (event && event.pointerId !== state.pointerId) return;
  drag.value = null;
  guides.value = [];
  window.removeEventListener("pointermove", onDragMove);
  window.removeEventListener("pointerup", endDrag);
  window.removeEventListener("pointercancel", endDrag);
  emit("move-end");
}

function startConnect(key: string): void {
  if (readonly) return;
  if (connectingFrom.value === key) {
    cancelConnect();
    return;
  }
  connectMessage.value = "";
  connectingFrom.value = key;
  const from = nodeByKey(key);
  cursor.value = from
    ? {
        x: finiteCoord(from.x) + FLOW_NODE_WIDTH + 60,
        y: finiteCoord(from.y) + FLOW_NODE_HEIGHT / 2,
      }
    : null;
}

function finishConnect(key: string): void {
  const from = connectingFrom.value;
  if (!from) return;
  const reason = flowConnectBlockReason(schema, from, key);
  if (reason) {
    connectMessage.value = reason;
    return;
  }
  connectMessage.value = "";
  emit("connect", from, key);
  cancelConnect();
}

function onNodeClick(node: FlowNode): void {
  if (!connectingFrom.value) return;
  finishConnect(node.key);
}

function cancelConnect(): void {
  connectingFrom.value = null;
  connectMessage.value = "";
  cursor.value = null;
}

function onDrop(event: DragEvent): void {
  if (readonly) return;
  const type = event.dataTransfer?.getData("application/x-tag-flow-node");
  if (!type) return;
  const point = toPlane(event);
  if (!point) return;
  let x = point.x - FLOW_NODE_WIDTH / 2;
  let y = point.y - FLOW_NODE_HEIGHT / 2;
  if (snapToGrid) {
    const snapped = snapFlowPoint({ x, y }, FLOW_GRID_SIZE);
    x = snapped.x;
    y = snapped.y;
  }
  emit("add-node", type as FlowNodeType, Math.max(0, x), Math.max(0, y));
}

function isEditable(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (!element) return false;
  const tag = element.tagName?.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || element.isContentEditable;
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape" && connectingFrom.value) cancelConnect();
  if (event.code === "Space" && !isEditable(event.target)) {
    spaceDown.value = true;
    event.preventDefault();
  }
}

function onKeyup(event: KeyboardEvent): void {
  if (event.code === "Space") spaceDown.value = false;
}

watch(
  () => schema,
  () => {
    if (!drag.value) guides.value = [];
  },
);

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
  window.addEventListener("keyup", onKeyup);
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  window.removeEventListener("keyup", onKeyup);
  endDrag();
  endPan();
  endMarquee();
  touchPoints.clear();
  pinch = null;
  if (touchWindowBound) {
    touchWindowBound = false;
    window.removeEventListener("pointermove", onTouchMove);
    window.removeEventListener("pointerup", onTouchEnd);
    window.removeEventListener("pointercancel", onTouchEnd);
  }
});

defineExpose({ zoomIn, zoomOut, resetView, fitView, focusNode, view });
</script>

<template>
  <div
    ref="viewport"
    class="relative min-h-[220px] touch-none overflow-hidden rounded-2xl border border-default bg-default select-none"
    :class="spaceDown ? 'cursor-grab active:cursor-grabbing' : ''"
    :style="{ height, maxHeight: '70vh' }"
    data-flow-viewport
    @pointerdown.capture="onTouchPointerDown"
    @pointerdown="onViewportPointerDown"
    @dblclick="onViewportDblClick"
    @wheel="onWheel"
  >
    <div
      class="absolute top-0 left-0"
      data-flow-plane
      :style="planeStyle"
      @pointermove="onPlanePointerMove"
      @dragover.prevent
      @drop="onDrop"
    >
      <svg
        class="pointer-events-none absolute inset-0"
        :width="planeSize.width"
        :height="planeSize.height"
        :viewBox="`0 0 ${planeSize.width} ${planeSize.height}`"
      >
        <defs>
          <marker
            :id="arrowId"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
            class="text-muted"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
          </marker>
          <marker
            :id="arrowActiveId"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
            class="text-primary"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
          </marker>
          <marker
            :id="arrowDoneId"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
            class="text-success"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
          </marker>
        </defs>

        <g v-for="item in renderedEdges" :key="item.edge.key" :class="edgeClass(item.edge)">
          <path
            :d="item.path"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            :stroke-width="isEdgeSelected(item.edge.key) ? 2.5 : 1.5"
            :marker-end="edgeMarker(item.edge)"
          />
          <path
            :d="item.path"
            fill="none"
            stroke="transparent"
            stroke-width="16"
            class="pointer-events-auto"
            :class="readonly ? '' : 'cursor-pointer'"
            :data-flow-edge="item.edge.key"
            @pointerdown.stop="!readonly && emit('select-edge', item.edge.key)"
          />
          <g v-if="item.text" class="pointer-events-none">
            <rect
              :x="item.labelX - item.labelWidth / 2"
              :y="item.labelY - 10"
              :width="item.labelWidth"
              height="20"
              rx="10"
              fill="var(--ui-bg)"
              stroke="var(--ui-border)"
              :stroke-width="isEdgeSelected(item.edge.key) ? 1.5 : 1"
            />
            <text
              :x="item.labelX"
              :y="item.labelY + 0.5"
              text-anchor="middle"
              dominant-baseline="middle"
              class="fill-current text-10 font-medium"
            >
              {{ item.text }}
            </text>
          </g>
        </g>

        <path
          v-if="connectPreview"
          :d="connectPreview"
          fill="none"
          class="pointer-events-none text-primary"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-dasharray="6 5"
        />
      </svg>

      <div
        v-for="guide in guides"
        :key="`${guide.axis}-${guide.value}`"
        class="pointer-events-none absolute bg-primary/70"
        :style="
          guide.axis === 'x'
            ? {
                left: `${guide.value}px`,
                top: '0px',
                width: '1px',
                height: `${planeSize.height}px`,
              }
            : { top: `${guide.value}px`, left: '0px', height: '1px', width: `${planeSize.width}px` }
        "
      />

      <div
        v-for="node in schema.nodes"
        :key="node.key"
        class="group absolute touch-none rounded-xl border bg-default shadow-xs transition-shadow select-none"
        :class="[
          nodeClass(node),
          connectStateClass(node),
          readonly ? 'cursor-default' : 'cursor-grab active:cursor-grabbing',
        ]"
        :style="{
          left: `${finiteCoord(node.x)}px`,
          top: `${finiteCoord(node.y)}px`,
          width: `${FLOW_NODE_WIDTH}px`,
          height: `${FLOW_NODE_HEIGHT}px`,
        }"
        role="group"
        :aria-current="isNodeSelected(node) ? 'true' : undefined"
        :data-flow-node="node.key"
        :data-flow-state="nodeRuntimeState(node)"
        @pointerdown.stop="startDrag($event, node)"
        @click.stop="onNodeClick(node)"
      >
        <span
          class="pointer-events-none absolute top-3 bottom-3 left-0 w-0.5 rounded-full"
          :class="flowNodeToneClasses(node.type).accent"
        />
        <slot name="node" :node="node" :definition="definition(node.type)">
          <component
            :is="definition(node.type)?.renderer"
            v-if="definition(node.type)?.renderer"
            :node="node"
            :definition="definition(node.type)"
            class="min-w-0 flex-1"
          />
          <div v-else class="flex h-full items-center gap-2.5 px-3.5">
            <span
              class="flex size-9 shrink-0 items-center justify-center rounded-xl ring-1"
              :class="flowNodeToneClasses(node.type).badge"
            >
              <UIcon :name="definition(node.type)?.icon ?? 'i-lucide-square'" class="size-4" />
            </span>
            <div class="min-w-0">
              <p class="truncate text-10 font-semibold tracking-[0.12em] text-dimmed uppercase">
                {{ definition(node.type)?.label }}
              </p>
              <p class="truncate text-xs font-semibold text-highlighted">{{ node.label }}</p>
              <p class="truncate text-10 text-dimmed">
                {{ node.description || definition(node.type)?.description }}
              </p>
            </div>
          </div>
        </slot>

        <span
          v-if="nodeRuntimeState(node) !== 'idle'"
          class="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full border border-default bg-default shadow-sm"
          :class="stateTone(nodeRuntimeState(node))"
          aria-hidden="true"
        >
          <UIcon :name="stateIcon(nodeRuntimeState(node))" class="size-3" />
        </span>

        <button
          v-if="!readonly && hasFlowInput(node.type)"
          type="button"
          class="after:absolute after:-inset-2 after:content-[''] absolute top-1/2 -left-2 z-10 size-4 -translate-y-1/2 rounded-full border-2 bg-default shadow-xs transition hover:scale-110 hover:border-primary hover:bg-primary"
          :class="
            connectingFrom
              ? connectionState(node) === 'valid'
                ? 'border-primary bg-primary ring-2 ring-primary/30'
                : 'border-default opacity-40'
              : 'border-default hover:ring-2 hover:ring-primary/20'
          "
          :aria-label="`连接到 ${node.label}`"
          data-flow-input
          @pointerdown.stop
          @click.stop="finishConnect(node.key)"
        />
        <button
          v-if="!readonly && hasFlowOutput(node.type)"
          type="button"
          class="after:absolute after:-inset-2 after:content-[''] absolute top-1/2 -right-2 z-10 size-4 -translate-y-1/2 rounded-full border-2 bg-default shadow-xs transition hover:scale-110 hover:border-primary hover:bg-primary"
          :class="
            connectingFrom === node.key
              ? 'border-primary bg-primary ring-2 ring-primary/30'
              : 'border-default hover:ring-2 hover:ring-primary/20'
          "
          :aria-label="`从 ${node.label} 开始连线`"
          data-flow-output
          @pointerdown.stop
          @click.stop="startConnect(node.key)"
        />
      </div>

      <div
        v-if="schema.nodes.length === 0"
        class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 text-center"
      >
        <span
          class="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary/10 to-primary/5 text-primary ring-1 ring-primary/15"
        >
          <UIcon name="i-lucide-workflow" class="size-6" />
        </span>
        <div class="space-y-1">
          <p class="text-sm font-semibold text-highlighted">
            {{ readonly ? "暂无流程节点" : "从物料面板添加第一个节点" }}
          </p>
          <p class="text-xs text-muted">
            {{ readonly ? "流程 Schema 为空。" : "建议先放「开始」，再逐步添加审批、条件与结束。" }}
          </p>
        </div>
      </div>

      <div
        v-if="connectingFrom"
        class="pointer-events-none absolute bottom-3 left-1/2 z-10 flex w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1.5 text-11 font-medium text-inverted shadow-pop"
        :class="connectMessage ? 'bg-error' : 'bg-primary'"
        data-flow-connect-hint
      >
        <UIcon
          :name="connectMessage ? 'i-lucide-circle-alert' : 'i-lucide-link'"
          class="size-3.5 shrink-0"
        />
        <span class="truncate">
          {{ connectMessage || "点按目标节点或左侧圆点完成连线" }}
        </span>
        <span class="mx-0.5 h-3 w-px bg-inverted/30" />
        <span class="pointer-coarse:hidden">Esc 取消</span>
      </div>
    </div>

    <div
      v-if="!connectingFrom"
      class="pointer-coarse:flex pointer-events-none absolute bottom-3 left-3 z-sticky hidden items-center gap-1.5 rounded-full border border-default bg-default/90 px-2.5 py-1 text-10 text-muted shadow-xs backdrop-blur"
      data-flow-touch-hint
    >
      <UIcon name="i-lucide-hand" class="size-3" />
      单指平移 · 双指缩放
    </div>

    <div
      v-if="marqueeRect"
      class="pointer-events-none absolute z-20 rounded-sm border border-primary bg-primary/10"
      data-flow-marquee
      :style="{
        left: `${marqueeRect.left}px`,
        top: `${marqueeRect.top}px`,
        width: `${marqueeRect.width}px`,
        height: `${marqueeRect.height}px`,
      }"
    />

    <div
      class="absolute top-3 right-3 z-sticky flex items-center gap-0.5 rounded-xl border border-default bg-default/95 p-1 shadow-card backdrop-blur"
      data-flow-control
      @pointerdown.stop
    >
      <button
        type="button"
        class="flex size-7 items-center justify-center rounded-lg text-muted transition hover:bg-elevated hover:text-highlighted"
        aria-label="缩小画布"
        data-flow-zoom-out
        @click="zoomOut"
      >
        <UIcon name="i-lucide-minus" class="size-3.5" />
      </button>
      <button
        type="button"
        class="min-w-12 rounded-lg px-1.5 py-1 text-11 font-medium text-muted tabular-nums transition hover:bg-elevated hover:text-highlighted"
        aria-label="重置缩放为 100%"
        data-flow-zoom-reset
        @click="resetView"
      >
        {{ zoomLabel }}
      </button>
      <button
        type="button"
        class="flex size-7 items-center justify-center rounded-lg text-muted transition hover:bg-elevated hover:text-highlighted"
        aria-label="放大画布"
        data-flow-zoom-in
        @click="zoomIn"
      >
        <UIcon name="i-lucide-plus" class="size-3.5" />
      </button>
      <span class="mx-0.5 h-4 w-px bg-default" />
      <button
        type="button"
        class="flex size-7 items-center justify-center rounded-lg text-muted transition hover:bg-elevated hover:text-highlighted"
        aria-label="适应画布"
        data-flow-fit-view
        @click="fitView"
      >
        <UIcon name="i-lucide-maximize-2" class="size-3.5" />
      </button>
    </div>
  </div>
</template>
