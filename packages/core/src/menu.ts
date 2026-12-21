import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { useTagTag } from "./runtime";
import type { TagTagNavItem, TagTagNavSection } from "./types";

export type MenuNodeType = "DIRECTORY" | "MENU";

/** 后端菜单树节点（与 TAGTAG BPM 保持一致的最小结构）。 */
export interface MenuNode {
  id: string;
  type: MenuNodeType;
  title: string;
  icon?: string | null;
  path?: string | null;
  description?: string | null;
  permission?: string | null;
  children?: MenuNode[];
}

/** 深拷贝菜单树，避免把内置演示数据直接放进可编辑的 store。 */
export function cloneMenuTree(nodes: MenuNode[]): MenuNode[] {
  return nodes.map((node) => ({
    ...node,
    children: node.children ? cloneMenuTree(node.children) : undefined,
  }));
}

function toIcon(icon?: string | null): string {
  if (!icon) return "i-lucide-circle";
  return icon.startsWith("i-") ? icon : `i-lucide-${icon}`;
}

/** 菜单子树 -> 导航项：目录成为可展开分组，菜单成为叶子，层级原样保留。 */
function toNavItems(nodes: MenuNode[]): TagTagNavItem[] {
  return nodes.flatMap<TagTagNavItem>((node) => {
    if (node.type === "MENU") {
      if (!node.path) return [];
      return [
        {
          label: node.title,
          to: node.path,
          icon: toIcon(node.icon),
          description: node.description ?? undefined,
        },
      ];
    }
    const children = toNavItems(node.children ?? []);
    if (!children.length) return [];
    return [
      {
        label: node.title,
        to: "",
        icon: toIcon(node.icon),
        description: node.description ?? undefined,
        children,
      },
    ];
  });
}

/** 菜单树 -> 外壳导航分组：目录即分组标题，菜单即导航项；分组内部继续保留层级。 */
export function toNavSections(nodes: MenuNode[]): TagTagNavSection[] {
  return nodes
    .map<TagTagNavSection | null>((node, index) => {
      if (node.type === "DIRECTORY") {
        const items = toNavItems(node.children ?? []);
        if (!items.length) return null;
        return { key: node.id || `dir-${index}`, title: node.title, items };
      }
      if (!node.path) return null;
      return {
        key: node.id || `menu-${index}`,
        title: "",
        items: [
          {
            label: node.title,
            to: node.path,
            icon: toIcon(node.icon),
            description: node.description ?? undefined,
          },
        ],
      };
    })
    .filter((section): section is TagTagNavSection => section !== null);
}

/** 拍平导航项，仅保留可跳转的叶子（供启动器、搜索、标签使用）。 */
export function flattenNavItems(items: TagTagNavItem[]): TagTagNavItem[] {
  return items.flatMap((item) =>
    item.children?.length ? flattenNavItems(item.children) : item.to ? [item] : [],
  );
}

/** 菜单来源适配器：登录后由宿主或后端接口提供菜单树。 */
export interface TagTagMenuAdapter {
  load(): Promise<{ admin: MenuNode[]; portal?: MenuNode[] }>;
}

export const useMenuStore = defineStore("tagtag-menu", () => {
  const ctx = useTagTag();
  const adminTree = ref<MenuNode[]>([]);
  const portalTree = ref<MenuNode[]>([]);
  const loaded = ref(false);
  let loading: Promise<void> | null = null;
  /** 重置代次：作废此前已发起、尚未返回的加载，避免 reset 后被旧响应回写。 */
  let epoch = 0;

  const adminSections = computed(() => toNavSections(adminTree.value));
  const portalSections = computed(() => toNavSections(portalTree.value));

  /** 从上下文注册的菜单适配器加载菜单（演示模式下也可由应用直接 `setTrees`）。 */
  function ensureLoaded(): Promise<void> {
    if (loaded.value || !ctx.menus) return Promise.resolve();
    if (loading) return loading;
    const current = ++epoch;
    const task = ctx.menus
      .load()
      .then(({ admin, portal }) => {
        if (current !== epoch) return;
        setTrees(admin, portal ?? []);
      })
      .finally(() => {
        if (loading === task) loading = null;
      });
    loading = task;
    return task;
  }

  function setTrees(admin: MenuNode[], portal: MenuNode[] = []): void {
    adminTree.value = admin;
    portalTree.value = portal;
    loaded.value = true;
  }

  function findByPath(path: string): MenuNode | undefined {
    const walk = (nodes: MenuNode[]): MenuNode | undefined => {
      for (const node of nodes) {
        if (node.path === path) return node;
        const hit = node.children ? walk(node.children) : undefined;
        if (hit) return hit;
      }
      return undefined;
    };
    return walk(adminTree.value) ?? walk(portalTree.value);
  }

  function reset(): void {
    epoch += 1;
    loading = null;
    adminTree.value = [];
    portalTree.value = [];
    loaded.value = false;
  }

  return {
    adminTree,
    portalTree,
    loaded,
    adminSections,
    portalSections,
    setTrees,
    ensureLoaded,
    findByPath,
    reset,
  };
});
