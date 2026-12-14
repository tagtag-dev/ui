/**
 * ECharts 扩展模块注册表。
 *
 * <p>宿主（如组件画廊）不再需要静态 `import "echarts/core"` 来调用 `use()`；
 * 改为把图表 / 组件 / 渲染器交给这里登记，`Chart` 在动态加载内核后统一应用。
 * 如此 `echarts/core` 始终是动态导入，不会与静态导入混用导致分包失效。
 */
type EChartsNamespace = typeof import("echarts/core");

/** `use()` 入参：单个扩展或扩展数组。 */
type ChartModuleArg = Parameters<EChartsNamespace["use"]>[0];

/** ECharts 扩展模块：图表、组件或渲染器。 */
export type ChartModule = ChartModuleArg extends readonly (infer T)[] ? T : ChartModuleArg;

const pending: ChartModule[] = [];

/** 登记模块；应在图表挂载前调用（通常在页面/组件模块顶层）。 */
export function registerChartModules(modules: readonly ChartModule[]): void {
  pending.push(...modules);
}

/**
 * 取出待应用模块。
 *
 * <p>ECharts 内核是全局单例，`use()` 只需生效一次；`Chart` 首次加载内核时取走即可。
 */
export function takeChartModules(): ChartModule[] {
  return pending.splice(0, pending.length);
}
