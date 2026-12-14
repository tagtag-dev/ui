import type { DataTableColumn, DataTableFilterKind } from "../../ui";

/** 解析列筛选控件：`true` / 缺省回退文本，只有显式字符串才切换类型。 */
export function resolveFilterKind(column: DataTableColumn | undefined): DataTableFilterKind {
  if (!column || column.filter === undefined || typeof column.filter === "boolean") {
    return "text";
  }
  return column.filter;
}

/** 是否存在可筛选列。 */
export function hasColumnFilters(columns: readonly DataTableColumn[]): boolean {
  return columns.some((column) => Boolean(column.filter));
}

/** 当前生效的筛选条件数量（空串 / 未提供的键不计）。 */
export function activeFilterCount(filters: Record<string, string>): number {
  return Object.values(filters).filter((value) => value !== "").length;
}

/** 筛选摘要文案模板，`{count}` 会被替换。 */
export interface FilterSummaryLabels {
  /** 例如「已筛选 {count} 项」。 */
  active: string;
  /** 例如「共 {count} 条」。 */
  total: string;
}

/**
 * 生成筛选摘要：`已筛选 2 项 · 共 18 条`。
 *
 * <p>无生效筛选返回空串；`total` 未知时只返回筛选数量部分。
 */
export function buildFilterSummary(
  activeCount: number,
  total: number | undefined,
  labels: FilterSummaryLabels,
): string {
  if (activeCount <= 0) return "";
  const active = labels.active.replace("{count}", String(activeCount));
  if (total === undefined) return active;
  return `${active} · ${labels.total.replace("{count}", String(total))}`;
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
    return String(value);
  }
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map((item) => cellText(item)).join(" ");
  if (typeof value === "object") {
    try {
      return JSON.stringify(value) ?? "";
    } catch {
      return "";
    }
  }
  return typeof value === "symbol" ? value.toString() : "";
}

/** 文本包含匹配，忽略大小写与首尾空格；空查询放行。 */
export function matchesTextFilter(value: unknown, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return cellText(value).toLowerCase().includes(needle);
}

/** 下拉精确匹配；空查询放行。 */
export function matchesSelectFilter(value: unknown, query: string): boolean {
  if (!query) return true;
  return cellText(value) === query;
}

/** 数字区间：任一端为 `null` 表示不限。 */
export interface NumberFilterRange {
  min: number | null;
  max: number | null;
}

function parseBound(text: string): number | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const number = Number(trimmed);
  return Number.isFinite(number) ? number : null;
}

/** 解析 `min~max` 形式的区间；缺省或非法值视为不限。 */
export function parseNumberRange(query: string): NumberFilterRange {
  const [minText = "", maxText = ""] = query.split("~");
  return { min: parseBound(minText), max: parseBound(maxText) };
}

/** 数字区间匹配；非数字单元格在设置区间后不保留。 */
export function matchesNumberFilter(value: unknown, query: string): boolean {
  const { min, max } = parseNumberRange(query);
  if (min === null && max === null) return true;
  if (value === null || value === undefined || value === "") return false;
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return false;
  if (min !== null && number < min) return false;
  if (max !== null && number > max) return false;
  return true;
}

/** 判断单元格是否匹配单个列的筛选条件。 */
export function matchesColumnFilter(
  column: DataTableColumn,
  value: unknown,
  query: string,
): boolean {
  if (!query) return true;
  if (typeof column.filterFn === "function") return column.filterFn(value, query);
  switch (resolveFilterKind(column)) {
    case "select":
      return matchesSelectFilter(value, query);
    case "number":
      return matchesNumberFilter(value, query);
    default:
      return matchesTextFilter(value, query);
  }
}

/**
 * 按列筛选条件过滤行；未配置筛选的列与空查询自动跳过。
 *
 * <p>只做本地过滤，不改变原始数据；服务端筛选请设 `manualFiltering` 并由接口处理。
 */
export function applyColumnFilters<T>(
  rows: readonly T[],
  columns: readonly DataTableColumn[],
  filters: Record<string, string>,
): T[] {
  const entries = Object.entries(filters).filter(([, query]) => query !== "");
  if (!entries.length) return rows as T[];

  const byKey = new Map(columns.map((column) => [column.key, column]));
  const active: Array<readonly [DataTableColumn, string]> = [];
  for (const [key, query] of entries) {
    const column = byKey.get(key);
    if (column?.filter) active.push([column, query] as const);
  }
  if (!active.length) return rows as T[];

  return rows.filter((row) => {
    const record = row as Record<string, unknown>;
    return active.every(([column, query]) =>
      matchesColumnFilter(column, record[column.key], query),
    );
  });
}
