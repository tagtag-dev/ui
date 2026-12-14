/**
 * 声明式表单的纯逻辑：条件求值 + 字段级异步校验。
 *
 * <p>与组件解耦，方便单测，也便于宿主在提交前自行复用。
 */
import type { FieldError, FormFieldDisabled, FormFieldSchema, FormFieldVisibility } from "../../ui";
import { uiConfig } from "../../config";

/** 必填判空：undefined / null / 空串 / 空数组视为未填写。 */
function isBlank(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/** 把「布尔值或状态函数」求值为布尔；未提供时返回 fallback。 */
export function resolveRule(
  rule: FormFieldVisibility | FormFieldDisabled | undefined,
  state: Record<string, unknown>,
  fallback: boolean,
): boolean {
  if (rule === undefined) return fallback;
  if (typeof rule === "function") return Boolean(rule(state));
  return rule;
}

/** 字段是否显示，默认显示。 */
export function isFieldVisible(field: FormFieldSchema, state: Record<string, unknown>): boolean {
  return resolveRule(field.visible, state, true);
}

/** 字段是否禁用，默认不禁用。 */
export function isFieldDisabled(field: FormFieldSchema, state: Record<string, unknown>): boolean {
  return resolveRule(field.disabled, state, false);
}

/**
 * 依次运行可见、非禁用字段的校验，收集错误。
 *
 * <p>字段提供 `validate` 时以它为准；否则 `required: true` 会执行内置非空校验。
 * 隐藏或禁用的字段不参与校验（与 UI 一致性优先）。
 */
export async function validateFields(
  fields: FormFieldSchema[],
  state: Record<string, unknown>,
): Promise<FieldError[]> {
  const errors: FieldError[] = [];
  for (const field of fields) {
    if (!isFieldVisible(field, state)) continue;
    if (isFieldDisabled(field, state)) continue;

    if (field.validate) {
      const message = await field.validate(state[field.name], state);
      if (message) errors.push({ name: field.name, message });
      continue;
    }

    if (field.required && isBlank(state[field.name])) {
      errors.push({ name: field.name, message: uiConfig.form.required });
    }
  }
  return errors;
}
