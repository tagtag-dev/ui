/** 文档站运行时配置：包名、品牌、版本与组件目录。 */

export const APP_STORAGE_PREFIX = "tagtag-docs";

export const SITE = {
  name: "TAGTAG UI",
  packageName: "@tagjs/ui",
  version: __APP_VERSION__,
  url: "https://ui.tagtag.cn",
  repoUrl: "https://github.com/tagtag-dev/ui",
  issuesUrl: "https://github.com/tagtag-dev/ui/issues",
  title: "TAGTAG UI · 企业级 Vue 3 / Nuxt 组件库",
  tagline: "为 Vite+、Vue 3 与 Nuxt 4 而生的企业级前端基座",
  description:
    "外壳、设计系统、表单、表格、数据展示、反馈、布局导航、图表与本地化，一套建立在 Nuxt UI 语义令牌之上、同时支持 Vue 3 与 Nuxt 4 的组件库。",
} as const;

export interface ExampleSite {
  key: "vue" | "nuxt";
  label: string;
  host: string;
  description: string;
  url: string;
  icon: string;
  badge: string;
}

/** 两套可在线访问的示例站，导航与首页共用同一份配置。 */
export const EXAMPLE_SITES: ExampleSite[] = [
  {
    key: "vue",
    label: "Vue 3 示例",
    host: "vue.tagtag.cn",
    description: "Vite+ 与 Vue 3 的最小接入样板，路由、主题与组件用法一站式对照。",
    url: "https://vue.tagtag.cn",
    icon: "i-lucide-component",
    badge: "Vite+",
  },
  {
    key: "nuxt",
    label: "Nuxt 4 示例",
    host: "nuxt.tagtag.cn",
    description: "Nuxt 4 自动导入与静态部署示例，演示模块注册、首屏主题脚本与部署方式。",
    url: "https://nuxt.tagtag.cn",
    icon: "i-lucide-layers",
    badge: "静态",
  },
];

export interface ComponentCategory {
  key: string;
  title: string;
  icon: string;
  summary: string;
  components: string[];
}

/** 与文档路由一一对应的组件分类。 */
export const COMPONENT_CATEGORIES: ComponentCategory[] = [
  {
    key: "design-system",
    title: "设计系统",
    icon: "i-lucide-panels-top-left",
    summary: "页面骨架、标题、指标、面板、状态与数据表，构成后台页面的基本拼装单元。",
    components: [
      "PageShell",
      "PageHeader",
      "PageTabs",
      "ToolbarBand",
      "StatStrip",
      "StatusDot",
      "DataPanel",
      "EmptyState",
      "LoadingSkeleton",
      "KeyValueGrid",
      "TablePagination",
      "Pagination",
      "Segmented",
      "DataTable",
      "ConfirmDialog",
    ],
  },
  {
    key: "form",
    title: "表单",
    icon: "i-lucide-square-pen",
    summary: "从容器、查询到金额、区间、远程选择、文件上传裁剪与声明式 Schema，覆盖常见录入场景。",
    components: [
      "Form",
      "FormItem",
      "FormDialog",
      "FormDrawer",
      "SearchForm",
      "SchemaForm",
      "AmountInput",
      "DateInput",
      "DateRangeInput",
      "MonthPicker",
      "YearPicker",
      "TimeInput",
      "DateTimeInput",
      "DateTimeRangeInput",
      "AutoComplete",
      "VirtualSelect",
      "CountdownButton",
      "TreeSelect",
      "TreeTransfer",
      "Transfer",
      "PinInput",
      "Cascader",
      "ColorInput",
      "PasswordInput",
      "NumberRangeInput",
      "RemoteSelect",
      "FileUpload",
      "Cropper",
      "PhoneInput",
      "DictSelect",
    ],
  },
  {
    key: "data",
    title: "数据展示",
    icon: "i-lucide-chart-column",
    summary:
      "树、列表、虚拟列表、日历、图片、头像组、描述、时间线、步骤、指标、进度、二维码、JSON、差异对比与主题化图表。",
    components: [
      "Tree",
      "List",
      "VirtualList",
      "Calendar",
      "Image",
      "ImagePreview",
      "AvatarGroup",
      "DiffViewer",
      "Descriptions",
      "Timeline",
      "Steps",
      "Statistic",
      "CountTo",
      "Progress",
      "JsonViewer",
      "QrCode",
      "Kanban",
      "Chart",
    ],
  },
  {
    key: "feedback",
    title: "反馈",
    icon: "i-lucide-message-square",
    summary: "提示、弹窗、抽屉、气泡确认、加载遮罩、结果页、新手引导与错误边界。",
    components: [
      "Alert",
      "Dialog",
      "Drawer",
      "Popconfirm",
      "LoadingOverlay",
      "Result",
      "Tour",
      "ErrorBoundary",
      "MessageProvider",
      "Notification",
      "ContextMenu",
    ],
  },
  {
    key: "layout",
    title: "布局与导航",
    icon: "i-lucide-layout-dashboard",
    summary: "堆叠、栅格、分栏、滚动区域、水印、固钉、回到顶部、锚点、认证版式、面包屑与导航菜单。",
    components: [
      "Stack",
      "Grid",
      "SplitPane",
      "ScrollArea",
      "Affix",
      "BackTop",
      "Watermark",
      "Anchor",
      "AuthLayout",
      "Breadcrumb",
      "NavMenu",
      "Center",
      "AspectRatio",
    ],
  },
  {
    key: "shell",
    title: "外壳与权限",
    icon: "i-lucide-layout-template",
    summary: "品牌、头像、通知、启动器、搜索、导航、主题设置与权限占位。",
    components: [
      "AppShell",
      "AppLauncher",
      "BrandMark",
      "BrandTile",
      "NotificationBell",
      "ShellNavList",
      "ShellSearchPanel",
      "CommandPalette",
      "ShellUserMenu",
      "TabsBar",
      "ThemeSettingsButton",
      "UserAvatar",
      "Can",
    ],
  },
];

export const TOTAL_COMPONENTS = COMPONENT_CATEGORIES.reduce(
  (sum, category) => sum + category.components.length,
  0,
);

export function categoryByKey(key: string): ComponentCategory | undefined {
  return COMPONENT_CATEGORIES.find((category) => category.key === key);
}
