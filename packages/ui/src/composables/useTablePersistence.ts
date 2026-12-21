import { nextTick, onMounted, ref, watch, type Ref, type WatchSource } from "vue";
import type { DataTableDensity, DataTablePinning } from "../ui";

interface PersistedTableState {
  density?: DataTableDensity;
  columnVisibility?: Record<string, boolean>;
  columnPinning?: DataTablePinning;
  columnFilters?: Record<string, string>;
}

export interface TablePersistenceOptions {
  /** 返回持久化键；调用时读取，支持动态切换。 */
  storageKey: () => string | undefined;
  density: Ref<DataTableDensity>;
  columnVisibility: Ref<Record<string, boolean>>;
  columnPinning: Ref<DataTablePinning>;
  /** 传入后一并持久化列筛选条件；不传则忽略。 */
  columnFilters?: Ref<Record<string, string>>;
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

/** 只保留字符串，避免损坏的筛选值在匹配时触发 `trim` 报错。 */
function toStringRecord(value: unknown): Record<string, string> | undefined {
  if (!isRecord(value)) return undefined;
  const entries = Object.entries(value).filter((entry): entry is [string, string] => {
    return typeof entry[1] === "string";
  });
  return entries.length ? Object.fromEntries(entries) : undefined;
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

/**
 * 把密度 / 列显隐 / 固定列 / 列筛选持久化到 localStorage。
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
    const columnFilters = toStringRecord(parsed.columnFilters);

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
        if (options.columnFilters) state.columnFilters = options.columnFilters.value;
        window.localStorage.setItem(key, JSON.stringify(state));
      } catch {
        void 0;
      }
    },
    { deep: true },
  );
}
