import { onMounted, ref, watch, type Ref, type WatchSource } from "vue";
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

/**
 * 把密度 / 列显隐 / 固定列 / 列筛选持久化到 localStorage。
 * 挂载完成后才允许回写，避免初始默认值覆盖已有配置。
 */
export function useTablePersistence(options: TablePersistenceOptions): void {
  const ready = ref(false);

  onMounted(() => {
    const key = options.storageKey();
    if (key) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw) {
          const saved = JSON.parse(raw) as PersistedTableState;
          if (saved.density) options.density.value = saved.density;
          if (saved.columnVisibility) {
            options.columnVisibility.value = {
              ...options.columnVisibility.value,
              ...saved.columnVisibility,
            };
          }
          if (saved.columnPinning) options.columnPinning.value = saved.columnPinning;
          if (saved.columnFilters && options.columnFilters) {
            options.columnFilters.value = saved.columnFilters;
          }
        }
      } catch {
        void 0;
      }
    }
    ready.value = true;
  });

  const sources: WatchSource[] = [options.density, options.columnVisibility, options.columnPinning];
  if (options.columnFilters) sources.push(options.columnFilters);

  watch(
    sources,
    () => {
      const key = options.storageKey();
      if (!key || !ready.value) return;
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
