import { normalizeGridFields } from "./grid";
import { FORM_GRID_COLUMNS, type DesignField, type FormSchemaV1, type SchemaIssue } from "./types";

const NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** 深拷贝纯 JSON Schema，避免存储/历史栈之间共享引用。 */
export function cloneSchema<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** 是否是布局容器（只排版、不收集数据）。 */
export function isContainer(field: Pick<DesignField, "container">): boolean {
  return Boolean(field.container);
}

/** 深度优先遍历全部节点（含容器自身）。 */
export function flattenFields(fields: DesignField[]): DesignField[] {
  const result: DesignField[] = [];
  for (const field of fields) {
    result.push(field);
    if (field.children?.length) result.push(...flattenFields(field.children));
  }
  return result;
}

/** 只收集真正取数的字段（容器自身除外）。 */
export function leafFields(fields: DesignField[]): DesignField[] {
  const result: DesignField[] = [];
  for (const field of fields) {
    if (isContainer(field)) result.push(...leafFields(field.children ?? []));
    else result.push(field);
  }
  return result;
}

/** 按 key 查找节点。 */
export function findField(fields: DesignField[], key: string): DesignField | undefined {
  for (const field of fields) {
    if (field.key === key) return field;
    if (field.children?.length) {
      const matched = findField(field.children, key);
      if (matched) return matched;
    }
  }
  return undefined;
}

/** 查找节点的直接父容器；顶层字段返回 null。 */
export function findParent(fields: DesignField[], key: string): DesignField | null {
  for (const field of fields) {
    if (!field.children?.length) continue;
    if (field.children.some((child) => child.key === key)) return field;
    const matched = findParent(field.children, key);
    if (matched) return matched;
  }
  return null;
}

/** 列出某个容器（或顶层）的直接子节点。 */
export function childrenOf(fields: DesignField[], parentKey: string | null): DesignField[] {
  if (!parentKey) return fields;
  return findField(fields, parentKey)?.children ?? [];
}

/** 递归为字段补齐稳定 key（导入与新建共用）。 */
function assignKeys(
  fields: DesignField[],
  used: Set<string>,
  counter: { value: number },
): DesignField[] {
  return fields.map((field, index) => {
    const copy = cloneSchema(field) as DesignField;
    let key = typeof copy.key === "string" && copy.key.trim() ? copy.key.trim() : "";
    if (!key) {
      do {
        counter.value += 1;
        key = `f${counter.value}`;
      } while (used.has(key));
    } else if (used.has(key)) {
      let suffix = index + 1;
      while (used.has(`${key}_${suffix}`)) suffix += 1;
      key = `${key}_${suffix}`;
    }
    used.add(key);
    copy.key = key;
    if (copy.children) copy.children = assignKeys(copy.children, used, counter);
    return copy;
  });
}

/** 从零创建一份表单 Schema，并补齐缺失的字段 key。 */
export function createFormSchema(input: Partial<FormSchemaV1> = {}): FormSchemaV1 {
  const used = new Set<string>();
  const counter = { value: 0 };
  const fields = assignKeys((input.fields ?? []) as DesignField[], used, counter);
  return {
    version: 1,
    id: input.id ?? "form",
    ...(input.title ? { title: input.title } : {}),
    columns: FORM_GRID_COLUMNS,
    fields: normalizeGridFields(fields),
  };
}

/** 生成下一个稳定字段 key（f1、f2…），会遍历容器内部。 */
export function nextFieldKey(schema: Pick<FormSchemaV1, "fields">): string {
  let max = 0;
  for (const field of flattenFields(schema.fields)) {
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

/** 把插入位置收敛到 `[0, length]`；非有限值回退为末尾追加。 */
function clampIndex(index: number | undefined, length: number): number {
  if (index === undefined || !Number.isFinite(index)) return length;
  return Math.max(0, Math.min(Math.trunc(index), length));
}

/** 在顶层指定位置插入字段。 */
export function addField(
  schema: FormSchemaV1,
  field: DesignField,
  index = schema.fields.length,
): FormSchemaV1 {
  const next = [...schema.fields];
  next.splice(clampIndex(index, next.length), 0, field);
  return { ...schema, fields: next };
}

/** 把字段插入容器（`parentKey` 为 null 时插入顶层）。 */
export function addFieldTo(
  schema: FormSchemaV1,
  parentKey: string | null,
  field: DesignField,
  index?: number,
): FormSchemaV1 {
  if (!parentKey) return addField(schema, field, index);
  const parent = findField(schema.fields, parentKey);
  if (!parent) return schema;
  const children = [...(parent.children ?? [])];
  children.splice(clampIndex(index, children.length), 0, field);
  return updateField(schema, parentKey, { children });
}

/** 局部更新字段（保持 key 不变），会递归进入容器。 */
export function updateField(
  schema: FormSchemaV1,
  key: string,
  patch: Partial<Omit<DesignField, "key">>,
): FormSchemaV1 {
  let changed = false;
  function walk(fields: DesignField[]): DesignField[] {
    let dirty = false;
    const next = fields.map((field) => {
      if (field.key === key) {
        changed = true;
        dirty = true;
        return { ...field, ...patch, key: field.key };
      }
      if (field.children?.length) {
        const children = walk(field.children);
        if (children !== field.children) {
          dirty = true;
          return { ...field, children };
        }
      }
      return field;
    });
    return dirty ? next : fields;
  }
  const fields = walk(schema.fields);
  return changed && fields !== schema.fields ? { ...schema, fields } : schema;
}

/** 删除字段（容器会连同子字段一起删除）。 */
export function removeField(schema: FormSchemaV1, key: string): FormSchemaV1 {
  let removed = false;
  function walk(fields: DesignField[]): DesignField[] {
    if (fields.some((field) => field.key === key)) {
      removed = true;
      return fields.filter((field) => field.key !== key);
    }
    let dirty = false;
    const next = fields.map((field) => {
      if (!field.children?.length) return field;
      const children = walk(field.children);
      if (children !== field.children) {
        dirty = true;
        return { ...field, children };
      }
      return field;
    });
    return dirty ? next : fields;
  }
  const fields = walk(schema.fields);
  return removed ? { ...schema, fields } : schema;
}

/** 批量删除同父级字段（含容器连同子字段），一次生成新 Schema。 */
export function removeFields(schema: FormSchemaV1, keys: string[]): FormSchemaV1 {
  const unique = [...new Set(keys)];
  if (unique.length === 0) return schema;
  let next = schema;
  for (const key of unique) next = removeField(next, key);
  return next;
}

/** 在同级列表中移动字段（越界自动收敛；非有限目标位置视为无效拖放，保持原位）。 */
export function moveField(schema: FormSchemaV1, key: string, toIndex: number): FormSchemaV1 {
  if (!Number.isFinite(toIndex)) return schema;
  const parent = findParent(schema.fields, key);
  const siblings = parent?.children ?? schema.fields;
  const current = siblings.findIndex((field) => field.key === key);
  if (current < 0) return schema;
  const next = [...siblings];
  const [item] = next.splice(current, 1);
  if (!item) return schema;
  const target = Math.max(0, Math.min(Math.trunc(toIndex), next.length));
  next.splice(target, 0, item);
  if (target === current) return schema;
  if (parent) return updateField(schema, parent.key, { children: next });
  return { ...schema, fields: next };
}

/** 批量移动同父级字段：保持原相对顺序整体插入到 `toIndex`。 */
export function moveFields(schema: FormSchemaV1, keys: string[], toIndex: number): FormSchemaV1 {
  if (!Number.isFinite(toIndex)) return schema;
  const unique = [...new Set(keys)];
  if (unique.length === 0) return schema;
  const parent = findParent(schema.fields, unique[0]!);
  const parentKey = parent?.key ?? null;
  if (unique.some((key) => (findParent(schema.fields, key)?.key ?? null) !== parentKey)) {
    return schema;
  }
  const siblings = parent?.children ?? schema.fields;
  const selected = new Set(unique);
  const moving = siblings.filter((field) => selected.has(field.key));
  if (moving.length === 0) return schema;
  const remaining = siblings.filter((field) => !selected.has(field.key));
  const removedBefore = siblings.filter(
    (field, index) => selected.has(field.key) && index < toIndex,
  ).length;
  const insertAt = Math.max(0, Math.min(Math.trunc(toIndex) - removedBefore, remaining.length));
  const next = [...remaining];
  next.splice(insertAt, 0, ...moving);
  if (next.length === siblings.length && next.every((field, index) => field === siblings[index])) {
    return schema;
  }
  return parent ? updateField(schema, parent.key, { children: next }) : { ...schema, fields: next };
}

/** 跨容器移动字段；禁止把容器拖进自身内部。 */
export function moveFieldTo(
  schema: FormSchemaV1,
  key: string,
  parentKey: string | null,
  toIndex?: number,
): FormSchemaV1 {
  const source = findField(schema.fields, key);
  if (!source) return schema;
  if (parentKey === key) return schema;
  if (parentKey) {
    const targetParent = findField(schema.fields, parentKey);
    if (!targetParent) return schema;
    if (isContainer(source) && findField(source.children ?? [], parentKey)) return schema;
  }
  const removed = removeField(schema, key);
  if (removed === schema) return schema;
  return addFieldTo(removed, parentKey, source, toIndex);
}

/** 上移 / 下移字段（同级）。 */
export function shiftField(schema: FormSchemaV1, key: string, delta: number): FormSchemaV1 {
  const parent = findParent(schema.fields, key);
  const siblings = parent?.children ?? schema.fields;
  const current = siblings.findIndex((field) => field.key === key);
  if (current < 0) return schema;
  return moveField(schema, key, current + delta);
}

/** 给复制出来的节点重新分配 key 与字段名，避免与现有 Schema 冲突。 */
function cloneBranch(
  source: DesignField,
  usedKeys: Set<string>,
  usedNames: Set<string>,
  counter: { value: number },
): DesignField {
  const copy = cloneSchema(source);
  counter.value += 1;
  copy.key = `f${counter.value}`;
  while (usedKeys.has(copy.key)) {
    counter.value += 1;
    copy.key = `f${counter.value}`;
  }
  usedKeys.add(copy.key);
  copy.name = uniqueFieldName(
    `${source.name}_copy`,
    Array.from(usedNames, (name) => ({ name })),
  );
  usedNames.add(copy.name);
  if (copy.label) copy.label = `${copy.label} 副本`;
  if (copy.children?.length) {
    copy.children = copy.children.map((child) => cloneBranch(child, usedKeys, usedNames, counter));
  }
  return copy;
}

/** 复制字段：生成新 key 与不重复的字段名，插入到原字段之后。 */
export function duplicateField(schema: FormSchemaV1, key: string): FormSchemaV1 {
  const parent = findParent(schema.fields, key);
  const siblings = parent?.children ?? schema.fields;
  const index = siblings.findIndex((field) => field.key === key);
  if (index < 0) return schema;
  const source = siblings[index];
  if (!source) return schema;

  let maxKey = 0;
  const usedKeys = new Set<string>();
  const usedNames = new Set<string>();
  for (const field of flattenFields(schema.fields)) {
    usedKeys.add(field.key);
    usedNames.add(field.name);
    const matched = /^f(\d+)$/.exec(field.key);
    if (matched) maxKey = Math.max(maxKey, Number(matched[1]));
  }
  const copy = cloneBranch(source, usedKeys, usedNames, { value: maxKey });
  const next = [...siblings];
  next.splice(index + 1, 0, copy);
  return parent ? updateField(schema, parent.key, { children: next }) : { ...schema, fields: next };
}

/** 批量复制同父级字段：副本按原顺序插到最后一个选中项之后，并重新分配 key 与字段名。 */
export function duplicateFields(schema: FormSchemaV1, keys: string[]): FormSchemaV1 {
  const unique = [...new Set(keys)];
  if (unique.length === 0) return schema;
  const parent = findParent(schema.fields, unique[0]!);
  const parentKey = parent?.key ?? null;
  if (unique.some((key) => (findParent(schema.fields, key)?.key ?? null) !== parentKey)) {
    return schema;
  }
  const siblings = parent?.children ?? schema.fields;
  const selected = new Set(unique);
  const sources = siblings.filter((field) => selected.has(field.key));
  if (sources.length === 0) return schema;

  let maxKey = 0;
  const usedKeys = new Set<string>();
  const usedNames = new Set<string>();
  for (const field of flattenFields(schema.fields)) {
    usedKeys.add(field.key);
    usedNames.add(field.name);
    const matched = /^f(\d+)$/.exec(field.key);
    if (matched) maxKey = Math.max(maxKey, Number(matched[1]));
  }
  const counter = { value: maxKey };
  const copies = sources.map((source) => cloneBranch(source, usedKeys, usedNames, counter));
  const lastIndex = siblings.reduce(
    (last, field, index) => (selected.has(field.key) ? index : last),
    -1,
  );
  const next = [...siblings];
  next.splice(lastIndex + 1, 0, ...copies);
  return parent ? updateField(schema, parent.key, { children: next }) : { ...schema, fields: next };
}

/** 校验 Schema 的命名合法性与规则范围，供设计器实时提示。 */
export function validateFormSchema(schema: FormSchemaV1): SchemaIssue[] {
  const issues: SchemaIssue[] = [];
  const seen = new Map<string, number>();
  const names = new Set(
    leafFields(schema.fields)
      .map((field) => field.name.trim())
      .filter(Boolean),
  );

  function walk(fields: DesignField[], path: string): void {
    fields.forEach((field, index) => {
      const base = `${path}[${index}]`;
      if (!isContainer(field)) {
        const name = field.name.trim();
        if (!name) {
          issues.push({
            code: "empty-name",
            path: `${base}.name`,
            message: "字段名不能为空",
            key: field.key,
          });
        } else if (!NAME_PATTERN.test(name)) {
          issues.push({
            code: "invalid-name",
            path: `${base}.name`,
            message: `字段名 “${name}” 只能包含字母、数字和下划线，且不能以数字开头`,
            key: field.key,
          });
        }
        const firstIndex = seen.get(name);
        if (firstIndex !== undefined) {
          issues.push({
            code: "duplicate-name",
            path: `${base}.name`,
            message: `字段名 “${name}” 与第 ${firstIndex + 1} 个字段重复`,
            key: field.key,
          });
        } else if (name) {
          seen.set(name, seen.size);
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
              key: field.key,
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
              key: field.key,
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
              key: field.key,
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
                key: field.key,
              });
            }
          }
        }
      }
      if (field.children?.length) walk(field.children, `${base}.children`);
    });
  }

  walk(schema.fields, "fields");
  return issues;
}
