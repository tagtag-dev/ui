/** 列表项主键：字段路径（支持 `a.b`）或取值函数；不传时回退到索引。 */
export type ListKey = string | ((item: unknown, index: number) => string | number) | undefined;

/** 直接返回 key（用于避免在外部已解析出 key 时重复读取）。 */
export function readListPath(item: unknown, path: string): unknown {
  if (!path) return undefined;
  return path.split(".").reduce<unknown>((current, part) => {
    if (current && typeof current === "object") {
      return (current as Record<string, unknown>)[part];
    }
    return undefined;
  }, item);
}

/** 解析列表项 key；字符串路径缺失时回退到索引。 */
export function resolveListKey(item: unknown, index: number, itemKey?: ListKey): string | number {
  if (typeof itemKey === "function") {
    const resolved = itemKey(item, index);
    return resolved === undefined || resolved === null ? index : resolved;
  }
  if (typeof itemKey === "string" && itemKey) {
    const resolved = readListPath(item, itemKey);
    if (typeof resolved === "string" || typeof resolved === "number") return resolved;
  }
  return index;
}

export interface VirtualWindowInput {
  scrollTop: number;
  viewportHeight: number;
  itemHeight: number;
  total: number;
  overscan?: number;
}

export interface VirtualWindow {
  /** 首个渲染下标。 */
  start: number;
  /** 结束下标（不含）。 */
  end: number;
  /** 所有项的总高度（px）。 */
  totalHeight: number;
  /** 首个渲染项的偏移（px）。 */
  offset: number;
  /** 当前渲染数量。 */
  visibleCount: number;
}

/** 非有限数（NaN / Infinity）回退到默认值，避免污染后续高度计算。 */
function finiteOr(value: number | undefined, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/** 固定行高虚拟列表的可视窗口计算（纯函数，便于独立验证）。 */
export function createVirtualWindow(input: VirtualWindowInput): VirtualWindow {
  const itemHeight = Math.max(1, finiteOr(input.itemHeight, 1));
  const total = Math.max(0, Math.floor(finiteOr(input.total, 0)));
  const overscan = Math.max(0, Math.floor(finiteOr(input.overscan, 3)));
  const viewportHeight = Math.max(0, finiteOr(input.viewportHeight, 0));
  const scrollTop = Math.max(0, finiteOr(input.scrollTop, 0));
  const totalHeight = total * itemHeight;
  if (!total) {
    return { start: 0, end: 0, totalHeight: 0, offset: 0, visibleCount: 0 };
  }
  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const end = Math.min(total, Math.ceil((scrollTop + viewportHeight) / itemHeight) + overscan);
  const safeEnd = Math.max(start, end);
  return {
    start,
    end: safeEnd,
    totalHeight,
    offset: start * itemHeight,
    visibleCount: safeEnd - start,
  };
}

/** 把选中状态统一为 key 数组；用于单选 / 多选共用的判断。 */
export function selectionKeys(
  value: unknown,
  multiple: boolean | undefined,
): Array<string | number> {
  if (multiple) {
    return Array.isArray(value)
      ? value.filter(
          (item): item is string | number => typeof item === "string" || typeof item === "number",
        )
      : [];
  }
  return typeof value === "string" || typeof value === "number" ? [value] : [];
}
