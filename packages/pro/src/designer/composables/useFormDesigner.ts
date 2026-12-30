import { computed, ref } from "vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import {
  addFieldTo,
  childrenOf,
  cloneSchema,
  createFormSchema,
  duplicateField,
  duplicateFields,
  findField,
  findParent,
  flattenFields,
  leafFields,
  moveField,
  moveFields,
  moveFieldTo,
  removeField,
  removeFields,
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
  const initialKey = schema.value.fields[0]?.key;
  const selectedKeys = ref<string[]>(initialKey ? [initialKey] : []);
  const selectedKey = computed<string | null>({
    get: () => selectedKeys.value[0] ?? null,
    set: (key) => {
      selectedKeys.value = key ? [key] : [];
    },
  });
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
  const selectedFields = computed<DesignField[]>(() =>
    selectedKeys.value
      .map((key) => findField(schema.value.fields, key))
      .filter((field): field is DesignField => Boolean(field)),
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
    if (selectedKeys.value.length > 0) {
      const existing = selectedKeys.value.filter((key) => findField(next.fields, key));
      if (existing.length !== selectedKeys.value.length) selectedKeys.value = existing;
    }
    notify();
  }

  /** 查找节点的直接父级 key；顶层返回 null。 */
  function parentKeyOf(key: string): string | null {
    return findParent(schema.value.fields, key)?.key ?? null;
  }

  function select(key: string | null): void {
    selectedKeys.value = key ? [key] : [];
  }

  /** 加选 / 取消加选：仅允许同一父级下的多选，跨父级时改为单选。 */
  function toggleSelection(key: string): void {
    if (!findField(schema.value.fields, key)) return;
    const current = selectedKeys.value.filter((item) => findField(schema.value.fields, item));
    if (current.includes(key)) {
      selectedKeys.value = current.filter((item) => item !== key);
      return;
    }
    if (current.length > 0 && parentKeyOf(key) !== parentKeyOf(current[0]!)) {
      selectedKeys.value = [key];
      return;
    }
    selectedKeys.value = [...current, key];
  }

  /** 批量选择：只保留与首个 key 同父级的节点。 */
  function selectMany(keys: string[]): void {
    const unique = [...new Set(keys)].filter((key) => findField(schema.value.fields, key));
    if (unique.length === 0) {
      selectedKeys.value = [];
      return;
    }
    const baseParent = parentKeyOf(unique[0]!);
    selectedKeys.value = unique.filter((key) => parentKeyOf(key) === baseParent);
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

  /** 批量删除选中项；整批合并为一步撤销。 */
  function removeSelection(): void {
    const keys = [...selectedKeys.value];
    if (keys.length === 0) return;
    if (keys.length === 1) {
      remove(keys[0]!);
      return;
    }
    const first = keys[0]!;
    const parent = findParent(schema.value.fields, first);
    const siblings = parent?.children ?? schema.value.fields;
    const index = siblings.findIndex((field) => field.key === first);
    breakEdit();
    const next = removeFields(schema.value, keys);
    selectedKeys.value = [];
    setSchema(next);
    const nextParent = parent ? findField(next.fields, parent.key) : null;
    const nextSiblings = nextParent ? (nextParent.children ?? []) : next.fields;
    const fallback =
      nextSiblings[Math.min(Math.max(index, 0), nextSiblings.length - 1)] ?? nextParent;
    selectedKeys.value = fallback ? [fallback.key] : [];
  }

  /** 批量复制选中项并整体插入到最后一个选中项之后。 */
  function duplicateSelection(): void {
    const keys = [...selectedKeys.value];
    if (keys.length === 0) return;
    if (keys.length === 1) {
      duplicate(keys[0]!);
      return;
    }
    const before = new Set(flattenFields(schema.value.fields).map((field) => field.key));
    breakEdit();
    const next = duplicateFields(schema.value, keys);
    if (next === schema.value) return;
    setSchema(next);
    const created = flattenFields(next.fields)
      .map((field) => field.key)
      .filter((key) => !before.has(key));
    if (created.length > 0) selectedKeys.value = created;
  }

  /** 拖拽多选整体排序（同父级）。 */
  function moveMany(keys: string[], toIndex: number): void {
    const unique = [...new Set(keys)];
    if (unique.length === 0) return;
    if (unique.length === 1) {
      move(unique[0]!, toIndex);
      return;
    }
    breakEdit();
    const next = moveFields(schema.value, unique, toIndex);
    if (next !== schema.value) setSchema(next);
    selectedKeys.value = unique;
  }

  /** 多选整体上移 / 下移一个位置。 */
  function shiftSelection(delta: number): void {
    const keys = [...selectedKeys.value];
    if (keys.length <= 1) return;
    const first = keys[0]!;
    const parent = findParent(schema.value.fields, first);
    const siblings = parent?.children ?? schema.value.fields;
    const indices = keys
      .map((key) => siblings.findIndex((field) => field.key === key))
      .filter((index) => index >= 0);
    if (indices.length === 0) return;
    const min = Math.min(...indices);
    const max = Math.max(...indices);
    if (delta < 0 && min <= 0) return;
    if (delta > 0 && max >= siblings.length - 1) return;
    breakEdit();
    const next = moveFields(schema.value, keys, delta < 0 ? min - 1 : max + 2);
    if (next !== schema.value) setSchema(next);
    selectedKeys.value = keys;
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
    const existing = selectedKeys.value.filter((key) => findField(fields, key));
    if (existing.length !== selectedKeys.value.length) selectedKeys.value = existing;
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
    selectedKeys,
    selectedField,
    selectedFields,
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
    toggleSelection,
    selectMany,
    add,
    update,
    remove,
    removeSelection,
    duplicateSelection,
    moveMany,
    shiftSelection,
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
