/**
 * `@tagtag/ui/chart` 子入口：图表组件与主题工具。
 *
 * <p>`echarts` 为可选 peer 依赖，本入口只在运行时动态导入，主入口保持零依赖。
 */
export { default as Chart } from "./components/chart/Chart.vue";
export { registerChartModules } from "./components/chart/registry";
export type { ChartModule } from "./components/chart/registry";
export {
  buildChartTheme,
  chartThemeName,
  readChartTokens,
  toEchartsTheme,
} from "./components/chart/theme";
export type {
  ChartMode,
  ChartTheme,
  ChartThemeInput,
  ChartThemeTokens,
} from "./components/chart/theme";
