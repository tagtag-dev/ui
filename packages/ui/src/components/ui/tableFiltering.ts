import type {
  DataTableColumn,
  DataTableDateRangeFilter,
  DataTableFilterKind,
  DataTableFilterScalar,
  DataTableFilterState,
  DataTableFilterValue,
  DataTableNumberRangeFilter,
} from "../../ui";

/** 解析列筛选控件：`true` / 缺省回退文本，只有显式字符串才切换类型。 */
export function resolveFilterKind(column: DataTableColumn | undefined): DataTableFilterKind {
  if (!column || column.filter === undefined || typeof column.filter === "boolean") {
    return "text";
  }
  return column.filter;
}

/** 当前列是否按多选下拉处理（`multiSelect` 或 `select` + `filterMultiple`）。 */
export function isMultipleSelectFilter(column: DataTableColumn | undefined): boolean {
  if (!column) return false;
  const kind = resolveFilterKind(column);
  return kind === "multiSelect" || (kind === "select" && column.filterMultiple === true);
}

/** 是否存在可筛选列。 */
export function hasColumnFilters(columns: readonly DataTableColumn[]): boolean {
  return columns.some((column) => Boolean(column.filter));
}

function isScalar(value: unknown): value is DataTableFilterScalar {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean";
}

function isRangeRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** 判断是否为数字区间筛选值。 */
export function isNumberRangeFilter(value: unknown): value is DataTableNumberRangeFilter {
  return isRangeRecord(value) && ("min" in value || "max" in value);
}

/** 判断是否为日期区间筛选值。 */
export function isDateRangeFilter(value: unknown): value is DataTableDateRangeFilter {
  return isRangeRecord(value) && ("start" in value || "end" in value);
}

/** 筛选值是否为空（空串 / 空数组 / 两端不限的区间 / null）。 */
export function isFilterValueEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (typeof value === "number") return !Number.isFinite(value);
  if (typeof value === "boolean") return false;
  if (Array.isArray(value)) {
    return value.every((item) => !isScalar(item) || String(item).trim() === "");
  }
  if (isNumberRangeFilter(value)) {
    return value.min === null && value.max === null;
  }
  if (isDateRangeFilter(value)) {
    return String(value.start ?? "").trim() === "" && String(value.end ?? "").trim() === "";
  }
  return true;
}

function toBound(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const text = typeof value === "string" ? value.trim() : value;
  if (text === "") return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

/** 解析 `min~max` 形式的区间；缺省或非法值视为不限。 */
export function parseNumberRange(query: string): DataTableNumberRangeFilter {
  const [minText = "", maxText = ""] = query.split("~");
  return { min: toBound(minText), max: toBound(maxText) };
}

function normalizeNumberFilter(value: unknown): DataTableNumberRangeFilter | undefined {
  let range: DataTableNumberRangeFilter;
  if (isNumberRangeFilter(value)) {
    range = { min: toBound(value.min), max: toBound(value.max) };
  } else if (typeof value === "string") {
    range = parseNumberRange(value);
  } else if (typeof value === "number" && Number.isFinite(value)) {
    range = { min: value, max: null };
  } else {
    return undefined;
  }
  return range.min === null && range.max === null ? undefined : range;
}

function normalizeScalarText(value: unknown): string | undefined {
  if (!isScalar(value)) return undefined;
  const text = String(value);
  return text.trim() === "" ? undefined : text;
}

function normalizeMultiSelect(value: unknown): DataTableFilterScalar[] | undefined {
  let source: unknown[];
  if (Array.isArray(value)) source = value;
  else if (typeof value === "string" && value.includes(",")) source = value.split(",");
  else if (isScalar(value)) source = [value];
  else source = [];
  const result: DataTableFilterScalar[] = [];
  const seen = new Set<string>();
  for (const item of source) {
    const text = normalizeScalarText(item);
    if (text === undefined || seen.has(text)) continue;
    seen.add(text);
    result.push(text);
  }
  return result.length ? result : undefined;
}

function normalizeDateRange(value: unknown): DataTableDateRangeFilter | undefined {
  let startRaw: unknown;
  let endRaw: unknown;
  if (isDateRangeFilter(value)) {
    startRaw = value.start;
    endRaw = value.end;
  } else if (typeof value === "string") {
    const [start = "", end = ""] = value.split("~");
    startRaw = start;
    endRaw = end;
  } else {
    return undefined;
  }
  const start = normalizeDateValue(startRaw);
  const end = normalizeDateValue(endRaw);
  if (!start && !end) return undefined;
  return { start, end };
}

/**
 * 按列声明归一化筛选值：
 * 文本 / 日期 / 单选归一为字符串；数字区间为 `{ min, max }`；
 * 日期区间为 `{ start, end }`；多选为去重后的字符串数组。
 * 旧版 `min~max`、`start~end` 字符串会在这里自动转换为结构化值。
 */
export function normalizeFilterValue(
  column: DataTableColumn | undefined,
  value: DataTableFilterValue | unknown,
): DataTableFilterValue {
  if (isFilterValueEmpty(value)) return undefined;
  if (!column) return normalizeGenericFilterValue(value);
  const kind = resolveFilterKind(column);
  if (isMultipleSelectFilter(column)) return normalizeMultiSelect(value);
  switch (kind) {
    case "select":
      return normalizeScalarText(Array.isArray(value) ? value[0] : value);
    case "number":
      return normalizeNumberFilter(value);
    case "date": {
      const raw = Array.isArray(value) ? value[0] : value;
      const normalized = normalizeDateValue(raw);
      return normalized || undefined;
    }
    case "dateRange":
      return normalizeDateRange(value);
    default:
      return normalizeScalarText(Array.isArray(value) ? value.join(" ") : value);
  }
}

/** 无列声明时的通用归一化：保留标量 / 标量数组 / 区间对象，其余丢弃。 */
function normalizeGenericFilterValue(value: unknown): DataTableFilterValue {
  if (isFilterValueEmpty(value)) return undefined;
  if (isScalar(value)) return value;
  if (Array.isArray(value)) return normalizeMultiSelect(value);
  if (isNumberRangeFilter(value)) return normalizeNumberFilter(value);
  if (isDateRangeFilter(value)) return normalizeDateRange(value);
  return undefined;
}

/** 归一化整份筛选状态，移除空值键。 */
export function normalizeFilterState(
  columns: readonly DataTableColumn[],
  filters: DataTableFilterState | Record<string, string> | null | undefined,
): DataTableFilterState {
  if (!filters) return {};
  const byKey = new Map(columns.map((column) => [column.key, column]));
  const result: DataTableFilterState = {};
  for (const [key, raw] of Object.entries(filters)) {
    const normalized = normalizeFilterValue(byKey.get(key), raw);
    if (!isFilterValueEmpty(normalized)) result[key] = normalized;
  }
  return result;
}

/** 当前生效的筛选条件数量（空值 / 空数组 / 空区间不计）。 */
export function activeFilterCount(filters: DataTableFilterState | Record<string, string>): number {
  return Object.values(filters).filter((value) => !isFilterValueEmpty(value)).length;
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

/** 下拉多选匹配：单元格值（或数组单元格中的任一值）命中任一所选值即保留。 */
export function matchesMultiSelectFilter(
  value: unknown,
  query: DataTableFilterScalar[] | DataTableFilterScalar | string,
): boolean {
  const selected = (Array.isArray(query) ? query : isScalar(query) ? [query] : []).map((item) =>
    String(item),
  );
  if (!selected.length) return true;
  const set = new Set(selected);
  const actual = Array.isArray(value) ? value.map((item) => cellText(item)) : [cellText(value)];
  return actual.some((item) => set.has(item));
}

function toNumberRange(query: string | DataTableFilterValue): DataTableNumberRangeFilter {
  if (isNumberRangeFilter(query)) return query;
  if (typeof query === "string") return parseNumberRange(query);
  if (typeof query === "number" && Number.isFinite(query)) return { min: query, max: null };
  return { min: null, max: null };
}

/** 数字区间匹配；非数字单元格在设置区间后不保留。 */
export function matchesNumberFilter(
  value: unknown,
  query: string | DataTableNumberRangeFilter | DataTableFilterValue,
): boolean {
  const { min, max } = toNumberRange(query);
  if (min === null && max === null) return true;
  if (value === null || value === undefined || value === "") return false;
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return false;
  if (min !== null && number < min) return false;
  if (max !== null && number > max) return false;
  return true;
}

/** 把日期单元格归一化成 `YYYY-MM-DD`；无法识别时返回空串。 */
export function normalizeDateValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";
  const pad = (input: number | string) => String(input).padStart(2, "0");
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  }
  if (typeof value === "object" && value !== null && "year" in value) {
    const date = value as { year: number; month: number; day: number };
    return `${String(date.year).padStart(4, "0")}-${pad(date.month)}-${pad(date.day)}`;
  }
  if (typeof value !== "string") return "";
  const text = value.trim();
  const match = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(text);
  if (match) return `${match[1]}-${pad(match[2])}-${pad(match[3])}`;
  const plain = text.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(plain) ? plain : "";
}

/** 日期精确匹配（只比较年月日）；空查询放行。 */
export function matchesDateFilter(value: unknown, query: string): boolean {
  const target = normalizeDateValue(query);
  if (!target) return true;
  return normalizeDateValue(value) === target;
}

function toDateRange(
  query: string | DataTableDateRangeFilter | DataTableFilterValue,
): DataTableDateRangeFilter {
  if (isDateRangeFilter(query)) {
    return { start: normalizeDateValue(query.start), end: normalizeDateValue(query.end) };
  }
  if (typeof query === "string") {
    const [start = "", end = ""] = query.split("~");
    return { start: normalizeDateValue(start), end: normalizeDateValue(end) };
  }
  return { start: "", end: "" };
}

/** 日期区间匹配：包含边界，任一端可留空；按 `YYYY-MM-DD` 字典序比较。 */
export function matchesDateRangeFilter(
  value: unknown,
  query: string | DataTableDateRangeFilter | DataTableFilterValue,
): boolean {
  const { start, end } = toDateRange(query);
  if (!start && !end) return true;
  const current = normalizeDateValue(value);
  if (!current) return false;
  if (start && current < start) return false;
  if (end && current > end) return false;
  return true;
}

/** 判断单元格是否匹配单个列的筛选条件（兼容结构化值与旧字符串 DSL）。 */
export function matchesColumnFilter(
  column: DataTableColumn,
  value: unknown,
  query: DataTableFilterValue | string | number | boolean,
): boolean {
  if (isFilterValueEmpty(query)) return true;
  if (typeof column.filterFn === "function") {
    const legacy = typeof query === "string" ? query : serializeFilterValue(query);
    return column.filterFn(value, legacy);
  }
  const normalized = normalizeFilterValue(column, query);
  if (isFilterValueEmpty(normalized)) return true;
  if (isMultipleSelectFilter(column)) {
    return matchesMultiSelectFilter(
      value,
      Array.isArray(normalized) ? normalized : isScalar(normalized) ? [normalized] : [],
    );
  }
  switch (resolveFilterKind(column)) {
    case "select":
      return matchesSelectFilter(value, String(normalized));
    case "number":
      return matchesNumberFilter(value, normalized);
    case "date":
      return matchesDateFilter(value, String(normalized));
    case "dateRange":
      return matchesDateRangeFilter(value, normalized);
    default:
      return matchesTextFilter(value, String(normalized));
  }
}

/**
 * 按列筛选条件过滤行；未配置筛选的列与空条件自动跳过。
 *
 * <p>只做本地过滤，不改变原始数据；服务端筛选请设 `manualFiltering` 并由接口处理。
 */
export function applyColumnFilters<T>(
  rows: readonly T[],
  columns: readonly DataTableColumn[],
  filters: DataTableFilterState | Record<string, string>,
): T[] {
  const entries = Object.entries(filters ?? {}).filter(([, query]) => !isFilterValueEmpty(query));
  if (!entries.length) return rows as T[];

  const byKey = new Map(columns.map((column) => [column.key, column]));
  const active: Array<readonly [DataTableColumn, DataTableFilterValue]> = [];
  for (const [key, raw] of entries) {
    const column = byKey.get(key);
    if (!column?.filter) continue;
    const query = normalizeFilterValue(column, raw);
    if (isFilterValueEmpty(query)) continue;
    active.push([column, query] as const);
  }
  if (!active.length) return rows as T[];

  return rows.filter((row) => {
    const record = row as Record<string, unknown>;
    return active.every(([column, query]) =>
      matchesColumnFilter(column, record[column.key], query),
    );
  });
}

/* ---------- 旧字符串序列化适配层 ---------- */

/**
 * 单个筛选值 → 旧字符串 DSL：
 * 数字区间 `min~max`，日期区间 `start~end`，多选以逗号连接，标量直接转字符串。
 */
export function serializeFilterValue(value: DataTableFilterValue | unknown): string {
  if (isFilterValueEmpty(value)) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    return value
      .filter((item) => isScalar(item) && String(item).trim() !== "")
      .map((item) => String(item))
      .join(",");
  }
  if (isNumberRangeFilter(value)) {
    return `${value.min ?? ""}~${value.max ?? ""}`;
  }
  if (isDateRangeFilter(value)) {
    return `${value.start ?? ""}~${value.end ?? ""}`;
  }
  return "";
}

/** 整份筛选状态 → 旧字符串键值对，适合挂到旧接口 query 上。 */
export function serializeColumnFilters(
  filters: DataTableFilterState | Record<string, string> | null | undefined,
): Record<string, string> {
  const result: Record<string, string> = {};
  if (!filters) return result;
  for (const [key, value] of Object.entries(filters)) {
    const text = serializeFilterValue(value);
    if (text) result[key] = text;
  }
  return result;
}

/** 旧字符串键值对 → 结构化筛选状态（按列声明还原区间 / 多选类型）。 */
export function deserializeColumnFilters(
  columns: readonly DataTableColumn[],
  raw: Record<string, string | number | boolean | null | undefined> | null | undefined,
): DataTableFilterState {
  if (!raw) return {};
  const byKey = new Map(columns.map((column) => [column.key, column]));
  const result: DataTableFilterState = {};
  for (const [key, value] of Object.entries(raw)) {
    if (value === null || value === undefined) continue;
    const normalized = normalizeFilterValue(byKey.get(key), value);
    if (!isFilterValueEmpty(normalized)) result[key] = normalized;
  }
  return result;
}

/**
 * 筛选状态 → 可直接提交给服务端的结构化参数：
 * 移除空值键，并做浅拷贝，避免请求期间被外部修改。
 */
export function filterStateToParams(
  filters: DataTableFilterState | null | undefined,
): DataTableFilterState {
  const result: DataTableFilterState = {};
  if (!filters) return result;
  for (const [key, value] of Object.entries(filters)) {
    if (isFilterValueEmpty(value)) continue;
    if (Array.isArray(value)) result[key] = [...value];
    else if (isNumberRangeFilter(value)) result[key] = { min: value.min, max: value.max };
    else if (isDateRangeFilter(value)) result[key] = { start: value.start, end: value.end };
    else result[key] = value;
  }
  return result;
}
