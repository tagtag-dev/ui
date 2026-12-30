<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, useTemplateRef } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UModal from "@nuxt/ui/components/Modal.vue";
import UTextarea from "@nuxt/ui/components/Textarea.vue";
import { useFormDesigner } from "../composables/useFormDesigner";
import { useDesignerShortcuts } from "../composables/useDesignerShortcuts";
import { findField, findParent } from "../operations";
import {
  FORM_GRID_COLUMNS,
  type DesignField,
  type DesignerDragPayload,
  type DesignerDropTarget,
  type FormSchemaV1,
} from "../types";
import type { WidgetRegistry } from "../registry";
import DesignerCanvas from "./DesignerCanvas.vue";
import DesignerInspector from "./DesignerInspector.vue";
import DesignerOutline from "./DesignerOutline.vue";
import DesignerPalette from "./DesignerPalette.vue";

const { initialSchema, registry } = defineProps<{
  initialSchema?: Partial<FormSchemaV1>;
  registry?: WidgetRegistry;
}>();

const emit = defineEmits<{
  change: [schema: FormSchemaV1];
  export: [json: string];
}>();

const designer = useFormDesigner({
  schema: initialSchema,
  registry: registry,
  onChange: (next) => emit("change", next),
});

const {
  schema,
  fields,
  fieldCount,
  containerCount,
  widgetGroups,
  selectedKey,
  selectedKeys,
  selectedField,
  selectedFields,
  selectedParent,
  selectedDefinition,
  inspectorFields,
  issues,
  mode,
  dropTarget,
  dragPayload,
  canUndo,
  canRedo,
  previewFields,
  previewState,
} = designer;

const exportHint = ref("");
let exportTimer: number | undefined;
let exportToken = 0;
let importReadToken = 0;
const activeTabs = reactive<Record<string, string>>({});
const importOpen = ref(false);
const importText = ref("");
const importError = ref("");
const fileInput = useTemplateRef<HTMLInputElement>("fileInput");
const shortcutsOpen = ref(false);
const sideTab = ref<"widgets" | "outline">("widgets");
const showGuides = ref(false);
const SIDE_TABS = [
  { key: "widgets" as const, label: "组件", icon: "i-lucide-blocks" },
  { key: "outline" as const, label: "结构", icon: "i-lucide-list-tree" },
];

/** 物料图标索引，供结构大纲复用同一套图标。 */
const widgetIcons = computed(() => {
  const map: Record<string, string> = {};
  for (const group of widgetGroups.value) {
    for (const widget of group.widgets) {
      if (widget.icon) map[widget.widget] = widget.icon;
    }
  }
  return map;
});

/** 点击物料时的默认落点：选中容器本身，或选中字段所在的容器。 */
const addTargetKey = computed(() => {
  const current = selectedField.value;
  if (!current) return null;
  return current.container ? current.key : (selectedParent.value?.key ?? null);
});
/** 选中普通字段时，点击物料会插到该字段之后。 */
const insertAfterKey = computed(() => {
  const current = selectedField.value;
  return current && !current.container ? current.key : null;
});
const paletteHint = computed(() => {
  const current = selectedField.value;
  if (!current) return "点击会追加到表单末尾。";
  if (current.container) {
    const label = current.label || current.name || "未命名容器";
    return `点击会加入选中的容器「${label}」。`;
  }
  const label = current.label || current.name || "未命名字段";
  return `点击会插入到选中字段「${label}」之后。`;
});
const shortcuts: Array<{ label: string; keys: string }> = [
  { label: "撤销 / 重做", keys: "⌘/Ctrl + Z / ⇧⌘/Ctrl + Z" },
  { label: "复制字段", keys: "⌘/Ctrl + D" },
  { label: "删除字段", keys: "Delete / Backspace" },
  { label: "取消选择", keys: "Escape" },
  { label: "多选字段", keys: "Shift / ⌘ / Ctrl + 点击（同父级）" },
  { label: "调整顺序", keys: "Alt + ↑ / Alt + ↓" },
  { label: "调整列宽（拖拽中 Esc 取消）", keys: "拖拽右缘 / 手柄 ← →" },
  { label: "恢复整行宽", keys: "双击右缘手柄" },
];

function onPaletteDragStart(widget: string): void {
  designer.startDrag({ type: "widget", widget });
}

/** 点击物料：优先放进当前选中的容器，其次是选中字段所在容器，否则追加到顶层。 */
function onPaletteAdd(widget: string): void {
  const parentKey = addTargetKey.value;
  const current = selectedField.value;
  let index: number | undefined;
  if (current && !current.container) {
    const siblings = designer.siblingsOf(current.key);
    const at = siblings.findIndex((field) => field.key === current.key);
    if (at >= 0) index = at + 1;
  }
  const created = designer.add(widget, index, parentKey);
  const parent = parentKey ? findField(schema.value.fields, parentKey) : null;
  if (created && parent?.container === "tabs") {
    const tab = activeTabs[parent.key] ?? parent.tabs?.[0]?.key ?? "default";
    designer.update(created.key, { tab }, null);
  }
}

function onTabChange(key: string, tab: string): void {
  activeTabs[key] = tab;
}

/** 选中并把画布中的节点滚动到可视区域，供结构大纲与校验问题复用。 */
function selectAndReveal(key: string): void {
  designer.select(key);
  void nextTick(() => {
    if (typeof document === "undefined") return;
    const target = Array.from(document.querySelectorAll<HTMLElement>("[data-field-key]")).find(
      (element) => element.dataset.fieldKey === key,
    );
    if (typeof target?.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
}

function onIssueClick(key?: string): void {
  if (key) selectAndReveal(key);
}

function onCanvasSelect(key: string, additive = false): void {
  if (additive) designer.toggleSelection(key);
  else designer.select(key);
}

function onCanvasDragStart(payload: DesignerDragPayload): void {
  designer.startDrag(payload);
}

/** 落点归一化：放进标签页时写入 tab，放进普通容器时清除 tab。 */
function applyDropTab(key: string, target: DesignerDropTarget): void {
  const parent = target.parentKey ? findField(schema.value.fields, target.parentKey) : null;
  const field = findField(schema.value.fields, key);
  if (!field) return;
  if (parent?.container === "tabs") {
    const tab = target.tab ?? parent.tabs?.[0]?.key ?? "default";
    if (field.tab !== tab) designer.update(key, { tab }, null);
    return;
  }
  if (field.tab !== undefined) designer.update(key, { tab: undefined }, null);
}

function onDropIndex(target: DesignerDropTarget): void {
  designer.setDropIndex(target.index, target.parentKey);
}

function onDropAt(target: DesignerDropTarget): void {
  const payload = dragPayload.value;
  if (!payload) return;
  if (payload.type === "widget") {
    const created = designer.add(payload.widget, target.index, target.parentKey);
    if (created) applyDropTab(created.key, target);
  } else {
    const keys = payload.keys && payload.keys.length > 1 ? payload.keys : [payload.key];
    const sourceParentKey = findParent(schema.value.fields, payload.key)?.key ?? null;
    if (keys.length > 1) {
      const allSameParent = keys.every(
        (key) => (findParent(schema.value.fields, key)?.key ?? null) === target.parentKey,
      );
      if (allSameParent) {
        designer.moveMany(keys, target.index);
        for (const key of keys) applyDropTab(key, target);
      }
      designer.endDrag();
      return;
    }
    const siblings = designer.siblingsOf(payload.key);
    const current = siblings.findIndex((field) => field.key === payload.key);
    const sameParent = sourceParentKey === target.parentKey;
    const index =
      sameParent && current >= 0 && target.index > current ? target.index - 1 : target.index;
    designer.moveTo(payload.key, target.parentKey, index);
    applyDropTab(payload.key, target);
  }
  designer.endDrag();
}

function onResizeSpan(key: string, span: number, coalesce: boolean): void {
  designer.update(key, { span }, coalesce ? `${key}:span` : null);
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
  link.download = `${schema.value.id || "form-schema"}.json`;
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

function handleImport(): void {
  try {
    designer.importSchema(importText.value);
    importOpen.value = false;
  } catch (error) {
    importError.value = error instanceof Error ? error.message : "无法解析 Schema";
  }
}

useDesignerShortcuts({
  designer,
  selectedKey,
  selectedKeys,
  blocked: () => importOpen.value || shortcutsOpen.value,
});

onBeforeUnmount(() => {
  if (exportTimer !== undefined) window.clearTimeout(exportTimer);
});

defineExpose({ designer });
</script>

<template>
  <div
    class="@container flex flex-col overflow-hidden rounded-2xl border border-default bg-default shadow-card"
  >
    <div
      class="relative border-b border-default/70 bg-linear-to-r from-primary/5 via-default to-default px-3 py-2.5 sm:px-4"
    >
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary/10 to-primary/5 text-primary shadow-xs ring-1 ring-primary/15"
        >
          <UIcon name="i-lucide-layout-template" class="size-5" />
        </span>
        <div class="flex min-w-0 flex-col gap-0.5">
          <UInput
            :model-value="schema.title ?? ''"
            placeholder="未命名表单"
            size="sm"
            class="w-44 sm:w-52"
            @update:model-value="onTitleUpdate"
          />
          <p class="flex items-center gap-1.5 pl-0.5 text-11 text-dimmed">
            <span>{{ fieldCount }} 个字段</span>
            <span class="size-0.5 rounded-full bg-current" />
            <span>{{ containerCount }} 个容器</span>
            <span class="size-0.5 rounded-full bg-current" />
            <span>{{ FORM_GRID_COLUMNS }} 栅格</span>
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
          <span
            class="inline-flex items-center gap-1 rounded-lg bg-elevated/70 px-2 py-1 text-11 font-medium text-muted"
          >
            <UIcon name="i-lucide-grid-3x3" class="size-3.5 text-dimmed" />
            {{ FORM_GRID_COLUMNS }} 栅格
          </span>

          <UButton
            icon="i-lucide-settings-2"
            label="页面设置"
            color="neutral"
            variant="ghost"
            size="sm"
            @click="designer.select(null)"
          />

          <span class="mx-0.5 h-5 w-px bg-default" />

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
            icon="i-lucide-keyboard"
            color="neutral"
            variant="ghost"
            size="sm"
            aria-label="快捷键"
            @click="shortcutsOpen = true"
          />

          <span class="mx-0.5 h-5 w-px bg-default" />

          <UButton
            :icon="mode === 'preview' ? 'i-lucide-pencil' : 'i-lucide-eye'"
            :label="mode === 'preview' ? '返回设计' : '预览'"
            color="primary"
            :variant="mode === 'preview' ? 'solid' : 'soft'"
            size="sm"
            @click="designer.togglePreview"
          />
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
        <UIcon name="i-lucide-layout-panel-top" class="size-3.5" />
        先放容器，再拖字段
      </span>
      <span class="inline-flex items-center gap-1.5">
        <UIcon name="i-lucide-hand-pointer" class="size-3.5" />
        点击字段编辑属性
      </span>
      <span class="hidden items-center gap-1.5 sm:inline-flex">
        <UIcon name="i-lucide-move-horizontal" class="size-3.5" />
        拖动组件右缘调列宽
      </span>
      <span class="inline-flex items-center gap-1.5">
        <UIcon name="i-lucide-undo-2" class="size-3.5" />
        <kbd class="rounded-sm border border-default bg-default px-1 font-mono text-10 text-muted">
          ⌘Z
        </kbd>
        撤销
      </span>
      <button
        type="button"
        class="ml-auto inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-11 font-medium text-primary transition-colors hover:bg-primary/10"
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
      <div class="min-w-0 space-y-1">
        <p class="text-11 font-medium">发现 {{ issues.length }} 个问题，点击可定位字段</p>
        <ul class="space-y-0.5">
          <li v-for="issue in issues" :key="`${issue.path}-${issue.code}`">
            <button
              v-if="issue.key"
              type="button"
              class="text-left underline-offset-2 hover:underline"
              @click="onIssueClick(issue.key)"
            >
              {{ issue.message }}
            </button>
            <span v-else>{{ issue.message }}</span>
          </li>
        </ul>
      </div>
    </div>

    <div
      class="grid min-h-0 flex-1"
      :class="
        mode === 'design'
          ? 'grid-cols-1 @min-[620px]:grid-cols-[168px_minmax(0,1fr)_236px] @min-[1040px]:grid-cols-[216px_minmax(0,1fr)_318px]'
          : 'grid-cols-1'
      "
    >
      <aside
        v-if="mode === 'design'"
        class="flex min-h-0 min-w-0 flex-col gap-2 overflow-hidden border-b border-default/60 bg-elevated/20 p-3 @min-[620px]:border-r @min-[620px]:border-b-0"
      >
        <div class="flex rounded-lg bg-elevated/70 p-0.5">
          <button
            v-for="item in SIDE_TABS"
            :key="item.key"
            type="button"
            class="flex flex-1 items-center justify-center gap-1 rounded-md px-1.5 py-1 text-11 font-medium transition"
            :class="
              sideTab === item.key
                ? 'bg-default text-highlighted shadow-xs'
                : 'text-muted hover:text-highlighted'
            "
            :aria-pressed="sideTab === item.key"
            @click="sideTab = item.key"
          >
            <UIcon :name="item.icon" class="size-3.5" />
            {{ item.label }}
          </button>
        </div>

        <div class="min-h-0 flex-1">
          <DesignerPalette
            v-if="sideTab === 'widgets'"
            :groups="widgetGroups"
            :hint="paletteHint"
            @add="onPaletteAdd"
            @drag-start="onPaletteDragStart"
            @drag-end="designer.endDrag"
          />
          <div v-else class="h-full overflow-y-auto pr-0.5">
            <div class="mb-2 flex items-center justify-between gap-2">
              <p class="text-11 font-semibold tracking-[0.08em] text-dimmed uppercase">结构大纲</p>
              <span class="rounded-full bg-elevated px-1.5 py-0.5 text-10 font-medium text-dimmed">
                {{ fieldCount }} 字段
              </span>
            </div>
            <DesignerOutline
              v-if="fields.length > 0"
              :fields="fields"
              :selected-key="selectedKey"
              :icons="widgetIcons"
              @select="selectAndReveal"
            />
            <p
              v-else
              class="rounded-lg border border-dashed border-default px-3 py-6 text-center text-11 text-muted"
            >
              画布还是空的，先放入容器或字段。
            </p>
          </div>
        </div>
      </aside>

      <section
        class="min-h-0 min-w-0 overflow-y-auto"
        :class="mode === 'design' ? 'p-3 sm:p-4' : 'bg-elevated/20 p-3 sm:p-5'"
      >
        <DesignerCanvas
          :fields="fields"
          :selected-key="mode === 'design' ? selectedKey : null"
          :selected-keys="mode === 'design' ? selectedKeys : []"
          :add-target-key="addTargetKey"
          :insert-after-key="mode === 'design' ? insertAfterKey : null"
          :show-guides="showGuides"
          :drop-target="dropTarget"
          :mode="mode"
          :preview-fields="previewFields"
          :preview-state="previewState"
          :active-tabs="activeTabs"
          @select="onCanvasSelect"
          @remove="designer.remove"
          @duplicate="designer.duplicate"
          @shift="designer.shift"
          @preview-reset="designer.resetPreviewState"
          @drag-start="onCanvasDragStart"
          @drag-end="designer.endDrag"
          @drop-index="onDropIndex"
          @drop-at="onDropAt"
          @tab-change="onTabChange"
          @resize-span="onResizeSpan"
        />
      </section>

      <aside
        v-if="mode === 'design'"
        class="min-h-0 min-w-0 overflow-hidden border-t border-default/60 bg-elevated/20 p-3 @min-[620px]:border-t-0 @min-[620px]:border-l"
      >
        <div
          v-if="selectedKeys.length > 1"
          class="flex h-full flex-col rounded-2xl border border-primary/30 bg-elevated/20 p-3"
          data-batch-selection
        >
          <div class="flex items-start gap-2.5">
            <span
              class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15"
            >
              <UIcon name="i-lucide-layers" class="size-4" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold text-highlighted">
                已选 {{ selectedKeys.length }} 项
              </p>
              <p class="truncate text-10 text-dimmed">同父级批量操作</p>
            </div>
          </div>

          <div class="mt-4 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
            <div
              v-for="field in selectedFields"
              :key="field.key"
              class="flex items-center gap-2 rounded-lg bg-default/60 px-2.5 py-1.5 text-11"
            >
              <UIcon
                :name="field.container ? 'i-lucide-layout-panel-top' : 'i-lucide-square-pen'"
                class="size-3.5 shrink-0 text-dimmed"
              />
              <span class="min-w-0 flex-1 truncate text-muted">
                {{ field.label || field.name || "未命名字段" }}
              </span>
              <span class="shrink-0 font-mono text-10 text-dimmed">{{ field.key }}</span>
            </div>
            <p class="flex items-start gap-1 pt-1 text-10 leading-4 text-dimmed">
              <UIcon name="i-lucide-info" class="mt-0.5 size-3 shrink-0" />
              拖动任一选中项可整体排序；Shift / ⌘ / Ctrl + 点击继续加减选，只能选择同一容器内节点。
            </p>
          </div>

          <div class="mt-3 grid grid-cols-2 gap-1.5 border-t border-default/70 pt-3">
            <UButton
              icon="i-lucide-copy"
              label="复制所选"
              color="neutral"
              variant="soft"
              size="xs"
              block
              @click="designer.duplicateSelection()"
            />
            <UButton
              icon="i-lucide-trash-2"
              label="删除所选"
              color="error"
              variant="soft"
              size="xs"
              block
              @click="designer.removeSelection()"
            />
          </div>
        </div>

        <DesignerInspector
          v-else
          :field="selectedField"
          :fields="inspectorFields"
          :title="schema.title"
          :field-count="fieldCount"
          :container-count="containerCount"
          :show-guides="showGuides"
          :parent="selectedParent"
          :value-type="selectedDefinition?.valueType"
          :prop-fields="selectedDefinition?.propFields"
          :siblings="fields"
          @update="onInspectorUpdate"
          @remove="onInspectorRemove"
          @duplicate="onInspectorDuplicate"
          @shift="onInspectorShift"
          @select="designer.select"
          @update-page="designer.setTitle"
          @update-guides="showGuides = $event"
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
      title="导入 Schema"
      description="粘贴导出的 JSON；导入后会重新生成设计期字段 key。"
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
            placeholder='{"version":1,"id":"form","columns":24,"fields":[]}'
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
