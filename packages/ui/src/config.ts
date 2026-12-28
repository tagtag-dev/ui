/**
 * 组件默认文案：集中管理，可在应用启动时用 `configureUi` 覆盖（如换语言）。
 *
 * <p>对象是响应式的，组件在渲染阶段读取，因此挂载前后调用都能实时生效。
 * 内置语言包见 `locales/`，用 `setUiLocale` 整体切换。
 */
import { reactive } from "vue";
import { useI18n } from "@tagjs/core";
import zhCN from "./locales/zh-CN";
import enUS from "./locales/en-US";

export interface UiConfig {
  dataTable: {
    errorTitle: string;
    emptyTitle: string;
    retry: string;
    settings: string;
    density: string;
    columns: string;
    resetSettings: string;
    reorderColumn: string;
    pinLeft: string;
    pinRight: string;
    unpinColumn: string;
    exportCsv: string;
    exportXlsx: string;
    summary: string;
    dragRow: string;
    resizeColumn: string;
    refresh: string;
    fullscreen: string;
    exitFullscreen: string;
    expand: string;
    collapse: string;
    expandAll: string;
    collapseAll: string;
    loadingChildren: string;
    loadChildrenFailed: string;
    selectAll: string;
    selectAllFiltered: string;
    selectRow: string;
    selectedCount: string;
    clearSelection: string;
    densityDefault: string;
    densityCompact: string;
    filterPlaceholder: string;
    filterAll: string;
    filterMin: string;
    filterMax: string;
    filterLabel: string;
    filterMinLabel: string;
    filterMaxLabel: string;
    sortAsc: string;
    sortDesc: string;
    sortClear: string;
    clearFilters: string;
    clearFilter: string;
    activeFilters: string;
    filteredTotal: string;
    filteredEmptyTitle: string;
    filteredEmptyDescription: string;
  };
  searchForm: {
    submit: string;
    reset: string;
    expand: string;
    collapse: string;
  };
  formDialog: {
    submit: string;
    cancel: string;
  };
  form: {
    required: string;
    phonePlaceholder: string;
    amountPlaceholder: string;
    selectPlaceholder: string;
    minPlaceholder: string;
    maxPlaceholder: string;
    clearDate: string;
    clearMonth: string;
    clearYear: string;
    clearTime: string;
    clearDateTime: string;
    startDate: string;
    endDate: string;
    startDateTime: string;
    endDateTime: string;
    startTime: string;
    endTime: string;
    selectMonth: string;
    selectYear: string;
    selectQuarter: string;
    monthPlaceholder: string;
    yearPlaceholder: string;
    prevYear: string;
    nextYear: string;
    prevDecade: string;
    nextDecade: string;
    autoCompletePlaceholder: string;
    colorPlaceholder: string;
    colorPicker: string;
    colorPreset: string;
    passwordShow: string;
    passwordHide: string;
    passwordWeak: string;
    passwordMedium: string;
    passwordStrong: string;
  };
  cascader: {
    empty: string;
  };
  autoComplete: {
    empty: string;
    loading: string;
  };
  countdown: {
    send: string;
    resend: string;
  };
  notification: {
    close: string;
  };
  transfer: {
    sourceTitle: string;
    targetTitle: string;
    searchPlaceholder: string;
    empty: string;
    moveRight: string;
    moveLeft: string;
  };
  kanban: {
    empty: string;
  };
  schema: {
    defaultGroup: string;
    collapsiblePanel: string;
    group: string;
    tab: string;
    fieldCount: string;
    emptyTab: string;
    selectDateTime: string;
    selectDate: string;
    selectTime: string;
    hour: string;
    minute: string;
    hourOption: string;
    minuteOption: string;
    done: string;
  };
  fileUpload: {
    uploadLabel: string;
    sizeLimit: string;
    countLimit: string;
    unsupportedType: string;
    pending: string;
    uploading: string;
    uploaded: string;
    uploadFailed: string;
    retry: string;
    progressLabel: string;
    cropTitle: string;
    cropDescription: string;
    cropConfirm: string;
    cropCancel: string;
    cropZoom: string;
    cropFailed: string;
  };
  list: {
    loading: string;
    empty: string;
    emptyDescription: string;
    error: string;
    retry: string;
  };
  tree: {
    search: string;
    searchPlaceholder: string;
    empty: string;
    loading: string;
  };
  anchor: {
    label: string;
  };
  calendar: {
    label: string;
    previousMonth: string;
    nextMonth: string;
    today: string;
    selected: string;
  };
  image: {
    loading: string;
    error: string;
  };
  imagePreview: {
    label: string;
    close: string;
    zoomIn: string;
    zoomOut: string;
    rotate: string;
    reset: string;
    download: string;
  };
  avatarGroup: {
    more: string;
  };
  tour: {
    label: string;
    next: string;
    prev: string;
    finish: string;
    skip: string;
    close: string;
  };
  diff: {
    empty: string;
  };
  cropper: {
    label: string;
    zoom: string;
    reset: string;
    confirm: string;
    failed: string;
    exportFailed: string;
  };
  request: {
    failed: string;
  };
  pageHeader: {
    back: string;
  };
  errorBoundary: {
    title: string;
    retry: string;
    reload: string;
    unknownError: string;
  };
  tabs: {
    barLabel: string;
    open: string;
    refresh: string;
    refreshCurrent: string;
    close: string;
    closeOthers: string;
    closeLeft: string;
    closeRight: string;
    closeAll: string;
    fullscreen: string;
    exitFullscreen: string;
    scrollLeft: string;
    scrollRight: string;
    toolbar: string;
    closeTab: string;
  };
  pagination: {
    totalPrefix: string;
    unit: string;
    perPage: string;
    perPageLabel: string;
    rangePrefix: string;
    rangeDash: string;
    previous: string;
    next: string;
  };
  skeleton: {
    loading: string;
  };
  common: {
    search: string;
    refresh: string;
    refreshList: string;
    confirm: string;
    cancel: string;
    clear: string;
    user: string;
    listSeparator: string;
  };
  breadcrumb: {
    home: string;
  };
  shell: {
    searchPagesApps: string;
    searchPages: string;
    searchApps: string;
    openMenu: string;
    closeMenu: string;
    launcher: string;
    currentApp: string;
    recent: string;
    loadingApps: string;
    noMatchApp: string;
    noApps: string;
    matchedCount: string;
    totalCount: string;
    navLabel: string;
    switchApp: string;
    openLauncher: string;
    expandSidebar: string;
    collapseSidebar: string;
    backToParent: string;
    userMenu: string;
    resizeSidebar: string;
    portalNav: string;
    adminNav: string;
    portalPages: string;
    adminPages: string;
    actions: string;
    logout: string;
    logoutDescription: string;
    footerTagline: string;
  };
  result: {
    success: string;
    error: string;
    warning: string;
    info: string;
    forbidden: string;
    notFound: string;
    serverError: string;
    empty: string;
  };
  jsonViewer: {
    copy: string;
    copied: string;
    empty: string;
    expand: string;
    collapse: string;
  };
  backTop: {
    label: string;
  };
  chart: {
    loading: string;
    empty: string;
    emptyDescription: string;
    error: string;
    retry: string;
  };
  qrcode: {
    alt: string;
    loading: string;
    expired: string;
    refresh: string;
    download: string;
    error: string;
  };
  theme: {
    settings: {
      title: string;
      custom: string;
      hint: string;
      reset: string;
      tabsLabel: string;
      panelLabel: string;
      tabAppearance: string;
      tabDisplay: string;
      tabSidebar: string;
    };
    appearance: {
      panelLabel: string;
      preview: string;
      primaryAction: string;
      secondaryAction: string;
      tag: string;
      presetTitle: string;
      custom: string;
      recommended: string;
      accentTitle: string;
      customPlaceholder: string;
      customHexLabel: string;
      apply: string;
      invalidHex: string;
      colorHint: string;
      neutralTitle: string;
      neutralHint: string;
      palette: {
        red: string;
        orange: string;
        amber: string;
        yellow: string;
        lime: string;
        green: string;
        emerald: string;
        teal: string;
        cyan: string;
        sky: string;
        blue: string;
        indigo: string;
        violet: string;
        purple: string;
        fuchsia: string;
        pink: string;
        rose: string;
        black: string;
        slate: string;
        gray: string;
        zinc: string;
        neutral: string;
        stone: string;
      };
      presets: {
        neutral: { subtitle: string; description: string };
        ocean: { subtitle: string; description: string };
        warm: { subtitle: string; description: string };
        contrast: { subtitle: string; description: string };
      };
    };
    interface: {
      panelLabel: string;
      modeTitle: string;
      modeLight: string;
      modeDark: string;
      modeSystem: string;
      radiusTitle: string;
      radiusSharp: string;
      radiusTight: string;
      radiusDefault: string;
      radiusSoft: string;
      radiusValue: string;
      fontSizeTitle: string;
      fontSizeValue: string;
      fontSizeCompact: string;
      fontSizeStandard: string;
      fontSizeComfortable: string;
      fontSizeLarge: string;
      fontSizeHint: string;
      densityTitle: string;
      densityCompact: string;
      densityDefault: string;
      densityComfortable: string;
      densityHint: string;
      fontFamilyTitle: string;
      fontSans: string;
      fontSerif: string;
      fontMono: string;
      fontFamilyHint: string;
      visualTitle: string;
      gradient: string;
      solid: string;
      gradientLabel: string;
      gradientHint: string;
      enableGradient: string;
      navTitle: string;
      shown: string;
      hidden: string;
      tabsBarLabel: string;
      tabsBarHint: string;
      showTabsBar: string;
      tabsBarFoot: string;
    };
    sidebar: {
      panelLabel: string;
      backgroundTitle: string;
      backgroundLabel: string;
      backgroundHint: string;
      widthTitle: string;
      reset: string;
      widthLabel: string;
      widthHint: string;
      optionNone: string;
      optionForest: string;
      optionDawn: string;
      optionSea: string;
      optionNight: string;
    };
  };
}

/** 浅层补丁：每个分区只覆盖传入的字段。 */
export type UiConfigPatch = {
  [K in keyof UiConfig]?: Partial<UiConfig[K]>;
};

/** 内置语言标识。 */
export type UiLocale = "zh-CN" | "en-US";

/** 内置语言包，按标识索引；作为 `setUiLocale` 的来源，不会被原地修改。 */
export const uiLocales: Record<UiLocale, UiConfig> = {
  "zh-CN": zhCN,
  "en-US": enUS,
};

/** 出厂默认语言。 */
export const defaultUiLocale: UiLocale = "zh-CN";

/** 深拷贝一份语言包，避免 `uiConfig` 与语言包共享嵌套对象。 */
function cloneConfig(source: UiConfig): UiConfig {
  return Object.fromEntries(
    Object.entries(source).map(([section, values]) => [section, { ...values }]),
  ) as UiConfig;
}

function applyPatch(target: UiConfig, patch: UiConfigPatch): void {
  for (const section of Object.keys(patch) as (keyof UiConfig)[]) {
    const next = patch[section];
    if (next) Object.assign(target[section], next);
  }
}

/** 全局文案；组件在渲染阶段读取，切换语言会原地更新已挂载组件。 */
export const uiConfig: UiConfig = reactive<UiConfig>(cloneConfig(uiLocales[defaultUiLocale]));

let currentLocale: UiLocale | "custom" = defaultUiLocale;

/** 当前语言标识；通过 `configureUi` 局部覆盖不会改变该值。 */
export function getUiLocale(): UiLocale | "custom" {
  return currentLocale;
}

/**
 * 切换内置语言，可再叠加局部覆盖。
 *
 * <p>先按语言包重置所有分区再写入，避免上一语言残留；`uiConfig` 引用保持不变，
 * 因此组件无需重新挂载。传入自定义 `UiConfig` 时语言标识记为 `custom`。
 */
export function setUiLocale(locale: UiLocale | UiConfig, overrides?: UiConfigPatch): UiConfig {
  const bundle = typeof locale === "string" ? uiLocales[locale] : locale;
  const next = cloneConfig(bundle);
  if (overrides) applyPatch(next, overrides);
  for (const section of Object.keys(next) as (keyof UiConfig)[]) {
    Object.assign(uiConfig[section], next[section]);
  }
  currentLocale = typeof locale === "string" ? locale : "custom";
  // 统一语言入口：内置语言码同时切换 @tagjs/core 的 i18n（通知中心等通用文案），
  // 避免宿主需要分别调用 setUiLocale 与 createI18n().setLocale 两套 API。
  if (typeof locale === "string") useI18n().setLocale(locale);
  return uiConfig;
}

/** 合并默认文案；传 `undefined` 视为不覆盖。 */
export function configureUi(patch: UiConfigPatch): void {
  applyPatch(uiConfig, patch);
}
