/** 侧栏导航项：外壳与布局共用同一份结构，支持任意层级。 */
export interface TagTagNavItem {
  label: string;
  /** 叶子节点为路由地址；分组节点为空字符串。 */
  to: string;
  icon: string;
  /** 未读角标（如任务中心）。0 / undefined 不显示。 */
  badge?: number;
  description?: string;
  /** 子项：存在时本身是分组，不参与路由跳转。 */
  children?: TagTagNavItem[];
}

/** 侧栏导航分组。 */
export interface TagTagNavSection {
  key: string;
  title?: string;
  items: TagTagNavItem[];
}

/** 应用启动器里的一个业务应用 / 后台页面。 */
export interface TagTagModule {
  key: string;
  label: string;
  icon?: string;
  description: string;
  /** 打开应用时的落地页。 */
  entry: string;
}

/** 跨壳入口（门户 <-> 后台）。 */
export interface TagTagLinkTarget {
  label: string;
  icon: string;
  to: string;
}
