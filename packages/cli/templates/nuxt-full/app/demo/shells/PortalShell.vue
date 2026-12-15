<script setup lang="ts">
/**
 * 门户工作台布局 —— 公共装配由 `useShellLayout` 承担，这里只声明
 * 门户特有的两种版式（split / stack）与待办角标。
 */
import { computed, onMounted } from "vue";
import type { CommandPaletteItem, ShellUserPanelItem } from "@tagjs/ui";
import { AppShell, ShellUserMenu, useShellLayout } from "@tagjs/ui";
import type { TagTagNavItem, TagTagNavSection } from "@tagjs/core";
import { usePortalLayoutStore } from "../stores/portalLayout";
import { usePortalStore } from "../stores/portal";
import PortalLayoutSwitch from "../components/portal/PortalLayoutSwitch.vue";

const portal = usePortalStore();
const portalLayout = usePortalLayoutStore();

onMounted(() => void portal.ensureLoaded());

const isTopShell = computed(() => portalLayout.isTopShell);

const shell = useShellLayout({
  scope: "portal",
  variant: "portal",
  home: "/portal",
  sidebarPosition: "fixed",
  crossLink: { label: "前往管理后台", icon: "i-lucide-shield", to: "/admin/dashboard" },
  // 任务中心带待办角标
  decorateSections: (sections: TagTagNavSection[]) =>
    sections.map((section) => ({
      ...section,
      items: section.items.map((item) =>
        item.to === "/portal/tasks" && portal.summary.todo > 0
          ? { ...item, badge: portal.summary.todo }
          : item,
      ),
    })),
});
const { auth, config, router, theme } = shell;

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
    onSelect: () => shell.toggleTheme(),
  });
  return entries;
});

const user = computed(() => ({ ...shell.user.value, panelItems: panelItems.value }));

const search = computed(() => {
  const actions: CommandPaletteItem[] = [
    ...(shell.crossLink.value
      ? [
          {
            id: "admin",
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
  return shell.search("搜索页面、应用...", actions);
});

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
  shell.sections.value.flatMap((section) => {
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
  isTopShell.value ? { items: topNavItems.value, active: shell.isActive } : undefined,
);
</script>

<template>
  <AppShell
    scroll="document"
    :brand="shell.brand.value"
    :nav="shell.nav.value"
    :sidebar="shell.sidebar.value"
    :show-sidebar="!isTopShell"
    tabs-scope="portal"
    :page-title="shell.pageTitle.value"
    :launcher="shell.launcher.value"
    :user="user"
    :search="search"
    :top-nav="topNav"
    :cross-link="isTopShell ? shell.crossLink.value : undefined"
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

    <template v-if="$slots.default" #default>
      <slot />
    </template>

    <template #header-user>
      <ShellUserMenu v-bind="user" compact side="bottom" />
    </template>
  </AppShell>
</template>
