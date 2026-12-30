import type { CommandPaletteGroup, CommandPaletteItem, ShellNavSection } from "@tagjs/ui";
import { slugify } from "@/lib/slug";
import { isNuxtMode } from "@/composables/useDocsMode";
import { NUXT_START_SECTIONS, PAGE_SECTIONS } from "./search-sections";

/** 取某页的章节标题；快速开始按当前框架模式选择对应步骤。 */
function sectionsFor(path: string): string[] {
  if (path === "/docs/getting-started" && isNuxtMode.value) return NUXT_START_SECTIONS;
  return PAGE_SECTIONS[path] ?? [];
}

/** 顶部主导航。 */
export const HEADER_LINKS = [
  { label: "首页", to: "/", icon: "i-lucide-house" },
  { label: "文档", to: "/docs", icon: "i-lucide-book-open" },
  { label: "组件", to: "/docs/components", icon: "i-lucide-layout-grid" },
  { label: "路线图", to: "/docs/roadmap", icon: "i-lucide-map" },
] as const;

/** 文档站三个一级模块，与顶部主导航「文档 / 组件 / 路线图」一一对应。 */
export type DocsModuleKey = "docs" | "components" | "roadmap";

export interface DocsModuleMeta {
  key: DocsModuleKey;
  label: string;
  enLabel: string;
  to: string;
  icon: string;
}

export const DOCS_MODULES: DocsModuleMeta[] = [
  { key: "docs", label: "文档", enLabel: "Documentation", to: "/docs", icon: "i-lucide-book-open" },
  {
    key: "components",
    label: "组件",
    enLabel: "Components",
    to: "/docs/components",
    icon: "i-lucide-layout-grid",
  },
  {
    key: "roadmap",
    label: "路线图",
    enLabel: "Roadmap",
    to: "/docs/roadmap",
    icon: "i-lucide-map",
  },
];

/** 按路由归属模块：组件页与 API 参考归「组件」，路线图与更新日志归「路线图」，其余 /docs 归「文档」。 */
export function moduleForPath(path: string): DocsModuleKey {
  if (path === "/docs/roadmap" || path.startsWith("/docs/roadmap/") || path === "/docs/changelog") {
    return "roadmap";
  }
  if (path === "/docs/components" || path.startsWith("/docs/components/") || path === "/docs/api") {
    return "components";
  }
  return "docs";
}

/** 各模块独立的侧栏菜单：进入哪个模块就只显示哪个模块的分组。 */
export const MODULE_NAV: Record<DocsModuleKey, ShellNavSection[]> = {
  docs: [
    {
      key: "start",
      title: "开始",
      items: [
        { label: "文档首页", to: "/docs", icon: "i-lucide-book-open" },
        { label: "CLI 脚手架", to: "/docs/cli", icon: "i-lucide-terminal" },
        { label: "快速开始", to: "/docs/getting-started", icon: "i-lucide-rocket" },
        { label: "主题与令牌", to: "/docs/theming", icon: "i-lucide-palette" },
        { label: "文案与本地化", to: "/docs/i18n", icon: "i-lucide-languages" },
      ],
    },
    {
      key: "more",
      title: "进阶与资源",
      items: [
        { label: "Skills", to: "/docs/skills", icon: "i-lucide-sparkles" },
        { label: "架构与约定", to: "/docs/architecture", icon: "i-lucide-network" },
      ],
    },
  ],
  components: [
    {
      key: "components",
      title: "组件",
      items: [
        { label: "组件总览", to: "/docs/components", icon: "i-lucide-layout-grid" },
        {
          label: "设计系统",
          to: "/docs/components/design-system",
          icon: "i-lucide-panels-top-left",
        },
        { label: "表单", to: "/docs/components/form", icon: "i-lucide-square-pen" },
        { label: "数据展示", to: "/docs/components/data", icon: "i-lucide-chart-column" },
        { label: "反馈", to: "/docs/components/feedback", icon: "i-lucide-message-square" },
        { label: "布局与导航", to: "/docs/components/layout", icon: "i-lucide-layout-dashboard" },
        { label: "外壳与权限", to: "/docs/components/shell", icon: "i-lucide-layout-template" },
        { label: "Pro 低代码", to: "/docs/components/pro", icon: "i-lucide-workflow" },
        { label: "API 参考", to: "/docs/api", icon: "i-lucide-braces" },
      ],
    },
  ],
  roadmap: [
    {
      key: "roadmap",
      title: "路线与发布",
      items: [
        { label: "路线图", to: "/docs/roadmap", icon: "i-lucide-map" },
        { label: "更新日志", to: "/docs/changelog", icon: "i-lucide-history" },
      ],
    },
  ],
};

/** 全站导航（供全局搜索与上一篇/下一篇使用），由各模块菜单合并，保持单一数据源。 */
export const DOCS_NAV: ShellNavSection[] = DOCS_MODULES.flatMap((mod) => MODULE_NAV[mod.key]);

/** 面包屑用的标题映射。 */
export const PAGE_TITLES: Record<string, string> = {
  "/docs": "文档首页",
  "/docs/cli": "CLI 脚手架",
  "/docs/getting-started": "快速开始",
  "/docs/theming": "主题与令牌",
  "/docs/i18n": "文案与本地化",
  "/docs/components": "组件总览",
  "/docs/components/design-system": "设计系统",
  "/docs/components/form": "表单",
  "/docs/components/data": "数据展示",
  "/docs/components/feedback": "反馈",
  "/docs/components/layout": "布局与导航",
  "/docs/components/shell": "外壳与权限",
  "/docs/components/pro": "Pro 低代码",
  "/docs/api": "API 参考",
  "/docs/skills": "Skills",
  "/docs/architecture": "架构与约定",
  "/docs/roadmap": "路线图",
  "/docs/changelog": "更新日志",
};

/** 搜索面板：页面 + 章节，章节锚点与右侧 TOC 使用同一套 slug。 */
export function buildSearchGroups(
  onSelect: (to: string) => void,
): CommandPaletteGroup<CommandPaletteItem>[] {
  return DOCS_NAV.map((section) => ({
    id: section.key,
    label: section.title ?? "导航",
    items: section.items.flatMap((item) => {
      const page: CommandPaletteItem = {
        id: item.to,
        label: item.label,
        icon: item.icon,
        suffix: item.to,
        onSelect: () => onSelect(item.to),
      };
      const sections = sectionsFor(item.to).map((label) => {
        const hash = slugify(label);
        return {
          id: `${item.to}#${hash}`,
          label,
          icon: "i-lucide-hash",
          suffix: item.label,
          onSelect: () => onSelect(`${item.to}#${hash}`),
        };
      });
      return [page, ...sections];
    }),
  }));
}
