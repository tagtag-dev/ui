<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UModal from "@nuxt/ui/components/Modal.vue";
import UTextarea from "@nuxt/ui/components/Textarea.vue";
import { useFormDesigner } from "../composables/useFormDesigner";
import type { DesignField, DesignerDragPayload, FormSchemaV1 } from "../types";
import type { WidgetRegistry } from "../registry";
import DesignerCanvas from "./DesignerCanvas.vue";
import DesignerInspector from "./DesignerInspector.vue";
import DesignerPalette from "./DesignerPalette.vue";

const props = defineProps<{
  initialSchema?: Partial<FormSchemaV1>;
  registry?: WidgetRegistry;
}>();

const emit = defineEmits<{
  change: [schema: FormSchemaV1];
  export: [json: string];
}>();

const designer = useFormDesigner({
  schema: props.initialSchema,
  registry: props.registry,
  onChange: (next) => emit("change", next),
});

const {
  schema,
  fields,
  widgetGroups,
  selectedKey,
  selectedField,
  selectedDefinition,
  inspectorFields,
  issues,
  mode,
  dropIndex,
  dragPayload,
  canUndo,
  canRedo,
  previewFields,
  previewState,
} = designer;

const exportHint = ref("");
const columnOptions: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4];
const importOpen = ref(false);
const importText = ref("");
const importError = ref("");
const shortcutsOpen = ref(false);
const shortcuts: Array<{ label: string; keys: string }> = [
  { label: "撤销 / 重做", keys: "⌘/Ctrl + Z / ⇧⌘/Ctrl + Z" },
  { label: "复制字段", keys: "⌘/Ctrl + D" },
  { label: "删除字段", keys: "Delete / Backspace" },
  { label: "取消选择", keys: "Escape" },
  { label: "调整顺序", keys: "Alt + ↑ / Alt + ↓" },
];

function onPaletteDragStart(widget: string): void {
  designer.startDrag({ type: "widget", widget });
}

function onCanvasDragStart(payload: DesignerDragPayload): void {
  designer.startDrag(payload);
}

function onDropAt(index: number): void {
  const payload = dragPayload.value;
  if (!payload) return;
  if (payload.type === "widget") {
    designer.add(payload.widget, index);
  } else {
    const current = schema.value.fields.findIndex((field) => field.key === payload.key);
    if (current >= 0) {
      const target = index > current ? index - 1 : index;
      designer.move(payload.key, target);
    }
  }
  designer.endDrag();
}

function onInspectorUpdate(patch: Partial<Omit<DesignField, "key">>, tag?: string): void {
  if (!selectedKey.value) return;
  designer.update(selectedKey.value, patch, tag === undefined ? undefined : tag);
}

function onInspectorRemove(): void {
  if (selectedKey.value) designer.remove(selectedKey.value);
}

function onInspectorDuplicate(): void {
  if (selectedKey.value) designer.duplicate(selectedKey.value);
}

function onInspectorShift(delta: number): void {
  if (selectedKey.value) designer.shift(selectedKey.value, delta);
}

function onTitleUpdate(value: string | number): void {
  designer.setTitle(String(value ?? ""));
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
    designer.select(null);
    return;
  }
  const active = selectedKey.value;
  if (!active) return;
  if (modifier && key === "d") {
    event.preventDefault();
    designer.duplicate(active);
    return;
  }
  if (event.key === "Delete" || event.key === "Backspace") {
    event.preventDefault();
    designer.remove(active);
    return;
  }
  if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
    event.preventDefault();
    designer.shift(active, event.key === "ArrowUp" ? -1 : 1);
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
      <UIcon name="i-lucide-layout-template" class="size-4 shrink-0 text-primary" />
      <UInput
        :model-value="schema.title ?? ''"
        placeholder="表单名称"
        size="sm"
        class="w-44"
        @update:model-value="onTitleUpdate"
      />
      <span class="text-xs text-muted">{{ fields.length }} 个字段</span>
      <div class="ml-auto flex flex-wrap items-center gap-1">
        <UButton
          v-for="column in columnOptions"
          :key="column"
          :label="`${column} 列`"
          size="xs"
          :color="schema.columns === column ? 'primary' : 'neutral'"
          :variant="schema.columns === column ? 'soft' : 'ghost'"
          @click="designer.setColumns(column)"
        />
        <span class="mx-1 h-4 w-px bg-default" />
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
          :icon="mode === 'preview' ? 'i-lucide-pencil' : 'i-lucide-eye'"
          :label="mode === 'preview' ? '返回设计' : '预览'"
          color="primary"
          variant="soft"
          size="sm"
          @click="designer.togglePreview"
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

    <div class="grid gap-3 lg:grid-cols-[190px_minmax(0,1fr)_300px]">
      <aside class="rounded-xl border border-default bg-default p-3">
        <h3 class="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">组件</h3>
        <DesignerPalette
          :groups="widgetGroups"
          @add="designer.add"
          @drag-start="onPaletteDragStart"
          @drag-end="designer.endDrag"
        />
      </aside>

      <section class="min-w-0 rounded-xl border border-default bg-default p-3">
        <DesignerCanvas
          :fields="fields"
          :columns="schema.columns"
          :selected-key="selectedKey"
          :drop-index="dropIndex"
          :mode="mode"
          :preview-fields="previewFields"
          :preview-state="previewState"
          @select="designer.select"
          @remove="designer.remove"
          @duplicate="designer.duplicate"
          @shift="designer.shift"
          @preview-reset="designer.resetPreviewState"
          @drag-start="onCanvasDragStart"
          @drag-end="designer.endDrag"
          @drop-index="designer.setDropIndex"
          @drop-at="onDropAt"
        />
      </section>

      <aside class="rounded-xl border border-default bg-default p-3">
        <div class="mb-2 flex items-center justify-between">
          <h3 class="text-xs font-semibold tracking-wide text-muted uppercase">属性</h3>
          <span v-if="selectedField" class="font-mono text-[11px] text-dimmed">
            {{ selectedField.key }}
          </span>
        </div>
        <DesignerInspector
          :field="selectedField"
          :fields="inspectorFields"
          :value-type="selectedDefinition?.valueType"
          :prop-fields="selectedDefinition?.propFields"
          :siblings="fields"
          @update="onInspectorUpdate"
          @remove="onInspectorRemove"
          @duplicate="onInspectorDuplicate"
          @shift="onInspectorShift"
        />
      </aside>
    </div>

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
      title="导入 Schema"
      description="粘贴导出的 JSON；导入后会重新生成设计期字段 key。"
    >
      <template #body>
        <div class="space-y-2">
          <UTextarea
            v-model="importText"
            :rows="10"
            class="w-full font-mono"
            placeholder='{"version":1,"id":"form","columns":2,"fields":[]}'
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
