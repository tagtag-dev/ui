<script setup lang="ts">
/**
 * 管理后台外壳 —— 公共装配由 `useShellLayout` 承担，这里只声明
 * 后台特有的面包屑、面板快捷入口与页签。
 */
import { computed } from "vue";
import type { CommandPaletteItem } from "@tagjs/ui";
import type { MenuNode } from "@tagjs/core";
import { AppShell, useShellLayout } from "@tagjs/ui";
import ProjectLinksButton from "../components/ProjectLinksButton.vue";

const shell = useShellLayout({
  scope: "admin",
  variant: "admin",
  home: "/admin/dashboard",
  sidebarPosition: "inline",
  crossLink: { label: "前往工作台", icon: "i-lucide-layout-dashboard", to: "/portal" },
});
const { config, menu, route, router, theme } = shell;

function findTrail(nodes: MenuNode[], path: string): MenuNode[] | undefined {
  for (const node of nodes) {
    if (node.path === path) return [node];
    const hit = node.children ? findTrail(node.children, path) : undefined;
    if (hit) return [node, ...hit];
  }
  return undefined;
}

/** 面包屑：任意层级目录 -> 当前页；找不到时退回路由标题。 */
const breadcrumb = computed<{ label: string; to: string }[]>(() => {
  const trail = findTrail(menu.adminTree, route.path);
  if (trail?.length) return trail.map((node) => ({ label: node.title, to: "" }));
  if (typeof route.meta.title === "string") return [{ label: route.meta.title, to: "" }];
  return [{ label: "管理后台", to: "" }];
});

const user = computed(() => ({
  ...shell.user.value,
  panelItems: [
    {
      key: "profile",
      label: "个人资料",
      description: "查看和编辑个人信息",
      icon: "i-lucide-user-round",
      to: "/admin/profile",
    },
    {
      key: "settings",
      label: "系统设置",
      description: "配置系统偏好",
      icon: "i-lucide-settings-2",
      to: "/admin/settings",
    },
    ...(shell.crossLink.value
      ? [
          {
            key: "portal",
            label: shell.crossLink.value.label,
            description: "回到门户处理待办",
            icon: shell.crossLink.value.icon,
            to: shell.crossLink.value.to,
          },
        ]
      : []),
    {
      key: "theme",
      label: theme.isDark ? "切换到浅色模式" : "切换到深色模式",
      description: "立即切换界面明暗",
      icon: theme.isDark ? "i-lucide-sun" : "i-lucide-moon",
      onSelect: () => shell.toggleTheme(),
    },
  ],
}));

const search = computed(() => {
  const actions: CommandPaletteItem[] = [
    ...(shell.crossLink.value
      ? [
          {
            id: "portal",
            label: shell.crossLink.value.label,
            icon: shell.crossLink.value.icon,
            onSelect: () => {
              void router.push(shell.crossLink.value!.to);
            },
          },
        ]
      : []),
    {
      id: "logout",
      label: "退出登录",
      icon: "i-lucide-log-out",
      onSelect: () => {
        void shell.handleLogout();
      },
    },
  ];
  return shell.search("搜索后台页面...", actions);
});
</script>

<template>
  <AppShell
    scroll="contained"
    :brand="shell.brand.value"
    :nav="shell.nav.value"
    :sidebar="shell.sidebar.value"
    tabs-scope="admin"
    :page-title="shell.pageTitle.value"
    :mobile-subtitle="shell.pageTitle.value"
    :launcher="shell.launcher.value"
    :user="user"
    :search="search"
    :breadcrumb="breadcrumb"
    :cross-link="shell.crossLink.value"
    :footer="config.footer"
    glow="always"
  >
    <template v-if="$slots.default" #default>
      <slot />
    </template>
    <template #header-actions>
      <ProjectLinksButton />
    </template>
  </AppShell>
</template>
