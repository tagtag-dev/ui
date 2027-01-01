/**
 * @tagjs/ui —— 设计令牌 + 组件导出。
 *
 * <p>宿主安装 `@tagjs/ui`，并显式声明 peer 依赖 `@nuxt/ui`、`vue`、`vue-router`、`pinia`、`@tagjs/core`；
 * 1. `vite.config.ts` 用 `import ui from "@tagjs/ui/vite"`，`plugins: [vue(), ui()]`。
 * 2. `main.ts` 用 `import ui from "@tagjs/ui/vue-plugin"` 并 `app.use(ui)`；
 *    或直接用 `@tagjs/ui/vue` 的 `createTagTagApp` 一次完成装配。
 * 3. 样式入口 `@import "@tagjs/ui";`，再补 `@source` 扫描应用源码。
 *
 * <p>组件可直接 import，也可在 `Tag*` 前缀下自动导入（如 `<TagAppShell />`）。
 */
// 此文件由 scripts/gen-entries.mjs 根据 components-manifest.ts 生成，请勿手改。

// 公开组件
export { default as AppShell } from "./components/AppShell.vue";
export { default as AppLauncher } from "./components/AppLauncher.vue";
export { default as BrandMark } from "./components/BrandMark.vue";
export { default as BrandTile } from "./components/BrandTile.vue";
export { default as NotificationBell } from "./components/NotificationBell.vue";
export { default as ShellNavList } from "./components/ShellNavList.vue";
export { default as ShellSearchPanel } from "./components/ShellSearchPanel.vue";
export { default as CommandPalette } from "./components/CommandPalette.vue";
export { default as ShellUserMenu } from "./components/ShellUserMenu.vue";
export { default as TabsBar } from "./components/TabsBar.vue";
export { default as ThemeSettingsButton } from "./components/ThemeSettingsButton.vue";
export { default as UserAvatar } from "./components/UserAvatar.vue";
export { default as PageHeader } from "./components/ui/PageHeader.vue";
export { default as PageShell } from "./components/ui/PageShell.vue";
export { default as PageTabs } from "./components/ui/PageTabs.vue";
export { default as ToolbarBand } from "./components/ui/ToolbarBand.vue";
export { default as StatStrip } from "./components/ui/StatStrip.vue";
export { default as StatusDot } from "./components/ui/StatusDot.vue";
export { default as DataPanel } from "./components/ui/DataPanel.vue";
export { default as EmptyState } from "./components/ui/EmptyState.vue";
export { default as LoadingSkeleton } from "./components/ui/LoadingSkeleton.vue";
export { default as KeyValueGrid } from "./components/ui/KeyValueGrid.vue";
export { default as ConfirmDialog } from "./components/ui/ConfirmDialog.vue";
export { default as TablePagination } from "./components/ui/TablePagination.vue";
export { default as Pagination } from "./components/ui/Pagination.vue";
export { default as Segmented } from "./components/ui/Segmented.vue";
export { default as DataTable } from "./components/ui/DataTable.vue";
export { default as Breadcrumb } from "./components/nav/Breadcrumb.vue";
export { default as Anchor } from "./components/nav/Anchor.vue";
export { default as NavMenu } from "./components/nav/NavMenu.vue";
export { default as SplitPane } from "./components/layout/SplitPane.vue";
export { default as Stack } from "./components/layout/Stack.vue";
export { default as Grid } from "./components/layout/Grid.vue";
export { default as AuthLayout } from "./components/layout/AuthLayout.vue";
export { default as ScrollArea } from "./components/layout/ScrollArea.vue";
export { default as BackTop } from "./components/layout/BackTop.vue";
export { default as Affix } from "./components/layout/Affix.vue";
export { default as Watermark } from "./components/layout/Watermark.vue";
export { default as Center } from "./components/layout/Center.vue";
export { default as AspectRatio } from "./components/layout/AspectRatio.vue";
export { default as Alert } from "./components/feedback/Alert.vue";
export { default as Dialog } from "./components/feedback/Dialog.vue";
export { default as Drawer } from "./components/feedback/Drawer.vue";
export { default as ErrorBoundary } from "./components/feedback/ErrorBoundary.vue";
export { default as LoadingOverlay } from "./components/feedback/LoadingOverlay.vue";
export { default as Popconfirm } from "./components/feedback/Popconfirm.vue";
export { default as Result } from "./components/feedback/Result.vue";
export { default as MessageProvider } from "./components/feedback/MessageProvider.vue";
export { default as Notification } from "./components/feedback/Notification.vue";
export { default as ContextMenu } from "./components/feedback/ContextMenu.vue";
export { default as Tour } from "./components/feedback/Tour.vue";
export { default as Form } from "./components/form/Form.vue";
export { default as FormDialog } from "./components/form/FormDialog.vue";
export { default as FormDrawer } from "./components/form/FormDrawer.vue";
export { default as FormItem } from "./components/form/FormItem.vue";
export { default as SearchForm } from "./components/form/SearchForm.vue";
export { default as AmountInput } from "./components/form/AmountInput.vue";
export { default as DateInput } from "./components/form/DateInput.vue";
export { default as DateRangeInput } from "./components/form/DateRangeInput.vue";
export { default as DateTimeRangeInput } from "./components/form/DateTimeRangeInput.vue";
export { default as MonthPicker } from "./components/form/MonthPicker.vue";
export { default as YearPicker } from "./components/form/YearPicker.vue";
export { default as AutoComplete } from "./components/form/AutoComplete.vue";
export { default as CountdownButton } from "./components/form/CountdownButton.vue";
export { default as VirtualSelect } from "./components/form/VirtualSelect.vue";
export { default as TimeInput } from "./components/form/TimeInput.vue";
export { default as DateTimeInput } from "./components/form/DateTimeInput.vue";
export { default as TreeSelect } from "./components/form/TreeSelect.vue";
export { default as Transfer } from "./components/form/Transfer.vue";
export { default as TreeTransfer } from "./components/form/TreeTransfer.vue";
export { default as PinInput } from "./components/form/PinInput.vue";
export { default as Cascader } from "./components/form/Cascader.vue";
export { default as ColorInput } from "./components/form/ColorInput.vue";
export { default as PasswordInput } from "./components/form/PasswordInput.vue";
export { default as NumberRangeInput } from "./components/form/NumberRangeInput.vue";
export { default as RemoteSelect } from "./components/form/RemoteSelect.vue";
export { default as FileUpload } from "./components/form/FileUpload.vue";
export { default as Cropper } from "./components/form/Cropper.vue";
export { default as SchemaForm } from "./components/form/SchemaForm.vue";
export { default as PhoneInput } from "./components/form/PhoneInput.vue";
export { default as DictSelect } from "./components/form/DictSelect.vue";
export { default as Tree } from "./components/data/Tree.vue";
export { default as Descriptions } from "./components/data/Descriptions.vue";
export { default as Timeline } from "./components/data/Timeline.vue";
export { default as Steps } from "./components/data/Steps.vue";
export { default as Statistic } from "./components/data/Statistic.vue";
export { default as CountTo } from "./components/data/CountTo.vue";
export { default as Progress } from "./components/data/Progress.vue";
export { default as JsonViewer } from "./components/data/JsonViewer.vue";
export { default as QrCode } from "./components/data/QrCode.vue";
export { default as List } from "./components/data/List.vue";
export { default as VirtualList } from "./components/data/VirtualList.vue";
export { default as Calendar } from "./components/data/Calendar.vue";
export { default as Image } from "./components/data/Image.vue";
export { default as ImagePreview } from "./components/data/ImagePreview.vue";
export { default as AvatarGroup } from "./components/data/AvatarGroup.vue";
export { default as DiffViewer } from "./components/data/DiffViewer.vue";
export { default as Kanban } from "./components/data/Kanban.vue";
export { default as Can } from "./components/permission/Can.vue";

// 工具函数、组合式与公共类型
export {
  buildWatermarkDataUrl,
  buildWatermarkSvg,
  escapeXml,
  resolveWatermarkOptions,
} from "./components/layout/watermark";
export type { ResolvedWatermarkOptions, WatermarkOptions } from "./components/layout/watermark";
export { buildQrMatrix, buildQrPath, buildQrSvg, escapeQrXml } from "./components/data/qrcode";
export type {
  QrCodeLevel,
  QrCodeMatrix,
  QrCodeOptions,
  QrCodeSvgOptions,
} from "./components/data/qrcode";
export {
  appendJsonPath,
  buildJsonRows,
  collectJsonPaths,
  isJsonExpandable,
  jsonKind,
  jsonPreview,
} from "./components/data/json";
export type { BuildJsonRowsOptions, JsonNodeKind, JsonRow } from "./components/data/json";
export {
  containsTreeNode,
  findTreeNode,
  flattenTreeNodes,
  moveTreeNode,
} from "./components/data/tree";
export type { FlatTreeNode, TreeKeyGetter } from "./components/data/tree";
export {
  createVirtualWindow,
  readListPath,
  resolveListKey,
  selectionKeys,
} from "./components/data/list";
export type { ListKey, VirtualWindow, VirtualWindowInput } from "./components/data/list";
export {
  buildCalendarDays,
  calendarWeekdays,
  formatCalendarMonth,
  isDateDisabled,
} from "./components/data/calendar";
export type { CalendarCell, CalendarDisabledOptions } from "./components/data/calendar";
export { CalendarDate } from "@internationalized/date";
export { anchorKey, flattenAnchorItems, resolveActiveAnchor } from "./components/nav/anchor";
export type { AnchorOffsetEntry, FlatAnchorItem } from "./components/nav/anchor";
export {
  canvasToBlob,
  centerCropOffset,
  createCropLayout,
  cropImageFile,
  cropImageOutput,
  drawCropCanvas,
  loadCropImage,
  resolveCropOptions,
} from "./components/form/crop";
export type { CropImageOutput, ResolvedCropOptions } from "./components/form/crop";
export {
  resolveTourPosition,
  TOUR_CARD_WIDTH,
  TOUR_FALLBACK_HEIGHT,
} from "./components/feedback/tour";
export type {
  ResolveTourPositionInput,
  TourPosition,
  TourRect,
  TourSize,
} from "./components/feedback/tour";
export {
  buildDiffSplitRows,
  computeLineDiff,
  diffStats,
  splitDiffLines,
} from "./components/data/diff";
export { resolveUi } from "./ui";
export {
  clearNotifications,
  DEFAULT_NOTIFICATION_DURATION,
  dismissNotification,
  MAX_NOTIFICATIONS,
  notifications,
  notify,
  notifyError,
  notifyInfo,
  notifySuccess,
  notifyWarning,
  useNotifications,
} from "./components/feedback/notification";
export type { NotificationExtra } from "./components/feedback/notification";
export type { ClassValue, UIProp } from "./ui";
export { useServerTable } from "./composables/useServerTable";
export { useListPage } from "./composables/useListPage";
export type {
  ListPageQuery,
  ListSelection,
  UseListPageOptions,
  UseListPageReturn,
} from "./composables/useListPage";
export { useShellLayout } from "./composables/useShellLayout";
export type {
  ShellCrossLink,
  ShellLayout,
  UseShellLayoutOptions,
} from "./composables/useShellLayout";
export { useSearchState } from "./composables/useSearchState";
export type {
  SearchStateQuery,
  SearchStateQueryRaw,
  SearchStateQueryValue,
  UseSearchStateOptions,
  UseSearchStateReturn,
} from "./composables/useSearchState";
export {
  digitsOnly,
  formatChinaPhone,
  isChinaMobile,
  normalizePhone,
  PHONE_LENGTH,
} from "./components/form/phone";
export {
  clearDicts,
  getDict,
  hasDict,
  listDicts,
  registerDict,
  registerDicts,
  resolveDict,
} from "./components/form/dict";
export type {
  ServerTableQuery,
  ServerTableResult,
  ServerTableFetcher,
  ServerTableFetcherContext,
  UseServerTableOptions,
  UseServerTableReturn,
} from "./composables/useServerTable";
export {
  configureUi,
  defaultUiLocale,
  getUiLocale,
  setUiLocale,
  uiConfig,
  uiLocales,
} from "./config";
export type { UiConfig, UiConfigPatch, UiLocale } from "./config";
export { createThemeBootScript } from "./theme-boot";
export type { ThemeBootOptions } from "./theme-boot";
export type {
  DataTableModels,
  DataTableProps,
  FormDialogProps,
  FormDrawerProps,
  FormErrorEvent,
  FormErrorItem,
  FormSubmitEvent,
  FormSubmitHandler,
  FormValidateHandler,
  SearchFormProps,
} from "./props";
export type {
  CommandPaletteGroup,
  CommandPaletteItem,
  ContextMenuItem,
  DropdownMenuItem,
} from "@nuxt/ui";
export type {
  ShellNavSection,
  ShellSidebarConfig,
  ShellSearchConfig,
  LauncherConfig,
  ShellUserConfig,
  ShellUserPanelItem,
} from "./types";
export type { TagTagLinkTarget, TagTagModule, TagTagNavSection } from "./types";
export type {
  PortalLayoutMode,
  PageTabItem,
  StatItem,
  KeyValueItem,
  DescriptionsItem,
  DataTableColumn,
  DataTableColumnGroup,
  DataTableColumnTree,
  DataTableSpanContext,
  DataTableSpanMethod,
  DataTableSpanResult,
  DataTableRowClickEvent,
  DataTableDensity,
  DataTableExpanded,
  DataTableExpandStrategy,
  DataTableSubRows,
  DataTableLoadChildren,
  DataTableLoadingMode,
  DataTableSort,
  DataTablePinning,
  DataTableCellEditor,
  DataTableEditOption,
  DataTableFilterKind,
  DataTableSummaryKind,
  DataTableSummary,
  DataTableSummaryScope,
  DataTableSummaryCellContext,
  DataTableExportFormat,
  DataTableRowReorderEvent,
  DataTableRowDropPosition,
  DataTableCanDropContext,
  DataTableCanDrop,
  BreadcrumbItem,
  DialogTone,
  DialogSize,
  ControlSize,
  ControlColor,
  InputVariant,
  NumberRange,
  DateRange,
  DateGranularity,
  AutoCompleteItem,
  DateRangePreset,
  TransferItem,
  TransferKey,
  SegmentedItem,
  CascaderValue,
  CascaderOption,
  ColorFormat,
  PasswordStrength,
  NotificationTone,
  NotificationAction,
  NotificationOptions,
  NotificationRecord,
  FileRejectReason,
  TreeNode,
  TreeDropPosition,
  TreeDropEvent,
  TimelineItem,
  StepItem,
  AnchorItem,
  AvatarGroupItem,
  ImageFit,
  FileCropOptions,
  FileUploadCrop,
  CropLayout,
  CropLayoutInput,
  StatisticTone,
  StatisticTrend,
  KanbanItem,
  KanbanColumn,
  KanbanMoveEvent,
  FormFieldWidget,
  FormFieldOption,
  DictOption,
  DictSource,
  FormFieldVisibility,
  FormFieldDisabled,
  FormFieldValidator,
  FormFieldSchema,
  FormContainerKind,
  FormContainerTab,
  FieldError,
  SpaceSize,
  StackDirection,
  StackAlign,
  StackJustify,
  GridAlign,
  GridColumns,
  NavMenuItem,
  TourPlacement,
  TourCloseReason,
  TourStep,
  DiffLineKind,
  DiffLine,
  DiffStats,
  DiffSplitRow,
} from "./ui";
