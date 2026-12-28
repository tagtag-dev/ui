import { computed, nextTick, onBeforeUnmount, reactive, watch, type Ref } from "vue";
import { uiConfig } from "../../config";
import type { TreeNode } from "../../ui";

interface TreeDataProps {
  items: TreeNode[];
  labelKey?: string;
  getKey?: (item: TreeNode) => string;
  loadData?: (item: TreeNode) => Promise<TreeNode[]>;
}

/**
 * 树数据派生：搜索过滤、已加载子节点合并、懒加载占位与展开键收集。
 *
 * <p>从 `Tree.vue` 拆出，组件只保留拖拽与模板渲染。
 */
export function useTreeData(options: {
  props: TreeDataProps;
  keyword: Ref<string>;
  expanded: Ref<unknown[]>;
  onLoad: (item: TreeNode, children: TreeNode[]) => void;
  onLoadError: (item: TreeNode, error: unknown) => void;
}) {
  const { props } = options;
  const loadedChildren = reactive<Record<string, TreeNode[]>>({});
  const loadingKeys = reactive(new Set<string>());

  function labelOf(item: TreeNode): string {
    const raw = (props.labelKey ?? "label").split(".").reduce<unknown>((current, part) => {
      if (current && typeof current === "object") {
        return (current as Record<string, unknown>)[part];
      }
      return undefined;
    }, item);
    if (raw === undefined || raw === null) return "";
    if (typeof raw === "string") return raw;
    if (typeof raw === "number" || typeof raw === "boolean" || typeof raw === "bigint")
      return String(raw);
    return "";
  }

  function keyOf(item: TreeNode): string {
    if (props.getKey) {
      const custom = props.getKey(item);
      if (custom !== undefined && custom !== null && custom !== "") return String(custom);
    }
    const raw = item.value ?? item.key ?? item.id;
    if (typeof raw === "string") return raw === "" ? labelOf(item) : raw;
    if (typeof raw === "number" || typeof raw === "boolean" || typeof raw === "bigint")
      return String(raw);
    return labelOf(item);
  }

  function isLazy(item: TreeNode): boolean {
    if (!props.loadData) return false;
    const key = keyOf(item);
    if (loadedChildren[key] !== undefined) return false;
    if (item.children?.length) return false;
    return (
      item.lazy === true ||
      item.leaf === false ||
      item.isLeaf === false ||
      item.hasChildren === true
    );
  }

  function mergeLoaded(nodes: TreeNode[]): TreeNode[] {
    return nodes.map((item) => {
      const key = keyOf(item);
      const children = loadedChildren[key] ?? item.children;
      return children ? { ...item, children: mergeLoaded(children) } : item;
    });
  }

  function placeholderItem(): TreeNode {
    const placeholder: TreeNode = { disabled: true };
    const parts = (props.labelKey ?? "label").split(".");
    let cursor = placeholder as Record<string, unknown>;
    parts.forEach((part, index) => {
      if (index === parts.length - 1) {
        cursor[part] = uiConfig.tree.loading;
        return;
      }
      const next: Record<string, unknown> = {};
      cursor[part] = next;
      cursor = next;
    });
    return placeholder;
  }

  function filterNodes(nodes: TreeNode[], needle: string): TreeNode[] {
    const result: TreeNode[] = [];
    for (const item of nodes) {
      if (labelOf(item).toLowerCase().includes(needle)) {
        result.push(item);
        continue;
      }
      const children = item.children ? filterNodes(item.children, needle) : [];
      if (children.length) result.push({ ...item, children });
    }
    return result;
  }

  function renderNodes(nodes: TreeNode[]): TreeNode[] {
    return nodes.map((item) => {
      if (item.children?.length) return { ...item, children: renderNodes(item.children) };
      if (isLazy(item)) return { ...item, children: [placeholderItem()] };
      return item;
    });
  }

  const baseItems = computed(() => mergeLoaded(props.items));
  const filteredItems = computed(() =>
    options.keyword.value ? filterNodes(baseItems.value, options.keyword.value) : baseItems.value,
  );
  const displayItems = computed(() => renderNodes(filteredItems.value));

  function collectBranchKeys(nodes: TreeNode[]): string[] {
    const keys: string[] = [];
    for (const item of nodes) {
      if (!item.children?.length) continue;
      keys.push(keyOf(item));
      keys.push(...collectBranchKeys(item.children));
    }
    return keys;
  }

  const searchExpanded = computed(() => collectBranchKeys(filteredItems.value));
  const currentExpanded = computed(() =>
    options.keyword.value ? searchExpanded.value : options.expanded.value,
  );

  function handleExpandedUpdate(value: unknown[]): void {
    if (!options.keyword.value) options.expanded.value = value;
  }

  let loadEpoch = 0;
  let disposed = false;

  function findLazyNodes(nodes: TreeNode[], openKeys: Set<unknown>): TreeNode[] {
    const result: TreeNode[] = [];
    for (const item of nodes) {
      if (openKeys.has(keyOf(item)) && isLazy(item)) result.push(item);
      if (item.children?.length) result.push(...findLazyNodes(item.children, openKeys));
    }
    return result;
  }

  function loadExpandedLazy(): void {
    if (disposed || !props.loadData || !currentExpanded.value?.length) return;
    const openKeys = new Set<unknown>(currentExpanded.value);
    for (const item of findLazyNodes(baseItems.value, openKeys)) {
      void loadNode(item);
    }
  }

  watch(
    () => props.loadData,
    () => {
      loadEpoch += 1;
      loadingKeys.clear();
      for (const key of Object.keys(loadedChildren)) delete loadedChildren[key];
      void nextTick(loadExpandedLazy);
    },
  );

  async function loadNode(item: TreeNode): Promise<void> {
    if (disposed || !props.loadData) return;
    const key = keyOf(item);
    if (loadingKeys.has(key) || loadedChildren[key] !== undefined) return;
    const epoch = loadEpoch;
    loadingKeys.add(key);
    try {
      const children = await props.loadData(item);
      // 加载期间数据源已切换或组件已卸载：丢弃过期结果
      if (disposed || epoch !== loadEpoch) return;
      const list = Array.isArray(children) ? children : [];
      loadedChildren[key] = list;
      options.onLoad(item, list);
    } catch (error) {
      if (!disposed && epoch === loadEpoch) options.onLoadError(item, error);
    } finally {
      if (epoch === loadEpoch) loadingKeys.delete(key);
    }
  }

  watch(currentExpanded, loadExpandedLazy, { immediate: true });

  onBeforeUnmount(() => {
    disposed = true;
    loadEpoch += 1;
  });

  return {
    baseItems,
    filteredItems,
    displayItems,
    currentExpanded,
    labelOf,
    keyOf,
    handleExpandedUpdate,
  };
}
