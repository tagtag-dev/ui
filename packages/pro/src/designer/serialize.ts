import { normalizeGridFields } from "./grid";
import { FORM_GRID_COLUMNS, type DesignField, type FormColumns, type FormSchemaV1 } from "./types";

/** 可持久化的表单 Schema（剥离设计期 key）。 */
export interface SerializedFormSchema {
  version: 1;
  id: string;
  title?: string;
  columns: FormColumns;
  fields: Array<Record<string, unknown>>;
}

const FIELD_KEYS = [
  "name",
  "label",
  "description",
  "help",
  "hint",
  "placeholder",
  "widget",
  "options",
  "dict",
  "props",
  "span",
  "required",
  "visible",
  "disabled",
  "rules",
  "container",
  "children",
  "columns",
  "tabs",
  "tab",
  "collapsed",
] as const;

function normalizeImportedField(
  raw: unknown,
  index: number,
  counter: { value: number },
): DesignField {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error(`第 ${index + 1} 个字段格式无效`);
  }
  const source = raw as Record<string, unknown>;
  const field: Record<string, unknown> = {};
  for (const key of FIELD_KEYS) {
    if (source[key] !== undefined) field[key] = source[key];
  }
  counter.value += 1;
  field.key = `f${counter.value}`;
  field.name = typeof field.name === "string" ? field.name : "";
  field.widget = typeof field.widget === "string" && field.widget ? field.widget : "input";
  if (Array.isArray(field.children)) {
    field.children = field.children.map((child, childIndex) =>
      normalizeImportedField(child, childIndex, counter),
    );
  }
  if (Array.isArray(field.tabs)) {
    field.tabs = field.tabs
      .filter((tab): tab is Record<string, unknown> => Boolean(tab) && typeof tab === "object")
      .map((tab, tabIndex) => ({
        key: typeof tab.key === "string" && tab.key ? tab.key : `tab${tabIndex + 1}`,
        label: typeof tab.label === "string" && tab.label ? tab.label : `标签页 ${tabIndex + 1}`,
      }));
  }
  return field as unknown as DesignField;
}

function stripKey(field: DesignField): Record<string, unknown> {
  const { key: _key, children, ...rest } = field;
  const copy = JSON.parse(JSON.stringify(rest)) as Record<string, unknown>;
  if (children?.length) copy.children = children.map(stripKey);
  return copy;
}

/** 导出可持久化 Schema：深拷贝并剥离 key，跨度统一为 24 栅格。 */
export function serializeFormSchema(schema: FormSchemaV1): SerializedFormSchema {
  return {
    version: 1,
    id: schema.id,
    ...(schema.title ? { title: schema.title } : {}),
    columns: FORM_GRID_COLUMNS,
    fields: normalizeGridFields(schema.fields, schema.columns).map(stripKey),
  };
}

/** 导出为 JSON 字符串。 */
export function serializeFormSchemaToString(schema: FormSchemaV1, space = 2): string {
  return JSON.stringify(serializeFormSchema(schema), null, space);
}

/** 解析导入的 Schema（对象或 JSON 字符串），重新生成设计期 key。 */
export function parseFormSchema(input: unknown): FormSchemaV1 {
  let raw: unknown = input;
  if (typeof input === "string") {
    try {
      raw = JSON.parse(input);
    } catch {
      throw new Error("表单 Schema 不是合法的 JSON");
    }
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("表单 Schema 格式无效");
  }
  const source = raw as Record<string, unknown>;
  const version = source.version ?? 1;
  if (version !== 1) {
    const label =
      typeof version === "string" || typeof version === "number"
        ? String(version)
        : (JSON.stringify(version) ?? "unknown");
    throw new Error(`不支持的表单 Schema 版本：${label}`);
  }
  const rawFields = Array.isArray(source.fields) ? source.fields : [];
  const counter = { value: 0 };
  const fields = rawFields.map((item, index) => normalizeImportedField(item, index, counter));
  const legacyColumns = typeof source.columns === "number" ? source.columns : FORM_GRID_COLUMNS;
  return {
    version: 1,
    id: typeof source.id === "string" && source.id ? source.id : "form",
    ...(typeof source.title === "string" && source.title ? { title: source.title } : {}),
    columns: FORM_GRID_COLUMNS,
    fields: normalizeGridFields(fields, legacyColumns),
  };
}
