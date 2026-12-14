<script setup lang="ts">
/**
 * 管理后台外壳 —— 只提供后台侧的配置与数据，骨架全部由 AppShell 承担。
 *
 * <p>导航分组来自菜单树；面包屑走「目录 -> 当前页」；启动器每一页即一个应用。
 */
import { computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { CommandPaletteGroup, CommandPaletteItem, DropdownMenuItem } from "@tagtag/ui";
import {
  flattenNavItems,
  useAuthStore,
  useMenuStore,
  useTagTabsStore,
  useTagTagConfig,
  useThemeStore,
  type MenuNode,
  type TagTagModule,
} from "@tagtag/core";
import { AppShell } from "@tagtag/ui";
import ProjectLinksButton from "@/components/ProjectLinksButton.vue";

const auth = useAuthStore();
const menu = useMenuStore();
const tabs = useTagTabsStore();
const config = useTagTagConfig();
const theme = useThemeStore();
const route = useRoute();
const router = useRouter();

/** 侧栏分组：目录即分组标题，菜单即导航项。 */
const sections = computed(() => menu.adminSections);

/** 启动器应用清单：后台每一页即一个「应用」。 */
const adminApps = computed<TagTagModule[]>(() =>
  sections.value
    .flatMap((section) => flattenNavItems(section.items))
    .map((item) => ({
      key: item.to,
      label: item.label,
      icon: item.icon,
      description: item.description ?? "",
      entry: item.to,
    })),
);

function isActive(to: string): boolean {
  return route.path === to || route.path.startsWith(`${to}/`);
}

/** 当前命中的应用（最长前缀匹配）。 */
const activeApp = computed<TagTagModule | undefined>(() => {
  let best: TagTagModule | undefined;
  for (const app of adminApps.value) {
    if (route.path === app.entry || route.path.startsWith(`${app.entry}/`)) {
      if (!best || app.entry.length > best.entry.length) best = app;
    }
  }
  return best;
});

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

const pageTitle = computed(
  () => breadcrumb.value[breadcrumb.value.length - 1]?.label ?? "管理后台",
);

// 登记访问过的页面标签；页面标题变化时同步更新。
watch(
  () => route.path,
  () => {
    tabs.add("admin", {
      path: route.path,
      title: pageTitle.value,
      icon: activeApp.value?.icon,
    });
  },
  { immediate: true },
);

watch(
  () => pageTitle.value,
  (title) => {
    tabs.add("admin", { path: route.path, title, icon: activeApp.value?.icon });
  },
);

function selectApp(key: string): void {
  if (key !== route.path) void router.push(key);
}

async function handleLogout(): Promise<void> {
  await auth.logout();
  tabs.reset();
  await router.push({ name: "login" });
}

const userItems = computed<DropdownMenuItem[]>(() => [
  {
    label: auth.displayName,
    description: auth.user?.username ?? "",
    icon: "i-lucide-user-round",
    disabled: true,
  },
  {
    label: "前往工作台",
    icon: "i-lucide-layout-dashboard",
    onSelect: () => {
      void router.push("/portal");
    },
  },
  { label: "退出登录", icon: "i-lucide-log-out", onSelect: handleLogout },
]);

const searchGroups = computed<CommandPaletteGroup<CommandPaletteItem>[]>(() => [
  {
    id: "pages",
    label: "后台页面",
    items: sections.value.flatMap((section) =>
      flattenNavItems(section.items).map((item) => ({
        id: item.to,
        label: section.title ? `${section.title} · ${item.label}` : item.label,
        icon: item.icon,
        onSelect: () => {
          void router.push(item.to);
        },
      })),
    ),
  },
  {
    id: "actions",
    label: "操作",
    items: [
      {
        id: "portal",
        label: "前往工作台",
        icon: "i-lucide-layout-dashboard",
        onSelect: () => {
          void router.push("/portal");
        },
      },
      {
        id: "logout",
        label: "退出登录",
        icon: "i-lucide-log-out",
        onSelect: () => {
          void handleLogout();
        },
      },
    ],
  },
]);

const nav = computed(() => ({
  sections: sections.value,
  active: isActive,
  label: "后台导航",
}));

const launcher = computed(() => ({
  apps: adminApps.value,
  activeKey: activeApp.value?.key ?? "",
  switchTo: { label: "前往工作台", icon: "i-lucide-layout-dashboard", to: "/portal" },
  onSelect: selectApp,
}));

const user = computed(() => ({
  name: auth.displayName,
  username: auth.user?.username,
  email: auth.user?.email,
  role: auth.roleLabel,
  items: userItems.value,
  variant: "panel" as const,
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
    {
      key: "portal",
      label: "前往工作台",
      description: "回到门户处理待办",
      icon: "i-lucide-layout-dashboard",
      to: "/portal",
    },
    {
      key: "theme",
      label: theme.isDark ? "切换到浅色模式" : "切换到深色模式",
      description: "立即切换界面明暗",
      icon: theme.isDark ? "i-lucide-sun" : "i-lucide-moon",
      onSelect: () => theme.toggleMode(),
    },
  ],
  logout: {
    label: "退出登录",
    description: "安全退出系统",
    icon: "i-lucide-log-out",
    onSelect: () => {
      void handleLogout();
    },
  },
  footer: `${config.adminTitle} · ${config.adminSubtitle}`,
}));

const search = computed(() => ({
  groups: searchGroups.value,
  placeholder: "搜索后台页面...",
}));

const sidebar = computed(() => ({
  widthKey: "tagtag-admin-sidebar-width",
  collapsedKey: "tagtag-admin-sidebar-collapsed",
  defaultWidth: config.sidebar.admin.defaultWidth,
  minWidth: config.sidebar.admin.minWidth,
  maxWidth: config.sidebar.admin.maxWidth,
  position: "inline" as const,
}));

const brand = computed(() => ({
  to: "/admin/dashboard",
  title: config.adminTitle,
  subtitle: config.adminSubtitle,
}));

const crossLink = { label: "前往工作台", icon: "i-lucide-layout-dashboard", to: "/portal" };
</script>

<template>
  <AppShell
    scroll="contained"
    :brand="brand"
    :nav="nav"
    :sidebar="sidebar"
    tabs-scope="admin"
    :page-title="pageTitle"
    :mobile-subtitle="pageTitle"
    :launcher="launcher"
    :user="user"
    :search="search"
    :breadcrumb="breadcrumb"
    :cross-link="crossLink"
    :footer="config.footer"
    glow="always"
  >
    <template #header-actions>
      <ProjectLinksButton />
    </template>
  </AppShell>
</template>
