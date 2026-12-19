/** 后台演示数据与类型：用户、角色、组织与成员，供列表页、表单页与详情页共用。 */

export interface AdminUser {
  id: string;
  name: string;
  username: string;
  email: string;
  phone?: string;
  department: string;
  role: string;
  status: "active" | "disabled";
  mfa: boolean;
  joinedAt: string;
  lastActive: string;
}

export interface PermissionDef {
  key: string;
  label: string;
  description: string;
}

export interface PermissionGroup {
  key: string;
  label: string;
  icon: string;
  permissions: PermissionDef[];
}

export interface AdminRole {
  key: string;
  name: string;
  description: string;
  members: number;
  hue: number;
  icon: string;
  builtin: boolean;
  grants: string[];
}

export interface Department {
  id: string;
  name: string;
  code: string;
  parentId: string;
  leader: string;
  members: number;
  since: string;
  description: string;
}

export interface DeptMember {
  id: string;
  name: string;
  role: string;
  deptId: string;
  status: "active" | "away" | "disabled";
  joinedAt: string;
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    key: "workspace",
    label: "工作台",
    icon: "i-lucide-layout-dashboard",
    permissions: [
      { key: "dashboard:view", label: "查看数据看板", description: "访问概览、指标与趋势" },
    ],
  },
  {
    key: "user",
    label: "用户",
    icon: "i-lucide-users",
    permissions: [
      { key: "user:view", label: "查看用户", description: "浏览账号列表与详情" },
      { key: "user:create", label: "新增用户", description: "创建平台账号" },
      { key: "user:update", label: "编辑用户", description: "修改资料与启用状态" },
      { key: "user:delete", label: "删除用户", description: "移除账号（不可恢复）" },
    ],
  },
  {
    key: "role",
    label: "角色",
    icon: "i-lucide-shield",
    permissions: [
      { key: "role:view", label: "查看角色", description: "浏览角色与权限矩阵" },
      { key: "role:create", label: "新建角色", description: "创建自定义角色" },
      { key: "role:update", label: "配置权限", description: "调整角色的授权范围" },
      { key: "role:delete", label: "删除角色", description: "移除自定义角色" },
    ],
  },
  {
    key: "dept",
    label: "组织",
    icon: "i-lucide-network",
    permissions: [
      { key: "dept:view", label: "查看组织", description: "浏览部门层级与成员" },
      { key: "dept:create", label: "新增部门", description: "创建部门与下级" },
      { key: "dept:update", label: "编辑部门", description: "调整负责人与归属" },
      { key: "dept:delete", label: "删除部门", description: "移除空部门" },
    ],
  },
  {
    key: "system",
    label: "系统",
    icon: "i-lucide-settings-2",
    permissions: [
      { key: "settings:view", label: "查看设置", description: "浏览品牌、外观与集成" },
      { key: "settings:update", label: "修改设置", description: "保存系统级配置" },
    ],
  },
  {
    key: "audit",
    label: "审计",
    icon: "i-lucide-scan-eye",
    permissions: [
      { key: "audit:view", label: "查看日志", description: "查看操作与登录日志" },
      { key: "audit:export", label: "导出审计数据", description: "下载合规报表" },
    ],
  },
];

export const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((permission) => permission.key),
);

export const ADMIN_DEPARTMENTS_OPTIONS = [
  "平台研发",
  "前端组",
  "后端组",
  "产品设计",
  "质量保障",
] as const;

export const ADMIN_USERS: AdminUser[] = [
  {
    id: "U-1001",
    name: "系统管理员",
    username: "admin",
    email: "admin@tagtag.cn",
    phone: "13800138000",
    department: "平台研发",
    role: "超级管理员",
    status: "active",
    mfa: true,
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
    mfa: true,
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
    mfa: false,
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
    mfa: false,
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
    mfa: true,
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
    mfa: false,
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
    mfa: false,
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
    mfa: false,
    joinedAt: "2025-09-27",
    lastActive: "2 周前",
  },
];

export const ADMIN_ROLES: AdminRole[] = [
  {
    key: "super",
    name: "超级管理员",
    description: "拥有全部模块与数据权限，可管理角色与系统配置。",
    members: 2,
    hue: 243,
    icon: "i-lucide-crown",
    builtin: true,
    grants: [...ALL_PERMISSIONS],
  },
  {
    key: "ops",
    name: "运营管理员",
    description: "负责用户、内容与日常运营，不可修改系统级配置。",
    members: 8,
    hue: 262,
    icon: "i-lucide-briefcase",
    builtin: false,
    grants: [
      "dashboard:view",
      "user:view",
      "user:create",
      "user:update",
      "dept:view",
      "role:view",
      "settings:view",
    ],
  },
  {
    key: "audit",
    name: "审计员",
    description: "只读访问关键模块，可查看操作日志与合规报表。",
    members: 3,
    hue: 152,
    icon: "i-lucide-scan-eye",
    builtin: false,
    grants: ["dashboard:view", "user:view", "role:view", "dept:view", "audit:view", "audit:export"],
  },
  {
    key: "guest",
    name: "访客",
    description: "最小权限，仅可访问工作台与个人中心。",
    members: 24,
    hue: 32,
    icon: "i-lucide-user-round",
    builtin: false,
    grants: ["dashboard:view"],
  },
];

export const ADMIN_DEPARTMENTS: Department[] = [
  {
    id: "root",
    name: "TAGTAG 集团",
    code: "D-000",
    parentId: "",
    leader: "系统管理员",
    members: 128,
    since: "2022-01-01",
    description: "集团总部，统筹各业务线与管理职能。",
  },
  {
    id: "rd",
    name: "平台研发中心",
    code: "D-100",
    parentId: "root",
    leader: "王强",
    members: 46,
    since: "2022-03-08",
    description: "负责核心平台、基础设施与研发效能。",
  },
  {
    id: "fe",
    name: "前端组",
    code: "D-110",
    parentId: "rd",
    leader: "李雷",
    members: 12,
    since: "2022-06-15",
    description: "承担 Web 与移动端界面开发，维护组件库与设计系统。",
  },
  {
    id: "be",
    name: "后端组",
    code: "D-120",
    parentId: "rd",
    leader: "王强",
    members: 18,
    since: "2022-06-15",
    description: "负责服务端架构、接口与数据存储。",
  },
  {
    id: "qa",
    name: "质量保障",
    code: "D-130",
    parentId: "rd",
    leader: "赵敏",
    members: 8,
    since: "2023-02-20",
    description: "自动化测试、发布验收与线上质量监控。",
  },
  {
    id: "product",
    name: "产品设计中心",
    code: "D-200",
    parentId: "root",
    leader: "韩梅梅",
    members: 24,
    since: "2022-04-11",
    description: "产品规划、交互设计与品牌视觉。",
  },
  {
    id: "design",
    name: "视觉设计",
    code: "D-210",
    parentId: "product",
    leader: "陈晨",
    members: 9,
    since: "2023-01-09",
    description: "品牌视觉、界面规范与插画体系。",
  },
  {
    id: "ops",
    name: "运营中心",
    code: "D-300",
    parentId: "root",
    leader: "周杰",
    members: 32,
    since: "2022-09-01",
    description: "用户增长、内容运营与客户成功。",
  },
  {
    id: "finance",
    name: "财务与法务",
    code: "D-400",
    parentId: "root",
    leader: "吴敏",
    members: 12,
    since: "2022-09-01",
    description: "预算、结算、合同与合规。",
  },
];

export const DEPT_MEMBERS: DeptMember[] = [
  {
    id: "m-1",
    name: "王强",
    role: "研发负责人",
    deptId: "rd",
    status: "active",
    joinedAt: "2022-03-08",
  },
  {
    id: "m-2",
    name: "李雷",
    role: "前端负责人",
    deptId: "fe",
    status: "active",
    joinedAt: "2022-06-15",
  },
  {
    id: "m-3",
    name: "周杰",
    role: "前端工程师",
    deptId: "fe",
    status: "active",
    joinedAt: "2024-02-18",
  },
  {
    id: "m-4",
    name: "孙悦",
    role: "前端工程师",
    deptId: "fe",
    status: "away",
    joinedAt: "2024-10-21",
  },
  {
    id: "m-5",
    name: "林可",
    role: "后端工程师",
    deptId: "be",
    status: "active",
    joinedAt: "2023-04-03",
  },
  {
    id: "m-6",
    name: "赵敏",
    role: "测试负责人",
    deptId: "qa",
    status: "active",
    joinedAt: "2023-02-20",
  },
  {
    id: "m-7",
    name: "韩梅梅",
    role: "产品负责人",
    deptId: "product",
    status: "active",
    joinedAt: "2022-04-11",
  },
  {
    id: "m-8",
    name: "陈晨",
    role: "视觉设计",
    deptId: "design",
    status: "active",
    joinedAt: "2023-01-09",
  },
  {
    id: "m-9",
    name: "周然",
    role: "交互设计",
    deptId: "design",
    status: "away",
    joinedAt: "2024-05-16",
  },
  {
    id: "m-10",
    name: "吴敏",
    role: "财务负责人",
    deptId: "finance",
    status: "active",
    joinedAt: "2022-09-01",
  },
  {
    id: "m-11",
    name: "陈默",
    role: "运营专员",
    deptId: "ops",
    status: "active",
    joinedAt: "2023-11-27",
  },
  {
    id: "m-12",
    name: "刘洋",
    role: "运营专员",
    deptId: "ops",
    status: "disabled",
    joinedAt: "2024-08-08",
  },
];

/** 表单提交的字段子集：id / 时间等由 Store 维护。 */
export interface UserInput {
  name: string;
  username: string;
  email: string;
  phone: string;
  department: string;
  role: string;
}

export interface RoleInput {
  name: string;
  description: string;
  template: string;
}

export interface DepartmentInput {
  name: string;
  code: string;
  leader: string;
  members: number | null;
  description: string;
  parentId: string;
}
