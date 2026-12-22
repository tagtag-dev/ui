/** 设计系统基础块：页面骨架、面板、空/加载态、数据表与分页。 */
// 此文件由 scripts/gen-entries.mjs 根据 components-manifest.ts 生成，请勿手改。
export { default as PageHeader } from "../components/ui/PageHeader.vue";
export { default as PageShell } from "../components/ui/PageShell.vue";
export { default as PageTabs } from "../components/ui/PageTabs.vue";
export { default as ToolbarBand } from "../components/ui/ToolbarBand.vue";
export { default as StatStrip } from "../components/ui/StatStrip.vue";
export { default as StatusDot } from "../components/ui/StatusDot.vue";
export { default as DataPanel } from "../components/ui/DataPanel.vue";
export { default as EmptyState } from "../components/ui/EmptyState.vue";
export { default as LoadingSkeleton } from "../components/ui/LoadingSkeleton.vue";
export { default as KeyValueGrid } from "../components/ui/KeyValueGrid.vue";
export { default as ConfirmDialog } from "../components/ui/ConfirmDialog.vue";
export { default as TablePagination } from "../components/ui/TablePagination.vue";
export { default as Pagination } from "../components/ui/Pagination.vue";
export { default as Segmented } from "../components/ui/Segmented.vue";
export { default as DataTable } from "../components/ui/DataTable.vue";

export { resolveUi } from "../ui";
export type {
  ClassValue,
  UIProp,
  PortalLayoutMode,
  PageTabItem,
  StatItem,
  KeyValueItem,
  DataTableColumn,
  DataTableDensity,
  DataTableExpanded,
  DataTableSubRows,
  DataTableSort,
  DataTablePinning,
  DataTableCellEditor,
  DataTableEditOption,
  DataTableFilterKind,
  DataTableSummaryKind,
  DataTableSummary,
  DataTableExportFormat,
  DataTableRowReorderEvent,
  SegmentedItem,
} from "../ui";
export type { DataTableModels, DataTableProps } from "../props";
