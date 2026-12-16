import type { DesignField, FormColumns, FormSchemaV1 } from "./types";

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
] as const;

function normalizeColumns(value: unknown): FormColumns {
  return value === 1 || value === 2 || value === 3 || value === 4 ? value : 1;
}

function normalizeImportedField(raw: unknown, index: number): DesignField {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error(`第 ${index + 1} 个字段格式无效`);
  }
  const source = raw as Record<string, unknown>;
  const field: Record<string, unknown> = {};
  for (const key of FIELD_KEYS) {
    if (source[key] !== undefined) field[key] = source[key];
  }
  field.key = `f${index + 1}`;
  field.name = typeof field.name === "string" ? field.name : "";
  field.widget = typeof field.widget === "string" && field.widget ? field.widget : "input";
  return field as unknown as DesignField;
}

/** 导出可持久化 Schema：深拷贝并剥离 key。 */
export function serializeFormSchema(schema: FormSchemaV1): SerializedFormSchema {
  return {
    version: 1,
    id: schema.id,
    ...(schema.title ? { title: schema.title } : {}),
    columns: schema.columns,
    fields: schema.fields.map((field) => {
      const { key: _key, ...rest } = field;
      return JSON.parse(JSON.stringify(rest)) as Record<string, unknown>;
    }),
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
  const fields = rawFields.map((item, index) => normalizeImportedField(item, index));
  return {
    version: 1,
    id: typeof source.id === "string" && source.id ? source.id : "form",
    ...(typeof source.title === "string" && source.title ? { title: source.title } : {}),
    columns: normalizeColumns(source.columns),
    fields,
  };
}
