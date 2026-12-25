/** 默认每页条数选项。 */
export const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

/** 总页数；空数据返回 0，`pageSize` 非法时也返回 0。 */
export function pageCount(total: number, pageSize: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  if (!Number.isFinite(pageSize) || pageSize <= 0) return 0;
  return Math.ceil(total / pageSize);
}

/** 把页码收敛到 `[1, 总页数]`；无数据时回到第 1 页。 */
export function clampPage(page: number, total: number, pageSize: number): number {
  const max = Math.max(1, pageCount(total, pageSize));
  const current = Number.isFinite(page) ? Math.trunc(page) : 1;
  return Math.min(Math.max(1, current || 1), max);
}

/** 当前页起始序号（从 1 开始），不依赖数据集长度。 */
export function pageOffset(page: number, pageSize: number): number {
  const size = Math.max(1, Math.trunc(Number.isFinite(pageSize) ? pageSize : 1));
  const current = Math.max(1, Math.trunc(Number.isFinite(page) ? page : 1));
  return (current - 1) * size;
}

/** 按 1 起始的页码切片；非法页码 / 页大小按 1 处理。 */
export function slicePage<T>(rows: readonly T[], page: number, pageSize: number): T[] {
  const size = Math.max(1, Math.trunc(pageSize) || 1);
  const current = Math.max(1, Math.trunc(page) || 1);
  const start = (current - 1) * size;
  return rows.slice(start, start + size);
}
