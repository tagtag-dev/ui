import { computed, ref } from "vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import {
  addFieldTo,
  childrenOf,
  cloneSchema,
  createFormSchema,
  duplicateField,
  findField,
  findParent,
  flattenFields,
  leafFields,
  moveField,
  moveFieldTo,
  removeField,
  shiftField,
  updateField,
  validateFormSchema,
} from "../operations";
import {
  commonInspectorFields,
  createFieldFromWidget,
  defaultWidgetRegistry,
  type WidgetDefinition,
  type WidgetRegistry,
} from "../registry";
import { createFormState, toFormFields } from "../rules";
import {
  parseFormSchema,
  serializeFormSchema,
  serializeFormSchemaToString,
  type SerializedFormSchema,
} from "../serialize";
import type { DesignField, DesignerDragPayload, FormSchemaV1, SchemaIssue } from "../types";

export interface UseFormDesignerOptions {
  schema?: Partial<FormSchemaV1>;
  registry?: WidgetRegistry;
  historyLimit?: number;
  /** 连续编辑合并为一步撤销的时间窗口，默认 700ms。 */
  editWindowMs?: number;
  /** 可注入时钟，便于测试历史合并。 */
  now?: () => number;
  onChange?: (schema: FormSchemaV1) => void;
}

/** 表单设计器状态与纯操作入口（不依赖 DOM，可独立测试）。 */
export function useFormDesigner(options: UseFormDesignerOptions = {}) {
  const registry = options.registry ?? defaultWidgetRegistry;
  const historyLimit = Number.isFinite(options.historyLimit)
    ? Math.max(1, Math.floor(options.historyLimit as number))
    : 50;
  const editWindowMs =
    Number.isFinite(options.editWindowMs) && (options.editWindowMs as number) >= 0
      ? (options.editWindowMs as number)
      : 700;
  const now = options.now ?? Date.now;

  const schema = ref<FormSchemaV1>(createFormSchema(options.schema));
  const selectedKey = ref<string | null>(schema.value.fields[0]?.key ?? null);
  const mode = ref<"design" | "preview">("design");
  const dragPayload = ref<DesignerDragPayload | null>(null);
  const dropIndex = ref<number | null>(null);
  const dropParentKey = ref<string | null>(null);
  const past = ref<FormSchemaV1[]>([]);
  const future = ref<FormSchemaV1[]>([]);
  const previewState = ref<Record<string, unknown>>(createFormState(schema.value.fields));
  let lastEdit: { tag: string; at: number } | null = null;

  const fields = computed(() => schema.value.fields);
  const allFields = computed(() => flattenFields(schema.value.fields));
  const leafList = computed(() => leafFields(schema.value.fields));
  const fieldCount = computed(() => leafList.value.length);
  const containerCount = computed(() => allFields.value.length - leafList.value.length);
  const widgets = computed(() => registry.list());
  const widgetGroups = computed(() => registry.groups());
  const selectedField = computed<DesignField | null>(() =>
    selectedKey.value ? (findField(schema.value.fields, selectedKey.value) ?? null) : null,
  );
  const selectedParent = computed<DesignField | null>(() =>
    selectedKey.value ? findParent(schema.value.fields, selectedKey.value) : null,
  );
  const selectedSiblings = computed<DesignField[]>(() => {
    if (!selectedKey.value) return fields.value;
    return selectedParent.value?.children ?? fields.value;
  });
  const selectedDefinition = computed<WidgetDefinition | undefined>(() =>
    selectedField.value ? registry.get(selectedField.value.widget) : undefined,
  );
  const inspectorFields = computed<FormFieldSchema[]>(() => {
    if (selectedField.value?.container) return [];
    return selectedDefinition.value?.inspector ?? commonInspectorFields();
  });
  const issues = computed<SchemaIssue[]>(() => validateFormSchema(schema.value));
  const canUndo = computed(() => past.value.length > 0);
  const canRedo = computed(() => future.value.length > 0);
  const previewFields = computed<FormFieldSchema[]>(() => toFormFields(fields.value));

  function notify(): void {
    options.onChange?.(schema.value);
  }

  /** 结束当前编辑批次，下一次编辑会单独记一步历史。 */
  function breakEdit(): void {
    lastEdit = null;
  }

  function setSchema(next: FormSchemaV1, record = true, coalesce = false): void {
    if (next === schema.value) return;
    if (record) {
      if (!coalesce || past.value.length === 0) {
        past.value = [...past.value, cloneSchema(schema.value)].slice(-historyLimit);
      }
      future.value = [];
    }
    schema.value = next;
    previewState.value = createFormState(next.fields);
    if (selectedKey.value && !findField(next.fields, selectedKey.value)) {
      selectedKey.value = null;
    }
    notify();
  }

  function select(key: string | null): void {
    selectedKey.value = key;
  }

  function add(
    widget: string,
    index?: number,
    parentKey: string | null = null,
  ): DesignField | undefined {
    const definition = registry.get(widget);
    if (!definition) return undefined;
    breakEdit();
    const field = createFieldFromWidget(definition, schema.value);
    setSchema(addFieldTo(schema.value, parentKey, field, index));
    selectedKey.value = field.key;
    return field;
  }

  /**
   * 局部更新字段。同一 `tag` 在时间窗口内的连续修改合并为一步撤销；
   * 传 `null` 表示本次修改必须单独记录。
   */
  function update(
    key: string,
    patch: Partial<Omit<DesignField, "key">>,
    tag: string | null = key,
  ): void {
    const at = now();
    const coalesce = tag !== null && lastEdit?.tag === tag && at - lastEdit.at <= editWindowMs;
    lastEdit = tag === null ? null : { tag, at };
    setSchema(updateField(schema.value, key, patch), true, coalesce);
  }

  function remove(key: string): void {
    const target = findField(schema.value.fields, key);
    if (!target) return;
    const parent = findParent(schema.value.fields, key);
    const siblings = parent?.children ?? schema.value.fields;
    const index = siblings.findIndex((field) => field.key === key);
    breakEdit();
    const wasSelected = selectedKey.value === key;
    const next = removeField(schema.value, key);
    setSchema(next);
    if (wasSelected) {
      const nextParent = parent ? findField(next.fields, parent.key) : null;
      const nextSiblings = nextParent ? (nextParent.children ?? []) : next.fields;
      const fallback = nextSiblings[Math.min(index, nextSiblings.length - 1)];
      selectedKey.value = fallback?.key ?? parent?.key ?? null;
    }
  }

  function move(key: string, toIndex: number): void {
    breakEdit();
    setSchema(moveField(schema.value, key, toIndex));
    selectedKey.value = key;
  }

  /** 跨容器移动（拖拽到分组 / 标签页内部）。 */
  function moveTo(key: string, parentKey: string | null, toIndex?: number): void {
    breakEdit();
    setSchema(moveFieldTo(schema.value, key, parentKey, toIndex));
    selectedKey.value = key;
  }

  function shift(key: string, delta: number): void {
    breakEdit();
    setSchema(shiftField(schema.value, key, delta));
  }

  function duplicate(key: string): void {
    const target = findField(schema.value.fields, key);
    if (!target) return;
    breakEdit();
    setSchema(duplicateField(schema.value, key));
    // 复制后的节点插在原节点之后，按 name 差异重新定位。
    const parent = findParent(schema.value.fields, key);
    const siblings = parent?.children ?? schema.value.fields;
    const index = siblings.findIndex((field) => field.key === key);
    const created = () => {
      const list = parent
        ? (findField(schema.value.fields, parent.key)?.children ?? [])
        : schema.value.fields;
      return list[index + 1];
    };
    const next = created();
    if (next) selectedKey.value = next.key;
  }

  function setTitle(title: string): void {
    if ((schema.value.title ?? "") === title) return;
    breakEdit();
    setSchema({ ...schema.value, title: title || undefined });
  }

  function replaceSchema(next: Partial<FormSchemaV1>, record = true): void {
    const normalized = createFormSchema(next);
    breakEdit();
    if (!record) {
      past.value = [];
      future.value = [];
    }
    selectedKey.value = normalized.fields[0]?.key ?? null;
    setSchema(normalized, record);
  }

  function restoreSelection(fields: DesignField[]): void {
    if (selectedKey.value && !findField(fields, selectedKey.value)) selectedKey.value = null;
  }

  function undo(): void {
    const previous = past.value[past.value.length - 1];
    if (!previous) return;
    breakEdit();
    const current = cloneSchema(schema.value);
    past.value = past.value.slice(0, -1);
    future.value = [current, ...future.value];
    schema.value = previous;
    previewState.value = createFormState(previous.fields);
    restoreSelection(previous.fields);
    notify();
  }

  function redo(): void {
    const next = future.value[0];
    if (!next) return;
    breakEdit();
    const current = cloneSchema(schema.value);
    future.value = future.value.slice(1);
    past.value = [...past.value, current].slice(-historyLimit);
    schema.value = next;
    previewState.value = createFormState(next.fields);
    restoreSelection(next.fields);
    notify();
  }

  function setMode(next: "design" | "preview"): void {
    if (mode.value === next) return;
    if (next === "preview") previewState.value = createFormState(schema.value.fields);
    mode.value = next;
  }

  function togglePreview(): void {
    setMode(mode.value === "preview" ? "design" : "preview");
  }

  function resetPreviewState(): void {
    previewState.value = createFormState(schema.value.fields);
  }

  function exportSchema(): SerializedFormSchema {
    return serializeFormSchema(schema.value);
  }

  function exportJSON(space = 2): string {
    return serializeFormSchemaToString(schema.value, space);
  }

  function importSchema(input: unknown): FormSchemaV1 {
    const parsed = parseFormSchema(input);
    breakEdit();
    selectedKey.value = parsed.fields[0]?.key ?? null;
    setSchema(parsed);
    return parsed;
  }

  function startDrag(payload: DesignerDragPayload): void {
    dragPayload.value = payload;
    dropIndex.value = null;
    dropParentKey.value = null;
  }

  function setDropIndex(index: number | null, parentKey: string | null = null): void {
    dropIndex.value = index;
    dropParentKey.value = parentKey;
  }

  function endDrag(): void {
    dragPayload.value = null;
    dropIndex.value = null;
    dropParentKey.value = null;
  }

  /** 拖拽落点：用于画布判断插入线位置。 */
  const dropTarget = computed(() =>
    dropIndex.value === null ? null : { parentKey: dropParentKey.value, index: dropIndex.value },
  );

  /** 当前选中节点的兄弟节点（用于「上移 / 下移」与排序）。 */
  function siblingsOf(key: string): DesignField[] {
    const parent = findParent(schema.value.fields, key);
    return parent?.children ?? schema.value.fields;
  }

  return {
    registry,
    schema,
    fields,
    allFields,
    fieldCount,
    containerCount,
    widgets,
    widgetGroups,
    selectedKey,
    selectedField,
    selectedParent,
    selectedSiblings,
    selectedDefinition,
    inspectorFields,
    issues,
    mode,
    dragPayload,
    dropIndex,
    dropTarget,
    canUndo,
    canRedo,
    previewFields,
    previewState,
    select,
    add,
    update,
    remove,
    move,
    moveTo,
    shift,
    duplicate,
    setTitle,
    replaceSchema,
    undo,
    redo,
    setMode,
    togglePreview,
    resetPreviewState,
    exportSchema,
    exportJSON,
    importSchema,
    startDrag,
    setDropIndex,
    endDrag,
    siblingsOf,
    childrenOf: (parentKey: string | null) => childrenOf(schema.value.fields, parentKey),
  };
}

export type UseFormDesignerReturn = ReturnType<typeof useFormDesigner>;
