<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UModal from "@nuxt/ui/components/Modal.vue";
import UTextarea from "@nuxt/ui/components/Textarea.vue";
import { useFlowDesigner } from "../composables/useFlowDesigner";
import { getFlowNodeDefinition } from "../registry";
import type { FlowEdge, FlowNode, FlowNodeType, FlowRuntimeOverlay, FlowSchemaV1 } from "../types";
import FlowCanvas from "./FlowCanvas.vue";
import FlowInspector from "./FlowInspector.vue";
import FlowPalette from "./FlowPalette.vue";

const props = defineProps<{
  initialSchema?: Partial<FlowSchemaV1>;
  runtime?: FlowRuntimeOverlay;
}>();

const emit = defineEmits<{
  change: [schema: FlowSchemaV1];
  export: [json: string];
}>();

const designer = useFlowDesigner({
  schema: props.initialSchema,
  onChange: (next) => emit("change", next),
});

const { schema, nodes, edges, selection, selectedNode, selectedEdge, issues, canUndo, canRedo } =
  designer;

const exportHint = ref("");
let exportTimer: number | undefined;
let exportToken = 0;
const importOpen = ref(false);
const importText = ref("");
const importError = ref("");
const shortcutsOpen = ref(false);
const shortcuts: Array<{ label: string; keys: string }> = [
  { label: "撤销 / 重做", keys: "⌘/Ctrl + Z / ⇧⌘/Ctrl + Z" },
  { label: "复制节点", keys: "⌘/Ctrl + D" },
  { label: "删除选中", keys: "Delete / Backspace" },
  { label: "取消选择 / 连线", keys: "Escape" },
  { label: "微调节点", keys: "Alt + 方向键" },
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

function openImport(): void {
  importText.value = "";
  importError.value = "";
  importOpen.value = true;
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
  if (!selectedNode.value) return;
  if (modifier && key === "d") {
    event.preventDefault();
    designer.duplicateSelection();
    return;
  }
  if (event.altKey && event.key.startsWith("Arrow")) {
    event.preventDefault();
    const step = event.shiftKey ? 1 : 20;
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

defineExpose({ designer });
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-default bg-default shadow-sm">
    <div
      class="relative border-b border-default/70 bg-linear-to-r from-primary/[0.06] via-default to-default px-3 py-2.5 sm:px-4"
    >
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary/15 to-primary/5 text-primary shadow-xs ring-1 ring-primary/15"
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
          <p class="flex items-center gap-1.5 pl-0.5 text-[11px] text-dimmed">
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

        <div class="ml-auto flex flex-wrap items-center gap-1.5">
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
          <span v-if="exportHint" class="text-xs font-medium text-primary">{{ exportHint }}</span>
        </div>
      </div>
    </div>

    <div
      class="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-default/60 bg-elevated/30 px-3 py-1.5 text-[11px] text-dimmed sm:px-4"
    >
      <span class="inline-flex items-center gap-1.5">
        <UIcon name="i-lucide-mouse-pointer-2" class="size-3.5" />
        拖入节点编排
      </span>
      <span class="inline-flex items-center gap-1.5">
        <UIcon name="i-lucide-link" class="size-3.5" />
        圆点连线
      </span>
      <span class="inline-flex items-center gap-1.5">
        <UIcon name="i-lucide-layout-dashboard" class="size-3.5" />
        自动布局一键整理
      </span>
      <button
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
      class="flex gap-2 border-b border-warning/20 bg-warning/[0.07] px-3 py-2 text-xs text-warning sm:px-4"
    >
      <UIcon name="i-lucide-circle-alert" class="mt-0.5 size-3.5 shrink-0" />
      <ul class="space-y-0.5">
        <li v-for="issue in issues" :key="`${issue.path}-${issue.code}`">{{ issue.message }}</li>
      </ul>
    </div>

    <div
      v-if="runtime"
      class="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-default/60 bg-primary/[0.035] px-3 py-2 text-[11px] text-muted sm:px-4"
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

    <div class="grid gap-3 p-3 lg:grid-cols-[200px_minmax(0,1fr)_288px]">
      <FlowPalette class="min-w-0" @add="(type: FlowNodeType) => designer.addNode(type)" />

      <section class="min-w-0">
        <FlowCanvas
          :schema="schema"
          :selection="selection"
          :runtime="runtime"
          @select-node="designer.selectNode"
          @select-edge="designer.selectEdge"
          @clear="designer.clearSelection"
          @move-node="designer.moveNode"
          @move-end="designer.breakEdit"
          @connect="designer.connect"
          @add-node="(type: FlowNodeType, x: number, y: number) => designer.addNode(type, { x, y })"
        />
      </section>

      <aside class="min-w-0">
        <FlowInspector
          :node="selectedNode"
          :edge="selectedEdge"
          :upstream="upstream"
          :downstream="downstream"
          :definition="selectedDefinition"
          @update-node="onInspectorNodeUpdate"
          @update-edge="onInspectorEdgeUpdate"
          @remove="designer.removeSelection"
          @duplicate="designer.duplicateSelection"
        />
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
                class="rounded border border-default bg-default px-1.5 py-0.5 font-mono text-[11px] text-highlighted shadow-xs"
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
