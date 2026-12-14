import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { TagTagNavItem, TagTagNavSection } from "./types";

export type MenuNodeType = "DIRECTORY" | "MENU";

/** 后端菜单树节点（与 TAGTAG BPM 保持一致的最小结构）。 */
export interface MenuNode {
  id: string;
  type: MenuNodeType;
  title: string;
  icon?: string | null;
  path?: string | null;
  description?: string | null;
  permission?: string | null;
  children?: MenuNode[];
}

/** 深拷贝菜单树，避免把内置演示数据直接放进可编辑的 store。 */
export function cloneMenuTree(nodes: MenuNode[]): MenuNode[] {
  return nodes.map((node) => ({
    ...node,
    children: node.children ? cloneMenuTree(node.children) : undefined,
  }));
}

function toIcon(icon?: string | null): string {
  if (!icon) return "i-lucide-circle";
  return icon.startsWith("i-") ? icon : `i-lucide-${icon}`;
}

/** 菜单子树 -> 导航项：目录成为可展开分组，菜单成为叶子，层级原样保留。 */
function toNavItems(nodes: MenuNode[]): TagTagNavItem[] {
  return nodes.flatMap<TagTagNavItem>((node) => {
    if (node.type === "MENU") {
      if (!node.path) return [];
      return [
        {
          label: node.title,
          to: node.path,
          icon: toIcon(node.icon),
          description: node.description ?? undefined,
        },
      ];
    }
    const children = toNavItems(node.children ?? []);
    if (!children.length) return [];
    return [
      {
        label: node.title,
        to: "",
        icon: toIcon(node.icon),
        description: node.description ?? undefined,
        children,
      },
    ];
  });
}

/** 菜单树 -> 外壳导航分组：目录即分组标题，菜单即导航项；分组内部继续保留层级。 */
export function toNavSections(nodes: MenuNode[]): TagTagNavSection[] {
  return nodes
    .map<TagTagNavSection | null>((node, index) => {
      if (node.type === "DIRECTORY") {
        const items = toNavItems(node.children ?? []);
        if (!items.length) return null;
        return { key: node.id || `dir-${index}`, title: node.title, items };
      }
      if (!node.path) return null;
      return {
        key: node.id || `menu-${index}`,
        title: "",
        items: [
          {
            label: node.title,
            to: node.path,
            icon: toIcon(node.icon),
            description: node.description ?? undefined,
          },
        ],
      };
    })
    .filter((section): section is TagTagNavSection => section !== null);
}

/** 拍平导航项，仅保留可跳转的叶子（供启动器、搜索、标签使用）。 */
export function flattenNavItems(items: TagTagNavItem[]): TagTagNavItem[] {
  return items.flatMap((item) =>
    item.children?.length ? flattenNavItems(item.children) : item.to ? [item] : [],
  );
}

/** 演示菜单：无后端时也能展示完整外壳。 */
export const DEMO_ADMIN_MENU: MenuNode[] = [
  {
    id: "overview",
    type: "DIRECTORY",
    title: "概览",
    children: [
      {
        id: "dashboard",
        type: "MENU",
        title: "数据看板",
        icon: "layout-dashboard",
        path: "/admin/dashboard",
        description: "关键指标与趋势",
      },
    ],
  },
  {
    id: "identity",
    type: "DIRECTORY",
    title: "身份与权限",
    children: [
      {
        id: "users",
        type: "MENU",
        title: "用户管理",
        icon: "users",
        path: "/admin/users",
        description: "账号、组织与状态",
      },
      {
        id: "roles",
        type: "MENU",
        title: "角色权限",
        icon: "shield",
        path: "/admin/roles",
        description: "角色与数据权限",
      },
      {
        id: "departments",
        type: "MENU",
        title: "组织架构",
        icon: "network",
        path: "/admin/departments",
        description: "部门与层级",
      },
    ],
  },
  {
    id: "components",
    type: "DIRECTORY",
    title: "组件",
    children: [
      {
        id: "components-design",
        type: "DIRECTORY",
        title: "设计系统",
        icon: "layout-dashboard",
        children: [
          {
            id: "components-design-page",
            type: "MENU",
            title: "基础组件",
            icon: "layout-dashboard",
            path: "/admin/components/design-system",
            description: "标题、面板、指标、表格与分页",
          },
        ],
      },
      {
        id: "components-form",
        type: "DIRECTORY",
        title: "表单",
        icon: "code-2",
        children: [
          {
            id: "components-form-page",
            type: "MENU",
            title: "表单组件",
            icon: "code-2",
            path: "/admin/components/form",
            description: "容器、字段、校验与输入控件",
          },
        ],
      },
      {
        id: "components-data",
        type: "DIRECTORY",
        title: "数据展示",
        icon: "database",
        children: [
          {
            id: "components-data-page",
            type: "MENU",
            title: "数据展示",
            icon: "database",
            path: "/admin/components/data",
            description: "树、描述、时间线、步骤与计数",
          },
        ],
      },
      {
        id: "components-feedback",
        type: "DIRECTORY",
        title: "反馈",
        icon: "bell",
        children: [
          {
            id: "components-feedback-page",
            type: "MENU",
            title: "反馈组件",
            icon: "bell",
            path: "/admin/components/feedback",
            description: "提示、弹窗、抽屉、结果与确认",
          },
        ],
      },
      {
        id: "components-layout",
        type: "DIRECTORY",
        title: "布局与导航",
        icon: "layout-grid",
        children: [
          {
            id: "components-layout-page",
            type: "MENU",
            title: "布局导航",
            icon: "layout-grid",
            path: "/admin/components/layout",
            description: "堆叠、栅格、分栏、面包屑与菜单",
          },
        ],
      },
      {
        id: "components-shell",
        type: "DIRECTORY",
        title: "外壳与权限",
        icon: "shield",
        children: [
          {
            id: "components-shell-page",
            type: "MENU",
            title: "外壳与权限",
            icon: "shield",
            path: "/admin/components/shell",
            description: "头像、品牌、通知、搜索与权限占位",
          },
        ],
      },
    ],
  },
  {
    id: "system",
    type: "DIRECTORY",
    title: "系统",
    children: [
      {
        id: "menus",
        type: "MENU",
        title: "菜单管理",
        icon: "list-tree",
        path: "/admin/menus",
        description: "导航目录与权限标识",
      },
      {
        id: "settings",
        type: "MENU",
        title: "系统设置",
        icon: "settings-2",
        path: "/admin/settings",
        description: "品牌、外观与集成",
      },
    ],
  },
];

/** 演示门户菜单：工作台 + 工作入口，无后端时也能跑通门户壳。 */
export const DEMO_PORTAL_MENU: MenuNode[] = [
  {
    id: "workbench",
    type: "DIRECTORY",
    title: "工作台",
    children: [
      {
        id: "portal-home",
        type: "MENU",
        title: "工作台",
        icon: "layout-dashboard",
        path: "/portal",
        description: "今日概览与快捷入口",
      },
    ],
  },
  {
    id: "work",
    type: "DIRECTORY",
    title: "工作",
    children: [
      {
        id: "portal-tasks",
        type: "MENU",
        title: "任务中心",
        icon: "list-checks",
        path: "/portal/tasks",
        description: "待我处理的审批",
      },
      {
        id: "portal-instances",
        type: "MENU",
        title: "我的申请",
        icon: "file-text",
        path: "/portal/instances",
        description: "发起过的流程",
      },
    ],
  },
  {
    id: "collab",
    type: "DIRECTORY",
    title: "协作",
    children: [
      {
        id: "collab-hub",
        type: "DIRECTORY",
        title: "信息与资源",
        icon: "layers",
        children: [
          {
            id: "portal-apps",
            type: "MENU",
            title: "应用中心",
            icon: "layout-grid",
            path: "/portal/apps",
            description: "业务应用与资产",
          },
          {
            id: "portal-notices",
            type: "MENU",
            title: "公告",
            icon: "megaphone",
            path: "/portal/announcements",
            description: "平台通知",
          },
        ],
      },
    ],
  },
];

export const useMenuStore = defineStore("tagtag-menu", () => {
  const adminTree = ref<MenuNode[]>([]);
  const portalTree = ref<MenuNode[]>([]);
  const loaded = ref(false);

  const adminSections = computed(() => toNavSections(adminTree.value));
  const portalSections = computed(() => toNavSections(portalTree.value));

  function setTrees(admin: MenuNode[], portal: MenuNode[] = []): void {
    adminTree.value = admin;
    portalTree.value = portal;
    loaded.value = true;
  }

  function findByPath(path: string): MenuNode | undefined {
    const walk = (nodes: MenuNode[]): MenuNode | undefined => {
      for (const node of nodes) {
        if (node.path === path) return node;
        const hit = node.children ? walk(node.children) : undefined;
        if (hit) return hit;
      }
      return undefined;
    };
    return walk(adminTree.value) ?? walk(portalTree.value);
  }

  function reset(): void {
    adminTree.value = [];
    portalTree.value = [];
    loaded.value = false;
  }

  return {
    adminTree,
    portalTree,
    loaded,
    adminSections,
    portalSections,
    setTrees,
    findByPath,
    reset,
  };
});
