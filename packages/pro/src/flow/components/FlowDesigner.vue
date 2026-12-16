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
  try {
    await navigator.clipboard?.writeText(json);
    exportHint.value = "已复制 JSON";
  } catch {
    exportHint.value = "已生成 JSON";
  }
  window.setTimeout(() => {
    exportHint.value = "";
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
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));

defineExpose({ designer });
</script>

<template>
  <div class="space-y-3">
    <div
      class="flex flex-wrap items-center gap-2 rounded-xl border border-default bg-default px-3 py-2"
    >
      <UIcon name="i-lucide-workflow" class="size-4 shrink-0 text-primary" />
      <UInput
        :model-value="schema.title ?? ''"
        placeholder="流程名称"
        size="sm"
        class="w-44"
        @update:model-value="onTitleUpdate"
      />
      <span class="text-xs text-muted">{{ nodes.length }} 节点 · {{ edges.length }} 连线</span>
      <div class="ml-auto flex flex-wrap items-center gap-1">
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
          color="neutral"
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
        <UButton
          icon="i-lucide-upload"
          label="导入"
          color="neutral"
          variant="soft"
          size="sm"
          @click="openImport"
        />
        <UButton
          icon="i-lucide-download"
          label="导出 JSON"
          color="neutral"
          variant="soft"
          size="sm"
          @click="handleExport"
        />
        <span v-if="exportHint" class="text-xs text-primary">{{ exportHint }}</span>
      </div>
    </div>

    <div
      v-if="issues.length > 0"
      class="space-y-1 rounded-xl border border-warning/30 bg-warning/10 px-3 py-2 text-sm text-warning"
    >
      <p v-for="issue in issues" :key="`${issue.path}-${issue.code}`">{{ issue.message }}</p>
    </div>

    <div
      v-if="runtime"
      class="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-default bg-default px-3 py-2 text-xs text-muted"
    >
      <span class="font-medium text-highlighted">运行态</span>
      <span class="flex items-center gap-1.5">
        <span class="size-2 rounded-full bg-primary" />进行中
      </span>
      <span class="flex items-center gap-1.5">
        <span class="size-2 rounded-full bg-success" />已完成
      </span>
      <span class="flex items-center gap-1.5">
        <span class="size-2 rounded-full bg-error" />异常
      </span>
      <span class="ml-auto text-dimmed">已走过的连线转为绿色</span>
    </div>

    <div class="grid gap-3 lg:grid-cols-[190px_minmax(0,1fr)_268px]">
      <FlowPalette @add="(type: FlowNodeType) => designer.addNode(type)" />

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

    <p class="text-xs text-dimmed">
      提示：从左侧拖入节点；点击节点右侧圆点再点目标左侧圆点连线；Delete 删除选中，Alt +
      方向键微调位置。
    </p>

    <UModal v-model:open="shortcutsOpen" title="快捷键" description="焦点不在输入框时生效">
      <template #body>
        <dl class="space-y-2">
          <div
            v-for="item in shortcuts"
            :key="item.label"
            class="flex items-center justify-between gap-4 text-sm"
          >
            <dt class="text-muted">{{ item.label }}</dt>
            <dd>
              <kbd
                class="rounded border border-default bg-elevated px-1.5 py-0.5 font-mono text-[11px] text-highlighted"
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
