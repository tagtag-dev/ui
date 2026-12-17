/**
 * 外壳布局装配（门户 / 后台共用）：把原先散落在各布局里的
 * 导航分组、激活判定、启动器、标签登记、用户菜单、搜索分组、侧栏存储键
 * 收敛成一份可复用的组合式函数。
 *
 * <p>布局文件只保留产品差异：品牌文案由 `variant` 决定，面板快捷入口与
 * 顶部导航形态由布局自行补充；侧栏宽高键统一为
 * `${storagePrefix}:shell:${scope}:sidebar-*`，并自动迁移历史键。
 */
import { computed, watch, type ComputedRef } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { CommandPaletteGroup, CommandPaletteItem, DropdownMenuItem } from "@nuxt/ui";
import {
  flattenNavItems,
  readStorage,
  storageKey,
  useAuthStore,
  useMenuStore,
  usePageTitleOverride,
  useTagTabsStore,
  useTagTag,
  useThemeStore,
  writeStorage,
  type TagTagLinkTarget,
  type TagTagModule,
  type TagTagNavItem,
  type TagTagNavSection,
  type TagTabScope,
} from "@tagjs/core";
import type { ShellBrand, ShellNav } from "../components/shell/shell-types";
import { uiConfig } from "../config";
import type {
  LauncherConfig,
  ShellSearchConfig,
  ShellSidebarConfig,
  ShellUserConfig,
} from "../types";

export type ShellCrossLink = TagTagLinkTarget;

export interface UseShellLayoutOptions {
  scope: TagTabScope;
  /** 外壳首页路径：品牌点击落点与标题兜底。 */
  home: string;
  /** 文案来源：后台用 adminTitle / adminSubtitle，门户用 portalTitle / portalSubtitle。 */
  variant: "admin" | "portal";
  /** 侧栏定位：后台 inline 参与 flex 行，门户 fixed 固定定位。 */
  sidebarPosition?: "inline" | "fixed";
  /** 跨壳入口：后台恒显示；门户仅 `canAccessAdmin` 时显示。 */
  crossLink?: ShellCrossLink;
  /** 在导航分组上追加装饰（如门户待办角标）。 */
  decorateSections?: (sections: TagTagNavSection[]) => TagTagNavSection[];
}

export interface ShellLayout {
  config: ReturnType<typeof useTagTag>["config"];
  theme: ReturnType<typeof useThemeStore>;
  auth: ReturnType<typeof useAuthStore>;
  menu: ReturnType<typeof useMenuStore>;
  route: ReturnType<typeof useRoute>;
  router: ReturnType<typeof useRouter>;
  /** 导航分组（经 decorateSections 装饰）。 */
  sections: ComputedRef<TagTagNavSection[]>;
  /** 拍平后的叶子导航项。 */
  flatItems: ComputedRef<TagTagNavItem[]>;
  isActive: (to: string) => boolean;
  activeItem: ComputedRef<TagTagNavItem | undefined>;
  activeApp: ComputedRef<TagTagModule | undefined>;
  /** 当前页面标题（标题覆盖 → 菜单标题 → 路由 meta.title → 激活导航项）。 */
  pageTitle: ComputedRef<string>;
  brand: ComputedRef<ShellBrand>;
  nav: ComputedRef<ShellNav>;
  sidebar: ComputedRef<ShellSidebarConfig>;
  launcher: ComputedRef<LauncherConfig>;
  /** 跨壳入口（门户未授权时为空）。 */
  crossLink: ComputedRef<ShellCrossLink | undefined>;
  /** 启动器应用清单。 */
  launcherApps: ComputedRef<TagTagModule[]>;
  /** 用户菜单基础数据：身份、跨壳项与退出；布局补 panelItems 即可。 */
  user: ComputedRef<ShellUserConfig>;
  /** 生成搜索分组（页面 + 自定义操作）。 */
  buildSearchGroups: (actions?: CommandPaletteItem[]) => CommandPaletteGroup<CommandPaletteItem>[];
  search: (placeholder: string, actions?: CommandPaletteItem[]) => ShellSearchConfig;
  handleLogout: () => Promise<void>;
  toggleTheme: () => void;
}

function migrateStorageKey(legacyKey: string, nextKey: string): void {
  if (readStorage(nextKey) !== null) return;
  const legacy = readStorage(legacyKey);
  if (legacy !== null) writeStorage(nextKey, legacy);
}

export function useShellLayout(options: UseShellLayoutOptions): ShellLayout {
  const ctx = useTagTag();
  const config = ctx.config;
  const theme = useThemeStore();
  const auth = useAuthStore();
  const menu = useMenuStore();
  const tabs = useTagTabsStore();
  const route = useRoute();
  const router = useRouter();
  const titleOverride = usePageTitleOverride();

  const isPortal = options.scope === "portal";

  /* ── 导航 ── */
  const baseSections = computed<TagTagNavSection[]>(() =>
    isPortal ? menu.portalSections : menu.adminSections,
  );
  const sections = computed<TagTagNavSection[]>(() =>
    options.decorateSections ? options.decorateSections(baseSections.value) : baseSections.value,
  );
  const flatItems = computed<TagTagNavItem[]>(() =>
    sections.value.flatMap((section) => flattenNavItems(section.items)),
  );

  /** 作为其它导航项父路径的路径：这类路径只做精确匹配（如 /portal）。 */
  const parentPaths = computed(() => {
    const set = new Set<string>();
    for (const item of flatItems.value) {
      const segments = item.to.split("/").filter(Boolean);
      for (let i = 1; i < segments.length; i += 1) set.add(`/${segments.slice(0, i).join("/")}`);
    }
    return set;
  });

  function isActive(to: string): boolean {
    if (!to) return false;
    if (route.path === to) return true;
    if (parentPaths.value.has(to)) return false;
    return route.path.startsWith(`${to}/`);
  }

  const activeItem = computed<TagTagNavItem | undefined>(() => {
    let best: TagTagNavItem | undefined;
    for (const item of flatItems.value) {
      if (!isActive(item.to)) continue;
      if (!best || item.to.length > best.to.length) best = item;
    }
    return best;
  });

  /* ── 标题与标签 ── */
  const pageTitle = computed<string>(() => {
    const override = titleOverride.value;
    if (override && override.path === route.path) return override.title;
    const menuTitle = menu.findByPath(route.path)?.title;
    if (menuTitle) return menuTitle;
    if (typeof route.meta.title === "string" && route.meta.title) return route.meta.title;
    return activeItem.value?.label ?? (isPortal ? config.portalTitle : config.adminTitle);
  });

  watch(
    () => route.path,
    () => {
      if (route.meta.public || route.meta.hideTab) return;
      tabs.add(options.scope, {
        path: route.path,
        title: pageTitle.value,
        icon: activeItem.value?.icon,
      });
    },
    { immediate: true },
  );

  // 页面标题异步就绪（菜单、配置稍后加载）时同步已有标签，避免标题停留在兜底值。
  watch(
    () => pageTitle.value,
    (title) => {
      if (route.meta.public || route.meta.hideTab) return;
      tabs.add(options.scope, { path: route.path, title, icon: activeItem.value?.icon });
    },
  );

  /* ── 启动器与跨壳入口 ── */
  const launcherApps = computed<TagTagModule[]>(() =>
    flatItems.value.map((item) => ({
      key: item.to,
      label: item.label,
      icon: item.icon,
      description: item.description ?? "",
      entry: item.to,
    })),
  );

  const activeApp = computed<TagTagModule | undefined>(() => {
    let best: TagTagModule | undefined;
    for (const app of launcherApps.value) {
      if (!isActive(app.entry)) continue;
      if (!best || app.entry.length > best.entry.length) best = app;
    }
    return best;
  });

  const crossLink = computed<ShellCrossLink | undefined>(() => {
    if (!options.crossLink) return undefined;
    if (isPortal && !auth.canAccessAdmin) return undefined;
    return options.crossLink;
  });

  function selectApp(key: string): void {
    if (key !== route.path) void router.push(key);
  }

  const launcher = computed<LauncherConfig>(() => ({
    apps: launcherApps.value,
    activeKey: activeApp.value?.key ?? "",
    switchTo: crossLink.value,
    onSelect: selectApp,
  }));

  const nav = computed<ShellNav>(() => ({
    sections: sections.value,
    active: isActive,
    label: isPortal ? uiConfig.shell.portalNav : uiConfig.shell.adminNav,
  }));

  /* ── 品牌与侧栏 ── */
  const brand = computed<ShellBrand>(() => ({
    to: options.home,
    title: isPortal ? config.portalTitle : config.adminTitle,
    subtitle: isPortal ? config.portalSubtitle : config.adminSubtitle,
  }));

  const sidebarKeys = computed(() => {
    const prefix = config.storagePrefix;
    const legacyPrefix = isPortal ? `${prefix}-portal` : "tagtag-admin";
    return {
      width: storageKey(prefix, "shell", options.scope, "sidebar-width"),
      collapsed: storageKey(prefix, "shell", options.scope, "sidebar-collapsed"),
      legacyWidth: `${legacyPrefix}-sidebar-width`,
      legacyCollapsed: `${legacyPrefix}-sidebar-collapsed`,
    };
  });

  // 历史键一次性迁移到统一命名空间，避免改前缀后设置丢失。
  watch(
    sidebarKeys,
    (keys) => {
      migrateStorageKey(keys.legacyWidth, keys.width);
      migrateStorageKey(keys.legacyCollapsed, keys.collapsed);
    },
    { immediate: true },
  );

  const sidebar = computed<ShellSidebarConfig>(() => {
    const cfg = isPortal ? config.sidebar.portal : config.sidebar.admin;
    const keys = sidebarKeys.value;
    return {
      widthKey: keys.width,
      collapsedKey: keys.collapsed,
      defaultWidth: cfg.defaultWidth,
      minWidth: cfg.minWidth,
      maxWidth: cfg.maxWidth,
      position: options.sidebarPosition ?? (isPortal ? "fixed" : "inline"),
    };
  });

  /* ── 用户与搜索 ── */
  async function handleLogout(): Promise<void> {
    await auth.logout();
    tabs.reset();
    await router.push({ name: "login" });
  }

  function toggleTheme(): void {
    theme.toggleMode();
  }

  const user = computed<ShellUserConfig>(() => ({
    name: auth.displayName,
    username: auth.user?.username,
    email: auth.user?.email,
    role: auth.roleLabel,
    variant: "panel",
    items: [
      {
        label: auth.displayName,
        description: auth.user?.username ?? "",
        icon: "i-lucide-user-round",
        disabled: true,
      },
      ...(crossLink.value
        ? [
            {
              label: crossLink.value.label,
              icon: crossLink.value.icon ?? "i-lucide-arrow-right-left",
              onSelect: () => {
                void router.push(crossLink.value!.to);
              },
            },
          ]
        : []),
      {
        label: uiConfig.shell.logout,
        icon: "i-lucide-log-out",
        onSelect: () => {
          void handleLogout();
        },
      },
    ] satisfies DropdownMenuItem[],
    logout: {
      label: uiConfig.shell.logout,
      description: uiConfig.shell.logoutDescription,
      icon: "i-lucide-log-out",
      onSelect: () => {
        void handleLogout();
      },
    },
    footer: `${brand.value.title} · ${brand.value.subtitle}`,
  }));

  function buildSearchGroups(
    actions: CommandPaletteItem[] = [],
  ): CommandPaletteGroup<CommandPaletteItem>[] {
    const groups: CommandPaletteGroup<CommandPaletteItem>[] = [
      {
        id: "pages",
        label: isPortal ? uiConfig.shell.portalPages : uiConfig.shell.adminPages,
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
    ];
    if (actions.length)
      groups.push({ id: "actions", label: uiConfig.shell.actions, items: actions });
    return groups;
  }

  function search(placeholder: string, actions: CommandPaletteItem[] = []): ShellSearchConfig {
    return { groups: buildSearchGroups(actions), placeholder };
  }

  return {
    config,
    theme,
    auth,
    menu,
    route,
    router,
    sections,
    flatItems,
    isActive,
    activeItem,
    activeApp,
    pageTitle,
    brand,
    nav,
    sidebar,
    launcher,
    crossLink,
    launcherApps,
    user,
    buildSearchGroups,
    search,
    handleLogout,
    toggleTheme,
  };
}
