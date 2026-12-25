import { nextTick, onMounted, ref, watch, type Ref, type WatchSource } from "vue";
import type {
  DataTableDensity,
  DataTableFilterScalar,
  DataTableFilterState,
  DataTableFilterValue,
  DataTablePinning,
} from "../ui";

interface PersistedTableState {
  density?: DataTableDensity;
  columnVisibility?: Record<string, boolean>;
  columnPinning?: DataTablePinning;
  columnOrder?: string[];
  columnSizing?: Record<string, number>;
  columnFilters?: DataTableFilterState;
}

export interface TablePersistenceOptions {
  /** 返回持久化键；调用时读取，支持动态切换。 */
  storageKey: () => string | undefined;
  density: Ref<DataTableDensity>;
  columnVisibility: Ref<Record<string, boolean>>;
  columnPinning: Ref<DataTablePinning>;
  /** 传入后一并持久化列顺序；不传则忽略。 */
  columnOrder?: Ref<string[]>;
  /** 传入后一并持久化列宽；不传则忽略。 */
  columnSizing?: Ref<Record<string, number>>;
  /** 传入后一并持久化列筛选条件；不传则忽略。 */
  columnFilters?: Ref<DataTableFilterState>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** 只保留布尔值，过滤损坏的显隐配置。 */
function toBooleanRecord(value: unknown): Record<string, boolean> | undefined {
  if (!isRecord(value)) return undefined;
  const entries = Object.entries(value).filter((entry): entry is [string, boolean] => {
    return typeof entry[1] === "boolean";
  });
  return entries.length ? Object.fromEntries(entries) : undefined;
}

function isScalar(value: unknown): value is DataTableFilterScalar {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean";
}

/** 校验单个持久化筛选值，丢弃损坏结构。 */
function toFilterValue(value: unknown): DataTableFilterValue | undefined {
  if (isScalar(value)) return value;
  if (Array.isArray(value)) {
    const items = value.filter(isScalar);
    return items.length ? items : undefined;
  }
  if (!isRecord(value)) return undefined;
  if ("min" in value || "max" in value) {
    const min = typeof value.min === "number" && Number.isFinite(value.min) ? value.min : null;
    const max = typeof value.max === "number" && Number.isFinite(value.max) ? value.max : null;
    return min === null && max === null ? undefined : { min, max };
  }
  if ("start" in value || "end" in value) {
    const start = typeof value.start === "string" ? value.start : "";
    const end = typeof value.end === "string" ? value.end : "";
    return !start && !end ? undefined : { start, end };
  }
  return undefined;
}

/** 只保留合法筛选值，过滤损坏的筛选状态。 */
function toFilterState(value: unknown): DataTableFilterState | undefined {
  if (!isRecord(value)) return undefined;
  const result: DataTableFilterState = {};
  for (const [key, raw] of Object.entries(value)) {
    const filterValue = toFilterValue(raw);
    if (filterValue !== undefined) result[key] = filterValue;
  }
  return Object.keys(result).length ? result : undefined;
}

/** 只保留字符串数组，过滤损坏的固定列配置。 */
function toPinning(value: unknown): DataTablePinning | undefined {
  if (!isRecord(value)) return undefined;
  const left = Array.isArray(value.left)
    ? value.left.filter((item): item is string => typeof item === "string")
    : undefined;
  const right = Array.isArray(value.right)
    ? value.right.filter((item): item is string => typeof item === "string")
    : undefined;
  return left || right ? { left, right } : undefined;
}

/** 只保留字符串数组并去重，过滤损坏的列顺序配置。 */
function toColumnOrder(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const result: string[] = [];
  for (const item of value) {
    if (typeof item === "string" && item && !result.includes(item)) result.push(item);
  }
  return result.length ? result : undefined;
}

/** 只保留正数有限值的列宽记录，过滤损坏的列宽配置。 */
function toColumnSizing(value: unknown): Record<string, number> | undefined {
  if (!isRecord(value)) return undefined;
  const entries = Object.entries(value).filter(
    (entry): entry is [string, number] =>
      typeof entry[1] === "number" && Number.isFinite(entry[1]) && entry[1] > 0,
  );
  return entries.length ? Object.fromEntries(entries) : undefined;
}

/**
 * 把密度 / 列显隐 / 固定列 / 列顺序 / 列宽 / 列筛选持久化到 localStorage。
 * 挂载完成后才允许回写，避免初始默认值覆盖已有配置。
 */
export function useTablePersistence(options: TablePersistenceOptions): void {
  const ready = ref(false);
  let suppress = false;

  function load(key: string | undefined): void {
    if (!key) return;
    let parsed: unknown;
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return;
      parsed = JSON.parse(raw);
    } catch {
      return;
    }
    if (!isRecord(parsed)) return;

    const density =
      parsed.density === "default" || parsed.density === "compact" ? parsed.density : undefined;
    const columnVisibility = toBooleanRecord(parsed.columnVisibility);
    const columnPinning = toPinning(parsed.columnPinning);
    const columnOrder = toColumnOrder(parsed.columnOrder);
    const columnSizing = toColumnSizing(parsed.columnSizing);
    const columnFilters = toFilterState(parsed.columnFilters);

    suppress = true;
    try {
      if (density) options.density.value = density;
      if (columnVisibility) {
        options.columnVisibility.value = {
          ...options.columnVisibility.value,
          ...columnVisibility,
        };
      }
      if (columnPinning) options.columnPinning.value = columnPinning;
      if (columnOrder && options.columnOrder) options.columnOrder.value = columnOrder;
      if (columnSizing && options.columnSizing) options.columnSizing.value = columnSizing;
      if (columnFilters && options.columnFilters) {
        options.columnFilters.value = columnFilters;
      }
    } finally {
      void nextTick(() => {
        suppress = false;
      });
    }
  }

  onMounted(() => {
    load(options.storageKey());
    ready.value = true;
  });

  watch(
    () => options.storageKey(),
    (key) => {
      if (!ready.value) return;
      load(key);
    },
  );

  const sources: WatchSource[] = [options.density, options.columnVisibility, options.columnPinning];
  if (options.columnOrder) sources.push(options.columnOrder);
  if (options.columnSizing) sources.push(options.columnSizing);
  if (options.columnFilters) sources.push(options.columnFilters);

  watch(
    sources,
    () => {
      const key = options.storageKey();
      if (!key || !ready.value || suppress) return;
      try {
        const state: PersistedTableState = {
          density: options.density.value,
          columnVisibility: options.columnVisibility.value,
          columnPinning: options.columnPinning.value,
        };
        if (options.columnOrder) state.columnOrder = options.columnOrder.value;
        if (options.columnSizing) state.columnSizing = options.columnSizing.value;
        if (options.columnFilters) state.columnFilters = options.columnFilters.value;
        window.localStorage.setItem(key, JSON.stringify(state));
      } catch {
        void 0;
      }
    },
    { deep: true },
  );
}
