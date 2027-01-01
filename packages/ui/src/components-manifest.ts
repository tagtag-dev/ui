/**
 * 组件与公开导出清单 —— 唯一真源。
 *
 * <p>根入口（src/index.ts）与各子路径入口（src/entries/*.ts）由
 * `pnpm gen:ui-entries` 根据本文件生成；自动导入解析器与 Nuxt 模块直接读取
 * `COMPONENTS`，不再用正则解析 index.ts 源码。新增 / 调整导出时只改这里。
 */

export type ComponentGroup =
  | "shell"
  | "design"
  | "feedback"
  | "form"
  | "data"
  | "layout"
  | "nav"
  | "permission";

export interface ComponentEntry {
  /** 组件导出名（`export { default as Name }`）。 */
  name: string;
  /** 相对 `src/` 的源文件路径。 */
  from: string;
  /** 归属的子路径入口（可同时属于多个）。 */
  groups: readonly ComponentGroup[];
}

/** 全部公开组件（同时进入根入口与所属分组入口）。 */
export const COMPONENTS: readonly ComponentEntry[] = [
  { name: "AppShell", from: "./components/AppShell.vue", groups: ["shell"] },
  { name: "AppLauncher", from: "./components/AppLauncher.vue", groups: ["shell"] },
  { name: "BrandMark", from: "./components/BrandMark.vue", groups: ["shell"] },
  { name: "BrandTile", from: "./components/BrandTile.vue", groups: ["shell"] },
  { name: "NotificationBell", from: "./components/NotificationBell.vue", groups: ["shell"] },
  { name: "ShellNavList", from: "./components/ShellNavList.vue", groups: ["shell"] },
  { name: "ShellSearchPanel", from: "./components/ShellSearchPanel.vue", groups: ["shell"] },
  { name: "CommandPalette", from: "./components/CommandPalette.vue", groups: ["shell"] },
  { name: "ShellUserMenu", from: "./components/ShellUserMenu.vue", groups: ["shell"] },
  { name: "TabsBar", from: "./components/TabsBar.vue", groups: ["shell"] },
  { name: "ThemeSettingsButton", from: "./components/ThemeSettingsButton.vue", groups: ["shell"] },
  { name: "UserAvatar", from: "./components/UserAvatar.vue", groups: ["shell"] },
  { name: "PageHeader", from: "./components/ui/PageHeader.vue", groups: ["design"] },
  { name: "PageShell", from: "./components/ui/PageShell.vue", groups: ["design"] },
  { name: "PageTabs", from: "./components/ui/PageTabs.vue", groups: ["design"] },
  { name: "ToolbarBand", from: "./components/ui/ToolbarBand.vue", groups: ["design"] },
  { name: "StatStrip", from: "./components/ui/StatStrip.vue", groups: ["design"] },
  { name: "StatusDot", from: "./components/ui/StatusDot.vue", groups: ["design"] },
  { name: "DataPanel", from: "./components/ui/DataPanel.vue", groups: ["design"] },
  { name: "EmptyState", from: "./components/ui/EmptyState.vue", groups: ["design"] },
  { name: "LoadingSkeleton", from: "./components/ui/LoadingSkeleton.vue", groups: ["design"] },
  { name: "KeyValueGrid", from: "./components/ui/KeyValueGrid.vue", groups: ["design"] },
  { name: "ConfirmDialog", from: "./components/ui/ConfirmDialog.vue", groups: ["design"] },
  { name: "TablePagination", from: "./components/ui/TablePagination.vue", groups: ["design"] },
  { name: "Pagination", from: "./components/ui/Pagination.vue", groups: ["design"] },
  { name: "Segmented", from: "./components/ui/Segmented.vue", groups: ["design"] },
  { name: "DataTable", from: "./components/ui/DataTable.vue", groups: ["design"] },
  { name: "Breadcrumb", from: "./components/nav/Breadcrumb.vue", groups: ["nav"] },
  { name: "Anchor", from: "./components/nav/Anchor.vue", groups: ["nav"] },
  { name: "NavMenu", from: "./components/nav/NavMenu.vue", groups: ["nav"] },
  { name: "SplitPane", from: "./components/layout/SplitPane.vue", groups: ["layout"] },
  { name: "Stack", from: "./components/layout/Stack.vue", groups: ["layout"] },
  { name: "Grid", from: "./components/layout/Grid.vue", groups: ["layout"] },
  { name: "AuthLayout", from: "./components/layout/AuthLayout.vue", groups: ["layout"] },
  { name: "ScrollArea", from: "./components/layout/ScrollArea.vue", groups: ["layout"] },
  { name: "BackTop", from: "./components/layout/BackTop.vue", groups: ["layout"] },
  { name: "Affix", from: "./components/layout/Affix.vue", groups: ["layout"] },
  { name: "Watermark", from: "./components/layout/Watermark.vue", groups: ["layout"] },
  { name: "Center", from: "./components/layout/Center.vue", groups: ["layout"] },
  { name: "AspectRatio", from: "./components/layout/AspectRatio.vue", groups: ["layout"] },
  { name: "Alert", from: "./components/feedback/Alert.vue", groups: ["feedback"] },
  { name: "Dialog", from: "./components/feedback/Dialog.vue", groups: ["feedback"] },
  { name: "Drawer", from: "./components/feedback/Drawer.vue", groups: ["feedback"] },
  { name: "ErrorBoundary", from: "./components/feedback/ErrorBoundary.vue", groups: ["feedback"] },
  {
    name: "LoadingOverlay",
    from: "./components/feedback/LoadingOverlay.vue",
    groups: ["feedback"],
  },
  { name: "Popconfirm", from: "./components/feedback/Popconfirm.vue", groups: ["feedback"] },
  { name: "Result", from: "./components/feedback/Result.vue", groups: ["feedback"] },
  {
    name: "MessageProvider",
    from: "./components/feedback/MessageProvider.vue",
    groups: ["feedback"],
  },
  { name: "Notification", from: "./components/feedback/Notification.vue", groups: ["feedback"] },
  { name: "ContextMenu", from: "./components/feedback/ContextMenu.vue", groups: ["feedback"] },
  { name: "Tour", from: "./components/feedback/Tour.vue", groups: ["feedback"] },
  { name: "Form", from: "./components/form/Form.vue", groups: ["form"] },
  { name: "FormDialog", from: "./components/form/FormDialog.vue", groups: ["form"] },
  { name: "FormDrawer", from: "./components/form/FormDrawer.vue", groups: ["form"] },
  { name: "FormItem", from: "./components/form/FormItem.vue", groups: ["form"] },
  { name: "SearchForm", from: "./components/form/SearchForm.vue", groups: ["form"] },
  { name: "AmountInput", from: "./components/form/AmountInput.vue", groups: ["form"] },
  { name: "DateInput", from: "./components/form/DateInput.vue", groups: ["form"] },
  { name: "DateRangeInput", from: "./components/form/DateRangeInput.vue", groups: ["form"] },
  {
    name: "DateTimeRangeInput",
    from: "./components/form/DateTimeRangeInput.vue",
    groups: ["form"],
  },
  { name: "MonthPicker", from: "./components/form/MonthPicker.vue", groups: ["form"] },
  { name: "YearPicker", from: "./components/form/YearPicker.vue", groups: ["form"] },
  { name: "AutoComplete", from: "./components/form/AutoComplete.vue", groups: ["form"] },
  { name: "CountdownButton", from: "./components/form/CountdownButton.vue", groups: ["form"] },
  { name: "VirtualSelect", from: "./components/form/VirtualSelect.vue", groups: ["form"] },
  { name: "TimeInput", from: "./components/form/TimeInput.vue", groups: ["form"] },
  { name: "DateTimeInput", from: "./components/form/DateTimeInput.vue", groups: ["form"] },
  { name: "TreeSelect", from: "./components/form/TreeSelect.vue", groups: ["form"] },
  { name: "Transfer", from: "./components/form/Transfer.vue", groups: ["form"] },
  { name: "TreeTransfer", from: "./components/form/TreeTransfer.vue", groups: ["form"] },
  { name: "PinInput", from: "./components/form/PinInput.vue", groups: ["form"] },
  { name: "Cascader", from: "./components/form/Cascader.vue", groups: ["form"] },
  { name: "ColorInput", from: "./components/form/ColorInput.vue", groups: ["form"] },
  { name: "PasswordInput", from: "./components/form/PasswordInput.vue", groups: ["form"] },
  { name: "NumberRangeInput", from: "./components/form/NumberRangeInput.vue", groups: ["form"] },
  { name: "RemoteSelect", from: "./components/form/RemoteSelect.vue", groups: ["form"] },
  { name: "FileUpload", from: "./components/form/FileUpload.vue", groups: ["form"] },
  { name: "Cropper", from: "./components/form/Cropper.vue", groups: ["form"] },
  { name: "SchemaForm", from: "./components/form/SchemaForm.vue", groups: ["form"] },
  { name: "PhoneInput", from: "./components/form/PhoneInput.vue", groups: ["form"] },
  { name: "DictSelect", from: "./components/form/DictSelect.vue", groups: ["form"] },
  { name: "Tree", from: "./components/data/Tree.vue", groups: ["data"] },
  { name: "Descriptions", from: "./components/data/Descriptions.vue", groups: ["data"] },
  { name: "Timeline", from: "./components/data/Timeline.vue", groups: ["data"] },
  { name: "Steps", from: "./components/data/Steps.vue", groups: ["data"] },
  { name: "Statistic", from: "./components/data/Statistic.vue", groups: ["data"] },
  { name: "CountTo", from: "./components/data/CountTo.vue", groups: ["data"] },
  { name: "Progress", from: "./components/data/Progress.vue", groups: ["data"] },
  { name: "JsonViewer", from: "./components/data/JsonViewer.vue", groups: ["data"] },
  { name: "QrCode", from: "./components/data/QrCode.vue", groups: ["data"] },
  { name: "List", from: "./components/data/List.vue", groups: ["data"] },
  { name: "VirtualList", from: "./components/data/VirtualList.vue", groups: ["data"] },
  { name: "Calendar", from: "./components/data/Calendar.vue", groups: ["data"] },
  { name: "Image", from: "./components/data/Image.vue", groups: ["data"] },
  { name: "ImagePreview", from: "./components/data/ImagePreview.vue", groups: ["data"] },
  { name: "AvatarGroup", from: "./components/data/AvatarGroup.vue", groups: ["data"] },
  { name: "DiffViewer", from: "./components/data/DiffViewer.vue", groups: ["data"] },
  { name: "Kanban", from: "./components/data/Kanban.vue", groups: ["data"] },
  { name: "Can", from: "./components/permission/Can.vue", groups: ["permission"] },
];

/** 仅进入根入口的附加运行时导出 / 类型导出（按书写顺序输出）。 */
export const ROOT_EXPORTS: readonly string[] = [
  'export {\n  buildWatermarkDataUrl,\n  buildWatermarkSvg,\n  escapeXml,\n  resolveWatermarkOptions,\n} from "./components/layout/watermark";',
  'export type { ResolvedWatermarkOptions, WatermarkOptions } from "./components/layout/watermark";',
  'export { buildQrMatrix, buildQrPath, buildQrSvg, escapeQrXml } from "./components/data/qrcode";',
  'export type {\n  QrCodeLevel,\n  QrCodeMatrix,\n  QrCodeOptions,\n  QrCodeSvgOptions,\n} from "./components/data/qrcode";',
  'export {\n  appendJsonPath,\n  buildJsonRows,\n  collectJsonPaths,\n  isJsonExpandable,\n  jsonKind,\n  jsonPreview,\n} from "./components/data/json";',
  'export type { BuildJsonRowsOptions, JsonNodeKind, JsonRow } from "./components/data/json";',
  'export { containsTreeNode, findTreeNode, flattenTreeNodes, moveTreeNode } from "./components/data/tree";',
  'export type { FlatTreeNode, TreeKeyGetter } from "./components/data/tree";',
  'export { createVirtualWindow, readListPath, resolveListKey, selectionKeys } from "./components/data/list";',
  'export type { ListKey, VirtualWindow, VirtualWindowInput } from "./components/data/list";',
  'export {\n  buildCalendarDays,\n  calendarWeekdays,\n  formatCalendarMonth,\n  isDateDisabled,\n} from "./components/data/calendar";',
  'export type { CalendarCell, CalendarDisabledOptions } from "./components/data/calendar";',
  'export { CalendarDate } from "@internationalized/date";',
  'export { anchorKey, flattenAnchorItems, resolveActiveAnchor } from "./components/nav/anchor";',
  'export type { AnchorOffsetEntry, FlatAnchorItem } from "./components/nav/anchor";',
  'export {\n  canvasToBlob,\n  centerCropOffset,\n  createCropLayout,\n  cropImageFile,\n  cropImageOutput,\n  drawCropCanvas,\n  loadCropImage,\n  resolveCropOptions,\n} from "./components/form/crop";',
  'export type { CropImageOutput, ResolvedCropOptions } from "./components/form/crop";',
  'export {\n  resolveTourPosition,\n  TOUR_CARD_WIDTH,\n  TOUR_FALLBACK_HEIGHT,\n} from "./components/feedback/tour";',
  'export type {\n  ResolveTourPositionInput,\n  TourPosition,\n  TourRect,\n  TourSize,\n} from "./components/feedback/tour";',
  'export {\n  buildDiffSplitRows,\n  computeLineDiff,\n  diffStats,\n  splitDiffLines,\n} from "./components/data/diff";',
  'export { resolveUi } from "./ui";',
  'export {\n  clearNotifications,\n  DEFAULT_NOTIFICATION_DURATION,\n  dismissNotification,\n  MAX_NOTIFICATIONS,\n  notifications,\n  notify,\n  notifyError,\n  notifyInfo,\n  notifySuccess,\n  notifyWarning,\n  useNotifications,\n} from "./components/feedback/notification";',
  'export type { NotificationExtra } from "./components/feedback/notification";',
  'export type { ClassValue, UIProp } from "./ui";',
  'export { useServerTable } from "./composables/useServerTable";',
  'export { useListPage } from "./composables/useListPage";',
  'export type {\n  ListPageQuery,\n  ListSelection,\n  UseListPageOptions,\n  UseListPageReturn,\n} from "./composables/useListPage";',
  'export { useShellLayout } from "./composables/useShellLayout";',
  'export type {\n  ShellCrossLink,\n  ShellLayout,\n  UseShellLayoutOptions,\n} from "./composables/useShellLayout";',
  'export { useSearchState } from "./composables/useSearchState";',
  'export type {\n  SearchStateQuery,\n  SearchStateQueryRaw,\n  SearchStateQueryValue,\n  UseSearchStateOptions,\n  UseSearchStateReturn,\n} from "./composables/useSearchState";',
  'export {\n  digitsOnly,\n  formatChinaPhone,\n  isChinaMobile,\n  normalizePhone,\n  PHONE_LENGTH,\n} from "./components/form/phone";',
  'export {\n  clearDicts,\n  getDict,\n  hasDict,\n  listDicts,\n  registerDict,\n  registerDicts,\n  resolveDict,\n} from "./components/form/dict";',
  'export type {\n  ServerTableQuery,\n  ServerTableResult,\n  ServerTableFetcher,\n  ServerTableFetcherContext,\n  UseServerTableOptions,\n  UseServerTableReturn,\n} from "./composables/useServerTable";',
  'export {\n  configureUi,\n  defaultUiLocale,\n  getUiLocale,\n  setUiLocale,\n  uiConfig,\n  uiLocales,\n} from "./config";',
  'export type { UiConfig, UiConfigPatch, UiLocale } from "./config";',
  'export { createThemeBootScript } from "./theme-boot";',
  'export type { ThemeBootOptions } from "./theme-boot";',
  'export type { DataTableModels, DataTableProps, FormDialogProps, FormDrawerProps, FormErrorEvent, FormErrorItem, FormSubmitEvent, FormSubmitHandler, FormValidateHandler, SearchFormProps } from "./props";',
  'export type {\n  CommandPaletteGroup,\n  CommandPaletteItem,\n  ContextMenuItem,\n  DropdownMenuItem,\n} from "@nuxt/ui";',
  'export type {\n  ShellNavSection,\n  ShellSidebarConfig,\n  ShellSearchConfig,\n  LauncherConfig,\n  ShellUserConfig,\n  ShellUserPanelItem,\n} from "./types";',
  'export type { TagTagLinkTarget, TagTagModule, TagTagNavSection } from "./types";',
  'export type {\n  PortalLayoutMode,\n  PageTabItem,\n  StatItem,\n  KeyValueItem,\n  DescriptionsItem,\n  DataTableColumn,\n  DataTableColumnGroup,\n  DataTableColumnTree,\n  DataTableSpanContext,\n  DataTableSpanMethod,\n  DataTableSpanResult,\n  DataTableRowClickEvent,\n  DataTableDensity,\n  DataTableExpanded,\n  DataTableExpandStrategy,\n  DataTableSubRows,\n  DataTableLoadChildren,\n  DataTableLoadingMode,\n  DataTableSort,\n  DataTablePinning,\n  DataTableCellEditor,\n  DataTableEditOption,\n  DataTableFilterKind,\n  DataTableSummaryKind,\n  DataTableSummary,\n  DataTableSummaryScope,\n  DataTableSummaryCellContext,\n  DataTableExportFormat,\n  DataTableRowReorderEvent,\n  DataTableRowDropPosition,\n  DataTableCanDropContext,\n  DataTableCanDrop,\n  BreadcrumbItem,\n  DialogTone,\n  DialogSize,\n  ControlSize,\n  ControlColor,\n  InputVariant,\n  NumberRange,\n  DateRange,\n  DateGranularity,\n  AutoCompleteItem,\n  DateRangePreset,\n  TransferItem,\n  TransferKey,\n  SegmentedItem,\n  CascaderValue,\n  CascaderOption,\n  ColorFormat,\n  PasswordStrength,\n  NotificationTone,\n  NotificationAction,\n  NotificationOptions,\n  NotificationRecord,\n  FileRejectReason,\n  TreeNode,\n  TreeDropPosition,\n  TreeDropEvent,\n  TimelineItem,\n  StepItem,\n  AnchorItem,\n  AvatarGroupItem,\n  ImageFit,\n  FileCropOptions,\n  FileUploadCrop,\n  CropLayout,\n  CropLayoutInput,\n  StatisticTone,\n  StatisticTrend,\n  KanbanItem,\n  KanbanColumn,\n  KanbanMoveEvent,\n  FormFieldWidget,\n  FormFieldOption,\n  DictOption,\n  DictSource,\n  FormFieldVisibility,\n  FormFieldDisabled,\n  FormFieldValidator,\n  FormFieldSchema,\n  FormContainerKind,\n  FormContainerTab,\n  FieldError,\n  SpaceSize,\n  StackDirection,\n  StackAlign,\n  StackJustify,\n  GridAlign,\n  GridColumns,\n  NavMenuItem,\n  TourPlacement,\n  TourCloseReason,\n  TourStep,\n  DiffLineKind,\n  DiffLine,\n  DiffStats,\n  DiffSplitRow,\n} from "./ui";',
];

/** 各子路径入口的附加导出（仅类型 / 工具，不含组件）。 */
export const GROUP_EXPORTS: Record<ComponentGroup, readonly string[]> = {
  shell: [
    'export type {\n  CommandPaletteGroup,\n  CommandPaletteItem,\n} from "@nuxt/ui";',
    'export type {\n  ShellNavSection,\n  ShellSidebarConfig,\n  ShellSearchConfig,\n  LauncherConfig,\n  ShellUserConfig,\n} from "../types";',
  ],
  design: [
    'export { resolveUi } from "../ui";',
    'export type {\n  ClassValue,\n  UIProp,\n  PortalLayoutMode,\n  PageTabItem,\n  StatItem,\n  KeyValueItem,\n  DataTableColumn,\n  DataTableDensity,\n  DataTableExpanded,\n  DataTableSubRows,\n  DataTableSort,\n  DataTablePinning,\n  DataTableCellEditor,\n  DataTableEditOption,\n  DataTableFilterKind,\n  DataTableSummaryKind,\n  DataTableSummary,\n  DataTableExportFormat,\n  DataTableRowReorderEvent,\n  SegmentedItem,\n} from "../ui";',
    'export type { DataTableModels, DataTableProps } from "../props";',
  ],
  feedback: [
    'export { resolveTourPosition, TOUR_CARD_WIDTH, TOUR_FALLBACK_HEIGHT } from "../components/feedback/tour";',
    'export type {\n  ResolveTourPositionInput,\n  TourPosition,\n  TourRect,\n  TourSize,\n} from "../components/feedback/tour";',
    'export {\n  clearNotifications,\n  DEFAULT_NOTIFICATION_DURATION,\n  dismissNotification,\n  MAX_NOTIFICATIONS,\n  notifications,\n  notify,\n  notifyError,\n  notifyInfo,\n  notifySuccess,\n  notifyWarning,\n  useNotifications,\n} from "../components/feedback/notification";',
    'export type { NotificationExtra } from "../components/feedback/notification";',
    'export type {\n  DialogTone,\n  DialogSize,\n  TourPlacement,\n  TourCloseReason,\n  TourStep,\n  NotificationTone,\n  NotificationAction,\n  NotificationOptions,\n  NotificationRecord,\n} from "../ui";',
  ],
  form: [
    'export { useSearchState } from "../composables/useSearchState";',
    'export type {\n  SearchStateQuery,\n  SearchStateQueryRaw,\n  SearchStateQueryValue,\n  UseSearchStateOptions,\n  UseSearchStateReturn,\n} from "../composables/useSearchState";',
    'export {\n  digitsOnly,\n  formatChinaPhone,\n  isChinaMobile,\n  normalizePhone,\n  PHONE_LENGTH,\n} from "../components/form/phone";',
    'export {\n  clearDicts,\n  getDict,\n  hasDict,\n  listDicts,\n  registerDict,\n  registerDicts,\n  resolveDict,\n} from "../components/form/dict";',
    'export type {\n  ControlSize,\n  ControlColor,\n  InputVariant,\n  NumberRange,\n  DateRange,\n  DateGranularity,\n  AutoCompleteItem,\n  DateRangePreset,\n  TransferItem,\n  TransferKey,\n  SegmentedItem,\n  CascaderValue,\n  CascaderOption,\n  ColorFormat,\n  PasswordStrength,\n  NotificationTone,\n  NotificationAction,\n  NotificationOptions,\n  NotificationRecord,\n  FileRejectReason,\n  FileCropOptions,\n  FileUploadCrop,\n  CropLayout,\n  CropLayoutInput,\n  FormFieldWidget,\n  FormFieldOption,\n  DictOption,\n  DictSource,\n  FormFieldVisibility,\n  FormFieldDisabled,\n  FormFieldValidator,\n  FormFieldSchema,\n  FormContainerKind,\n  FormContainerTab,\n  FieldError,\n} from "../ui";',
    'export {\n  canvasToBlob,\n  centerCropOffset,\n  createCropLayout,\n  cropImageFile,\n  cropImageOutput,\n  drawCropCanvas,\n  loadCropImage,\n  resolveCropOptions,\n} from "../components/form/crop";',
    'export type { CropImageOutput, ResolvedCropOptions } from "../components/form/crop";',
    'export type { FormDialogProps, FormDrawerProps, FormErrorEvent, FormErrorItem, FormSubmitEvent, FormSubmitHandler, FormValidateHandler, SearchFormProps } from "../props";',
  ],
  data: [
    'export { buildQrMatrix, buildQrPath, buildQrSvg, escapeQrXml } from "../components/data/qrcode";',
    'export type {\n  QrCodeLevel,\n  QrCodeMatrix,\n  QrCodeOptions,\n  QrCodeSvgOptions,\n} from "../components/data/qrcode";',
    'export {\n  appendJsonPath,\n  buildJsonRows,\n  collectJsonPaths,\n  isJsonExpandable,\n  jsonKind,\n  jsonPreview,\n} from "../components/data/json";',
    'export type { BuildJsonRowsOptions, JsonNodeKind, JsonRow } from "../components/data/json";',
    'export { containsTreeNode, findTreeNode, moveTreeNode } from "../components/data/tree";',
    'export type { TreeKeyGetter } from "../components/data/tree";',
    'export { createVirtualWindow, readListPath, resolveListKey, selectionKeys } from "../components/data/list";',
    'export type { ListKey, VirtualWindow, VirtualWindowInput } from "../components/data/list";',
    'export {\n  buildCalendarDays,\n  calendarWeekdays,\n  formatCalendarMonth,\n  isDateDisabled,\n} from "../components/data/calendar";',
    'export type { CalendarCell, CalendarDisabledOptions } from "../components/data/calendar";',
    'export { CalendarDate } from "@internationalized/date";',
    'export {\n  buildDiffSplitRows,\n  computeLineDiff,\n  diffStats,\n  splitDiffLines,\n} from "../components/data/diff";',
    'export type {\n  TreeNode,\n  TreeDropPosition,\n  TreeDropEvent,\n  TimelineItem,\n  StepItem,\n  DescriptionsItem,\n  AnchorItem,\n  AvatarGroupItem,\n  ImageFit,\n  StatisticTone,\n  StatisticTrend,\n  KanbanItem,\n  KanbanColumn,\n  KanbanMoveEvent,\n  DiffLineKind,\n  DiffLine,\n  DiffStats,\n  DiffSplitRow,\n} from "../ui";',
  ],
  layout: [
    'export {\n  buildWatermarkDataUrl,\n  buildWatermarkSvg,\n  escapeXml,\n  resolveWatermarkOptions,\n} from "../components/layout/watermark";',
    'export type { ResolvedWatermarkOptions, WatermarkOptions } from "../components/layout/watermark";',
    'export type {\n  AuthFeature,\n  SpaceSize,\n  StackDirection,\n  StackAlign,\n  StackJustify,\n  GridAlign,\n  GridColumns,\n} from "../ui";',
  ],
  nav: [
    'export { anchorKey, flattenAnchorItems, resolveActiveAnchor } from "../components/nav/anchor";',
    'export type { AnchorOffsetEntry, FlatAnchorItem } from "../components/nav/anchor";',
    'export type { AnchorItem, BreadcrumbItem, NavMenuItem } from "../ui";',
  ],
  permission: [],
};
