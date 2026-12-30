/**
 * 后台演示数据。
 *
 * <p>页面只依赖这里的类型与初始值；接入真实接口后，把页面里的
 * `ref(seed)` 换成请求结果即可，组件结构无需改动。
 */

export interface AdminUser {
  id: string;
  name: string;
  username: string;
  email: string;
  phone?: string;
  department: string;
  role: string;
  status: "active" | "disabled";
  joinedAt: string;
  lastActive: string;
}

export const users: AdminUser[] = [
  {
    id: "U-1001",
    name: "系统管理员",
    username: "admin",
    email: "admin@tagtag.cn",
    phone: "13800138000",
    department: "平台研发",
    role: "超级管理员",
    status: "active",
    joinedAt: "2024-03-12",
    lastActive: "刚刚",
  },
  {
    id: "U-1002",
    name: "李雷",
    username: "lilei",
    email: "lilei@tagtag.cn",
    phone: "13912345678",
    department: "前端组",
    role: "成员",
    status: "active",
    joinedAt: "2024-08-06",
    lastActive: "12 分钟前",
  },
  {
    id: "U-1003",
    name: "韩梅梅",
    username: "hanmeimei",
    email: "hanmeimei@tagtag.cn",
    department: "产品设计",
    role: "运营管理员",
    status: "active",
    joinedAt: "2024-09-18",
    lastActive: "1 小时前",
  },
  {
    id: "U-1004",
    name: "王强",
    username: "wangqiang",
    email: "wangqiang@tagtag.cn",
    department: "后端组",
    role: "成员",
    status: "disabled",
    joinedAt: "2025-01-09",
    lastActive: "3 天前",
  },
  {
    id: "U-1005",
    name: "赵敏",
    username: "zhaomin",
    email: "zhaomin@tagtag.cn",
    phone: "13700001111",
    department: "质量保障",
    role: "审计员",
    status: "active",
    joinedAt: "2025-02-21",
    lastActive: "昨天 18:42",
  },
  {
    id: "U-1006",
    name: "陈晨",
    username: "chenchen",
    email: "chenchen@tagtag.cn",
    department: "产品设计",
    role: "成员",
    status: "active",
    joinedAt: "2025-05-14",
    lastActive: "2 小时前",
  },
  {
    id: "U-1007",
    name: "周杰",
    username: "zhoujie",
    email: "zhoujie@tagtag.cn",
    department: "前端组",
    role: "成员",
    status: "active",
    joinedAt: "2025-07-02",
    lastActive: "45 分钟前",
  },
  {
    id: "U-1008",
    name: "吴敏",
    username: "wumin",
    email: "wumin@tagtag.cn",
    department: "平台研发",
    role: "访客",
    status: "disabled",
    joinedAt: "2025-09-27",
    lastActive: "2 周前",
  },
];

export interface Department {
  id: string;
  name: string;
  code: string;
  parentId: string;
  leader: string;
  members: number;
  description: string;
}

export const departments: Department[] = [
  {
    id: "root",
    name: "TAGTAG 集团",
    code: "D-000",
    parentId: "",
    leader: "系统管理员",
    members: 128,
    description: "集团总部，统筹各业务线与管理职能。",
  },
  {
    id: "rd",
    name: "平台研发",
    code: "D-100",
    parentId: "root",
    leader: "王强",
    members: 46,
    description: "负责核心平台、基础设施与研发效能。",
  },
  {
    id: "fe",
    name: "前端组",
    code: "D-110",
    parentId: "rd",
    leader: "李雷",
    members: 12,
    description: "承担 Web 与移动端界面开发，维护组件库与设计系统。",
  },
  {
    id: "be",
    name: "后端组",
    code: "D-120",
    parentId: "rd",
    leader: "王强",
    members: 18,
    description: "负责服务端架构、接口与数据存储。",
  },
  {
    id: "qa",
    name: "质量保障",
    code: "D-130",
    parentId: "rd",
    leader: "赵敏",
    members: 8,
    description: "自动化测试、发布验收与线上质量监控。",
  },
  {
    id: "product",
    name: "产品设计",
    code: "D-200",
    parentId: "root",
    leader: "韩梅梅",
    members: 24,
    description: "产品规划、交互设计与品牌视觉。",
  },
  {
    id: "design",
    name: "视觉设计",
    code: "D-210",
    parentId: "product",
    leader: "陈晨",
    members: 9,
    description: "品牌视觉、界面规范与插画体系。",
  },
  {
    id: "ops",
    name: "运营中心",
    code: "D-300",
    parentId: "root",
    leader: "吴敏",
    members: 15,
    description: "内容运营、活动策划与用户增长。",
  },
];

export type MenuType = "directory" | "menu" | "button";

export interface MenuItem {
  id: string;
  name: string;
  path: string;
  type: MenuType;
  permission: string;
  parentId: string;
  order: number;
  enabled: boolean;
}

export const menus: MenuItem[] = [
  {
    id: "m-dashboard",
    name: "概览",
    path: "/",
    type: "menu",
    permission: "dashboard:view",
    parentId: "",
    order: 1,
    enabled: true,
  },
  {
    id: "m-system",
    name: "系统管理",
    path: "",
    type: "directory",
    permission: "",
    parentId: "",
    order: 2,
    enabled: true,
  },
  {
    id: "m-users",
    name: "用户管理",
    path: "/users",
    type: "menu",
    permission: "user:view",
    parentId: "m-system",
    order: 1,
    enabled: true,
  },
  {
    id: "m-user-create",
    name: "新增用户",
    path: "",
    type: "button",
    permission: "user:create",
    parentId: "m-users",
    order: 1,
    enabled: true,
  },
  {
    id: "m-user-update",
    name: "编辑用户",
    path: "",
    type: "button",
    permission: "user:update",
    parentId: "m-users",
    order: 2,
    enabled: true,
  },
  {
    id: "m-user-delete",
    name: "删除用户",
    path: "",
    type: "button",
    permission: "user:delete",
    parentId: "m-users",
    order: 3,
    enabled: true,
  },
  {
    id: "m-departments",
    name: "部门管理",
    path: "/departments",
    type: "menu",
    permission: "dept:view",
    parentId: "m-system",
    order: 2,
    enabled: true,
  },
  {
    id: "m-menus",
    name: "菜单管理",
    path: "/menus",
    type: "menu",
    permission: "menu:view",
    parentId: "m-system",
    order: 3,
    enabled: true,
  },
  {
    id: "m-settings",
    name: "系统设置",
    path: "/settings",
    type: "menu",
    permission: "settings:view",
    parentId: "",
    order: 3,
    enabled: true,
  },
];
