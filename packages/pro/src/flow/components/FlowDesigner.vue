<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UModal from "@nuxt/ui/components/Modal.vue";
import UTextarea from "@nuxt/ui/components/Textarea.vue";
import { useFlowDesigner } from "../composables/useFlowDesigner";
import { resolveFlowIssueTarget } from "../operations";
import { getFlowNodeDefinition } from "../registry";
import type {
  FlowEdge,
  FlowIssue,
  FlowNode,
  FlowNodeType,
  FlowRuntimeOverlay,
  FlowSchemaV1,
} from "../types";
import FlowCanvas from "./FlowCanvas.vue";
import FlowInspector from "./FlowInspector.vue";
import FlowPalette from "./FlowPalette.vue";

const { initialSchema } = defineProps<{
  initialSchema?: Partial<FlowSchemaV1>;
  runtime?: FlowRuntimeOverlay;
  /** 可选表单列表，用于在属性面板中配置字段权限。 */
  forms?: Array<{
    value: string;
    label?: string;
    fields?: Array<{ name: string; label?: string }>;
  }>;
}>();

const emit = defineEmits<{
  change: [schema: FlowSchemaV1];
  export: [json: string];
}>();

const designer = useFlowDesigner({
  schema: initialSchema,
  onChange: (next) => emit("change", next),
});

const {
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
} = designer;

const canvasRef = useTemplateRef<InstanceType<typeof FlowCanvas>>("canvasRef");
const snapToGrid = ref(true);
const exportHint = ref("");
let exportTimer: number | undefined;
let exportToken = 0;
const importOpen = ref(false);
const importText = ref("");
const importError = ref("");
const fileInput = ref<HTMLInputElement | null>(null);
let importReadToken = 0;
const shortcutsOpen = ref(false);
const shortcuts: Array<{ label: string; keys: string }> = [
  { label: "撤销 / 重做", keys: "⌘/Ctrl + Z / ⇧⌘/Ctrl + Z" },
  { label: "复制节点", keys: "⌘/Ctrl + D" },
  { label: "删除选中", keys: "Delete / Backspace" },
  { label: "取消选择 / 连线", keys: "Escape" },
  { label: "微调节点（吸附网格）", keys: "Alt + 方向键" },
  { label: "微调节点（1px 细调）", keys: "Alt + Shift + 方向键" },
  { label: "多选节点", keys: "Shift / ⌘ / Ctrl + 点击 · 空白处拖拽框选" },
  { label: "平移画布", keys: "空格 + 拖拽" },
  { label: "缩放画布", keys: "⌘/Ctrl + 滚轮" },
  { label: "复位视图", keys: "双击空白处 · 点击缩放比例" },
];

const selectedDefinition = computed(() =>
  selectedNode.value ? getFlowNodeDefinition(selectedNode.value.type) : undefined,
);
const upstream = computed<FlowNode | null>(() =>
  selectedEdge.value
    ? (nodes.value.find((node) => node.key === selectedEdge.value?.from) ?? null)
    : null,
);
const downstream = computed<FlowNode | null>(() =>
  selectedEdge.value
    ? (nodes.value.find((node) => node.key === selectedEdge.value?.to) ?? null)
    : null,
);

function onTitleUpdate(value: string | number): void {
  designer.setTitle(String(value ?? ""));
}

function onInspectorNodeUpdate(patch: Partial<Omit<FlowNode, "key">>, tag: string): void {
  if (selectedNode.value) designer.updateNode(selectedNode.value.key, patch, tag);
}

function onInspectorEdgeUpdate(
  patch: Partial<Pick<FlowEdge, "label" | "condition">>,
  tag: string,
): void {
  if (selectedEdge.value) designer.updateEdge(selectedEdge.value.key, patch, tag);
}

function onInspectorReconnect(patch: { from?: string; to?: string }): void {
  if (selectedEdge.value) designer.reconnectEdge(selectedEdge.value.key, patch);
}

function alignSelection(mode: "left" | "center-x" | "right" | "top" | "middle-y" | "bottom"): void {
  designer.alignSelection(mode);
}

function distributeSelection(axis: "x" | "y"): void {
  designer.distributeSelection(axis);
}

async function handleExport(): Promise<void> {
  const json = designer.exportJSON();
  emit("export", json);
  const token = ++exportToken;
  let hint = "已生成 JSON";
  try {
    await navigator.clipboard?.writeText(json);
    hint = "已复制 JSON";
  } catch {
    hint = "已生成 JSON";
  }
  if (token !== exportToken) return;
  exportHint.value = hint;
  if (exportTimer !== undefined) window.clearTimeout(exportTimer);
  exportTimer = window.setTimeout(() => {
    exportHint.value = "";
    exportTimer = undefined;
  }, 1600);
}

/** 下载为本地 JSON 文件，方便接入构建或版本管理。 */
function downloadSchema(): void {
  const json = designer.exportJSON();
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${schema.value.id || "flow-schema"}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function openImport(): void {
  importReadToken += 1;
  importText.value = "";
  importError.value = "";
  importOpen.value = true;
}

function pickImportFile(): void {
  fileInput.value?.click();
}

async function onImportFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement | null;
  const file = input?.files?.[0];
  if (!file) return;
  const token = ++importReadToken;
  try {
    const text = await file.text();
    if (token !== importReadToken) return;
    importText.value = text;
    importError.value = "";
  } catch {
    if (token !== importReadToken) return;
    importError.value = "无法读取文件内容";
  } finally {
    if (input) input.value = "";
  }
}

function handleIssueClick(issue: FlowIssue): void {
  const target = resolveFlowIssueTarget(schema.value, issue);
  if (!target) return;
  if (target.kind === "node") {
    designer.selectNode(target.key);
    focusNode(target.key);
    return;
  }
  designer.selectEdge(target.key);
  const edge = edges.value.find((item) => item.key === target.key);
  if (edge) focusNode(edge.from);
}

function handleImport(): void {
  try {
    designer.importSchema(importText.value);
    importOpen.value = false;
  } catch (error) {
    importError.value = error instanceof Error ? error.message : "无法解析 Schema";
  }
}

function isEditable(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (!element) return false;
  const tag = element.tagName?.toLowerCase();
  return (
    tag === "input" || tag === "textarea" || tag === "select" || element.isContentEditable === true
  );
}

function onKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented || importOpen.value || shortcutsOpen.value) return;
  if (isEditable(event.target)) return;
  const modifier = event.metaKey || event.ctrlKey;
  const key = event.key.toLowerCase();

  if (modifier && key === "z") {
    event.preventDefault();
    if (event.shiftKey) designer.redo();
    else designer.undo();
    return;
  }
  if (modifier && key === "y") {
    event.preventDefault();
    designer.redo();
    return;
  }
  if (event.key === "Escape") {
    designer.clearSelection();
    return;
  }
  if (event.key === "Delete" || event.key === "Backspace") {
    if (!selection.value) return;
    event.preventDefault();
    designer.removeSelection();
    return;
  }
  if (!selection.value) return;
  if (modifier && key === "d") {
    event.preventDefault();
    designer.duplicateSelection();
    return;
  }
  if (event.altKey && event.key.startsWith("Arrow")) {
    event.preventDefault();
    const step = event.shiftKey ? 1 : 8;
    const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
    const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
    designer.nudgeSelection(dx, dy);
  }
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  if (exportTimer !== undefined) window.clearTimeout(exportTimer);
});

function fitView(): void {
  canvasRef.value?.fitView();
}

function focusNode(key: string, zoom?: number): void {
  canvasRef.value?.focusNode(key, zoom);
}

defineExpose({ designer, fitView, focusNode });
</script>

<template>
  <div
    class="@container flex flex-col overflow-hidden rounded-2xl border border-default bg-default shadow-card"
    data-flow-designer
  >
    <div
      class="relative border-b border-default/70 bg-linear-to-r from-primary/5 via-default to-default px-3 py-2.5 sm:px-4"
    >
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary/10 to-primary/5 text-primary shadow-xs ring-1 ring-primary/15"
        >
          <UIcon name="i-lucide-workflow" class="size-5" />
        </span>
        <div class="flex min-w-0 flex-col gap-0.5">
          <UInput
            :model-value="schema.title ?? ''"
            placeholder="未命名流程"
            size="sm"
            class="w-44 sm:w-52"
            @update:model-value="onTitleUpdate"
          />
          <p class="flex items-center gap-1.5 pl-0.5 text-11 text-dimmed">
            <span>{{ nodes.length }} 个节点</span>
            <span class="size-0.5 rounded-full bg-current" />
            <span>{{ edges.length }} 条连线</span>
            <span class="size-0.5 rounded-full bg-current" />
            <span class="inline-flex items-center gap-1">
              <span
                class="size-1.5 rounded-full"
                :class="issues.length === 0 ? 'bg-success' : 'bg-warning'"
              />
              {{ issues.length === 0 ? "校验通过" : `${issues.length} 个问题` }}
            </span>
          </p>
        </div>

        <div
          class="flex w-full items-center gap-1.5 overflow-x-auto pb-1 @min-[620px]:ml-auto @min-[620px]:w-auto @min-[620px]:flex-wrap @min-[620px]:overflow-visible @min-[620px]:pb-0 [&>*]:shrink-0"
          data-flow-toolbar
        >
          <UButton
            icon="i-lucide-undo-2"
            color="neutral"
            variant="ghost"
            size="sm"
            aria-label="撤销"
            :disabled="!canUndo"
            @click="designer.undo"
          />
          <UButton
            icon="i-lucide-redo-2"
            color="neutral"
            variant="ghost"
            size="sm"
            aria-label="重做"
            :disabled="!canRedo"
            @click="designer.redo"
          />
          <UButton
            icon="i-lucide-layout-dashboard"
            label="自动布局"
            color="primary"
            variant="soft"
            size="sm"
            @click="designer.autoLayout"
          />
          <UButton
            icon="i-lucide-grid-3x3"
            :color="snapToGrid ? 'primary' : 'neutral'"
            :variant="snapToGrid ? 'soft' : 'ghost'"
            size="sm"
            :aria-pressed="snapToGrid"
            aria-label="网格与对齐吸附"
            title="网格与对齐吸附"
            @click="snapToGrid = !snapToGrid"
          />
          <UButton
            icon="i-lucide-maximize-2"
            color="neutral"
            variant="ghost"
            size="sm"
            aria-label="适应画布"
            title="适应画布"
            @click="canvasRef?.fitView()"
          />
          <UButton
            icon="i-lucide-keyboard"
            color="neutral"
            variant="ghost"
            size="sm"
            aria-label="快捷键"
            @click="shortcutsOpen = true"
          />
          <span class="mx-0.5 h-5 w-px bg-default" />
          <UButton
            icon="i-lucide-upload"
            label="导入"
            color="neutral"
            variant="ghost"
            size="sm"
            @click="openImport"
          />
          <UButton
            icon="i-lucide-download"
            label="导出 JSON"
            color="primary"
            size="sm"
            @click="handleExport"
          />
          <UButton
            icon="i-lucide-file-down"
            color="neutral"
            variant="ghost"
            size="sm"
            aria-label="下载 JSON 文件"
            title="下载 JSON 文件"
            @click="downloadSchema"
          />
          <span v-if="exportHint" class="text-xs font-medium text-primary">{{ exportHint }}</span>
        </div>
      </div>
    </div>

    <div
      class="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-default/60 bg-elevated/30 px-3 py-1.5 text-11 text-dimmed sm:px-4"
    >
      <span class="inline-flex items-center gap-1.5">
        <UIcon name="i-lucide-mouse-pointer-2" class="size-3.5" />
        <span class="pointer-coarse:hidden">拖入节点编排</span>
        <span class="pointer-coarse:inline hidden">点选节点添加</span>
      </span>
      <span class="inline-flex items-center gap-1.5">
        <UIcon name="i-lucide-link" class="size-3.5" />
        <span class="pointer-coarse:hidden">圆点连线</span>
        <span class="pointer-coarse:inline hidden">点按圆点连线</span>
      </span>
      <span class="inline-flex items-center gap-1.5">
        <UIcon name="i-lucide-layout-dashboard" class="size-3.5" />
        自动布局一键整理
      </span>
      <span v-if="selectedNodes.length > 1" class="inline-flex items-center gap-1.5 text-primary">
        <UIcon name="i-lucide-box-select" class="size-3.5" />
        已选 {{ selectedNodes.length }} 个节点 · Shift 点击增减
      </span>
      <div v-if="selectedNodes.length > 1" class="ml-auto flex flex-wrap items-center gap-1">
        <button
          v-for="item in [
            { label: '左对齐', mode: 'left' as const },
            { label: '水平居中', mode: 'center-x' as const },
            { label: '右对齐', mode: 'right' as const },
            { label: '顶对齐', mode: 'top' as const },
            { label: '垂直居中', mode: 'middle-y' as const },
            { label: '底对齐', mode: 'bottom' as const },
          ]"
          :key="item.mode"
          type="button"
          class="rounded-md border border-default bg-default px-1.5 py-0.5 text-10 font-medium text-muted transition hover:border-primary/30 hover:text-primary"
          :data-flow-align="item.mode"
          @click="alignSelection(item.mode)"
        >
          {{ item.label }}
        </button>
        <template v-if="selectedNodes.length > 2">
          <span class="mx-0.5 h-3 w-px bg-default" />
          <button
            type="button"
            class="rounded-md border border-default bg-default px-1.5 py-0.5 text-10 font-medium text-muted transition hover:border-primary/30 hover:text-primary"
            data-flow-distribute="x"
            @click="distributeSelection('x')"
          >
            水平分布
          </button>
          <button
            type="button"
            class="rounded-md border border-default bg-default px-1.5 py-0.5 text-10 font-medium text-muted transition hover:border-primary/30 hover:text-primary"
            data-flow-distribute="y"
            @click="distributeSelection('y')"
          >
            垂直分布
          </button>
        </template>
      </div>
      <button
        v-else
        type="button"
        class="ml-auto inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-primary transition-colors hover:bg-primary/10"
        @click="shortcutsOpen = true"
      >
        全部快捷键
        <UIcon name="i-lucide-arrow-right" class="size-3" />
      </button>
    </div>

    <div
      v-if="issues.length > 0"
      class="flex gap-2 border-b border-warning/20 bg-warning/10 px-3 py-2 text-xs text-warning sm:px-4"
    >
      <UIcon name="i-lucide-circle-alert" class="mt-0.5 size-3.5 shrink-0" />
      <ul class="space-y-0.5">
        <li v-for="issue in issues" :key="`${issue.path}-${issue.code}`">
          <button
            v-if="resolveFlowIssueTarget(schema, issue)"
            type="button"
            class="text-left underline-offset-2 hover:underline focus-visible:rounded-sm"
            data-flow-issue
            @click="handleIssueClick(issue)"
          >
            {{ issue.message }}
          </button>
          <span v-else>{{ issue.message }}</span>
        </li>
      </ul>
    </div>

    <div
      v-if="runtime"
      class="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-default/60 bg-primary/5 px-3 py-2 text-11 text-muted sm:px-4"
    >
      <span class="font-semibold text-highlighted">运行态</span>
      <span class="inline-flex items-center gap-1.5">
        <span class="size-2 rounded-full bg-primary ring-2 ring-primary/20" />
        当前节点
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="size-2 rounded-full bg-success" />
        已完成
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="size-2 rounded-full bg-error" />
        异常
      </span>
      <span class="ml-auto text-dimmed">已走过的连线转为绿色</span>
    </div>

    <div
      class="grid min-h-0 flex-1 grid-cols-1 gap-2 p-2 @min-[620px]:grid-cols-[152px_minmax(0,1fr)_212px] @min-[620px]:gap-3 @min-[620px]:p-3 @min-[1040px]:grid-cols-[200px_minmax(0,1fr)_288px]"
      data-flow-workspace
    >
      <FlowPalette class="min-h-0 min-w-0" @add="(type: FlowNodeType) => designer.addNode(type)" />

      <section class="flex min-h-0 min-w-0 flex-col">
        <FlowCanvas
          ref="canvasRef"
          class="min-h-0 flex-1"
          :schema="schema"
          :selection="selection"
          :runtime="runtime"
          :snap-to-grid="snapToGrid"
          @select-node="designer.selectNode"
          @select-nodes="designer.selectNodes"
          @toggle-node="designer.toggleNodeSelection"
          @select-edge="designer.selectEdge"
          @clear="designer.clearSelection"
          @move-nodes="designer.moveNodes"
          @move-end="designer.breakEdit"
          @connect="designer.connect"
          @add-node="(type: FlowNodeType, x: number, y: number) => designer.addNode(type, { x, y })"
        >
          <template v-if="$slots.node" #node="slotProps">
            <slot name="node" v-bind="slotProps" />
          </template>
        </FlowCanvas>
      </section>

      <aside class="min-h-0 min-w-0 overflow-hidden">
        <div
          v-if="selection?.kind === 'nodes'"
          class="flex h-full flex-col rounded-2xl border border-default bg-elevated/20 p-3"
          data-flow-multi-inspector
        >
          <div class="flex items-start gap-2.5">
            <span
              class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/20"
            >
              <UIcon name="i-lucide-box-select" class="size-4" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold text-highlighted">
                批量操作 · {{ selectedNodes.length }} 个节点
              </p>
              <p class="truncate text-10 text-dimmed">拖动任一选中节点可整体移动</p>
            </div>
          </div>
          <div class="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
            <div class="space-y-1.5 rounded-xl bg-default/60 p-2.5">
              <p class="text-10 font-semibold tracking-[0.08em] text-dimmed uppercase">对齐</p>
              <div class="grid grid-cols-3 gap-1">
                <UButton
                  v-for="item in [
                    { label: '左对齐', mode: 'left' as const },
                    { label: '水平居中', mode: 'center-x' as const },
                    { label: '右对齐', mode: 'right' as const },
                    { label: '顶对齐', mode: 'top' as const },
                    { label: '垂直居中', mode: 'middle-y' as const },
                    { label: '底对齐', mode: 'bottom' as const },
                  ]"
                  :key="item.mode"
                  :label="item.label"
                  color="neutral"
                  variant="soft"
                  size="xs"
                  :data-flow-align="item.mode"
                  @click="alignSelection(item.mode)"
                />
              </div>
            </div>
            <div class="space-y-1.5 rounded-xl bg-default/60 p-2.5">
              <p class="text-10 font-semibold tracking-[0.08em] text-dimmed uppercase">分布</p>
              <div class="grid grid-cols-2 gap-1">
                <UButton
                  label="水平分布"
                  icon="i-lucide-arrow-left-right"
                  color="neutral"
                  variant="soft"
                  size="xs"
                  :disabled="selectedNodes.length < 3"
                  data-flow-distribute="x"
                  @click="distributeSelection('x')"
                />
                <UButton
                  label="垂直分布"
                  icon="i-lucide-arrow-up-down"
                  color="neutral"
                  variant="soft"
                  size="xs"
                  :disabled="selectedNodes.length < 3"
                  data-flow-distribute="y"
                  @click="distributeSelection('y')"
                />
              </div>
            </div>
            <ul class="space-y-1 rounded-xl bg-default/60 p-2.5 text-11 text-muted">
              <li v-for="node in selectedNodes" :key="node.key" class="flex items-center gap-1.5">
                <span class="size-1.5 rounded-full bg-primary" />
                <span class="truncate">{{ node.label }}</span>
                <span class="ml-auto font-mono text-10 text-dimmed">{{ node.key }}</span>
              </li>
            </ul>
          </div>
          <div class="mt-3 flex gap-1.5 border-t border-default/70 pt-3">
            <UButton
              icon="i-lucide-copy-plus"
              label="复制"
              color="neutral"
              variant="soft"
              size="xs"
              block
              @click="designer.duplicateSelection"
            />
            <UButton
              icon="i-lucide-trash-2"
              label="删除"
              color="error"
              variant="soft"
              size="xs"
              block
              @click="designer.removeSelection"
            />
          </div>
        </div>
        <FlowInspector
          v-else
          :node="selectedNode"
          :edge="selectedEdge"
          :nodes="nodes"
          :upstream="upstream"
          :downstream="downstream"
          :definition="selectedDefinition"
          :forms="forms"
          @update-node="onInspectorNodeUpdate"
          @update-edge="onInspectorEdgeUpdate"
          @reconnect-edge="onInspectorReconnect"
          @remove="designer.removeSelection"
          @duplicate="designer.duplicateSelection"
        >
          <template v-if="$slots.inspector" #inspector="slotProps">
            <slot name="inspector" v-bind="slotProps" />
          </template>
        </FlowInspector>
      </aside>
    </div>

    <UModal v-model:open="shortcutsOpen" title="快捷键" description="焦点不在输入框时生效">
      <template #body>
        <dl class="space-y-1.5">
          <div
            v-for="item in shortcuts"
            :key="item.label"
            class="flex items-center justify-between gap-4 rounded-lg px-2 py-1.5 odd:bg-elevated/40"
          >
            <dt class="text-sm text-muted">{{ item.label }}</dt>
            <dd>
              <kbd
                class="rounded-sm border border-default bg-default px-1.5 py-0.5 font-mono text-11 text-highlighted shadow-xs"
              >
                {{ item.keys }}
              </kbd>
            </dd>
          </div>
        </dl>
      </template>
      <template #footer>
        <div class="flex w-full justify-end">
          <UButton label="关闭" color="neutral" variant="ghost" @click="shortcutsOpen = false" />
        </div>
      </template>
    </UModal>

    <UModal
      v-model:open="importOpen"
      title="导入流程"
      description="粘贴导出的 JSON；导入后会归一化节点 key 并丢弃非法连线。"
    >
      <template #body>
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <p class="text-11 text-muted">粘贴 JSON，或从本地文件读取。</p>
            <UButton
              icon="i-lucide-folder-open"
              label="选择文件"
              color="neutral"
              variant="soft"
              size="xs"
              @click="pickImportFile"
            />
            <input
              ref="fileInput"
              type="file"
              accept="application/json,.json"
              class="hidden"
              @change="onImportFile"
            />
          </div>
          <UTextarea
            v-model="importText"
            :rows="10"
            class="w-full font-mono"
            placeholder='{"version":1,"id":"flow","nodes":[],"edges":[]}'
          />
          <p v-if="importError" class="text-sm text-error">{{ importError }}</p>
        </div>
      </template>
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton label="取消" color="neutral" variant="ghost" @click="importOpen = false" />
          <UButton
            label="导入"
            color="primary"
            :disabled="!importText.trim()"
            @click="handleImport"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
