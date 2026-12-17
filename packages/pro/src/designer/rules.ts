import type { FormFieldSchema } from "@tagjs/ui/form";
import { leafFields } from "./operations";
import type { DesignField, SchemaRule } from "./types";

const REQUIRED_MESSAGE = "此项为必填项";

function isBlank(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function primitiveKey(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
    return String(value);
  }
  return null;
}

function looseEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || a === undefined || b === null || b === undefined) return false;
  if (typeof a === "object" || typeof b === "object") {
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch {
      return false;
    }
  }
  const left = primitiveKey(a);
  const right = primitiveKey(b);
  return left !== null && right !== null && left === right;
}

/** 求值一条声明式条件规则。 */
export function evaluateSchemaRule(rule: SchemaRule, state: Record<string, unknown>): boolean {
  const actual = state[rule.field];
  switch (rule.op) {
    case "eq":
      return looseEqual(actual, rule.value);
    case "neq":
      return !looseEqual(actual, rule.value);
    case "in":
      return Array.isArray(rule.value) && rule.value.some((item) => looseEqual(actual, item));
    case "notIn":
      return !(Array.isArray(rule.value) && rule.value.some((item) => looseEqual(actual, item)));
    case "empty":
      return isBlank(actual);
    case "notEmpty":
      return !isBlank(actual);
    case "gt":
      return Number(actual) > Number(rule.value);
    case "lt":
      return Number(actual) < Number(rule.value);
    case "contains": {
      if (typeof actual === "string") {
        const needle = primitiveKey(rule.value);
        return needle !== null && actual.includes(needle);
      }
      if (Array.isArray(actual)) return actual.some((item) => looseEqual(item, rule.value));
      return false;
    }
    default:
      return false;
  }
}

/** 字段级 visible / disabled 求值，未提供时返回兜底值。 */
export function evaluateFieldRule(
  rule: boolean | SchemaRule | undefined,
  state: Record<string, unknown>,
  fallback: boolean,
): boolean {
  if (rule === undefined) return fallback;
  if (typeof rule === "boolean") return rule;
  return evaluateSchemaRule(rule, state);
}

function compileValidator(field: DesignField): FormFieldSchema["validate"] | undefined {
  const rules = field.rules;
  if (!rules) return undefined;
  const hasRange =
    rules.min !== undefined ||
    rules.max !== undefined ||
    rules.minLength !== undefined ||
    rules.maxLength !== undefined ||
    rules.pattern !== undefined;
  if (!hasRange) return undefined;
  const required = field.required === true;

  return (value: unknown) => {
    if (required && isBlank(value)) return rules.message ?? REQUIRED_MESSAGE;
    if (isBlank(value)) return undefined;

    if (typeof value === "number") {
      if (rules.min !== undefined && value < rules.min) {
        return rules.message ?? `不能小于 ${rules.min}`;
      }
      if (rules.max !== undefined && value > rules.max) {
        return rules.message ?? `不能大于 ${rules.max}`;
      }
    }

    if (typeof value === "string") {
      if (rules.minLength !== undefined && value.length < rules.minLength) {
        return rules.message ?? `至少输入 ${rules.minLength} 个字符`;
      }
      if (rules.maxLength !== undefined && value.length > rules.maxLength) {
        return rules.message ?? `最多输入 ${rules.maxLength} 个字符`;
      }
      if (rules.pattern !== undefined) {
        try {
          if (!new RegExp(rules.pattern).test(value)) return rules.message ?? "格式不正确";
        } catch {
          return rules.message ?? "校验规则无效";
        }
      }
    }
    return undefined;
  };
}

/** 把设计期字段编译为 SchemaForm 可消费的字段（剥离设计期 key，递归编译容器）。 */
export function toFormField(field: DesignField): FormFieldSchema {
  const { key: _key, rules: _rules, visible, disabled, widget, children, ...rest } = field;
  const compiled: FormFieldSchema = {
    ...rest,
    widget: (widget || "input") as FormFieldSchema["widget"],
  };
  if (children) compiled.children = toFormFields(children);
  if (visible !== undefined) {
    compiled.visible = (state) => evaluateFieldRule(visible, state, true);
  }
  if (disabled !== undefined) {
    compiled.disabled = (state) => evaluateFieldRule(disabled, state, false);
  }
  const validator = compileValidator(field);
  if (validator) compiled.validate = validator;
  return compiled;
}

/** 批量编译字段。 */
export function toFormFields(fields: DesignField[]): FormFieldSchema[] {
  return fields.map(toFormField);
}

/** 生成预览/运行态初始数据（容器不取数，只遍历叶子字段）。 */
export function createFormState(fields: DesignField[]): Record<string, unknown> {
  const state: Record<string, unknown> = {};
  for (const field of leafFields(fields)) {
    switch (field.widget) {
      case "switch":
      case "checkbox":
        state[field.name] = false;
        break;
      case "tags":
        state[field.name] = [];
        break;
      case "number":
      case "amount":
      case "slider":
      case "rating":
        state[field.name] = null;
        break;
      case "file":
        state[field.name] = null;
        break;
      default:
        state[field.name] = "";
    }
  }
  return state;
}
