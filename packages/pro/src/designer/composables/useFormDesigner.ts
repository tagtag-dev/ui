import { computed, ref } from "vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import {
  addField,
  cloneSchema,
  createFormSchema,
  duplicateField,
  moveField,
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
import type {
  DesignField,
  DesignerDragPayload,
  FormColumns,
  FormSchemaV1,
  SchemaIssue,
} from "../types";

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
  const historyLimit = options.historyLimit ?? 50;
  const editWindowMs = options.editWindowMs ?? 700;
  const now = options.now ?? Date.now;

  const schema = ref<FormSchemaV1>(createFormSchema(options.schema));
  const selectedKey = ref<string | null>(schema.value.fields[0]?.key ?? null);
  const mode = ref<"design" | "preview">("design");
  const dragPayload = ref<DesignerDragPayload | null>(null);
  const dropIndex = ref<number | null>(null);
  const past = ref<FormSchemaV1[]>([]);
  const future = ref<FormSchemaV1[]>([]);
  const previewState = ref<Record<string, unknown>>(createFormState(schema.value.fields));
  let lastEdit: { tag: string; at: number } | null = null;

  const fields = computed(() => schema.value.fields);
  const widgets = computed(() => registry.list());
  const widgetGroups = computed(() => registry.groups());
  const selectedField = computed<DesignField | null>(
    () => fields.value.find((field) => field.key === selectedKey.value) ?? null,
  );
  const selectedDefinition = computed<WidgetDefinition | undefined>(() =>
    selectedField.value ? registry.get(selectedField.value.widget) : undefined,
  );
  const inspectorFields = computed<FormFieldSchema[]>(
    () => selectedDefinition.value?.inspector ?? commonInspectorFields(),
  );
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
    if (selectedKey.value && !next.fields.some((field) => field.key === selectedKey.value)) {
      selectedKey.value = null;
    }
    notify();
  }

  function select(key: string | null): void {
    selectedKey.value = key;
  }

  function add(widget: string, index?: number): DesignField | undefined {
    const definition = registry.get(widget);
    if (!definition) return undefined;
    breakEdit();
    const field = createFieldFromWidget(definition, schema.value);
    setSchema(addField(schema.value, field, index));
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
    const index = schema.value.fields.findIndex((field) => field.key === key);
    if (index < 0) return;
    breakEdit();
    const wasSelected = selectedKey.value === key;
    const next = removeField(schema.value, key);
    setSchema(next);
    if (wasSelected) {
      const fallback = next.fields[Math.min(index, next.fields.length - 1)];
      selectedKey.value = fallback?.key ?? null;
    }
  }

  function move(key: string, toIndex: number): void {
    breakEdit();
    setSchema(moveField(schema.value, key, toIndex));
    selectedKey.value = key;
  }

  function shift(key: string, delta: number): void {
    breakEdit();
    setSchema(shiftField(schema.value, key, delta));
  }

  function duplicate(key: string): void {
    const index = schema.value.fields.findIndex((field) => field.key === key);
    if (index < 0) return;
    breakEdit();
    const next = duplicateField(schema.value, key);
    setSchema(next);
    const created = next.fields[index + 1];
    if (created) selectedKey.value = created.key;
  }

  function setColumns(columns: FormColumns): void {
    if (columns < 1 || columns > 4 || columns === schema.value.columns) return;
    breakEdit();
    setSchema({ ...schema.value, columns });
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

  function undo(): void {
    const previous = past.value[past.value.length - 1];
    if (!previous) return;
    breakEdit();
    const current = cloneSchema(schema.value);
    past.value = past.value.slice(0, -1);
    future.value = [current, ...future.value];
    schema.value = previous;
    previewState.value = createFormState(previous.fields);
    if (selectedKey.value && !previous.fields.some((field) => field.key === selectedKey.value)) {
      selectedKey.value = null;
    }
    notify();
  }

  function redo(): void {
    const next = future.value[0];
    if (!next) return;
    const current = cloneSchema(schema.value);
    future.value = future.value.slice(1);
    past.value = [...past.value, current].slice(-historyLimit);
    schema.value = next;
    previewState.value = createFormState(next.fields);
    if (selectedKey.value && !next.fields.some((field) => field.key === selectedKey.value)) {
      selectedKey.value = null;
    }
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
    selectedKey.value = parsed.fields[0]?.key ?? null;
    setSchema(parsed);
    return parsed;
  }

  function startDrag(payload: DesignerDragPayload): void {
    dragPayload.value = payload;
    dropIndex.value = null;
  }

  function setDropIndex(index: number | null): void {
    dropIndex.value = index;
  }

  function endDrag(): void {
    dragPayload.value = null;
    dropIndex.value = null;
  }

  return {
    registry,
    schema,
    fields,
    widgets,
    widgetGroups,
    selectedKey,
    selectedField,
    selectedDefinition,
    inspectorFields,
    issues,
    mode,
    dragPayload,
    dropIndex,
    canUndo,
    canRedo,
    previewFields,
    previewState,
    select,
    add,
    update,
    remove,
    move,
    shift,
    duplicate,
    setColumns,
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
  };
}

export type UseFormDesignerReturn = ReturnType<typeof useFormDesigner>;
