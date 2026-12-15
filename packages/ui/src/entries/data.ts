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
export type {
  TreeNode,
  TimelineItem,
  StepItem,
  DescriptionsItem,
  StatisticTone,
  StatisticTrend,
} from "../ui";
