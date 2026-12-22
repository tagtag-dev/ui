/** 数据展示：树、描述列表、时间线、步骤条、统计值、进度、JSON 与二维码。 */
// 此文件由 scripts/gen-entries.mjs 根据 components-manifest.ts 生成，请勿手改。
export { default as Tree } from "../components/data/Tree.vue";
export { default as Descriptions } from "../components/data/Descriptions.vue";
export { default as Timeline } from "../components/data/Timeline.vue";
export { default as Steps } from "../components/data/Steps.vue";
export { default as Statistic } from "../components/data/Statistic.vue";
export { default as CountTo } from "../components/data/CountTo.vue";
export { default as Progress } from "../components/data/Progress.vue";
export { default as JsonViewer } from "../components/data/JsonViewer.vue";
export { default as QrCode } from "../components/data/QrCode.vue";
export { default as List } from "../components/data/List.vue";
export { default as VirtualList } from "../components/data/VirtualList.vue";
export { default as Calendar } from "../components/data/Calendar.vue";
export { default as Image } from "../components/data/Image.vue";
export { default as ImagePreview } from "../components/data/ImagePreview.vue";
export { default as AvatarGroup } from "../components/data/AvatarGroup.vue";
export { default as DiffViewer } from "../components/data/DiffViewer.vue";
export { default as Kanban } from "../components/data/Kanban.vue";

export { buildQrMatrix, buildQrPath, buildQrSvg, escapeQrXml } from "../components/data/qrcode";
export type {
  QrCodeLevel,
  QrCodeMatrix,
  QrCodeOptions,
  QrCodeSvgOptions,
} from "../components/data/qrcode";
export {
  appendJsonPath,
  buildJsonRows,
  collectJsonPaths,
  isJsonExpandable,
  jsonKind,
  jsonPreview,
} from "../components/data/json";
export type { BuildJsonRowsOptions, JsonNodeKind, JsonRow } from "../components/data/json";
export { containsTreeNode, findTreeNode, moveTreeNode } from "../components/data/tree";
export type { TreeKeyGetter } from "../components/data/tree";
export {
  createVirtualWindow,
  readListPath,
  resolveListKey,
  selectionKeys,
} from "../components/data/list";
export type { ListKey, VirtualWindow, VirtualWindowInput } from "../components/data/list";
export {
  buildCalendarDays,
  calendarWeekdays,
  formatCalendarMonth,
  isDateDisabled,
} from "../components/data/calendar";
export type { CalendarCell, CalendarDisabledOptions } from "../components/data/calendar";
export { CalendarDate } from "@internationalized/date";
export {
  buildDiffSplitRows,
  computeLineDiff,
  diffStats,
  splitDiffLines,
} from "../components/data/diff";
export type {
  TreeNode,
  TreeDropPosition,
  TreeDropEvent,
  TimelineItem,
  StepItem,
  DescriptionsItem,
  AnchorItem,
  AvatarGroupItem,
  ImageFit,
  StatisticTone,
  StatisticTrend,
  KanbanItem,
  KanbanColumn,
  KanbanMoveEvent,
  DiffLineKind,
  DiffLine,
  DiffStats,
  DiffSplitRow,
} from "../ui";
