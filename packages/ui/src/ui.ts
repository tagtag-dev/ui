/** Portal / 页面级共享的轻量 UI 类型。 */
import type { VNodeChild } from "vue";

/**
 * 与 Nuxt UI（tailwind-variants）一致的类名入参形态：
 * 字符串、数组、条件对象，或它们的嵌套组合。
 */
export type ClassValue =
  | string
  | false
  | null
  | undefined
  | ClassValue[]
  | Record<string, boolean | null | undefined>;

/**
 * 组件槽位类名覆写，对齐 Nuxt UI 的 `ui` prop。
 * 例：`<DataPanel :ui="{ root: 'shadow-sm', header: 'px-5' }" />`
 */
export type UIProp = Record<string, ClassValue>;

/**
 * 顶栏「浮起」控件外观：胶囊底 + 1px 描边 + 极轻投影（亮/暗两套）。
 * 应用启动器触发行与全局搜索胶囊共用，等价于原先的 `.launcher-trigger/.header-search`。
 */
export const floatingControlClass =
  "bg-elevated shadow-[0_0_0_1px_color-mix(in_oklab,var(--ui-border)_90%,transparent),0_1px_2px_rgb(0_0_0_/_0.05)] dark:shadow-[0_0_0_1px_color-mix(in_oklab,var(--ui-border)_90%,transparent),0_1px_2px_rgb(0_0_0_/_0.25)]";

/**
 * 合成槽位样式：默认类 → 用户 `ui` → 根节点 `class`，后写优先。
 *
 * <p>返回值是「类名数组」而不是拼接后的字符串：原语内部的 `tv()` 会用
 * tailwind-merge 消解冲突，所以这里只负责顺序，不重复实现合并逻辑。
 */
export function resolveUi(
  defaults: Record<string, ClassValue>,
  ui?: UIProp,
  rootClass?: ClassValue,
): Record<string, ClassValue> {
  const slots: Record<string, ClassValue> = { ...defaults };
  if (ui) {
    for (const [slot, value] of Object.entries(ui)) {
      slots[slot] = slots[slot] === undefined ? value : [slots[slot], value];
    }
  }
  if (rootClass !== undefined) {
    slots.root = slots.root === undefined ? rootClass : [slots.root, rootClass];
  }
  return slots;
}

/** 门户首页版式：split = 左侧栏控制台，stack = 顶部导航门户。 */
export type PortalLayoutMode = "split" | "stack";

/** 页面级页签：标题下方的分段式切换条。 */
export interface PageTabItem {
  key: string;
  label: string;
  /** 数字角标：0 不显示。 */
  count?: number;
  icon?: string;
}

/** 指标条里的一格。 */
export interface StatItem {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "primary" | "success" | "warning" | "error";
  icon?: string;
}

/** 详情页「标签 — 值」的一行。 */
export interface KeyValueItem {
  label: string;
  value?: string | number | null;
  mono?: boolean;
  span?: boolean;
}

/** 描述列表的一项：`key` 用作自定义插槽名（缺省回退 `label`），`span` 为跨列数。 */
export interface DescriptionsItem {
  key?: string;
  label: string;
  value?: string | number | null;
  mono?: boolean;
  /** 跨列数（1–4），默认 1。 */
  span?: 1 | 2 | 3 | 4;
}

/** 内联编辑控件类型：文本 / 数字 / 下拉。 */
export type DataTableCellEditor = "text" | "number" | "select";

/** 数据表列合计计算方式：求和 / 平均 / 计数 / 最小 / 最大，或自定义函数。 */
export type DataTableSummaryKind = "sum" | "avg" | "count" | "min" | "max";

/** 列合计配置：内置统计方式或自定义计算函数。 */
export type DataTableSummary =
  | DataTableSummaryKind
  | ((rows: Record<string, unknown>[], column: DataTableColumn) => unknown);

/** 合计范围：当前页 / 全部筛选结果。 */
export type DataTableSummaryScope = "page" | "all";

/** 合计行单元格插槽上下文。 */
export interface DataTableSummaryCellContext {
  /** 当前单元格对应的列；选择 / 展开 / 拖拽等前置列无对应列。 */
  column?: DataTableColumn;
  /** 该列的汇总值；列未配置 `summary` 时为 `undefined`。 */
  value: unknown;
  /** 参与合计的行，由 `summaryScope` 决定当前页或全部筛选结果。 */
  rows: Record<string, unknown>[];
  /** 当前合计范围。 */
  scope: DataTableSummaryScope;
  /** 是否为首个数据列（默认在此列显示合计文案）。 */
  isFirst: boolean;
  /** 合计文案（`summaryLabel` 或默认文案）。 */
  label: string;
}

/** 数据表导出格式。 */
export type DataTableExportFormat = "csv" | "xlsx";

/** 数据表导出范围：当前页 / 全部筛选结果 / 选中行。 */
export type DataTableExportScope = "page" | "filtered" | "selected";

/** 导出上下文：自定义 / 服务端导出器据此生成文件或发起异步导出。 */
export interface DataTableExportContext {
  scope: DataTableExportScope;
  format: DataTableExportFormat;
  fileName: string;
  /** 参与导出的列（已过滤掉不可导出列）。 */
  columns: DataTableColumn[];
  /** 参与导出的行；服务端「全部筛选结果」由 `exportFn` 结合 `filters` 取数。 */
  rows: unknown[];
  /** 当前归一化后的列筛选条件。 */
  filters: DataTableFilterState;
  /** 当前跨页选中行键。 */
  selectedRowKeys: string[];
}

/** 行拖拽落点相对锚点行的位置：`before` 插入锚点之前，`after` 插入锚点之后。 */
export type DataTableRowDropPosition = "before" | "after";

/** 行拖拽落点校验上下文；`rowId` / `targetRowId` 不受分页、筛选与排序影响。 */
export interface DataTableCanDropContext {
  /** 被拖拽的行。 */
  row: unknown;
  /** 被拖拽行的稳定 id。 */
  rowId: string;
  /** 落点锚点行（拖到末尾时为最后一行）。 */
  targetRow: unknown;
  /** 落点锚点行的稳定 id。 */
  targetRowId: string;
  /** 相对锚点行的落位。 */
  position: DataTableRowDropPosition;
  /** 按当前显示顺序重排后的当前页 / 当前筛选结果行数组。 */
  rows: unknown[];
  /** 拖拽前在当前页 / 当前筛选结果中的下标。 */
  from: number;
  /** 落点在当前页 / 当前筛选结果中的下标。 */
  to: number;
}

/** 行拖拽落点校验：同步返回或异步确认是否允许落位。 */
export type DataTableCanDrop = (context: DataTableCanDropContext) => boolean | Promise<boolean>;

/** 行拖拽排序完成事件；以 `rowId` 语义描述落点，兼容保留页内下标。 */
export interface DataTableRowReorderEvent {
  /** 被拖拽行的稳定 id（按 `rowId` 解析；未传时回退全局路径主键 / 索引）。 */
  rowId: string;
  /** 落点锚点行的稳定 id。 */
  targetRowId: string;
  /** 相对锚点行的落位：`before` 锚点之前，`after` 锚点之后。 */
  position: DataTableRowDropPosition;
  /** 被拖拽的行。 */
  row: unknown;
  /** 落点锚点行。 */
  targetRow: unknown;
  /** 重排后的当前页 / 当前筛选结果行数组（按显示顺序，未修改原数组）。 */
  rows: unknown[];
  /** @deprecated 当前页 / 筛选结果内的拖拽前下标；跨页场景请使用 `rowId`。 */
  from: number;
  /** @deprecated 当前页 / 筛选结果内的落点下标；跨页场景请使用 `targetRowId` + `position`。 */
  to: number;
}

/** 行点击事件：`key` 为行 id（按 `rowId` 或索引），`row` 为原始行。 */
export interface DataTableRowClickEvent {
  row: unknown;
  key: string;
  index: number;
}

/** 单元格合并返回值：`[rowspan, colspan]` 或对象；任一边为 `0` 表示被合并覆盖、不渲染。 */
export type DataTableSpanResult =
  | { rowspan?: number; colspan?: number }
  | readonly [number, number]
  | null
  | undefined
  | void;

/** 单元格合并方法上下文。 */
export interface DataTableSpanContext<T = any> {
  row: T;
  rowIndex: number;
  column: DataTableColumn<T>;
  columnKey: string;
  columnIndex: number;
  value: unknown;
  getValue: () => unknown;
}

/** 单元格合并方法：列级或表格级配置，返回跨度。 */
export type DataTableSpanMethod<T = any> = (
  context: DataTableSpanContext<T>,
) => DataTableSpanResult;

/** 内联编辑下拉选项。 */
export interface DataTableEditOption {
  label: string;
  value: string | number | boolean;
}

/** 列筛选控件类型：文本包含 / 下拉单选 / 下拉多选 / 数字区间 / 日期 / 日期区间。 */
export type DataTableFilterKind =
  | "text"
  | "select"
  | "multiSelect"
  | "number"
  | "date"
  | "dateRange";

/** 列语义类型：序号列 / 勾选列 / 展开列 / 操作列（数据列缺省）。 */
export type DataTableColumnType = "index" | "selection" | "expand" | "action";

/** 数字区间筛选值；`null` 表示该端不限。 */
export interface DataTableNumberRangeFilter {
  min: number | null;
  max: number | null;
}

/** 日期区间筛选值；`YYYY-MM-DD`，空串表示该端不限。 */
export interface DataTableDateRangeFilter {
  start: string;
  end: string;
}

/** 筛选标量：文本 / 数字 / 布尔（下拉多选与旧字符串适配共用）。 */
export type DataTableFilterScalar = string | number | boolean;

/**
 * 列筛选值：结构化区间 / 多选数组，兼容旧字符串 DSL。
 *
 * <p>文本与单选为字符串，数字区间为 {@link DataTableNumberRangeFilter}，
 * 日期区间为 {@link DataTableDateRangeFilter}，下拉多选为标量数组；
 * 旧版 `min~max`、`start~end` 字符串仍可作为输入并自动归一化。
 */
export type DataTableFilterValue =
  | DataTableFilterScalar
  | DataTableFilterScalar[]
  | DataTableNumberRangeFilter
  | DataTableDateRangeFilter
  | null
  | undefined;

/** 表头列筛选状态：`列 key -> 归一化筛选值`（空值键不保留）。 */
export type DataTableFilterState = Record<string, DataTableFilterValue>;

/** 表头筛选变更事件：`key` / `value` 为 `null` 表示清空全部筛选。 */
export interface DataTableFilterChangeEvent {
  key: string | null;
  value: DataTableFilterValue | null;
  filters: DataTableFilterState;
}

/** 自定义单元格渲染上下文。 */
export interface DataTableCellRenderContext<T = any> {
  /** 原始行数据（`row.original`）。 */
  row: T;
  /** 当前单元格值（序号列传入续号）。 */
  value: unknown;
  /** 当前列配置。 */
  column: DataTableColumn<T>;
  /** 当前页内行下标（从 0 开始）。 */
  rowIndex: number;
  /** 读取当前单元格值。 */
  getValue: () => unknown;
}

/** 自定义表头渲染上下文。 */
export interface DataTableHeaderRenderContext<T = any> {
  column: DataTableColumn<T>;
  /** 列标题（`label` 缺省回退列 key）。 */
  label: string;
}

/** 通用数据表列描述：只描述展示，不绑定请求与业务字段。 */
export interface DataTableColumn<T = any> {
  /** 字段名，同时作为单元格插槽名 `<key>-cell`；`T` 为行类型时只允许行字段键。 */
  key: keyof T & string;
  label?: string;
  /** 列语义类型：`selection` / `expand` 由组件接管渲染；`index` 按分页续号；`action` 仅作语义标记。 */
  type?: DataTableColumnType;
  align?: "left" | "center" | "right";
  /** 列宽（CSS 值，如 `12rem`）。 */
  width?: string;
  /** 列最小宽度（像素数字或 CSS 长度，如 `6rem`）；拖拽 / 双击自适应时生效。 */
  minWidth?: number | string;
  /** 列最大宽度（像素数字或 CSS 长度，如 `20rem`）；拖拽 / 双击自适应时生效。 */
  maxWidth?: number | string;
  sortable?: boolean;
  /** 固定列：左侧或右侧吸附，默认不固定。 */
  pinned?: "left" | "right";
  /** 是否允许在表格设置里隐藏，默认允许。 */
  hideable?: boolean;
  /** 是否参与导出，默认参与（语义列 `selection/expand/index/action` 不导出）。 */
  exportable?: boolean;
  /** 单元格格式化：界面渲染与导出共用；`render` 与 `#<key>-cell` 插槽优先。 */
  formatter?: (value: unknown, row: T) => unknown;
  /** 自定义单元格渲染（优先于 `formatter`，低于 `#<key>-cell` 插槽）。 */
  render?: (ctx: DataTableCellRenderContext<T>) => VNodeChild;
  /** 自定义表头标题渲染；排序 / 筛选控件仍由组件按列配置包裹。 */
  headerRender?: (ctx: DataTableHeaderRenderContext<T>) => VNodeChild;
  /**
   * 表格开启 `editable` 时，该列的内联编辑控件；`false` 表示禁用编辑。
   * 传 `true` 等价于 `text`。默认允许（`text`）。
   */
  editable?: boolean | DataTableCellEditor;
  /** `editable: "select"` 时的选项。 */
  editOptions?: DataTableEditOption[];
  /** 透传给内联编辑控件的属性。 */
  editProps?: Record<string, unknown>;
  /**
   * 是否启用列筛选：`true` 等价于文本筛选；`select` 需配合 `filterOptions`；
   * `multiSelect` 或 `select` + `filterMultiple` 为多选；`number` 为 `min~max`
   * 区间，`dateRange` 为起止区间（任一端可留空）。筛选值以结构化 `DataTableFilterValue`
   * 保存在 `v-model:column-filters`，旧字符串 DSL 仍可作为输入并自动归一化。
   */
  filter?: boolean | DataTableFilterKind;
  /** `filter: "select"` 时的选项。 */
  filterOptions?: DataTableEditOption[];
  /** `filter: "select"` 时改为多选下拉（等价于 `filter: "multiSelect"`）。 */
  filterMultiple?: boolean;
  /** 文本筛选的占位符。 */
  filterPlaceholder?: string;
  /** 自定义单元格匹配：返回 `true` 表示保留该行，优先于内置筛选类型；`query` 为旧字符串适配值。 */
  filterFn?: (value: unknown, query: string) => boolean;
  /** 合计行：内置统计方式或自定义函数；配置后表格底部自动渲染合计行。 */
  summary?: DataTableSummary;
  /** 是否允许拖拽调整列宽；缺省跟随表格 `columnResize`。 */
  resizable?: boolean;
  /** 单元格内容超出列宽时省略显示（单行截断）。 */
  ellipsis?: boolean;
  /** `ellipsis` 的别名：截断并在悬停时显示完整内容提示。 */
  showOverflowTooltip?: boolean;
  /** 单元格合并方法；列级配置优先于表格级 `spanMethod`。 */
  spanMethod?: DataTableSpanMethod<T>;
  headerClass?: ClassValue;
  cellClass?: ClassValue;
}

/**
 * 多级表头分组列：通过 `children` 组合叶列；分组自身不绑定字段。
 * 支持嵌套分组，叶列仍按普通 {@link DataTableColumn} 配置。
 */
export type DataTableColumnGroup<T = any> = Omit<
  DataTableColumn<T>,
  "key" | "type" | "headerRender" | "spanMethod"
> & {
  /** 分组标识（可选）；配置同名 `columnVisibility` 可整组隐藏。 */
  key?: string;
  label?: string;
  /** 自定义分组表头内容。 */
  headerRender?: (ctx: { column: DataTableColumnGroup<T>; label: string }) => VNodeChild;
  children: DataTableColumnTree<T>[];
};

/** 列配置树：普通叶列或多级表头分组列。 */
export type DataTableColumnTree<T = any> = DataTableColumn<T> | DataTableColumnGroup<T>;

/** 表格行高密度。 */
export type DataTableDensity = "default" | "compact";

/**
 * 行展开状态：`true/false` 表示全部行，或以行 id 为键的记录记录单行状态。
 * 与 TanStack 的 expanding 状态一致，用于详情行与树形子行。
 */
export type DataTableExpanded = Record<string, boolean> | boolean;

/** 表格行选择状态：行 id 数组或 `行 id -> 是否选中` 记录。 */
export type DataTableRowSelectionResult = string[] | Record<string, boolean>;

/** 「选择全部筛选结果」上下文：服务端模式可据此回传跨页选中态。 */
export interface DataTableSelectAllContext {
  /** 当前归一化后的列筛选条件。 */
  filters: DataTableFilterState;
  /** 当前筛选结果总条数（服务端取 `total`）。 */
  total: number;
}

/** 树形子行访问器：返回某行的子行数组，未提供则按无子行处理。 */
export type DataTableSubRows = (row: Record<string, unknown>) => unknown[] | undefined;

/** 树形子行异步加载器：展开未加载子行的节点时调用；返回空数组或 `undefined` 表示叶子节点。 */
export type DataTableLoadChildren = (
  row: Record<string, unknown>,
) => unknown[] | undefined | Promise<unknown[] | undefined>;

/**
 * 展开策略：`default` 独立展开；`all` 默认展开全部已加载节点；
 * `accordion` 手风琴模式（用户展开新行时自动收起其他行）。
 */
export type DataTableExpandStrategy = "default" | "all" | "accordion";

/**
 * 加载态展示方式：`skeleton` 用骨架屏替换内容；`overlay` 在已有数据时保留旧数据并叠加遮罩，
 * 刷新时不整块跳动（无数据时仍回退骨架屏）。
 */
export type DataTableLoadingMode = "skeleton" | "overlay";

/** 表格排序状态（与 TanStack / UTable 的 sorting 兼容）。 */
export interface DataTableSort {
  id: string;
  desc: boolean;
}

/** 表格固定列分组。 */
export interface DataTablePinning {
  left?: string[];
  right?: string[];
}

/** 面包屑的一级节点：与 `UBreadcrumb` 的 item 形状兼容，额外允许自定义样式。 */
export interface BreadcrumbItem {
  label: string;
  /** 站内路由地址；为空时渲染为纯文本。 */
  to?: string;
  /** 外链地址。 */
  href?: string;
  icon?: string;
  disabled?: boolean;
  /** 强制标记为当前页（默认最后一项）。 */
  active?: boolean;
  /** 覆盖该节点使用的插槽名。 */
  slot?: string;
  class?: ClassValue;
  ui?: UIProp;
}

/** 弹层语义色：与 Nuxt UI 的 color 命名保持一致。 */
export type DialogTone = "primary" | "success" | "info" | "warning" | "error" | "neutral";

/** 弹层宽度档位。 */
export type DialogSize = "sm" | "md" | "lg" | "xl" | "full";

/** 表单控件尺寸档位（与 Nuxt UI 的 `size` 一致）。 */
export type ControlSize = "sm" | "md" | "lg";

/** 表单控件语义色（与 Nuxt UI 的 `color` 一致）。 */
export type ControlColor =
  | "primary"
  | "secondary"
  | "success"
  | "info"
  | "warning"
  | "error"
  | "neutral";

/** 输入类控件外观变体（与 Nuxt UI 的 `variant` 一致）。 */
export type InputVariant = "outline" | "soft" | "subtle" | "ghost" | "none";

/** 数值区间：两端都可为空，用于 `NumberRangeInput`。 */
export interface NumberRange {
  min: number | null;
  max: number | null;
}

/** 日期区间：起止均为 `YYYY-MM-DD` 字符串，用于 `DateRangeInput`。 */
export interface DateRange {
  start: string;
  end: string;
}

/** 日期粒度：日 / 月 / 季 / 年。 */
export type DateGranularity = "day" | "month" | "quarter" | "year";

/** 自动补全选项：纯字符串或带标签 / 值的对象。 */
export type AutoCompleteItem =
  | string
  | {
      label: string;
      value: string;
      description?: string;
      disabled?: boolean;
      [key: string]: unknown;
    };

/** 日期区间快捷选项。 */
export interface DateRangePreset extends DateRange {
  label: string;
}

/** 穿梭框条目的值类型。 */
export type TransferKey = string | number;

/** 穿梭框条目：左侧待选、右侧已选共用同一结构。 */
export interface TransferItem {
  label: string;
  value: TransferKey;
  description?: string;
  disabled?: boolean;
}

/** 分段控制项。 */
export interface SegmentedItem {
  label: string;
  value: string | number;
  icon?: string;
  disabled?: boolean;
}

/** 级联选择每级的值类型。 */
export type CascaderValue = string | number;

/** 级联选择选项；没有 `children` 或为空即末级。 */
export interface CascaderOption {
  label: string;
  value: CascaderValue;
  children?: CascaderOption[];
  disabled?: boolean;
}

/** 颜色输入支持的输出格式。 */
export type ColorFormat = "hex" | "rgb" | "hsl";

/** 密码强度等级。 */
export type PasswordStrength = "weak" | "medium" | "strong";

/** 编程式通知色调。 */
export type NotificationTone = "primary" | "success" | "warning" | "error" | "info" | "neutral";

/** 通知里的操作按钮。 */
export interface NotificationAction {
  label: string;
  onClick?: () => void;
  /** 点击后是否关闭该通知，默认 true。 */
  closeOnClick?: boolean;
}

/** 创建编程式通知的入参。 */
export interface NotificationOptions {
  title: string;
  description?: string;
  icon?: string;
  tone?: NotificationTone;
  /** 自动关闭毫秒数，0 表示常驻；默认 4500。 */
  duration?: number;
  /** 是否显示关闭按钮，默认 true。 */
  closable?: boolean;
  actions?: NotificationAction[];
}

/** 通知队列中的一条记录。 */
export interface NotificationRecord {
  id: string;
  title: string;
  description?: string;
  icon?: string;
  tone: NotificationTone;
  duration: number;
  closable: boolean;
  actions: NotificationAction[];
  createdAt: number;
}

/** 看板卡片。 */
export interface KanbanItem {
  id: string;
  title: string;
  description?: string;
  tags?: string[];
  [key: string]: unknown;
}

/** 看板列。 */
export interface KanbanColumn {
  id: string;
  title: string;
  items: KanbanItem[];
  /** 该列最大卡片数，超出时禁止拖入。 */
  limit?: number;
  /** 列标题左侧圆点颜色（CSS 颜色值）。 */
  color?: string;
  [key: string]: unknown;
}

/** 看板拖拽移动事件。 */
export interface KanbanMoveEvent {
  item: KanbanItem;
  from: string;
  to: string;
  /** 放入目标列后的下标。 */
  index: number;
}

/** 文件被拒绝的原因：类型不匹配 / 超出大小 / 超出数量。 */
export type FileRejectReason = "accept" | "size" | "count";

/** 树节点：与 `UTree` 的 item 形状兼容，额外允许自定义字段。 */
export interface TreeNode {
  label?: string;
  icon?: string;
  trailingIcon?: string;
  defaultExpanded?: boolean;
  disabled?: boolean;
  /** 覆盖该节点使用的插槽前缀。 */
  slot?: string;
  children?: TreeNode[];
  ui?: UIProp;
  [key: string]: unknown;
}

/** 树节点拖拽落点：目标前 / 作为子节点 / 目标后。 */
export type TreeDropPosition = "before" | "inside" | "after";

/** 树节点拖拽完成事件。 */
export interface TreeDropEvent {
  /** 被拖拽的节点。 */
  item: TreeNode;
  /** 落点目标节点。 */
  target: TreeNode;
  /** 相对目标节点的位置。 */
  position: TreeDropPosition;
  /** 重排后的完整树（未修改原数组）。 */
  items: TreeNode[];
}

/** 时间线节点：与 `UTimeline` 的 item 形状兼容。 */
export interface TimelineItem {
  value?: string | number;
  date?: string;
  title?: string;
  description?: string;
  icon?: string;
  slot?: string;
  ui?: UIProp;
  [key: string]: unknown;
}

/** 步骤节点：与 `UStepper` 的 item 形状兼容。 */
export interface StepItem {
  value?: string | number;
  title?: string;
  description?: string;
  icon?: string;
  content?: string;
  disabled?: boolean;
  slot?: string;
  ui?: UIProp;
  [key: string]: unknown;
}

/** 锚点导航项。 */
export interface AnchorItem {
  /** 可选的唯一键，缺省取 `href`。 */
  key?: string;
  title: string;
  /** 目标元素选择器，通常为 `#section-id`。 */
  href: string;
  disabled?: boolean;
  children?: AnchorItem[];
  [key: string]: unknown;
}

/** 头像组条目。 */
export interface AvatarGroupItem {
  id?: string | null;
  name?: string | null;
  src?: string | null;
  alt?: string | null;
  [key: string]: unknown;
}

/** 差异行类型。 */
export type DiffLineKind = "equal" | "add" | "remove";

/** 单行差异。 */
export interface DiffLine {
  kind: DiffLineKind;
  content: string;
  oldLine?: number;
  newLine?: number;
}

/** 差异统计。 */
export interface DiffStats {
  added: number;
  removed: number;
  unchanged: number;
}

/** 并排视图的一行：左右两侧分别对应旧/新版本。 */
export interface DiffSplitRow {
  left?: DiffLine;
  right?: DiffLine;
}

/** 图片填充方式，对应 `object-fit`。 */
export type ImageFit = "cover" | "contain" | "fill" | "none" | "scale-down";

/** 图片裁剪选项。 */
export interface FileCropOptions {
  /** 裁剪框宽高比（宽 / 高），默认 1。 */
  aspectRatio?: number;
  /** 输出宽度（像素）；缺省按选区原始像素。 */
  outputWidth?: number;
  /** 输出高度（像素）；缺省按比例推导。 */
  outputHeight?: number;
  /** 输出质量（0–1），默认 0.92。 */
  quality?: number;
  /** 输出 MIME 类型，默认沿用原文件类型。 */
  type?: string;
}

/** 图片裁剪配置：`true` 使用默认正方形裁剪，或传入选项。 */
export type FileUploadCrop = boolean | FileCropOptions;

/** 图片裁剪选项。 */
export interface CropLayoutInput {
  naturalWidth: number;
  naturalHeight: number;
  frameWidth: number;
  frameHeight: number;
  zoom: number;
  offsetX: number;
  offsetY: number;
  outputWidth?: number;
  outputHeight?: number;
}

/** 裁剪布局：预览缩放、限制后的偏移与原始图选区。 */
export interface CropLayout {
  scale: number;
  displayWidth: number;
  displayHeight: number;
  offsetX: number;
  offsetY: number;
  sourceX: number;
  sourceY: number;
  sourceWidth: number;
  sourceHeight: number;
  outputWidth: number;
  outputHeight: number;
}

/** 指标卡语义色。 */
export type StatisticTone = "default" | "primary" | "success" | "warning" | "error";

/** 声明式字段可用的内置控件。 */
export type FormFieldWidget =
  | "input"
  | "textarea"
  | "number"
  | "date"
  | "time"
  | "datetime"
  | "color"
  | "select"
  | "remote"
  | "switch"
  | "checkbox"
  | "radio"
  | "slider"
  | "tags"
  | "rating"
  | "amount"
  | "file"
  | "phone"
  | "dict";

/** 下拉/单选选项：与 Nuxt UI `USelectMenu` 的 item 兼容，保留自定义字段。 */
export interface FormFieldOption {
  label: string;
  value: string | number | boolean;
  disabled?: boolean;
  [key: string]: unknown;
}

/** 字典选项：在普通选项上补充语义色、图标与描述，供 `DictSelect` 渲染。 */
export interface DictOption {
  label: string;
  value: string | number | boolean;
  /** 语义色（primary / success / warning / error / info / neutral），用于圆点或徽标。 */
  color?: string;
  icon?: string;
  description?: string;
  disabled?: boolean;
  [key: string]: unknown;
}

/** 字典来源：选项数组，或已通过 `registerDict` 注册的字典名。 */
export type DictSource = DictOption[] | string;

/** 可见性：布尔值，或依据当前表单状态求值的函数。 */
export type FormFieldVisibility = boolean | ((state: Record<string, unknown>) => boolean);

/** 禁用态：布尔值，或依据当前表单状态求值的函数。 */
export type FormFieldDisabled = boolean | ((state: Record<string, unknown>) => boolean);

/** 字段级异步校验：返回错误文案表示不通过，返回空表示通过。 */
export type FormFieldValidator = (
  value: unknown,
  state: Record<string, unknown>,
) => string | undefined | null | Promise<string | undefined | null>;

/** 布局容器类型：只负责排版，不收集数据。 */
export type FormContainerKind = "group" | "grid" | "tabs" | "collapse";

/** 标签页定义。 */
export interface FormContainerTab {
  key: string;
  label: string;
}

/** 声明式表单的一列。 */
export interface FormFieldSchema {
  /** 字段名，同时作为 `state` 的键与错误归属名。 */
  name: string;
  label?: string;
  description?: string;
  help?: string;
  hint?: string;
  placeholder?: string;
  /** 内置控件，默认 `input`。 */
  widget?: FormFieldWidget;
  /** `select` 的选项。 */
  options?: FormFieldOption[];
  /** `dict` 控件的字典来源（已注册的字典名或选项数组）。 */
  dict?: DictSource;
  /** 透传给控件原语的属性。 */
  props?: Record<string, unknown>;
  /** 在栅格里跨列：1–24；`"full"` 表示占满整行。 */
  span?: number | "full";
  /** 必填：渲染星号，并在无自定义校验时参与非空校验。 */
  required?: boolean;
  /** 条件显示：为 false 时该字段不渲染、不参与校验。 */
  visible?: FormFieldVisibility;
  /** 条件禁用。 */
  disabled?: FormFieldDisabled;
  /** 字段级异步校验，可与表单级 `schema`/`validate` 叠加。 */
  validate?: FormFieldValidator;
  /** 布局容器：设置后该字段只负责排版，不收集数据。 */
  container?: FormContainerKind;
  /** 容器内的子字段。 */
  children?: FormFieldSchema[];
  /** 容器列数（1–4），对 `group` / `grid` 生效；不填时继承外层列数。 */
  columns?: 1 | 2 | 3 | 4;
  /** 标签页定义，仅 `tabs` 容器使用。 */
  tabs?: FormContainerTab[];
  /** 子字段所属标签页 key，仅作为 `tabs` 容器的子字段时生效。 */
  tab?: string;
  /** 折叠面板默认是否收起，仅 `collapse` 容器使用。 */
  collapsed?: boolean;
}

/** 一条表单错误：与 Nuxt UI `FormError` 形状一致。 */
export interface FieldError {
  name: string;
  message: string;
}

/** 间距档位：映射到 Tailwind 的 `gap-*` 令牌，受 PurgeCSS 安全字面量约束。 */
export type SpaceSize = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12;

/** 堆叠方向。 */
export type StackDirection = "vertical" | "horizontal";

/** 交叉轴对齐。 */
export type StackAlign = "start" | "center" | "end" | "stretch" | "baseline";

/** 主轴分布。 */
export type StackJustify = "start" | "center" | "end" | "between" | "around" | "evenly";

/** 栅格交叉轴对齐。 */
export type GridAlign = "start" | "center" | "end" | "stretch";

/** 栅格列数（1–12）。 */
export type GridColumns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/** 导航菜单项：与 `UNavigationMenu` 的 item 兼容，保留自定义字段。 */
export interface NavMenuItem {
  label?: string;
  icon?: string;
  avatar?: Record<string, unknown>;
  badge?: string | number | Record<string, unknown>;
  chip?: boolean | Record<string, unknown>;
  trailingIcon?: string;
  /** 展示在横向下拉面板里的副标题。 */
  description?: string;
  /** `label` 渲染为分组标题；`trigger` 只作为子菜单触发器。 */
  type?: "label" | "trigger" | "link";
  disabled?: boolean;
  active?: boolean;
  to?: string;
  target?: string;
  /** 覆盖该节点使用的插槽前缀。 */
  slot?: string;
  children?: NavMenuItem[];
  /** 折叠态下为子项启用浮层而非折叠面板。 */
  popover?: boolean | Record<string, unknown>;
  defaultOpen?: boolean;
  open?: boolean;
  ui?: UIProp;
  [key: string]: unknown;
}

/** 认证版式默认品牌面的一条能力说明。 */
export interface AuthFeature {
  icon?: string;
  title: string;
  description?: string;
}

/** 指标趋势方向。 */
export type StatisticTrend = "up" | "down" | "flat";

/** 引导卡片相对目标的方位；`center` 表示不绑定目标、居中展示。 */
export type TourPlacement = "top" | "bottom" | "left" | "right" | "center";

/** 关闭引导的原因。 */
export type TourCloseReason = "finish" | "skip" | "overlay" | "escape" | "action";

/** 引导步骤。 */
export interface TourStep {
  /** 目标元素：CSS 选择器或返回元素的函数；缺省居中展示。 */
  target?: string | (() => HTMLElement | null);
  title?: string;
  description?: string;
  /** 优先方位；空间不足时自动翻转，默认 `bottom`。 */
  placement?: TourPlacement;
  /** 覆盖全局 `mask` 设置。 */
  mask?: boolean;
  /** 进入下一步前的守卫：返回 `false` 或 reject 则停留当前步。 */
  beforeNext?: () => boolean | void | Promise<boolean | void>;
  [key: string]: unknown;
}
