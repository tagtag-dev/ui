import { ref, watch } from "vue";
import { defineStore } from "pinia";
import { useTagTagConfig } from "./config";
import { readStorage, writeStorage } from "./storage";

/** 标签工具栏的单个标签。 */
export interface TagTab {
  /** 路由完整路径（唯一键）。 */
  path: string;
  title: string;
  icon?: string;
}

/** 标签所属外壳：门户与后台各自维护一份标签列表。 */
export type TagTabScope = "portal" | "admin";

/**
 * 各外壳的固定标签：不可关闭、始终存在，也是批量关闭后的回退落点。
 *
 * <p>路径与外壳默认首页一致，标题也取首页标题；首页标题变化后由 `add` 自愈。
 */
export const TAG_AFFIX: Record<TagTabScope, TagTab> = {
  portal: { path: "/portal", title: "工作台", icon: "i-lucide-layout-dashboard" },
  admin: { path: "/admin/dashboard", title: "数据看板", icon: "i-lucide-layout-dashboard" },
};

/** 历史版本的固定标签路径：加载时迁移到 `TAG_AFFIX` 的当前路径。 */
const LEGACY_AFFIX_PATH: Record<TagTabScope, string> = {
  portal: "/",
  admin: "/admin",
};

function normalizeTabs(value: unknown): TagTab[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (tab): tab is TagTab =>
      Boolean(tab) &&
      typeof (tab as TagTab).path === "string" &&
      typeof (tab as TagTab).title === "string",
  );
}

function storageKey(): string {
  return `${useTagTagConfig().storagePrefix}:tabs_v1`;
}

function visibilityKey(scope: TagTabScope): string {
  return `${useTagTagConfig().storagePrefix}:tabs_visible:${scope}`;
}

/** 旧版全局显隐键：仅作迁移回退，新版本按外壳分别持久化。 */
function legacyVisibilityKey(): string {
  return `${useTagTagConfig().storagePrefix}:tabs_visible`;
}

/** 迁移历史固定标签并按路径去重，避免旧会话残留重复标签。 */
function migrateAndDedupe(scope: TagTabScope, tabs: TagTab[]): TagTab[] {
  const affixPath = TAG_AFFIX[scope].path;
  const legacyPath = LEGACY_AFFIX_PATH[scope];
  return tabs
    .map((tab) => (tab.path === legacyPath ? { ...tab, path: affixPath } : tab))
    .filter((tab, index, list) => list.findIndex((item) => item.path === tab.path) === index);
}

function loadAll(): Record<TagTabScope, TagTab[]> {
  const empty: Record<TagTabScope, TagTab[]> = { portal: [], admin: [] };
  try {
    const raw = readStorage(storageKey());
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const map = parsed as Record<string, unknown>;
        empty.portal = normalizeTabs(map.portal);
        empty.admin = normalizeTabs(map.admin);
      }
    }
  } catch {
    // 存储损坏时按空白会话处理
  }
  for (const scope of ["portal", "admin"] as TagTabScope[]) {
    const affix = TAG_AFFIX[scope];
    empty[scope] = [
      { ...affix },
      ...migrateAndDedupe(scope, empty[scope]).filter((tab) => tab.path !== affix.path),
    ];
  }
  return empty;
}

function loadVisibility(): Record<TagTabScope, boolean> {
  let fallback = true;
  try {
    fallback = readStorage(legacyVisibilityKey()) !== "false";
  } catch {
    // 存储不可用时使用默认值
  }
  const result: Record<TagTabScope, boolean> = { portal: fallback, admin: fallback };
  for (const scope of ["portal", "admin"] as TagTabScope[]) {
    try {
      const raw = readStorage(visibilityKey(scope));
      if (raw !== null) result[scope] = raw !== "false";
    } catch {
      // 存储不可用时使用默认值
    }
  }
  return result;
}

interface TabsSnapshot {
  tabs: Record<TagTabScope, TagTab[]>;
  visibility: Record<TagTabScope, boolean>;
}

/**
 * 客户端 Store 创建瞬间的本地快照。
 *
 * <p>SSR 水合会用服务端状态覆盖内存状态，而服务端读不到 localStorage；
 * 快照保留水合前的会话标签，供 `restore()` 在挂载后补回，避免刷新丢标签。
 */
function createClientSnapshot(): TabsSnapshot | null {
  if (typeof window === "undefined") return null;
  return { tabs: loadAll(), visibility: loadVisibility() };
}

/**
 * 标签工具栏 Store —— 按外壳记录访问过的页面标签（会话级持久化），
 * 以及工具栏显隐偏好（本地持久化，默认开）。
 */
export const useTagTabsStore = defineStore("tagtag-tabs", () => {
  const snapshot = createClientSnapshot();

  const tabsByScope = ref<Record<TagTabScope, TagTab[]>>(loadAll());

  const barVisibleByScope = ref<Record<TagTabScope, boolean>>(loadVisibility());

  function tabsOf(scope: TagTabScope): TagTab[] {
    return tabsByScope.value[scope];
  }

  function barVisibleOf(scope: TagTabScope): boolean {
    return barVisibleByScope.value[scope];
  }

  function setBarVisible(scope: TagTabScope, value: boolean): void {
    barVisibleByScope.value[scope] = value;
  }

  watch(
    barVisibleByScope,
    (value) => {
      for (const scope of ["portal", "admin"] as TagTabScope[]) {
        try {
          writeStorage(visibilityKey(scope), String(value[scope]));
        } catch {
          // 存储不可用时静默降级
        }
      }
    },
    { deep: true },
  );

  watch(
    tabsByScope,
    (value) => {
      try {
        writeStorage(storageKey(), JSON.stringify(value));
      } catch {
        // 存储不可用时静默降级
      }
    },
    { deep: true },
  );

  /** 添加标签（按路径去重；已存在时刷新标题 / 图标）。 */
  function add(scope: TagTabScope, tab: TagTab): void {
    const tabs = tabsByScope.value[scope];
    const existing = tabs.find((item) => item.path === tab.path);
    if (existing) {
      if (existing.title !== tab.title) existing.title = tab.title;
      if (tab.icon && existing.icon !== tab.icon) existing.icon = tab.icon;
      return;
    }
    tabs.push({ ...tab });
  }

  function remove(scope: TagTabScope, path: string, currentPath: string): string | null {
    if (path === TAG_AFFIX[scope].path) return null;
    const tabs = tabsByScope.value[scope];
    const index = tabs.findIndex((tab) => tab.path === path);
    if (index < 0) return null;
    tabs.splice(index, 1);
    if (path !== currentPath) return null;
    return (tabs[index] ?? tabs[index - 1] ?? { path: TAG_AFFIX[scope].path }).path;
  }

  function closeOthers(scope: TagTabScope, path: string, currentPath: string): string | null {
    const affixPath = TAG_AFFIX[scope].path;
    const tabs = tabsByScope.value[scope];
    if (!tabs.find((tab) => tab.path === path)) return null;
    tabsByScope.value[scope] = tabs.filter((tab) => tab.path === affixPath || tab.path === path);
    return currentPath === path || currentPath === affixPath ? null : path;
  }

  function closeLeft(scope: TagTabScope, path: string, currentPath: string): string | null {
    const affixPath = TAG_AFFIX[scope].path;
    const tabs = tabsByScope.value[scope];
    const index = tabs.findIndex((tab) => tab.path === path);
    if (index < 0) return null;
    const activeRemoved = tabs.some(
      (tab, i) => i < index && tab.path !== affixPath && tab.path === currentPath,
    );
    tabsByScope.value[scope] = tabs.filter((tab, i) => i >= index || tab.path === affixPath);
    return activeRemoved ? path : null;
  }

  function closeRight(scope: TagTabScope, path: string, currentPath: string): string | null {
    const affixPath = TAG_AFFIX[scope].path;
    const tabs = tabsByScope.value[scope];
    const index = tabs.findIndex((tab) => tab.path === path);
    if (index < 0) return null;
    const activeRemoved = tabs.some(
      (tab, i) => i > index && tab.path !== affixPath && tab.path === currentPath,
    );
    tabsByScope.value[scope] = tabs.filter((tab, i) => i <= index || tab.path === affixPath);
    if (!activeRemoved) return null;
    return (tabsByScope.value[scope][index] ?? { path: affixPath }).path;
  }

  function closeAll(scope: TagTabScope): string {
    tabsByScope.value[scope] = tabsByScope.value[scope].filter(
      (tab) => tab.path === TAG_AFFIX[scope].path,
    );
    return TAG_AFFIX[scope].path;
  }

  function reorder(scope: TagTabScope, fromIndex: number, toIndex: number): void {
    const tabs = tabsByScope.value[scope];
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    if (fromIndex >= tabs.length || toIndex >= tabs.length) return;
    if (fromIndex === 0 || toIndex === 0) return;
    const [moved] = tabs.splice(fromIndex, 1);
    tabs.splice(toIndex, 0, moved);
  }

  /**
   * 水合后补回本地会话：合并快照里的标签与显隐偏好（按路径去重，固定标签置首）。
   *
   * <p>仅在客户端、应用挂载后调用一次；纯 SPA 场景无需调用。
   */
  function restore(): void {
    if (!snapshot) return;
    for (const scope of ["portal", "admin"] as TagTabScope[]) {
      const affix = TAG_AFFIX[scope];
      const merged = [
        { ...affix },
        ...tabsByScope.value[scope].filter((tab) => tab.path !== affix.path),
      ];
      for (const tab of snapshot.tabs[scope]) {
        if (merged.some((item) => item.path === tab.path)) continue;
        merged.push({ ...tab });
      }
      tabsByScope.value[scope] = merged;
      barVisibleByScope.value[scope] = snapshot.visibility[scope];
    }
  }

  function reset(): void {
    tabsByScope.value = {
      portal: [{ ...TAG_AFFIX.portal }],
      admin: [{ ...TAG_AFFIX.admin }],
    };
  }

  return {
    tabsByScope,
    tabsOf,
    barVisibleOf,
    setBarVisible,
    add,
    remove,
    closeOthers,
    closeLeft,
    closeRight,
    closeAll,
    reorder,
    restore,
    reset,
  };
});
