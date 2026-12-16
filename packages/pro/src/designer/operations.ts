import type { DesignField, FormSchemaV1, SchemaIssue } from "./types";

const NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** 深拷贝纯 JSON Schema，避免存储/历史栈之间共享引用。 */
export function cloneSchema<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** 从零创建一份表单 Schema，并补齐缺失的字段 key。 */
export function createFormSchema(input: Partial<FormSchemaV1> = {}): FormSchemaV1 {
  const usedKeys = new Set<string>();
  const fields = (input.fields ?? []).map((field, index) => {
    const copy = cloneSchema(field);
    let key = typeof copy.key === "string" && copy.key.trim() ? copy.key.trim() : `f${index + 1}`;
    while (usedKeys.has(key)) key = `${key}_${index + 1}`;
    usedKeys.add(key);
    return { ...copy, key };
  });
  return {
    version: 1,
    id: input.id ?? "form",
    ...(input.title ? { title: input.title } : {}),
    columns: input.columns ?? 1,
    fields,
  };
}

/** 生成下一个稳定字段 key（f1、f2…）。 */
export function nextFieldKey(schema: Pick<FormSchemaV1, "fields">): string {
  let max = 0;
  for (const field of schema.fields) {
    const matched = /^f(\d+)$/.exec(field.key);
    if (matched) max = Math.max(max, Number(matched[1]));
  }
  return `f${max + 1}`;
}

/** 基于控件名生成不重复的合法字段名。 */
export function uniqueFieldName(base: string, fields: Pick<DesignField, "name">[]): string {
  const normalized =
    base
      .trim()
      .replace(/[^A-Za-z0-9_]/g, "_")
      .replace(/^(\d)/, "_$1") || "field";
  const names = new Set(fields.map((field) => field.name));
  if (!names.has(normalized)) return normalized;
  let index = 2;
  while (names.has(`${normalized}_${index}`)) index += 1;
  return `${normalized}_${index}`;
}

/** 在指定位置插入字段。 */
export function addField(
  schema: FormSchemaV1,
  field: DesignField,
  index = schema.fields.length,
): FormSchemaV1 {
  const next = [...schema.fields];
  const target = Math.max(0, Math.min(index, next.length));
  next.splice(target, 0, field);
  return { ...schema, fields: next };
}

/** 局部更新字段（保持 key 不变）。 */
export function updateField(
  schema: FormSchemaV1,
  key: string,
  patch: Partial<Omit<DesignField, "key">>,
): FormSchemaV1 {
  let changed = false;
  const fields = schema.fields.map((field) => {
    if (field.key !== key) return field;
    changed = true;
    return { ...field, ...patch, key: field.key };
  });
  return changed ? { ...schema, fields } : schema;
}

/** 删除字段。 */
export function removeField(schema: FormSchemaV1, key: string): FormSchemaV1 {
  if (!schema.fields.some((field) => field.key === key)) return schema;
  return { ...schema, fields: schema.fields.filter((field) => field.key !== key) };
}

/** 把字段移动到结果数组中的目标下标（越界自动收敛）。 */
export function moveField(schema: FormSchemaV1, key: string, toIndex: number): FormSchemaV1 {
  const current = schema.fields.findIndex((field) => field.key === key);
  if (current < 0) return schema;
  const next = [...schema.fields];
  const [item] = next.splice(current, 1);
  if (!item) return schema;
  const target = Math.max(0, Math.min(toIndex, next.length));
  next.splice(target, 0, item);
  if (target === current) return schema;
  return { ...schema, fields: next };
}

/** 上移 / 下移字段。 */
export function shiftField(schema: FormSchemaV1, key: string, delta: number): FormSchemaV1 {
  const current = schema.fields.findIndex((field) => field.key === key);
  if (current < 0) return schema;
  return moveField(schema, key, current + delta);
}

/** 复制字段：生成新 key 与不重复的字段名，插入到原字段之后。 */
export function duplicateField(schema: FormSchemaV1, key: string): FormSchemaV1 {
  const index = schema.fields.findIndex((field) => field.key === key);
  if (index < 0) return schema;
  const source = schema.fields[index];
  if (!source) return schema;
  const copy = cloneSchema(source);
  copy.key = nextFieldKey(schema);
  copy.name = uniqueFieldName(`${source.name}_copy`, schema.fields);
  if (copy.label) copy.label = `${copy.label} 副本`;
  return addField(schema, copy, index + 1);
}

/** 校验 Schema 的命名合法性与规则范围，供设计器实时提示。 */
export function validateFormSchema(schema: FormSchemaV1): SchemaIssue[] {
  const issues: SchemaIssue[] = [];
  const seen = new Map<string, number>();
  const names = new Set(schema.fields.map((field) => field.name.trim()).filter(Boolean));

  schema.fields.forEach((field, index) => {
    const base = `fields[${index}]`;
    const name = field.name.trim();
    if (!name) {
      issues.push({ code: "empty-name", path: `${base}.name`, message: "字段名不能为空" });
    } else if (!NAME_PATTERN.test(name)) {
      issues.push({
        code: "invalid-name",
        path: `${base}.name`,
        message: `字段名 “${name}” 只能包含字母、数字和下划线，且不能以数字开头`,
      });
    }
    const firstIndex = seen.get(name);
    if (firstIndex !== undefined) {
      issues.push({
        code: "duplicate-name",
        path: `${base}.name`,
        message: `字段名 “${name}” 与第 ${firstIndex + 1} 个字段重复`,
      });
    } else if (name) {
      seen.set(name, index);
    }

    for (const [property, rule] of [
      ["visible", field.visible],
      ["disabled", field.disabled],
    ] as const) {
      if (rule && typeof rule === "object" && rule.field && !names.has(rule.field)) {
        issues.push({
          code: "unknown-rule-field",
          path: `${base}.${property}.field`,
          message: `条件引用的字段 “${rule.field}” 不存在`,
        });
      }
    }

    const rules = field.rules;
    if (rules) {
      if (rules.min !== undefined && rules.max !== undefined && rules.min > rules.max) {
        issues.push({
          code: "invalid-range",
          path: `${base}.rules`,
          message: "最小值不能大于最大值",
        });
      }
      if (
        rules.minLength !== undefined &&
        rules.maxLength !== undefined &&
        rules.minLength > rules.maxLength
      ) {
        issues.push({
          code: "invalid-range",
          path: `${base}.rules`,
          message: "最小长度不能大于最大长度",
        });
      }
      if (rules.pattern !== undefined) {
        try {
          new RegExp(rules.pattern);
        } catch {
          issues.push({
            code: "invalid-pattern",
            path: `${base}.rules.pattern`,
            message: "正则表达式格式无效",
          });
        }
      }
    }
  });

  return issues;
}
