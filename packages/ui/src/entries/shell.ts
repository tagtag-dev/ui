/** 外壳与导航框架：AppShell、启动器、侧栏、标签栏、用户菜单等。 */
// 此文件由 scripts/gen-entries.mjs 根据 components-manifest.ts 生成，请勿手改。
export { default as AppShell } from "../components/AppShell.vue";
export { default as AppLauncher } from "../components/AppLauncher.vue";
export { default as BrandMark } from "../components/BrandMark.vue";
export { default as BrandTile } from "../components/BrandTile.vue";
export { default as NotificationBell } from "../components/NotificationBell.vue";
export { default as ShellNavList } from "../components/ShellNavList.vue";
export { default as ShellSearchPanel } from "../components/ShellSearchPanel.vue";
export { default as CommandPalette } from "../components/CommandPalette.vue";
export { default as ShellUserMenu } from "../components/ShellUserMenu.vue";
export { default as TabsBar } from "../components/TabsBar.vue";
export { default as ThemeSettingsButton } from "../components/ThemeSettingsButton.vue";
export { default as UserAvatar } from "../components/UserAvatar.vue";

export type { CommandPaletteGroup, CommandPaletteItem } from "@nuxt/ui";
export type {
  ShellNavSection,
  ShellSidebarConfig,
  ShellSearchConfig,
  LauncherConfig,
  ShellUserConfig,
} from "../types";
