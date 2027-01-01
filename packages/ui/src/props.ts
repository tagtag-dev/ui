/** 公共组件 props 契约：供宿主透传、二次封装与类型约束复用。 */
import type {
  ClassValue,
  DataTableCanDrop,
  DataTableColumnTree,
  DataTableSpanMethod,
  DataTableDensity,
  DataTableExpanded,
  DataTableExpandStrategy,
  DataTableExportContext,
  DataTableExportFormat,
  DataTableExportScope,
  DataTableFilterState,
  DataTableLoadChildren,
  DataTableLoadingMode,
  DataTablePinning,
  DataTableRowSelectionResult,
  DataTableSelectAllContext,
  DataTableSort,
  DataTableSubRows,
  DataTableSummaryScope,
  DialogSize,
  DialogTone,
  FieldError,
  UIProp,
} from "./ui";

export interface DataTableProps {
  columns: DataTableColumnTree[];
  data: unknown[];
  /** 行主键字段，用于稳定选中态，默认按索引。 */
  rowId?: string;
  loading?: boolean;
  /**
   * 加载态展示方式：`skeleton` 用骨架屏替换内容（默认）；`overlay` 在已有数据时保留旧数据并叠加遮罩，
   * 刷新时不整块跳动。
   */
  loadingMode?: DataTableLoadingMode;
  /** `overlay` 模式下旧数据默认可交互；设为 `false` 时遮罩拦截交互。 */
  loadingOverlayInteractive?: boolean;
  /** 错误信息；设置后以结果页替代表格。 */
  error?: string | Error | boolean | null;
  errorTitle?: string;
  retryable?: boolean;
  /** 数据总条数；传入后显示分页。 */
  total?: number;
  unitLabel?: string;
  /** 每页条数选项，默认 `[10, 20, 50, 100]`。 */
  pageSizeOptions?: number[];
  /** 本地分页：按 `page` / `pageSize` 切片 `data`；服务端分页保持 `false`。 */
  paginate?: boolean;
  /** 表格上方标题。 */
  title?: string;
  description?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: string;
  /** 存在列筛选且无结果时的标题，默认读 `uiConfig.dataTable.filteredEmptyTitle`。 */
  filteredEmptyTitle?: string;
  /** 存在列筛选且无结果时的描述，默认读 `uiConfig.dataTable.filteredEmptyDescription`。 */
  filteredEmptyDescription?: string;
  /** 存在列筛选且无结果时的图标，默认 `i-lucide-filter-x`。 */
  filteredEmptyIcon?: string;
  /** 首列显示复选框，配合 `v-model:row-selection`。 */
  selectable?: boolean;
  /** 行级勾选控制：传函数按原始行决定是否可选，默认全部可选。 */
  rowSelectable?: boolean | ((row: unknown) => boolean);
  sticky?: boolean;
  /** 每行都显示展开按钮，配合 `v-model:expanded` 与 `#expanded` 渲染详情行。 */
  expandable?: boolean;
  /** 行级展开控制：传函数按原始行决定是否可展开；默认 `expandable` 或存在子行。 */
  rowExpandable?: boolean | ((row: unknown) => boolean);
  /**
   * 选择全部筛选结果（含跨页）：本地模式自动选中全部筛选结果；
   * 服务端模式可据此返回选中行 id 列表或选择状态。
   */
  selectAllFiltered?: (
    context: DataTableSelectAllContext,
  ) => DataTableRowSelectionResult | Promise<DataTableRowSelectionResult>;
  /** 树形数据访问器：返回某行的子行；提供后按层级缩进并可展开。 */
  getSubRows?: DataTableSubRows;
  /** 树形子行异步加载器：展开未加载子行的节点时调用，带行级加载态与失败重试。 */
  loadChildren?: DataTableLoadChildren;
  /** 展开策略：`default` 独立展开；`all` 默认展开全部已加载节点；`accordion` 同时只展开一行。 */
  expandStrategy?: DataTableExpandStrategy;
  /** 工具栏显示“全部展开 / 全部收起”；树形表默认显示。 */
  showExpandControls?: boolean;
  /** 树形每层缩进像素。 */
  rowIndent?: number;
  /** 首列展开图标是否旋转 90 度表示展开，默认 `true`。 */
  rotateExpandedIcon?: boolean;
  /** 开启单元格内联编辑（双击进入，回车保存，Esc 取消）。 */
  editable?: boolean;
  /** 编辑触发方式，默认双击。 */
  editTrigger?: "click" | "dblclick";
  /** 开启虚拟滚动（自动测量行高，适合大列表）。 */
  virtualize?: boolean | Record<string, unknown>;
  /** 虚拟滚动容器最大高度，默认 `28rem`；全屏时由布局接管。 */
  maxHeight?: string;
  /** 虚拟滚动行高估算（px）；不传时按密度取 40 / 52。 */
  virtualRowHeight?: number;
  /** 服务端排序：仅同步排序状态，不在本地重排。 */
  manualSorting?: boolean;
  /** 服务端筛选：仅同步列筛选状态（`v-model:column-filters`），不在本地过滤。 */
  manualFiltering?: boolean;
  /**
   * 服务端筛选桥接：表头筛选变化后调用（通常直接传 `useServerTable` 的 `applyFilters`）。
   * 传入后由该回调原子地更新筛选条件、重置页码并取数，避免旧条件先发一次请求。
   */
  applyFilters?: (filters: DataTableFilterState) => void | Promise<void>;
  /** 服务端筛选桥接的输入防抖毫秒数，默认 `300`；`0` 关闭防抖。 */
  filterDebounce?: number;
  /** 工具栏显示刷新入口，点击后触发 `refresh` 事件（可对接 `useServerTable` 的 `reload`）。 */
  showRefresh?: boolean;
  /** 工具栏显示全屏切换。 */
  showFullscreen?: boolean;
  /** 本地持久化密度 / 列显隐 / 固定列 / 列顺序 / 列宽 / 列筛选的键。 */
  storageKey?: string;
  /** 是否带容器边框与底色。 */
  bordered?: boolean;
  /** 选中行后显示批量操作条，默认 `true`。 */
  showSelectionBar?: boolean;
  /** 工具栏显示列显隐 / 行高设置入口。 */
  showSettings?: boolean;
  /** 工具栏显示导出入口。 */
  showExport?: boolean;
  /** 导出格式，默认 CSV；`xlsx` 使用内置的无依赖工作簿生成器。 */
  exportFormat?: DataTableExportFormat;
  /** 导出范围，默认当前页；也可选全部筛选结果或选中行。 */
  exportScope?: DataTableExportScope;
  /** 导出文件名，默认取 `title`。 */
  exportFileName?: string;
  /** 自定义 / 服务端导出钩子；提供后跳过内置下载，由钩子负责生成或请求文件。 */
  exportFn?: (context: DataTableExportContext) => void | Promise<void>;
  /** 外部可控的导出加载态（与内部异步导出态叠加）。 */
  exporting?: boolean;
  /** 合计行首列文案，默认读 `uiConfig.dataTable.summary`。 */
  summaryLabel?: string;
  /** 合计范围：`page` 仅汇总当前页（默认）；`all` 汇总全部筛选结果。 */
  summaryScope?: DataTableSummaryScope;
  /** 开启列宽拖拽调整（列上可用 `resizable` 单独覆盖）。 */
  columnResize?: boolean;
  /** 开启行拖拽排序，通过 `row-reorder` 事件回传新顺序（以 `rowId` 语义描述落点）。 */
  rowDraggable?: boolean;
  /**
   * 行拖拽落点守卫：返回 `false` 或异步 resolve `false` 时禁止落位；
   * 校验中目标行展示等待态，禁止目标展示禁用态且不触发 `rowReorder`。
   */
  canDrop?: DataTableCanDrop;
  /** 斑马纹：奇数行使用浅底色区分。 */
  stripe?: boolean;
  /** 悬停高亮行，默认 `true`。 */
  hover?: boolean;
  /** 高亮当前行（点击行切换，配合 `v-model:current-row-key`），默认 `false`。 */
  highlightCurrentRow?: boolean;
  /** 表格级单元格合并方法；列级 `spanMethod` 优先。 */
  spanMethod?: DataTableSpanMethod;
  /** 逐槽位覆写 `UTable`。 */
  ui?: UIProp;
  /** 合并到外层容器。 */
  class?: ClassValue;
}

/** 数据表双向绑定模型。 */
export interface DataTableModels {
  page?: number;
  pageSize?: number;
  rowSelection?: Record<string, boolean>;
  columnVisibility?: Record<string, boolean>;
  density?: DataTableDensity;
  expanded?: DataTableExpanded;
  sorting?: DataTableSort[];
  columnPinning?: DataTablePinning;
  columnFilters?: DataTableFilterState;
  columnSizing?: Record<string, number>;
  columnOrder?: string[];
  currentRowKey?: string | number | null;
}

export interface SearchFormProps {
  /** 排列方式：`inline` 行内筛选条（默认，与列表页搜索栏一致）；`grid` 标签化字段栅格。 */
  layout?: "inline" | "grid";
  /** 栅格模式下的列数；行内模式忽略。 */
  columns?: 2 | 3 | 4;
  bordered?: boolean;
  loading?: boolean;
  /** 即时筛选：输入即生效，隐藏提交按钮，只保留重置。 */
  live?: boolean;
  showSubmit?: boolean;
  showReset?: boolean;
  submitLabel?: string;
  resetLabel?: string;
  expandLabel?: string;
  collapseLabel?: string;
  defaultExpanded?: boolean;
  /** 逐槽位覆写：root / grid / actions。 */
  ui?: UIProp;
  class?: ClassValue;
}

/** 表单提交事件：`data` 为校验通过后的表单状态。 */
export type FormSubmitEvent<TState = Record<string, unknown>> = Event & {
  data: TState;
};

/** 表单提交处理函数：接收带类型化 `data` 的提交事件，支持同步或异步。 */
export type FormSubmitHandler<TState = Record<string, unknown>> = (
  event: FormSubmitEvent<TState>,
) => void | Promise<void>;

/** 表单校验错误条目（对齐 Nuxt UI 校验失败事件中的 `errors` 项）。 */
export interface FormErrorItem {
  name?: string;
  message: string;
  /** 关联输入控件的 id，由 Nuxt UI 运行时补充。 */
  id?: string;
}

/**
 * 表单校验失败事件。
 *
 * <p>Nuxt UI 在 {@link Form} 校验失败时以 `{ ...event, errors }` 构造错误事件，
 * 实际可靠字段为 `errors`（以及可选的 `children` / `data`），并非完整的 `Event` 实例。
 */
export interface FormErrorEvent<TState = Record<string, unknown>> {
  errors: FormErrorItem[];
  children?: FormErrorItem[];
  data?: TState;
}

/** 表单级自定义校验：返回字段错误列表，支持同步或异步。 */
export type FormValidateHandler<TState = Record<string, unknown>> = (
  state: TState,
) => FieldError[] | undefined | void | Promise<FieldError[] | undefined | void>;

export interface FormDialogProps {
  title: string;
  /** 标题下方副标题（留在 header）。 */
  subtitle?: string;
  description?: string;
  state: Record<string, unknown>;
  schema?: unknown;
  validate?: FormValidateHandler;
  validateOn?: ("blur" | "change" | "input")[];
  columns?: 1 | 2 | 3 | 4;
  size?: DialogSize;
  tone?: DialogTone;
  submitLabel?: string;
  cancelLabel?: string;
  /** 外部可控的提交态（与内部 onSubmit 叠加）。 */
  loading?: boolean;
  /**
   * 提供后由 FormDialog 管理提交生命周期；入参为提交事件，校验后的表单状态在 `event.data`。
   */
  onSubmit?: FormSubmitHandler;
  closeOnSuccess?: boolean;
  /** 关闭前守卫：返回 false 或抛错则取消关闭。 */
  beforeClose?: () => boolean | Promise<boolean>;
  /** 透传给弹窗壳 `Dialog` 的 `ui`。 */
  ui?: UIProp;
  /** 透传给弹窗壳 `Dialog` 的 `class`（并入弹层 content）。 */
  class?: ClassValue;
  /** 透传给内部 `Form` 的 `ui`。 */
  formUi?: UIProp;
}

export interface FormDrawerProps extends FormDialogProps {
  /** 滑出方向，默认右侧。 */
  side?: "left" | "right" | "top" | "bottom";
  /** 是否显示默认页脚，默认 true。 */
  showFooter?: boolean;
}
