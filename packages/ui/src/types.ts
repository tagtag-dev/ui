import type { CommandPaletteGroup, CommandPaletteItem, DropdownMenuItem } from "@nuxt/ui";
import type { TagTagLinkTarget, TagTagModule, TagTagNavSection } from "@tagtag/core";

export type ShellNavSection = TagTagNavSection;

export interface ShellSidebarConfig {
  widthKey: string;
  collapsedKey: string;
  defaultWidth: number;
  minWidth: number;
  maxWidth?: number;
  /** inline = 参与父级 flex 行（后台）；fixed = 固定定位、内容用变量让位（门户）。 */
  position?: "inline" | "fixed";
}

export interface LauncherConfig {
  apps: TagTagModule[];
  activeKey: string;
  recentApps?: TagTagModule[];
  switchTo?: TagTagLinkTarget;
  browseApps?: { label: string; to: string };
  loading?: boolean;
  onSelect: (key: string) => void;
}

/** 面板形态的快捷入口：标题 + 说明 + 图标，点击后执行动作或跳转。 */
export interface ShellUserPanelItem {
  key?: string;
  label: string;
  description?: string;
  icon?: string;
  to?: string;
  onSelect?: () => void;
  disabled?: boolean;
}

export interface ShellUserConfig {
  name: string;
  username?: string;
  email?: string;
  role: string;
  items: DropdownMenuItem[];
  /** `menu`（默认）为下拉菜单；`panel` 为账户面板。 */
  variant?: "menu" | "panel";
  /** 面板模式的快捷入口；未提供时面板只显示身份头与退出。 */
  panelItems?: ShellUserPanelItem[];
  /** 面板模式底部独立的退出项。 */
  logout?: ShellUserPanelItem;
  /** 面板模式底部品牌文案。 */
  footer?: string;
}

export interface ShellSearchConfig {
  groups: CommandPaletteGroup<CommandPaletteItem>[];
  placeholder?: string;
}

export type { TagTagLinkTarget, TagTagModule, TagTagNavSection };
