import type { FormFieldSchema } from "@tagjs/ui/form";

/** 表单栅格列数。 */
export type FormColumns = 1 | 2 | 3 | 4;

/** 控件的值类型，用于属性面板选择校验项。 */
export type WidgetValueType = "text" | "number" | "choice" | "date" | "boolean" | "collection";

/** 声明式条件规则支持的运算符。 */
export type SchemaRuleOp =
  | "eq"
  | "neq"
  | "in"
  | "notIn"
  | "empty"
  | "notEmpty"
  | "gt"
  | "lt"
  | "contains";

/** 声明式条件：可持久化，运行时编译为函数。 */
export interface SchemaRule {
  field: string;
  op: SchemaRuleOp;
  value?: unknown;
}

/** 内置校验规则（`required` 继续使用字段自身的布尔值）。 */
export interface SchemaValidationRules {
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  message?: string;
}

/** 设计期字段：在 FormFieldSchema 基础上增加稳定 key 与可序列化规则。 */
export interface DesignField extends Omit<
  FormFieldSchema,
  "widget" | "visible" | "disabled" | "validate"
> {
  key: string;
  widget: string;
  visible?: boolean | SchemaRule;
  disabled?: boolean | SchemaRule;
  rules?: SchemaValidationRules;
}

/** 表单 Schema v1：设计器与运行态之间的唯一协议。 */
export interface FormSchemaV1 {
  version: 1;
  id: string;
  title?: string;
  columns: FormColumns;
  fields: DesignField[];
}

export type FormSchema = FormSchemaV1;

/** 校验 Schema 时发现的问题。 */
export interface SchemaIssue {
  code:
    | "empty-name"
    | "invalid-name"
    | "duplicate-name"
    | "invalid-pattern"
    | "invalid-range"
    | "unknown-rule-field";
  path: string;
  message: string;
}

/** 画布拖拽载荷：从物料面板新增或画布内移动。 */
export type DesignerDragPayload =
  | { type: "widget"; widget: string }
  | { type: "move"; key: string };
