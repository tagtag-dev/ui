import type { MenuItem, MenuType } from "../data/admin";

export interface NavLink {
  label: string;
  to: string;
  icon: string;
}

export type NavEntry =
  | { kind: "link"; key: string; item: NavLink }
  | { kind: "group"; key: string; label: string; items: NavLink[] };

export interface MenuDraftValues {
  name: string;
  path: string;
  type: MenuType;
  permission: string;
  parentId: string;
  order: number;
}

export type MenuValidationResult =
  | { ok: true; value: Omit<MenuItem, "id" | "enabled"> }
  | { ok: false; message: string };

/** 已知路由的默认图标；未配置的新路由回退到通用文档图标（图标字符串会被构建期扫描打包）。 */
const MENU_PATH_ICONS: Record<string, string> = {
  "/": "i-lucide-layout-dashboard",
  "/users": "i-lucide-users",
  "/departments": "i-lucide-network",
  "/menus": "i-lucide-menu",
  "/settings": "i-lucide-settings",
};

export function normalizeMenuPath(path: string): string {
  const trimmed = path.trim();
  if (trimmed.length > 1 && trimmed.endsWith("/")) return trimmed.replace(/\/+$/u, "");
  return trimmed;
}

/** 节点自身及全部下级 id；遍历时记录已访问集合，异常环数据也不会死循环。 */
export function menuDescendants(items: MenuItem[], id: string): Set<string> {
  const result = new Set<string>([id]);
  const queue = [id];
  while (queue.length) {
    const current = queue.shift()!;
    for (const item of items) {
      if (item.parentId === current && !result.has(item.id)) {
        result.add(item.id);
        queue.push(item.id);
      }
    }
  }
  return result;
}

function sortByOrder(list: MenuItem[]): MenuItem[] {
  return [...list].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

function iconOf(path: string): string {
  return MENU_PATH_ICONS[path] ?? "i-lucide-file-text";
}

/**
 * 由菜单数据计算侧边栏：只展示启用、有权限且已注册路由的菜单节点，目录渲染为分组标题。
 *
 * 按钮权限点不进入侧栏；停用某个目录时其子树一并隐藏，不会冒泡成顶级菜单。
 */
export function buildMenuNavigation(
  items: MenuItem[],
  canAccess: (permission: string) => boolean,
  isRouteAvailable: (path: string) => boolean,
): NavEntry[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const allowedCache = new Map<string, boolean>();

  const isChainAllowed = (item: MenuItem, seen = new Set<string>()): boolean => {
    const cached = allowedCache.get(item.id);
    if (cached !== undefined && !seen.size) return cached;
    if (seen.has(item.id)) return false;
    if (
      !item.enabled ||
      item.type === "button" ||
      (item.permission && !canAccess(item.permission))
    ) {
      return false;
    }
    const parent = item.parentId ? byId.get(item.parentId) : undefined;
    const ok = parent ? isChainAllowed(parent, new Set([...seen, item.id])) : true;
    allowedCache.set(item.id, ok);
    return ok;
  };

  const childrenOf = (parentId: string): MenuItem[] =>
    sortByOrder(items.filter((item) => item.parentId === parentId && isChainAllowed(item)));

  const roots = sortByOrder(
    items.filter((item) => {
      if (!item.parentId || !byId.has(item.parentId)) return isChainAllowed(item);
      return false;
    }),
  );

  const visitedPaths = new Set<string>();
  const toLink = (item: MenuItem): NavLink | null => {
    if (item.type !== "menu" || !item.path) return null;
    const path = normalizeMenuPath(item.path);
    if (!isRouteAvailable(path) || visitedPaths.has(path)) return null;
    visitedPaths.add(path);
    return { label: item.name, to: path, icon: iconOf(path) };
  };

  const collectLinks = (node: MenuItem, visiting: Set<string>): NavLink[] => {
    if (visiting.has(node.id)) return [];
    const nextVisiting = new Set([...visiting, node.id]);
    const links: NavLink[] = [];
    const selfLink = toLink(node);
    if (selfLink) links.push(selfLink);
    for (const child of childrenOf(node.id)) {
      links.push(...collectLinks(child, nextVisiting));
    }
    return links;
  };

  const entries: NavEntry[] = [];
  for (const root of roots) {
    if (root.type === "menu") {
      const link = toLink(root);
      if (link) entries.push({ kind: "link", key: root.id, item: link });
      // 兼容历史数据里菜单下再挂菜单的情况：子页面追加为同级链接。
      const extra = childrenOf(root.id).flatMap((child) => collectLinks(child, new Set([root.id])));
      for (const item of extra) {
        entries.push({ kind: "link", key: `${root.id}-${item.to}`, item });
      }
    } else if (root.type === "directory") {
      const itemsInGroup = childrenOf(root.id).flatMap((child) =>
        collectLinks(child, new Set([root.id])),
      );
      if (itemsInGroup.length) {
        entries.push({ kind: "group", key: root.id, label: root.name, items: itemsInGroup });
      }
    }
  }
  return entries;
}

export function flattenNavLinks(entries: NavEntry[]): NavLink[] {
  return entries.flatMap((entry) => (entry.kind === "link" ? [entry.item] : entry.items));
}

/** 菜单新增 / 编辑的集中校验：上级类型、树成环、路由存在性与路径唯一性。 */
export function validateMenuDraft(options: {
  items: MenuItem[];
  editingId: string | null;
  draft: MenuDraftValues;
  registeredPaths: ReadonlySet<string>;
}): MenuValidationResult {
  const { items, editingId, draft, registeredPaths } = options;
  const name = draft.name.trim();
  const rawPath = draft.path.trim();
  const path =
    draft.type === "menu" ? normalizeMenuPath(rawPath) : draft.type === "button" ? "" : rawPath;
  const permission = draft.permission.trim();

  if (!name) return { ok: false, message: "请填写菜单名称" };

  if (draft.type === "menu") {
    if (!path.startsWith("/")) return { ok: false, message: "菜单路径需以 / 开头" };
    if (!registeredPaths.has(path)) {
      return { ok: false, message: `路径 ${path} 尚未在路由表中注册，请先添加页面路由` };
    }
    const duplicated = items.some(
      (item) =>
        item.id !== editingId && item.type === "menu" && normalizeMenuPath(item.path) === path,
    );
    if (duplicated) return { ok: false, message: "菜单路径已被其他菜单使用" };
  }

  if (draft.parentId) {
    if (editingId && menuDescendants(items, editingId).has(draft.parentId)) {
      return { ok: false, message: "不能把菜单挂到自己的下级" };
    }
    const parent = items.find((item) => item.id === draft.parentId);
    if (!parent) return { ok: false, message: "上级菜单不存在，请重新选择" };
    if (draft.type === "button" && parent.type !== "menu") {
      return { ok: false, message: "按钮只能挂在具体页面菜单下" };
    }
    if (draft.type !== "button" && parent.type !== "directory") {
      return { ok: false, message: "只有目录类型可以作为目录或页面的上级" };
    }
  } else if (draft.type === "button") {
    return { ok: false, message: "按钮类型请选择所属页面菜单作为上级" };
  }

  return {
    ok: true,
    value: {
      name,
      path,
      type: draft.type,
      permission,
      parentId: draft.parentId,
      order: Math.max(1, Math.round(Number(draft.order) || 1)),
    },
  };
}
