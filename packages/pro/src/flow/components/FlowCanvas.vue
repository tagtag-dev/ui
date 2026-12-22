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
  pointerId: number;
  key: string;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
} | null>(null);

const TONE: Record<FlowNodeType, string> = {
  start: "bg-success/10 text-success ring-success/20",
  end: "bg-elevated text-muted ring-default",
  task: "bg-primary/10 text-primary ring-primary/20",
  approval: "bg-primary/10 text-primary ring-primary/20",
  condition: "bg-warning/10 text-warning ring-warning/20",
  cc: "bg-info/10 text-info ring-info/20",
  service: "bg-success/10 text-success ring-success/20",
};

const ACCENT: Record<FlowNodeType, string> = {
  start: "bg-success",
  end: "bg-muted",
  task: "bg-primary",
  approval: "bg-primary",
  condition: "bg-warning",
  cc: "bg-info",
  service: "bg-success",
};

function finiteCoord(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

const planeSize = computed(() => {
  let maxX = 0;
  let maxY = 0;
  for (const node of props.schema.nodes) {
    maxX = Math.max(maxX, finiteCoord(node.x) + FLOW_NODE_WIDTH);
    maxY = Math.max(maxY, finiteCoord(node.y) + FLOW_NODE_HEIGHT);
  }
  return { width: Math.max(900, maxX + 160), height: Math.max(520, maxY + 140) };
});

const dotGrid = {
  backgroundImage: "radial-gradient(circle, var(--ui-border-accented) 0.75px, transparent 0.75px)",
  backgroundSize: "22px 22px",
};

const renderedEdges = computed(() =>
  props.schema.edges.flatMap((edge) => {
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
  const x1 = finiteCoord(from.x) + FLOW_NODE_WIDTH;
  const y1 = finiteCoord(from.y) + FLOW_NODE_HEIGHT / 2;
  const x2 = finiteCoord(cursor.value.x);
  const y2 = finiteCoord(cursor.value.y);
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
      return "border-error/70 ring-2 ring-error/20";
    case "active":
      return "border-primary ring-2 ring-primary/30 shadow-lg";
    case "completed":
      return "border-success/50 ring-1 ring-success/15";
    default:
      return isNodeSelected(node)
        ? "border-primary ring-2 ring-primary/25 shadow-md"
        : "border-default hover:border-primary/40 hover:shadow-md";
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
  if (event.button !== 0 || connectingFrom.value || drag.value) return;
  event.preventDefault();
  emit("select-node", node.key);
  drag.value = {
    pointerId: event.pointerId,
    key: node.key,
    startX: event.clientX,
    startY: event.clientY,
    originX: finiteCoord(node.x),
    originY: finiteCoord(node.y),
  };
  window.addEventListener("pointermove", onDragMove);
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
}

function onDragMove(event: PointerEvent): void {
  const state = drag.value;
  if (!state || event.pointerId !== state.pointerId) return;
  emit(
    "move-node",
    state.key,
    Math.max(0, state.originX + event.clientX - state.startX),
    Math.max(0, state.originY + event.clientY - state.startY),
  );
}

function endDrag(event?: PointerEvent): void {
  const state = drag.value;
  if (!state) return;
  if (event && event.pointerId !== state.pointerId) return;
  drag.value = null;
  window.removeEventListener("pointermove", onDragMove);
  window.removeEventListener("pointerup", endDrag);
  window.removeEventListener("pointercancel", endDrag);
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
    ? {
        x: finiteCoord(from.x) + FLOW_NODE_WIDTH + 60,
        y: finiteCoord(from.y) + FLOW_NODE_HEIGHT / 2,
      }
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
    class="relative overflow-auto rounded-2xl border border-default bg-default p-2"
    style="max-height: 640px"
  >
    <div
      ref="plane"
      class="relative"
      data-flow-plane
      :style="{ width: `${planeSize.width}px`, height: `${planeSize.height}px`, ...dotGrid }"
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
            stroke-linecap="round"
            :stroke-width="isEdgeSelected(item.edge.key) ? 2.5 : 1.5"
            :marker-end="edgeMarker(item.edge)"
          />
          <path
            :d="item.path"
            fill="none"
            stroke="transparent"
            stroke-width="16"
            class="pointer-events-auto cursor-pointer"
            :data-flow-edge="item.edge.key"
            @pointerdown.stop="emit('select-edge', item.edge.key)"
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
              class="fill-current text-[10px] font-medium"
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
        v-for="node in schema.nodes"
        :key="node.key"
        class="group absolute select-none rounded-xl border bg-default shadow-xs transition-shadow"
        :class="nodeClass(node)"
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
        @pointerdown="startDrag($event, node)"
        @click.stop="emit('select-node', node.key)"
      >
        <span
          class="pointer-events-none absolute top-3 bottom-3 left-0 w-0.5 rounded-full"
          :class="ACCENT[node.type]"
        />
        <div class="flex h-full items-center gap-2.5 px-3.5">
          <span
            class="flex size-9 shrink-0 items-center justify-center rounded-xl ring-1"
            :class="TONE[node.type]"
          >
            <UIcon :name="definition(node.type)?.icon ?? 'i-lucide-square'" class="size-4" />
          </span>
          <div class="min-w-0">
            <p class="truncate text-[9px] font-semibold tracking-[0.12em] text-dimmed uppercase">
              {{ definition(node.type)?.label }}
            </p>
            <p class="truncate text-xs font-semibold text-highlighted">{{ node.label }}</p>
            <p class="truncate text-[10px] text-dimmed">
              {{ node.description || definition(node.type)?.description }}
            </p>
          </div>
        </div>

        <span
          v-if="nodeRuntimeState(node) !== 'idle'"
          class="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full border border-default bg-default shadow-sm"
          :class="stateTone(nodeRuntimeState(node))"
          aria-hidden="true"
        >
          <UIcon :name="stateIcon(nodeRuntimeState(node))" class="size-3" />
        </span>

        <button
          v-if="hasFlowInput(node.type)"
          type="button"
          class="absolute top-1/2 -left-2 z-10 size-4 -translate-y-1/2 rounded-full border-2 bg-default shadow-xs transition-all hover:scale-110 hover:border-primary hover:bg-primary"
          :class="
            connectingFrom
              ? 'border-primary ring-2 ring-primary/30'
              : 'border-default hover:ring-2 hover:ring-primary/20'
          "
          :aria-label="`连接到 ${node.label}`"
          data-flow-input
          @pointerdown.stop
          @click.stop="finishConnect(node.key)"
        />
        <button
          v-if="hasFlowOutput(node.type)"
          type="button"
          class="absolute top-1/2 -right-2 z-10 size-4 -translate-y-1/2 rounded-full border-2 bg-default shadow-xs transition-all hover:scale-110 hover:border-primary hover:bg-primary"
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
          class="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary/15 to-primary/5 text-primary ring-1 ring-primary/15"
        >
          <UIcon name="i-lucide-workflow" class="size-6" />
        </span>
        <div class="space-y-1">
          <p class="text-sm font-semibold text-highlighted">从左侧拖入第一个节点</p>
          <p class="text-xs text-muted">建议先放「开始」，再逐步添加审批、条件与结束。</p>
        </div>
      </div>

      <div
        v-if="connectingFrom"
        class="pointer-events-none absolute bottom-3 left-1/2 z-10 flex w-max -translate-x-1/2 items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[11px] font-medium text-inverted shadow-lg"
      >
        <UIcon name="i-lucide-link" class="size-3.5" />
        点击目标节点左侧圆点完成连线
        <span class="mx-0.5 h-3 w-px bg-white/30" />
        Esc 取消
      </div>
    </div>
  </div>
</template>
