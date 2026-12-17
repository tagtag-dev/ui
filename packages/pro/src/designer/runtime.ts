import type { FormFieldSchema } from "@tagjs/ui/form";
import { leafFields } from "./operations";
import { createFormState, evaluateFieldRule, toFormFields } from "./rules";
import { FORM_GRID_COLUMNS, type DesignField, type FormSchemaV1 } from "./types";

/** 运行态表单：可直接交给 `SchemaForm` 渲染。 */
export interface RuntimeForm {
  /** 初始数据，按字段名建立。 */
  state: Record<string, unknown>;
  /** 编译后的字段（条件与校验已转为函数）。 */
  fields: FormFieldSchema[];
  /** 统一 24 栅格。 */
  columns: number;
}

export interface RuntimeFormOptions {
  /** 覆盖默认值的初始数据。 */
  initialState?: Record<string, unknown>;
}

/** 只保留 Schema 中存在的字段，避免宿主传入多余数据。 */
function pickKnownValues(
  schema: Pick<FormSchemaV1, "fields">,
  source: Record<string, unknown>,
): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const field of leafFields(schema.fields)) {
    if (Object.prototype.hasOwnProperty.call(source, field.name)) {
      values[field.name] = source[field.name];
    }
  }
  return values;
}

/**
 * 生成运行态初始数据：以字段类型默认值为底，再用 `initial` 覆盖。
 *
 * <p>只接受 Schema 中存在的字段名，编辑态字段（`key`）不会泄漏到数据里。
 */
export function createRuntimeState(
  schema: Pick<FormSchemaV1, "fields">,
  initial?: Record<string, unknown>,
): Record<string, unknown> {
  const state = createFormState(schema.fields);
  if (!initial) return state;
  return { ...state, ...pickKnownValues(schema, initial) };
}

/** 把 Schema 编译为运行态表单（数据 + 字段 + 列数）。 */
export function toRuntimeForm(schema: FormSchemaV1, options: RuntimeFormOptions = {}): RuntimeForm {
  return {
    state: createRuntimeState(schema, options.initialState),
    fields: toFormFields(schema.fields),
    columns: FORM_GRID_COLUMNS,
  };
}

/** 收集叶子字段（含容器内部）。 */
function submitLeaves(fields: DesignField[]): DesignField[] {
  return leafFields(fields);
}

/**
 * 收集提交数据：只包含当前可见字段，隐藏字段不会随表单提交。
 *
 * <p>禁用字段仍然提交（用户能看到它的值，只是不可编辑）。
 */
export function toSubmitData(
  schema: Pick<FormSchemaV1, "fields">,
  state: Record<string, unknown>,
): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const field of submitLeaves(schema.fields)) {
    if (!evaluateFieldRule(field.visible, state, true)) continue;
    data[field.name] = state[field.name];
  }
  return data;
}
