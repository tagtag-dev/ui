import type { FormContainerKind, FormContainerTab, FormFieldSchema } from "@tagjs/ui/form";

/** 统一栅格列数：页面与容器都使用 24 栅格。 */
export const FORM_GRID_COLUMNS = 24;

/** 表单栅格列数：始终为 24。 */
export type FormColumns = number;

/** 布局容器类型。 */
export type ContainerKind = FormContainerKind;

/** 标签页定义。 */
export type ContainerTab = FormContainerTab;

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
  "widget" | "visible" | "disabled" | "validate" | "children"
> {
  key: string;
  widget: string;
  /** 容器子节点继续使用设计期字段，递归携带 key。 */
  children?: DesignField[];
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
  /** 问题所属字段的稳定 key，便于点击问题直接定位。 */
  key?: string;
}

/** 节点 / 场景对表单字段的访问权限。 */
export type FormFieldAccess = "visible" | "readonly" | "required" | "hidden";

/** 表单绑定：声明只读模式与按字段 name 的访问权限。 */
export interface FormBinding {
  formId?: string;
  mode?: "create" | "edit" | "readonly";
  /** 以表单字段 `name`（不是设计期 `key`）为键。 */
  permissions?: Record<string, FormFieldAccess>;
}

/** 画布拖拽载荷：从物料面板新增或画布内移动。 */
export type DesignerDragPayload =
  | { type: "widget"; widget: string }
  | { type: "move"; key: string; keys?: string[] };

/** 画布落点：目标容器（null 表示顶层）、同级下标与标签页。 */
export interface DesignerDropTarget {
  parentKey: string | null;
  index: number;
  tab?: string;
}
