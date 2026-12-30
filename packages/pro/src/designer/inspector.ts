import type { FormFieldSchema } from "@tagjs/ui/form";
import { CONTAINER_META } from "./containerMeta";
import type {
  DesignField,
  SchemaRule,
  SchemaRuleOp,
  SchemaValidationRules,
  WidgetValueType,
} from "./types";

/** 条件运算符选项。 */
export const RULE_OP_OPTIONS: Array<{ label: string; value: SchemaRuleOp }> = [
  { label: "等于", value: "eq" },
  { label: "不等于", value: "neq" },
  { label: "属于", value: "in" },
  { label: "不属于", value: "notIn" },
  { label: "为空", value: "empty" },
  { label: "不为空", value: "notEmpty" },
  { label: "大于", value: "gt" },
  { label: "小于", value: "lt" },
  { label: "包含", value: "contains" },
];

/** 不需要比较值的运算符。 */
export function isValuelessOp(op: SchemaRuleOp): boolean {
  return op === "empty" || op === "notEmpty";
}

/** 校验规则面板的编辑态。 */
export interface RuleDraft {
  min: number | null;
  max: number | null;
  minLength: number | null;
  maxLength: number | null;
  pattern: string;
  message: string;
}

export function toRuleDraft(rules?: SchemaValidationRules): RuleDraft {
  return {
    min: rules?.min ?? null,
    max: rules?.max ?? null,
    minLength: rules?.minLength ?? null,
    maxLength: rules?.maxLength ?? null,
    pattern: rules?.pattern ?? "",
    message: rules?.message ?? "",
  };
}

/** 按控件值类型生成校验项；不支持校验的类型返回空数组。 */
export function ruleFieldsFor(kind: WidgetValueType): FormFieldSchema[] {
  const message: FormFieldSchema = {
    name: "message",
    label: "错误提示",
    placeholder: "不填则使用默认文案",
  };
  if (kind === "number") {
    return [
      { name: "min", label: "最小值", widget: "number" },
      { name: "max", label: "最大值", widget: "number" },
      message,
    ];
  }
  if (kind === "text") {
    return [
      { name: "minLength", label: "最小长度", widget: "number" },
      { name: "maxLength", label: "最大长度", widget: "number" },
      { name: "pattern", label: "正则表达式", placeholder: "^\\d+$" },
      message,
    ];
  }
  return [];
}

/** 把编辑态收敛为 Schema 规则；没有任何有效项时返回 undefined。 */
export function fromRuleDraft(
  draft: RuleDraft,
  kind: WidgetValueType,
): SchemaValidationRules | undefined {
  const result: SchemaValidationRules = {};
  if (kind === "number") {
    if (draft.min !== null && Number.isFinite(draft.min)) result.min = draft.min;
    if (draft.max !== null && Number.isFinite(draft.max)) result.max = draft.max;
  }
  if (kind === "text") {
    if (draft.minLength !== null && Number.isFinite(draft.minLength)) {
      result.minLength = draft.minLength;
    }
    if (draft.maxLength !== null && Number.isFinite(draft.maxLength)) {
      result.maxLength = draft.maxLength;
    }
    if (draft.pattern.trim()) result.pattern = draft.pattern.trim();
  }
  if (draft.message.trim()) result.message = draft.message.trim();
  return Object.keys(result).length > 0 ? result : undefined;
}

/** 条件面板的编辑态。 */
export interface ConditionDraft {
  enabled: boolean;
  field: string;
  op: SchemaRuleOp;
  value: string;
}

function formatConditionValue(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (Array.isArray(value)) return value.map((item) => formatConditionValue(item)).join(", ");
  if (typeof value === "object") {
    try {
      return JSON.stringify(value) ?? "";
    } catch {
      return Object.prototype.toString.call(value);
    }
  }
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
    return String(value);
  }
  if (typeof value === "symbol") return value.description ?? "";
  return "";
}

export function toConditionDraft(rule?: boolean | SchemaRule): ConditionDraft {
  if (rule && typeof rule === "object") {
    return {
      enabled: true,
      field: rule.field,
      op: rule.op,
      value: formatConditionValue(rule.value),
    };
  }
  return { enabled: false, field: "", op: "eq", value: "" };
}

/** 无需比较值的运算符之外，由参考字段控件类型决定比较值输入方式。 */
export type ConditionValueControl = "select" | "boolean" | "date" | "number" | "text";

export function conditionValueControl(widget?: string): ConditionValueControl {
  switch (widget) {
    case "select":
    case "radio":
      return "select";
    case "checkbox":
    case "switch":
      return "boolean";
    case "date":
    case "datetime":
      return "date";
    case "number":
    case "slider":
      return "number";
    default:
      return "text";
  }
}

export interface ConditionTargetOption {
  label: string;
  value: string;
  disabled?: boolean;
  description?: string;
}

export interface ConditionTargetGroup {
  label: string;
  items: ConditionTargetOption[];
}

function conditionTargetOption(field: DesignField, selfKey?: string): ConditionTargetOption | null {
  if (field.container || field.key === selfKey) return null;
  const name = (field.name ?? "").trim();
  if (!name) {
    return {
      label: field.label ? `${field.label}（未命名字段）` : "未命名字段",
      value: `__unnamed:${field.key}`,
      disabled: true,
      description: "请先填写字段名",
    };
  }
  const label = field.label && field.label !== name ? `${field.label} · ${name}` : name;
  return { label, value: name };
}

/** 按所在容器把可选参考字段分组；未命名字段保留但置灰。 */
export function buildConditionTargetGroups(
  fields: DesignField[],
  selfKey?: string,
): ConditionTargetGroup[] {
  const groups: ConditionTargetGroup[] = [];
  const visit = (list: DesignField[], groupLabel: string): void => {
    const items: ConditionTargetOption[] = [];
    for (const field of list) {
      const option = conditionTargetOption(field, selfKey);
      if (option) items.push(option);
    }
    if (items.length > 0) groups.push({ label: groupLabel, items });
    for (const field of list) {
      if (!field.container) continue;
      const meta = CONTAINER_META[field.container];
      const name = field.label || field.name || meta?.label || field.key;
      visit(field.children ?? [], name);
    }
  };
  visit(fields, "表单顶层");
  return groups;
}

/** 把批量文本解析为选项：每行 `名称,值` 或仅名称（值默认取名称）。 */
export function parseOptionLines(text: string): Array<{ label: string; value: string }> {
  const result: Array<{ label: string; value: string }> = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const parts = line.split(/[,，\t]/).map((part) => part.trim());
    const label = parts[0] ?? "";
    if (!label) continue;
    const value = parts[1] ? parts[1] : label;
    result.push({ label, value });
  }
  return result;
}

/** 把编辑态收敛为声明式条件；未启用或缺少字段时返回 undefined。 */
export function fromConditionDraft(draft: ConditionDraft): SchemaRule | undefined {
  const field = draft.field.trim();
  if (!draft.enabled || !field) return undefined;
  const op = draft.op;
  if (isValuelessOp(op)) return { field, op };

  const raw = draft.value.trim();
  if (op === "in" || op === "notIn") {
    return {
      field,
      op,
      value: raw
        ? raw
            .split(/[,，]/)
            .map((item) => item.trim())
            .filter(Boolean)
        : [],
    };
  }
  if (op === "gt" || op === "lt") {
    const numeric = Number(raw);
    return { field, op, value: raw !== "" && Number.isFinite(numeric) ? numeric : raw };
  }
  return { field, op, value: draft.value };
}
