import type { FormFieldSchema } from "@tagjs/ui/form";
import { flattenFields, nextFieldKey, uniqueFieldName } from "./operations";
import {
  FORM_GRID_COLUMNS,
  type ContainerKind,
  type DesignField,
  type FormSchemaV1,
  type WidgetValueType,
} from "./types";

/** 控件定义：物料面板、默认字段与属性面板都由它驱动。 */
export interface WidgetDefinition {
  widget: string;
  label: string;
  icon?: string;
  group: string;
  valueType?: WidgetValueType;
  /** 布局容器类型；设置后该物料只排版、不取数。 */
  container?: ContainerKind;
  defaults?: Partial<Omit<DesignField, "key" | "name" | "widget">> & { label?: string };
  /** 属性面板字段（复用 SchemaForm 渲染）。 */
  inspector?: FormFieldSchema[];
  /** 控件 `props` 面板字段，编辑后写入 `field.props`。 */
  propFields?: FormFieldSchema[];
}

/** 控件注册表。 */
export interface WidgetRegistry {
  register(definition: WidgetDefinition): void;
  unregister(widget: string): boolean;
  get(widget: string): WidgetDefinition | undefined;
  has(widget: string): boolean;
  list(): WidgetDefinition[];
  groups(): Array<{ key: string; label: string; widgets: WidgetDefinition[] }>;
}

export const WIDGET_GROUP_LABELS: Record<string, string> = {
  layout: "布局",
  basic: "基础",
  choice: "选择",
  date: "日期",
  advanced: "高级",
};

/** 控件分组展示顺序。 */
const GROUP_ORDER = ["layout", "basic", "choice", "date", "advanced"];

/** 声明控件定义的辅助函数（保留字面量类型推断）。 */
export function defineWidget<T extends WidgetDefinition>(definition: T): T {
  return definition;
}

/** 默认属性面板：标题、字段名、占位提示、必填、跨列。 */
export function commonInspectorFields(): FormFieldSchema[] {
  return [
    { name: "label", label: "标题", placeholder: "字段标题" },
    { name: "name", label: "字段名", placeholder: "英文字段名" },
    { name: "placeholder", label: "占位提示", placeholder: "请输入" },
    { name: "help", label: "辅助说明", placeholder: "显示在控件下方" },
    { name: "required", label: "必填", widget: "switch" },
    {
      name: "span",
      label: "字段宽度",
      widget: "select",
      options: [
        { label: "整行 (24)", value: 24 },
        { label: "1/2 (12)", value: 12 },
        { label: "2/3 (16)", value: 16 },
        { label: "3/4 (18)", value: 18 },
        { label: "1/3 (8)", value: 8 },
        { label: "1/4 (6)", value: 6 },
      ],
    },
  ];
}

function choiceDefaults(label: string) {
  return {
    label,
    options: [
      { label: "选项一", value: "1" },
      { label: "选项二", value: "2" },
    ],
  };
}

/** 内置物料：覆盖 SchemaForm 的常用控件子集。 */
export const builtInWidgets: WidgetDefinition[] = [
  defineWidget({
    widget: "group",
    label: "分组",
    icon: "i-lucide-layout-panel-top",
    group: "layout",
    container: "group",
    defaults: { label: "分组", span: FORM_GRID_COLUMNS, children: [] },
  }),
  defineWidget({
    widget: "grid",
    label: "分栏",
    icon: "i-lucide-columns-2",
    group: "layout",
    container: "grid",
    defaults: { label: "分栏", span: FORM_GRID_COLUMNS, children: [] },
  }),
  defineWidget({
    widget: "tabs",
    label: "标签页",
    icon: "i-lucide-app-window",
    group: "layout",
    container: "tabs",
    defaults: {
      label: "标签页",
      span: FORM_GRID_COLUMNS,
      children: [],
      tabs: [
        { key: "tab1", label: "基本信息" },
        { key: "tab2", label: "扩展信息" },
      ],
    },
  }),
  defineWidget({
    widget: "collapse",
    label: "折叠面板",
    icon: "i-lucide-chevrons-up-down",
    group: "layout",
    container: "collapse",
    defaults: { label: "折叠面板", span: FORM_GRID_COLUMNS, collapsed: true, children: [] },
  }),
  defineWidget({
    widget: "input",
    label: "单行文本",
    icon: "i-lucide-text-cursor-input",
    group: "basic",
    valueType: "text",
    defaults: { label: "单行文本" },
    propFields: [{ name: "maxlength", label: "最大字符数", widget: "number" }],
  }),
  defineWidget({
    widget: "color",
    label: "颜色",
    icon: "i-lucide-palette",
    group: "basic",
    valueType: "text",
    defaults: { label: "颜色" },
  }),
  defineWidget({
    widget: "textarea",
    label: "多行文本",
    icon: "i-lucide-align-left",
    group: "basic",
    valueType: "text",
    defaults: { label: "多行文本" },
    propFields: [{ name: "rows", label: "行数", widget: "number" }],
  }),
  defineWidget({
    widget: "number",
    label: "数字",
    icon: "i-lucide-hash",
    group: "basic",
    valueType: "number",
    defaults: { label: "数字" },
    propFields: [{ name: "step", label: "步长", widget: "number" }],
  }),
  defineWidget({
    widget: "select",
    label: "下拉选择",
    icon: "i-lucide-chevrons-up-down",
    group: "choice",
    valueType: "choice",
    defaults: choiceDefaults("下拉选择"),
  }),
  defineWidget({
    widget: "radio",
    label: "单选组",
    icon: "i-lucide-circle-dot",
    group: "choice",
    valueType: "choice",
    defaults: choiceDefaults("单选组"),
  }),
  defineWidget({
    widget: "checkbox",
    label: "复选框",
    icon: "i-lucide-square-check",
    group: "choice",
    valueType: "boolean",
    defaults: { label: "复选框" },
  }),
  defineWidget({
    widget: "switch",
    label: "开关",
    icon: "i-lucide-toggle-right",
    group: "choice",
    valueType: "boolean",
    defaults: { label: "开关" },
  }),
  defineWidget({
    widget: "date",
    label: "日期",
    icon: "i-lucide-calendar",
    group: "date",
    valueType: "date",
    defaults: { label: "日期" },
  }),
  defineWidget({
    widget: "datetime",
    label: "日期时间",
    icon: "i-lucide-calendar-clock",
    group: "date",
    valueType: "date",
    defaults: { label: "日期时间" },
  }),
  defineWidget({
    widget: "time",
    label: "时间",
    icon: "i-lucide-clock",
    group: "date",
    valueType: "date",
    defaults: { label: "时间" },
  }),
  defineWidget({
    widget: "rating",
    label: "评分",
    icon: "i-lucide-star",
    group: "advanced",
    valueType: "number",
    defaults: { label: "评分" },
  }),
  defineWidget({
    widget: "slider",
    label: "滑块",
    icon: "i-lucide-sliders-horizontal",
    group: "advanced",
    valueType: "number",
    defaults: { label: "滑块" },
    propFields: [
      { name: "min", label: "范围最小值", widget: "number" },
      { name: "max", label: "范围最大值", widget: "number" },
      { name: "step", label: "步长", widget: "number" },
    ],
  }),
  defineWidget({
    widget: "amount",
    label: "金额",
    icon: "i-lucide-badge-dollar-sign",
    group: "advanced",
    valueType: "number",
    defaults: { label: "金额" },
  }),
  defineWidget({
    widget: "phone",
    label: "手机号",
    icon: "i-lucide-phone",
    group: "advanced",
    valueType: "text",
    defaults: { label: "手机号" },
  }),
  defineWidget({
    widget: "tags",
    label: "标签输入",
    icon: "i-lucide-tags",
    group: "advanced",
    valueType: "collection",
    defaults: { label: "标签输入" },
  }),
  defineWidget({
    widget: "file",
    label: "文件上传",
    icon: "i-lucide-upload",
    group: "advanced",
    valueType: "collection",
    defaults: { label: "文件上传" },
    propFields: [
      { name: "accept", label: "允许类型", placeholder: "如 image/*,.pdf" },
      { name: "multiple", label: "允许多选", widget: "switch" },
      { name: "maxFiles", label: "最大文件数", widget: "number" },
      { name: "maxSize", label: "单文件字节上限", widget: "number" },
    ],
  }),
];

/** 创建独立注册表（测试与宿主自定义物料可各持一份）。 */
export function createWidgetRegistry(
  definitions: readonly WidgetDefinition[] = [],
): WidgetRegistry {
  const map = new Map<string, WidgetDefinition>();
  const registry: WidgetRegistry = {
    register(definition) {
      if (!definition.widget) throw new Error("控件定义缺少 widget");
      map.set(definition.widget, definition);
    },
    unregister(widget) {
      return map.delete(widget);
    },
    get(widget) {
      return map.get(widget);
    },
    has(widget) {
      return map.has(widget);
    },
    list() {
      return Array.from(map.values());
    },
    groups() {
      const grouped = new Map<string, WidgetDefinition[]>();
      for (const definition of map.values()) {
        const list = grouped.get(definition.group) ?? [];
        list.push(definition);
        grouped.set(definition.group, list);
      }
      return Array.from(grouped.entries())
        .sort(([a], [b]) => {
          const ai = GROUP_ORDER.indexOf(a);
          const bi = GROUP_ORDER.indexOf(b);
          return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
        })
        .map(([key, widgets]) => ({
          key,
          label: WIDGET_GROUP_LABELS[key] ?? key,
          widgets,
        }));
    },
  };
  for (const definition of definitions) registry.register(definition);
  return registry;
}

/** 默认注册表：包含全部内置物料。 */
export const defaultWidgetRegistry = createWidgetRegistry(builtInWidgets);

/** 向默认注册表注册自定义物料。 */
export function registerWidget(definition: WidgetDefinition): void {
  defaultWidgetRegistry.register(definition);
}

/** 按控件定义创建字段：生成稳定 key、不重复字段名，并深拷贝默认值。 */
export function createFieldFromWidget(
  definition: WidgetDefinition,
  schema: Pick<FormSchemaV1, "fields">,
): DesignField {
  const defaults = JSON.parse(JSON.stringify(definition.defaults ?? {})) as Partial<DesignField>;
  const names = flattenFields(schema.fields);
  return {
    ...defaults,
    key: nextFieldKey(schema),
    name: uniqueFieldName(definition.container ?? definition.widget, names),
    widget: definition.widget,
    label: defaults.label ?? definition.label,
    span: defaults.span ?? FORM_GRID_COLUMNS,
    ...(definition.container ? { container: definition.container } : {}),
  };
}
