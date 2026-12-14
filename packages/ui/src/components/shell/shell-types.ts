import type { TagTagNavItem, TagTagNavSection } from "@tagtag/core";
import type { LauncherConfig } from "../../types";

/** 外壳品牌信息（标题 + 副标题 + 首页链接）。 */
export type ShellBrand = { to: string; title: string; subtitle: string };

/** 侧栏 / 抽屉共用的导航数据。 */
export type ShellNav = {
  sections: TagTagNavSection[];
  active: (to: string) => boolean;
  label: string;
};

/** 门户顶栏的横向导航，与侧栏共用同一份可递归结构。 */
export type ShellTopNav = {
  items: TagTagNavItem[];
  active: (to: string) => boolean;
};

/** 面包屑（后台侧栏顶栏版式）。 */
export type ShellBreadcrumb = { label: string; to: string }[];

/** 启动器面板需要的数据，去掉回调后的可绑定子集。 */
export type ShellLauncherBind = Pick<
  LauncherConfig,
  "apps" | "activeKey" | "recentApps" | "browseApps" | "loading" | "switchTo"
>;
