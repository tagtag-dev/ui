import type { TreeDropPosition, TreeNode } from "../../ui";

export type TreeKeyGetter = (item: TreeNode) => string;

/** 扁平化后的树节点，保留原始节点、层级与父节点 key。 */
export interface FlatTreeNode {
  key: string;
  node: TreeNode;
  depth: number;
  parentKey: string | null;
}

/** 按深度优先把树拍平成带层级的列表，供树形列表 / 树形穿梭渲染。 */
export function flattenTreeNodes(items: readonly TreeNode[], keyOf: TreeKeyGetter): FlatTreeNode[] {
  const result: FlatTreeNode[] = [];
  function walk(list: readonly TreeNode[], depth: number, parentKey: string | null): void {
    for (const node of list) {
      const key = keyOf(node);
      result.push({ key, node, depth, parentKey });
      if (node.children?.length) walk(node.children, depth + 1, key);
    }
  }
  walk(items, 0, null);
  return result;
}

/** 在树中按 key 深度优先查找节点。 */
export function findTreeNode(
  items: readonly TreeNode[],
  key: string,
  keyOf: TreeKeyGetter,
): TreeNode | undefined {
  for (const item of items) {
    if (keyOf(item) === key) return item;
    if (item.children?.length) {
      const found = findTreeNode(item.children, key, keyOf);
      if (found) return found;
    }
  }
  return undefined;
}

/** 判断 `key` 是否位于节点自身或其子树中（用于避免拖入自身后代）。 */
export function containsTreeNode(node: TreeNode, key: string, keyOf: TreeKeyGetter): boolean {
  if (keyOf(node) === key) return true;
  return Boolean(node.children?.some((child) => containsTreeNode(child, key, keyOf)));
}

function removeTreeNode(
  items: readonly TreeNode[],
  key: string,
  keyOf: TreeKeyGetter,
): { items: TreeNode[]; removed: boolean } {
  const index = items.findIndex((item) => keyOf(item) === key);
  if (index >= 0) {
    const next = [...items];
    next.splice(index, 1);
    return { items: next, removed: true };
  }
  for (let cursor = 0; cursor < items.length; cursor += 1) {
    const item = items[cursor];
    if (!item.children?.length) continue;
    const result = removeTreeNode(item.children, key, keyOf);
    if (!result.removed) continue;
    const next = [...items];
    next[cursor] = { ...item, children: result.items };
    return { items: next, removed: true };
  }
  return { items: [...items], removed: false };
}

function insertTreeNode(
  items: readonly TreeNode[],
  targetKey: string,
  dragged: TreeNode,
  position: TreeDropPosition,
  keyOf: TreeKeyGetter,
): { items: TreeNode[]; inserted: boolean } {
  const index = items.findIndex((item) => keyOf(item) === targetKey);
  if (index >= 0) {
    const target = items[index];
    if (position === "inside") {
      const next = [...items];
      next[index] = { ...target, children: [...(target.children ?? []), dragged] };
      return { items: next, inserted: true };
    }
    const next = [...items];
    next.splice(position === "before" ? index : index + 1, 0, dragged);
    return { items: next, inserted: true };
  }
  for (let cursor = 0; cursor < items.length; cursor += 1) {
    const item = items[cursor];
    if (!item.children?.length) continue;
    const result = insertTreeNode(item.children, targetKey, dragged, position, keyOf);
    if (!result.inserted) continue;
    const next = [...items];
    next[cursor] = { ...item, children: result.items };
    return { items: next, inserted: true };
  }
  return { items: [...items], inserted: false };
}

/**
 * 返回把 `dragKey` 移动到 `targetKey` 指定位置后的新树；原数组不被修改。
 * 无效操作（拖到自身 / 后代 / 不存在的节点）返回原数组引用。
 */
export function moveTreeNode(
  items: readonly TreeNode[],
  dragKey: string,
  targetKey: string,
  position: TreeDropPosition,
  keyOf: TreeKeyGetter,
): TreeNode[] {
  if (dragKey === targetKey) return items as TreeNode[];
  const dragged = findTreeNode(items, dragKey, keyOf);
  if (!dragged) return items as TreeNode[];
  if (containsTreeNode(dragged, targetKey, keyOf)) return items as TreeNode[];
  const removed = removeTreeNode(items, dragKey, keyOf);
  if (!removed.removed) return items as TreeNode[];
  if (!findTreeNode(removed.items, targetKey, keyOf)) return items as TreeNode[];
  const inserted = insertTreeNode(removed.items, targetKey, dragged, position, keyOf);
  return inserted.inserted ? inserted.items : (items as TreeNode[]);
}
