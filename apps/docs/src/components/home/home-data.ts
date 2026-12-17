import type { StatItem } from "@tagjs/ui";
import { COMPONENT_CATEGORIES, TOTAL_COMPONENTS } from "@/config/site";

export const heroStats: StatItem[] = [
  { label: "组件", value: `${TOTAL_COMPONENTS}`, icon: "i-lucide-blocks", tone: "primary" },
  { label: "组件域", value: `${COMPONENT_CATEGORIES.length}`, icon: "i-lucide-layers" },
  { label: "单元测试", value: "700+", icon: "i-lucide-flask-conical", tone: "success" },
  { label: "许可", value: "MIT", icon: "i-lucide-scale" },
];

export const stack = [
  { label: "Vite+", icon: "i-lucide-zap" },
  { label: "Vue 3", icon: "i-lucide-component" },
  { label: "Nuxt UI 4", icon: "i-lucide-swatch-book" },
  { label: "Tailwind CSS 4", icon: "i-lucide-wind" },
  { label: "TypeScript", icon: "i-lucide-braces" },
  { label: "Pinia", icon: "i-lucide-database" },
];

export const features = [
  {
    icon: "i-lucide-layout-template",
    title: "企业级外壳",
    description:
      "AppShell 统一门户与后台：多级导航、页面标签、启动器、全局搜索、通知与主题设置开箱即用。",
    tags: ["AppShell", "TabsBar", "AppLauncher"],
    to: "/docs/components/shell",
  },
  {
    icon: "i-lucide-panels-top-left",
    title: "一致的设计系统",
    description:
      "页面骨架、面板、指标条、状态标记与数据表共享同一套间距、字阶与语义色，页面不再各写一套。",
    tags: ["PageShell", "DataPanel", "StatStrip"],
    to: "/docs/components/design-system",
  },
  {
    icon: "i-lucide-square-pen",
    title: "声明式表单",
    description:
      "SchemaForm 用一份 fields 配置生成表单，条件显隐、字段校验、远程选项与金额、手机号控件一应俱全。",
    tags: ["SchemaForm", "FormDialog", "RemoteSelect"],
    to: "/docs/components/form",
  },
  {
    icon: "i-lucide-table-2",
    title: "生产级数据表",
    description:
      "服务端分页、排序、列筛选、行选择、树表、内联编辑、虚拟滚动与 CSV 导出，全部由列配置驱动。",
    tags: ["DataTable", "useListPage", "useServerTable", "useSearchState"],
    to: "/docs/components/data",
  },
  {
    icon: "i-lucide-chart-column",
    title: "数据与图表",
    description:
      "ECharts 主题联动、树形选择、描述列表、时间线、步骤条、二维码与 JSON 查看，详情页无需再拼装。",
    tags: ["Chart", "Descriptions", "QrCode"],
    to: "/docs/components/data",
  },
  {
    icon: "i-lucide-languages",
    title: "文案与本地化",
    description:
      "内置 zh-CN / en-US 语言包，setUiLocale 一键切换，已挂载组件即时更新；也可按分区覆盖或传入自定义语言包。",
    tags: ["setUiLocale", "uiConfig", "UiLocale"],
    to: "/docs/i18n",
  },
  {
    icon: "i-lucide-palette",
    title: "主题即令牌",
    description:
      "主色、中性色、圆角、字号、侧栏背景与明暗模式全部落到 Nuxt UI 语义令牌，切换即时生效。",
    tags: ["ThemeSettingsButton", "useThemeStore", "uiConfig"],
    to: "/docs/theming",
  },
];

export const featureCards = features.slice(0, -1);
export const themeFeature = features[features.length - 1];

export const principles = [
  {
    icon: "i-lucide-shield-check",
    title: "业务无关",
    description:
      "组件不 import store、API 或路由，数据 props 进、事件 out，可复制到任何 Vue 3 项目。",
  },
  {
    icon: "i-lucide-accessibility",
    title: "原语优先",
    description: "交互语义复用 ReKa UI 与 Nuxt UI，不手写 dialog / menu，键盘与 ARIA 由底层保证。",
  },
  {
    icon: "i-lucide-brush",
    title: "令牌化",
    description: "只使用 --ui-* 变量与语义类，暗色自动适配；宿主不改源码即可用 ui / class 覆盖。",
  },
];

export const skills = [
  {
    name: "tagjs-integrate",
    icon: "i-lucide-plug",
    title: "接入",
    description: "安装依赖、注册插件或模块、引入样式，并排查 U* 未解析与深色闪白。",
  },
  {
    name: "tagjs-app-config",
    icon: "i-lucide-settings-2",
    title: "应用配置",
    description: "createTagTag 运行时、鉴权与菜单、主题预设与页签 Store。",
  },
  {
    name: "tagjs-ui-usage",
    icon: "i-lucide-blocks",
    title: "组件用法",
    description: "外壳、列表、表单、反馈与权限，按页面配方组合组件。",
  },
];
