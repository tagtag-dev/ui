<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import { FLOW_NODE_HEIGHT, FLOW_NODE_WIDTH, flowEdgeLabelPoint, flowEdgePath } from "../layout";
import { getFlowNodeDefinition, hasFlowInput, hasFlowOutput } from "../registry";
import type {
  FlowEdge,
  FlowNode,
  FlowNodeType,
  FlowRuntimeOverlay,
  FlowSchemaV1,
  FlowSelection,
} from "../types";

const props = defineProps<{
  schema: FlowSchemaV1;
  selection: FlowSelection;
  runtime?: FlowRuntimeOverlay;
}>();

const emit = defineEmits<{
  "select-node": [key: string];
  "select-edge": [key: string];
  clear: [];
  "move-node": [key: string, x: number, y: number];
  "move-end": [];
  connect: [from: string, to: string];
  "add-node": [type: FlowNodeType, x: number, y: number];
}>();

const plane = ref<HTMLElement | null>(null);
const connectingFrom = ref<string | null>(null);
const cursor = ref<{ x: number; y: number } | null>(null);
const canvasUid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const arrowId = `tag-flow-arrow-${canvasUid}`;
const arrowActiveId = `tag-flow-arrow-active-${canvasUid}`;
const arrowDoneId = `tag-flow-arrow-done-${canvasUid}`;
const drag = ref<{
  key: string;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
} | null>(null);

const TONE: Record<FlowNodeType, string> = {
  start: "bg-success/10 text-success",
  end: "bg-elevated text-muted",
  task: "bg-primary/10 text-primary",
  approval: "bg-primary/10 text-primary",
  condition: "bg-warning/10 text-warning",
  cc: "bg-elevated text-muted",
  service: "bg-success/10 text-success",
};

const planeSize = computed(() => {
  let maxX = 0;
  let maxY = 0;
  for (const node of props.schema.nodes) {
    maxX = Math.max(maxX, node.x + FLOW_NODE_WIDTH);
    maxY = Math.max(maxY, node.y + FLOW_NODE_HEIGHT);
  }
  return { width: Math.max(900, maxX + 160), height: Math.max(520, maxY + 140) };
});

const renderedEdges = computed(() =>
  props.schema.edges.flatMap((edge) => {
    const from = nodeByKey(edge.from);
    const to = nodeByKey(edge.to);
    if (!from || !to) return [];
    const label = flowEdgeLabelPoint(from, to);
    return [{ edge, path: flowEdgePath(from, to), labelX: label.x, labelY: label.y }];
  }),
);

const connectPreview = computed(() => {
  const from = connectingFrom.value ? nodeByKey(connectingFrom.value) : null;
  if (!from || !cursor.value) return "";
  const x1 = from.x + FLOW_NODE_WIDTH;
  const y1 = from.y + FLOW_NODE_HEIGHT / 2;
  const x2 = cursor.value.x;
  const y2 = cursor.value.y;
  const delta = Math.max(30, Math.abs(x2 - x1) / 2);
  return `M ${x1} ${y1} C ${x1 + delta} ${y1}, ${x2 - delta} ${y2}, ${x2} ${y2}`;
});

function nodeByKey(key: string): FlowNode | null {
  return props.schema.nodes.find((node) => node.key === key) ?? null;
}

function definition(type: FlowNodeType) {
  return getFlowNodeDefinition(type);
}

function isNodeSelected(node: FlowNode): boolean {
  return props.selection?.kind === "node" && props.selection.key === node.key;
}

function isEdgeSelected(key: string): boolean {
  return props.selection?.kind === "edge" && props.selection.key === key;
}

type NodeRuntimeState = "active" | "completed" | "issue" | "idle";

function nodeRuntimeState(node: FlowNode): NodeRuntimeState {
  const overlay = props.runtime;
  if (!overlay) return "idle";
  if (overlay.issueKeys?.includes(node.key)) return "issue";
  if (overlay.activeKey === node.key) return "active";
  if (overlay.completedKeys?.includes(node.key)) return "completed";
  return "idle";
}

function nodeClass(node: FlowNode): string {
  switch (nodeRuntimeState(node)) {
    case "issue":
      return "border-error ring-2 ring-error/30";
    case "active":
      return "border-primary ring-2 ring-primary/40 shadow-md";
    case "completed":
      return "border-success/60 ring-1 ring-success/20";
    default:
      return isNodeSelected(node)
        ? "border-primary ring-2 ring-primary/30"
        : "border-default hover:border-primary/40";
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
  const overlay = props.runtime;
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

function toPlane(event: PointerEvent | DragEvent): { x: number; y: number } | null {
  const rect = plane.value?.getBoundingClientRect();
  if (!rect) return null;
  return { x: Math.round(event.clientX - rect.left), y: Math.round(event.clientY - rect.top) };
}

function onPlanePointerMove(event: PointerEvent): void {
  if (!connectingFrom.value) return;
  cursor.value = toPlane(event);
}

function startDrag(event: PointerEvent, node: FlowNode): void {
  if (event.button !== 0 || connectingFrom.value) return;
  event.preventDefault();
  emit("select-node", node.key);
  drag.value = {
    key: node.key,
    startX: event.clientX,
    startY: event.clientY,
    originX: node.x,
    originY: node.y,
  };
  window.addEventListener("pointermove", onDragMove);
  window.addEventListener("pointerup", endDrag);
}

function onDragMove(event: PointerEvent): void {
  const state = drag.value;
  if (!state) return;
  emit(
    "move-node",
    state.key,
    Math.max(0, state.originX + event.clientX - state.startX),
    Math.max(0, state.originY + event.clientY - state.startY),
  );
}

function endDrag(): void {
  if (!drag.value) return;
  drag.value = null;
  window.removeEventListener("pointermove", onDragMove);
  window.removeEventListener("pointerup", endDrag);
  emit("move-end");
}

function startConnect(key: string): void {
  if (connectingFrom.value === key) {
    cancelConnect();
    return;
  }
  connectingFrom.value = key;
  const from = nodeByKey(key);
  cursor.value = from
    ? { x: from.x + FLOW_NODE_WIDTH + 60, y: from.y + FLOW_NODE_HEIGHT / 2 }
    : null;
}

function finishConnect(key: string): void {
  const from = connectingFrom.value;
  if (!from) return;
  if (from !== key) emit("connect", from, key);
  cancelConnect();
}

function cancelConnect(): void {
  connectingFrom.value = null;
  cursor.value = null;
}

function onDrop(event: DragEvent): void {
  const type = event.dataTransfer?.getData("application/x-tag-flow-node");
  if (!type) return;
  const point = toPlane(event);
  if (!point) return;
  emit(
    "add-node",
    type as FlowNodeType,
    Math.max(0, point.x - FLOW_NODE_WIDTH / 2),
    Math.max(0, point.y - FLOW_NODE_HEIGHT / 2),
  );
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape" && connectingFrom.value) cancelConnect();
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  endDrag();
});
</script>

<template>
  <div
    class="relative overflow-auto rounded-xl border border-default bg-elevated/20"
    style="max-height: 640px"
  >
    <div
      ref="plane"
      class="relative"
      data-flow-plane
      :style="{ width: `${planeSize.width}px`, height: `${planeSize.height}px` }"
      @pointermove="onPlanePointerMove"
      @pointerdown.self="emit('clear')"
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
            :stroke-width="isEdgeSelected(item.edge.key) ? 2.5 : 1.5"
            :marker-end="edgeMarker(item.edge)"
          />
          <path
            :d="item.path"
            fill="none"
            stroke="transparent"
            stroke-width="14"
            class="pointer-events-auto cursor-pointer"
            :data-flow-edge="item.edge.key"
            @pointerdown.stop="emit('select-edge', item.edge.key)"
          />
          <text
            v-if="item.edge.label || item.edge.condition"
            :x="item.labelX"
            :y="item.labelY - 6"
            text-anchor="middle"
            class="pointer-events-none fill-current text-[11px]"
          >
            {{ item.edge.label || item.edge.condition }}
          </text>
        </g>

        <path
          v-if="connectPreview"
          :d="connectPreview"
          fill="none"
          class="pointer-events-none text-primary"
          stroke="currentColor"
          stroke-width="2"
          stroke-dasharray="6 5"
        />
      </svg>

      <div
        v-for="node in schema.nodes"
        :key="node.key"
        class="absolute select-none rounded-xl border bg-default shadow-sm transition-shadow"
        :class="nodeClass(node)"
        :style="{
          left: `${node.x}px`,
          top: `${node.y}px`,
          width: `${FLOW_NODE_WIDTH}px`,
          height: `${FLOW_NODE_HEIGHT}px`,
        }"
        role="group"
        :aria-current="isNodeSelected(node) ? 'true' : undefined"
        :data-flow-node="node.key"
        :data-flow-state="nodeRuntimeState(node)"
        @pointerdown="startDrag($event, node)"
        @click.stop="emit('select-node', node.key)"
      >
        <div class="flex h-full items-center gap-2 px-3">
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-lg"
            :class="TONE[node.type]"
          >
            <UIcon :name="definition(node.type)?.icon ?? 'i-lucide-square'" class="size-4" />
          </span>
          <div class="min-w-0">
            <p class="truncate text-xs font-semibold text-highlighted">{{ node.label }}</p>
            <p class="truncate text-[11px] text-dimmed">
              {{ node.description || definition(node.type)?.description }}
            </p>
          </div>
        </div>

        <span
          v-if="nodeRuntimeState(node) !== 'idle'"
          class="absolute -top-2 -right-2 flex size-4 items-center justify-center rounded-full border border-default bg-default shadow-sm"
          :class="stateTone(nodeRuntimeState(node))"
          aria-hidden="true"
        >
          <UIcon :name="stateIcon(nodeRuntimeState(node))" class="size-3" />
        </span>

        <button
          v-if="hasFlowInput(node.type)"
          type="button"
          class="absolute top-1/2 -left-2 size-3.5 -translate-y-1/2 rounded-full border-2 border-default bg-default transition-colors hover:border-primary hover:bg-primary"
          :class="connectingFrom ? 'border-primary ring-2 ring-primary/40' : ''"
          :aria-label="`连接到 ${node.label}`"
          data-flow-input
          @pointerdown.stop
          @click.stop="finishConnect(node.key)"
        />
        <button
          v-if="hasFlowOutput(node.type)"
          type="button"
          class="absolute top-1/2 -right-2 size-3.5 -translate-y-1/2 rounded-full border-2 border-default bg-default transition-colors hover:border-primary hover:bg-primary"
          :class="connectingFrom === node.key ? 'border-primary bg-primary' : ''"
          :aria-label="`从 ${node.label} 开始连线`"
          data-flow-output
          @pointerdown.stop
          @click.stop="startConnect(node.key)"
        />
      </div>

      <div
        v-if="schema.nodes.length === 0"
        class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center"
      >
        <UIcon name="i-lucide-workflow" class="size-8 text-dimmed" />
        <p class="text-sm font-medium text-muted">从左侧拖入节点开始编排</p>
        <p class="text-xs text-dimmed">先放一个「开始」节点，再逐步添加审批与结束节点</p>
      </div>

      <div
        v-if="connectingFrom"
        class="pointer-events-none absolute bottom-3 left-1/2 z-10 w-max -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs text-inverted shadow"
      >
        点击目标节点左侧圆点完成连线 · Esc 取消
      </div>
    </div>
  </div>
</template>
