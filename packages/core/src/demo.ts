/**
 * 演示数据：无后端时也能展示完整外壳的菜单树。
 *
 * <p>属于「演示应用」而非运行时机制，通过 `@tagjs/core/demo` 子入口按需引入，
 * 不进入主入口，避免核心包内置具体应用的页面与路由语义。
 */
import { cloneMenuTree, type MenuNode, type TagTagMenuAdapter } from "./menu";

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
        keepAlive: true,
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
        keepAlive: true,
        title: "用户管理",
        icon: "users",
        path: "/admin/users",
        description: "账号、组织与状态",
      },
      {
        id: "roles",
        type: "MENU",
        keepAlive: true,
        title: "角色权限",
        icon: "shield",
        path: "/admin/roles",
        description: "角色与数据权限",
      },
      {
        id: "departments",
        type: "MENU",
        keepAlive: true,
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
            keepAlive: true,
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
            keepAlive: true,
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
            keepAlive: true,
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
            keepAlive: true,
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
            keepAlive: true,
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
            keepAlive: true,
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
        keepAlive: true,
        title: "菜单管理",
        icon: "list-tree",
        path: "/admin/menus",
        description: "导航目录与权限标识",
      },
      {
        id: "settings",
        type: "MENU",
        keepAlive: true,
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
        keepAlive: true,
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
        keepAlive: true,
        title: "任务中心",
        icon: "list-checks",
        path: "/portal/tasks",
        description: "待我处理的审批",
      },
      {
        id: "portal-instances",
        type: "MENU",
        keepAlive: true,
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
            keepAlive: true,
            title: "应用中心",
            icon: "layout-grid",
            path: "/portal/apps",
            description: "业务应用与资产",
          },
          {
            id: "portal-notices",
            type: "MENU",
            keepAlive: true,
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

/** 由静态演示数据构造菜单适配器：与真实后端适配器同一接口。 */
export function createStaticMenuAdapter(trees: {
  admin: MenuNode[];
  portal?: MenuNode[];
}): TagTagMenuAdapter {
  return {
    async load() {
      return {
        admin: cloneMenuTree(trees.admin),
        portal: trees.portal ? cloneMenuTree(trees.portal) : [],
      };
    },
  };
}
