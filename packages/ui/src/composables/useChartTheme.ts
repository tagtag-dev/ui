/**
 * 图表主题同步：把「暗色模式 / 文档主题总线 / 令牌注入」三条变化合并为一次重算，
 * 只在令牌真正变化时通知宿主重建实例。
 *
 * <p>从 `Chart.vue` 抽出，组件只负责实例生命周期与渲染，主题状态与订阅在此集中。
 */
import { onBeforeUnmount, onMounted, ref, shallowRef, watch, type Ref } from "vue";
import {
  buildChartTheme,
  readChartTokens,
  type ChartMode,
  type ChartTheme,
  type ChartThemeTokens,
} from "../components/chart/theme";
import { chartThemeVersion, subscribeChartTheme } from "../components/chart/theme-bus";

export interface UseChartThemeOptions {
  /** 图表画布容器：令牌从它的计算样式读取。 */
  container: Ref<HTMLElement | null>;
  /** 显式暗色覆盖；`undefined` 表示跟随文档。 */
  dark: () => boolean | undefined;
  /** 是否跟随文档主题。 */
  followDocumentTheme: () => boolean;
  /** 调用方注入的令牌覆盖。 */
  themeTokens: () => ChartThemeTokens | undefined;
  /** 实例是否已初始化：未初始化时只更新状态，避免提前重建。 */
  initialized: () => boolean;
  /** 主题变化且实例就绪时的重建回调。 */
  rebuild: () => void;
}

function themesEqual(a: ChartTheme, b: ChartTheme): boolean {
  return (
    a.mode === b.mode &&
    a.text === b.text &&
    a.textMuted === b.textMuted &&
    a.border === b.border &&
    a.background === b.background &&
    a.backgroundMuted === b.backgroundMuted &&
    a.color.length === b.color.length &&
    a.color.every((value, index) => value === b.color[index])
  );
}

export function useChartTheme(options: UseChartThemeOptions) {
  const mode = ref<ChartMode>(resolveMode());
  const theme = shallowRef<ChartTheme>(createTheme(mode.value));

  let unsubscribeTheme: (() => void) | undefined;
  let themeFrame = 0;

  function resolveMode(): ChartMode {
    const dark = options.dark();
    if (dark !== undefined) return dark ? "dark" : "light";
    if (
      options.followDocumentTheme() &&
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark")
    ) {
      return "dark";
    }
    return "light";
  }

  /** 按当前模式与令牌生成主题；容器样式是最后一次覆盖来源。 */
  function createTheme(nextMode: ChartMode = mode.value): ChartTheme {
    return buildChartTheme({
      mode: nextMode,
      ...readChartTokens(options.container.value),
      ...options.themeTokens(),
    });
  }

  /**
   * 主题可能来自暗色 class、预设/主色注入的 `<style>` 或内联变量，
   * 任一路径变化后重新计算令牌；只有真正变化才重建实例。
   */
  function syncTheme(): void {
    const nextMode = resolveMode();
    const nextTheme = createTheme(nextMode);
    if (nextMode === mode.value && themesEqual(theme.value, nextTheme)) return;
    mode.value = nextMode;
    theme.value = nextTheme;
    if (!options.initialized()) return;
    options.rebuild();
  }

  function scheduleThemeSync(): void {
    if (themeFrame) return;
    if (typeof requestAnimationFrame === "undefined") {
      syncTheme();
      return;
    }
    themeFrame = requestAnimationFrame(() => {
      themeFrame = 0;
      syncTheme();
    });
  }

  function cancelThemeSync(): void {
    if (themeFrame && typeof cancelAnimationFrame === "function") cancelAnimationFrame(themeFrame);
    themeFrame = 0;
  }

  /** 仅在跟随文档主题时接入全局总线，`dark` 显式覆盖的图表无需订阅。 */
  function syncThemeSubscription(): void {
    const wanted = options.followDocumentTheme() && options.dark() === undefined;
    if (wanted && !unsubscribeTheme) {
      unsubscribeTheme = subscribeChartTheme();
    } else if (!wanted && unsubscribeTheme) {
      unsubscribeTheme();
      unsubscribeTheme = undefined;
    }
  }

  /** 全局主题版本变化：跟随文档主题时重算令牌，`dark` 显式覆盖时忽略。 */
  watch(chartThemeVersion, () => {
    if (!options.followDocumentTheme() || options.dark() !== undefined) return;
    scheduleThemeSync();
  });

  watch([() => options.followDocumentTheme(), () => options.dark()], () => {
    syncThemeSubscription();
    syncTheme();
  });

  watch(() => options.themeTokens(), syncTheme, { deep: true });

  onMounted(() => {
    mode.value = resolveMode();
    syncThemeSubscription();
  });

  onBeforeUnmount(() => {
    unsubscribeTheme?.();
    unsubscribeTheme = undefined;
    cancelThemeSync();
  });

  return { theme, mode, createTheme, syncTheme, scheduleThemeSync, cancelThemeSync };
}
