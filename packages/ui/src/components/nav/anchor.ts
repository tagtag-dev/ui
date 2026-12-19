import type { AnchorItem } from "../../ui";

export interface FlatAnchorItem {
  item: AnchorItem;
  key: string;
  depth: number;
}

/** 锚点唯一键：优先 `key`，否则用 `href`。 */
export function anchorKey(item: AnchorItem): string {
  return item.key ?? item.href;
}

/** 深度优先展开锚点树，附带层级用于缩进渲染。 */
export function flattenAnchorItems(items: readonly AnchorItem[], depth = 0): FlatAnchorItem[] {
  const result: FlatAnchorItem[] = [];
  for (const item of items) {
    result.push({ item, key: anchorKey(item), depth });
    if (item.children?.length) {
      result.push(...flattenAnchorItems(item.children, depth + 1));
    }
  }
  return result;
}

export interface AnchorOffsetEntry {
  key: string;
  /** 目标相对滚动容器顶部的偏移。 */
  top: number;
}

/**
 * 依据各目标顶部偏移计算当前激活锚点：
 * 取最后一个已越过 `offsetTop` 的条目，全部未越过时回退到首个条目。
 */
export function resolveActiveAnchor(
  entries: readonly AnchorOffsetEntry[],
  offsetTop = 0,
): string | undefined {
  let active: string | undefined;
  for (const entry of entries) {
    if (entry.top - offsetTop <= 1) active = entry.key;
    else break;
  }
  return active ?? entries[0]?.key;
}
