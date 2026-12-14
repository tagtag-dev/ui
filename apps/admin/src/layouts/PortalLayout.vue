<script setup lang="ts">
/**
 * 门户工作台布局 —— 只提供门户侧配置，骨架由 AppShell 承担。
 *
 * <p>支持两种版式：split（左侧栏控制台）与 stack（顶部导航门户），
 * 版式偏好由 PortalLayoutSwitch 写入 store，外壳与首页内容同步切换。
 */
import { computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { CommandPaletteGroup, CommandPaletteItem, DropdownMenuItem } from "@tagtag/ui";
import {
  flattenNavItems,
  useAuthStore,
  useMenuStore,
  useTagTabsStore,
  useTagTagConfig,
  useThemeStore,
  type TagTagModule,
  type TagTagNavItem,
} from "@tagtag/core";
import { AppShell, ShellUserMenu } from "@tagtag/ui";
import type { ShellUserPanelItem } from "@tagtag/ui";
import { usePortalLayoutStore } from "@/stores/portalLayout";
import { usePortalStore } from "@/stores/portal";
import PortalLayoutSwitch from "@/components/portal/PortalLayoutSwitch.vue";

const auth = useAuthStore();
const menu = useMenuStore();
const tabs = useTagTabsStore();
const portal = usePortalStore();
const portalLayout = usePortalLayoutStore();
const config = useTagTagConfig();
const theme = useThemeStore();
const route = useRoute();
const router = useRouter();

onMounted(() => void portal.ensureLoaded());

const isTopShell = computed(() => portalLayout.isTopShell);

/** 侧栏分组：任务中心带待办角标。 */
const sections = computed(() =>
  menu.portalSections.map((section) => ({
    ...section,
    items: section.items.map((item) =>
      item.to === "/portal/tasks" && portal.summary.todo > 0
        ? { ...item, badge: portal.summary.todo }
        : item,
    ),
  })),
);

const flatItems = computed(() =>
  sections.value.flatMap((section) => flattenNavItems(section.items)),
);

function isActive(to: string): boolean {
  if (to === "/portal") return route.path === "/portal";
  return route.path === to || route.path.startsWith(`${to}/`);
}

const activeItem = computed(() => {
  let best: (typeof flatItems.value)[number] | undefined;
  for (const item of flatItems.value) {
    if (!isActive(item.to)) continue;
    if (!best || item.to.length > best.to.length) best = item;
  }
  return best;
});

const pageTitle = computed(() => {
  const node = menu.findByPath(route.path);
  if (node?.title) return node.title;
  if (typeof route.meta.title === "string" && route.meta.title) return route.meta.title;
  return activeItem.value?.label ?? "工作台";
});

watch(
  () => route.path,
  () => {
    if (route.meta.public || route.meta.hideTab) return;
    tabs.add("portal", {
      path: route.path,
      title: pageTitle.value,
      icon: activeItem.value?.icon,
    });
  },
  { immediate: true },
);

// 页面标题异步就绪（菜单、配置稍后加载）时同步已有标签，避免标题长期停留在兜底值。
watch(
  () => pageTitle.value,
  (title) => {
    if (route.meta.public || route.meta.hideTab) return;
    tabs.add("portal", { path: route.path, title, icon: activeItem.value?.icon });
  },
);

const launcherApps = computed<TagTagModule[]>(() =>
  flatItems.value.map((item) => ({
    key: item.to,
    label: item.label,
    icon: item.icon,
    description: item.description ?? "",
    entry: item.to,
  })),
);

const activeApp = computed(() => {
  let best: TagTagModule | undefined;
  for (const app of launcherApps.value) {
    if (isActive(app.entry)) {
      if (!best || app.entry.length > best.entry.length) best = app;
    }
  }
  return best;
});

function selectApp(key: string): void {
  if (key !== route.path) void router.push(key);
}

const adminSwitch = computed(() =>
  auth.canAccessAdmin
    ? { label: "前往管理后台", icon: "i-lucide-shield", to: "/admin/dashboard" }
    : undefined,
);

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
  ...(auth.canAccessAdmin
    ? [
        {
          label: "前往管理后台",
          icon: "i-lucide-shield",
          onSelect: () => {
            void router.push("/admin/dashboard");
          },
        },
      ]
    : []),
  { label: "退出登录", icon: "i-lucide-log-out", onSelect: handleLogout },
]);

const searchGroups = computed<CommandPaletteGroup<CommandPaletteItem>[]>(() => [
  {
    id: "pages",
    label: "门户页面",
    items: flatItems.value.map((item) => ({
      id: item.to,
      label: item.label,
      icon: item.icon,
      onSelect: () => {
        void router.push(item.to);
      },
    })),
  },
  {
    id: "actions",
    label: "操作",
    items: [
      ...(auth.canAccessAdmin
        ? [
            {
              id: "admin",
              label: "前往管理后台",
              icon: "i-lucide-shield",
              onSelect: () => {
                void router.push("/admin/dashboard");
              },
            },
          ]
        : []),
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

function isTopNavActive(to: string): boolean {
  return isActive(to);
}

const nav = computed(() => ({
  sections: sections.value,
  active: isActive,
  label: "门户导航",
}));

const launcher = computed(() => ({
  apps: launcherApps.value,
  activeKey: activeApp.value?.key ?? "",
  switchTo: adminSwitch.value,
  onSelect: selectApp,
}));

const panelItems = computed<ShellUserPanelItem[]>(() => {
  const entries: ShellUserPanelItem[] = auth.canAccessAdmin
    ? [
        {
          key: "profile",
          label: "个人资料",
          description: "查看和编辑个人信息",
          icon: "i-lucide-user-round",
          to: "/admin/profile",
        },
        {
          key: "admin",
          label: "管理后台",
          description: "进入管理控制台",
          icon: "i-lucide-shield",
          to: "/admin/dashboard",
        },
      ]
    : [
        {
          key: "home",
          label: "工作台首页",
          description: "返回门户首页",
          icon: "i-lucide-layout-dashboard",
          to: "/portal",
        },
        {
          key: "apps",
          label: "应用中心",
          description: "浏览全部应用",
          icon: "i-lucide-blocks",
          to: "/portal/apps",
        },
      ];
  entries.push({
    key: "theme",
    label: theme.isDark ? "切换到浅色模式" : "切换到深色模式",
    description: "立即切换界面明暗",
    icon: theme.isDark ? "i-lucide-sun" : "i-lucide-moon",
    onSelect: () => theme.toggleMode(),
  });
  return entries;
});

const user = computed(() => ({
  name: auth.displayName,
  username: auth.user?.username,
  email: auth.user?.email,
  role: auth.roleLabel,
  items: userItems.value,
  variant: "panel" as const,
  panelItems: panelItems.value,
  logout: {
    label: "退出登录",
    description: "安全退出系统",
    icon: "i-lucide-log-out",
    onSelect: () => {
      void handleLogout();
    },
  },
  footer: `${config.portalTitle} · ${config.portalSubtitle}`,
}));

const search = computed(() => ({
  groups: searchGroups.value,
  placeholder: "搜索页面、应用...",
}));

const sidebar = computed(() => ({
  widthKey: `${config.storagePrefix}-portal-sidebar-width`,
  collapsedKey: `${config.storagePrefix}-portal-sidebar-collapsed`,
  defaultWidth: config.sidebar.portal.defaultWidth,
  minWidth: config.sidebar.portal.minWidth,
  maxWidth: config.sidebar.portal.maxWidth,
  position: "fixed" as const,
}));

function toTopNavItem(item: TagTagNavItem): TagTagNavItem {
  return {
    ...item,
    to: item.children?.length ? "" : item.to,
    children: item.children?.map(toTopNavItem),
  };
}

/**
 * 顶栏节点：只含一个叶子的分组直接平铺为链接，其余分组折叠为可展开菜单，
 * 目录嵌套原样保留，形成多级下拉。
 */
const topNavItems = computed<TagTagNavItem[]>(() =>
  sections.value.flatMap((section) => {
    const items = section.items.map(toTopNavItem);
    if (!section.title) return items;
    if (items.length === 1 && !items[0].children?.length) {
      return [{ ...items[0], label: section.title }];
    }
    return [
      {
        label: section.title,
        to: "",
        icon: items[0]?.icon ?? "i-lucide-layers",
        children: items,
      },
    ];
  }),
);

const topNav = computed(() =>
  isTopShell.value ? { items: topNavItems.value, active: isTopNavActive } : undefined,
);

const brand = computed(() => ({
  to: "/portal",
  title: config.portalTitle,
  subtitle: config.portalSubtitle,
}));
</script>

<template>
  <AppShell
    scroll="document"
    :brand="brand"
    :nav="nav"
    :sidebar="sidebar"
    :show-sidebar="!isTopShell"
    tabs-scope="portal"
    :page-title="pageTitle"
    :launcher="launcher"
    :user="user"
    :search="search"
    :top-nav="topNav"
    :cross-link="isTopShell ? adminSwitch : undefined"
    :footer="config.footer"
    glow="unless-flush"
    :content-max-width="isTopShell"
  >
    <template #drawer-extras>
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-medium text-muted">页面布局</span>
        <PortalLayoutSwitch
          :model-value="portalLayout.mode"
          @update:model-value="portalLayout.setMode"
        />
      </div>
    </template>

    <template #header-actions>
      <PortalLayoutSwitch
        :model-value="portalLayout.mode"
        class="ms-0.5"
        @update:model-value="portalLayout.setMode"
      />
    </template>

    <template #header-user>
      <ShellUserMenu v-bind="user" compact side="bottom" />
    </template>
  </AppShell>
</template>
