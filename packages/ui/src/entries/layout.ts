/** 布局与装饰：分栏、堆叠、栅格、认证布局、滚动区、回到顶部与水印。 */
// 此文件由 scripts/gen-entries.mjs 根据 components-manifest.ts 生成，请勿手改。
export { default as SplitPane } from "../components/layout/SplitPane.vue";
export { default as Stack } from "../components/layout/Stack.vue";
export { default as Grid } from "../components/layout/Grid.vue";
export { default as AuthLayout } from "../components/layout/AuthLayout.vue";
export { default as ScrollArea } from "../components/layout/ScrollArea.vue";
export { default as BackTop } from "../components/layout/BackTop.vue";
export { default as Affix } from "../components/layout/Affix.vue";
export { default as Watermark } from "../components/layout/Watermark.vue";
export { default as Center } from "../components/layout/Center.vue";
export { default as AspectRatio } from "../components/layout/AspectRatio.vue";

export {
  buildWatermarkDataUrl,
  buildWatermarkSvg,
  escapeXml,
  resolveWatermarkOptions,
} from "../components/layout/watermark";
export type { ResolvedWatermarkOptions, WatermarkOptions } from "../components/layout/watermark";
export type {
  AuthFeature,
  SpaceSize,
  StackDirection,
  StackAlign,
  StackJustify,
  GridAlign,
  GridColumns,
} from "../ui";
