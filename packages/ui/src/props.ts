/** 公共组件 props 契约：供宿主透传、二次封装与类型约束复用。 */
import type {
  ClassValue,
  DataTableColumn,
  DataTableDensity,
  DataTableExpanded,
  DataTableExportFormat,
  DataTablePinning,
  DataTableSort,
  DataTableSubRows,
  DialogSize,
  DialogTone,
  UIProp,
} from "./ui";

export interface DataTableProps {
  columns: DataTableColumn[];
  data: unknown[];
  /** 行主键字段，用于稳定选中态，默认按索引。 */
  rowId?: string;
  loading?: boolean;
  /** 错误信息；设置后以结果页替代表格。 */
  error?: string | Error | boolean | null;
  errorTitle?: string;
  retryable?: boolean;
  /** 数据总条数；传入后显示分页。 */
  total?: number;
  unitLabel?: string;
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
  sticky?: boolean;
  /** 每行都显示展开按钮，配合 `v-model:expanded` 与 `#expanded` 渲染详情行。 */
  expandable?: boolean;
  /** 树形数据访问器：返回某行的子行；提供后按层级缩进并可展开。 */
  getSubRows?: DataTableSubRows;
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
  /** 工具栏显示全屏切换。 */
  showFullscreen?: boolean;
  /** 本地持久化密度 / 列显隐 / 固定列 / 列筛选的键。 */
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
  /** 导出文件名，默认取 `title`。 */
  exportFileName?: string;
  /** 合计行首列文案，默认读 `uiConfig.dataTable.summary`。 */
  summaryLabel?: string;
  /** 开启列宽拖拽调整（列上可用 `resizable` 单独覆盖）。 */
  columnResize?: boolean;
  /** 开启行拖拽排序，通过 `row-reorder` 事件回传新顺序。 */
  rowDraggable?: boolean;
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
  columnFilters?: Record<string, string>;
  columnSizing?: Record<string, number>;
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

export interface FormDialogProps {
  title: string;
  /** 标题下方副标题（留在 header）。 */
  subtitle?: string;
  description?: string;
  state: Record<string, unknown>;
  schema?: unknown;
  validate?: (state: Record<string, unknown>) => unknown;
  validateOn?: ("blur" | "change" | "input")[];
  columns?: 1 | 2 | 3 | 4;
  size?: DialogSize;
  tone?: DialogTone;
  submitLabel?: string;
  cancelLabel?: string;
  /** 外部可控的提交态（与内部 onSubmit 叠加）。 */
  loading?: boolean;
  /** 提供后由 FormDialog 管理提交生命周期。 */
  onSubmit?: (event: unknown) => void | Promise<void>;
  closeOnSuccess?: boolean;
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
  /** 关闭前守卫：返回 false 或抛错则取消关闭。 */
  beforeClose?: () => boolean | Promise<boolean>;
  /** 是否显示默认页脚，默认 true。 */
  showFooter?: boolean;
}
