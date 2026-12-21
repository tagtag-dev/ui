/**
 * 服务端表格控制器：把分页 / 排序 / 筛选统一成一份查询态，联动异步取数。
 *
 * <p>与业务无关：表格只负责展示，筛选条件由宿主提交（`applyFilters`），控制器在
 * 条件 / 页码 / 页大小 / 排序变化时调用注入的 `fetcher` 取数，并处理 loading、
 * 错误、请求竞态与取消。返回的 `page` / `sorting` 等可直接 `v-model` 到 `DataTable`。
 */
import { computed, ref, shallowRef, watch, type ComputedRef, type Ref } from "vue";
import { createRequestGate } from "@tagjs/core";
import { uiConfig } from "../config";
import type { DataTableSort } from "../ui";

/** 一次服务端查询的入参。 */
export interface ServerTableQuery<F> {
  page: number;
  pageSize: number;
  sorting: DataTableSort[];
  filters: F;
}

/** 服务端返回的分页结果。 */
export interface ServerTableResult<T> {
  rows: T[];
  total: number;
}

/** `fetcher` 的第二参数，可用于取消底层请求。 */
export interface ServerTableFetcherContext {
  signal: AbortSignal;
}

/** 取数函数：接收查询态，返回当前页数据与总数。 */
export type ServerTableFetcher<T, F = Record<string, unknown>> = (
  query: ServerTableQuery<F>,
  context: ServerTableFetcherContext,
) => Promise<ServerTableResult<T>>;

export interface UseServerTableOptions<T, F = Record<string, unknown>> {
  /** 取数函数（通常包装一个后端接口）。 */
  fetcher: ServerTableFetcher<T, F>;
  initialPage?: number;
  initialPageSize?: number;
  initialSorting?: DataTableSort[];
  initialFilters?: F;
  /** 创建后立即取数，默认 `true`。 */
  immediate?: boolean;
}

export interface UseServerTableReturn<T, F = Record<string, unknown>> {
  page: Ref<number>;
  pageSize: Ref<number>;
  sorting: Ref<DataTableSort[]>;
  filters: Ref<F>;
  rows: Ref<T[]>;
  total: Ref<number>;
  loading: Ref<boolean>;
  error: Ref<Error | string | null>;
  /** 当前查询态快照（只读）。 */
  query: ComputedRef<ServerTableQuery<F>>;
  /** 提交新的筛选条件并回到第一页后取数。 */
  applyFilters(next: F): Promise<void>;
  /** 恢复初始筛选条件并回到第一页后取数。 */
  resetFilters(): Promise<void>;
  /** 用当前查询态重新取数（刷新 / 重试）。 */
  reload(): Promise<void>;
  /** 重置分页 / 排序 / 筛选到初始值后取数。 */
  reset(): Promise<void>;
}

/** 归一化错误形态，便于直接绑定到 `DataTable` 的 `error`。 */
function normalizeError(error: unknown): Error | string | null {
  if (!error) return null;
  if (error instanceof Error) return error;
  if (typeof error === "string") return error;
  if (typeof error === "number" || typeof error === "boolean") return String(error);
  try {
    return JSON.stringify(error) ?? uiConfig.request.failed;
  } catch {
    return uiConfig.request.failed;
  }
}

function cloneFilters<F>(filters: F): F {
  if (filters === null || typeof filters !== "object") return filters;
  return { ...filters } as F;
}

function normalizePositive(value: number | undefined, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 1
    ? Math.floor(value)
    : fallback;
}

/**
 * 创建服务端表格控制器。
 *
 * @example
 * const { page, pageSize, sorting, rows, total, loading, error, applyFilters, reload } =
 *   useServerTable<User>({ fetcher: ({ page, pageSize, sorting, filters, signal }) =>
 *     api.listUsers({ page, pageSize, sorting, ...filters }, { signal }) });
 */
export function useServerTable<T, F = Record<string, unknown>>(
  options: UseServerTableOptions<T, F>,
): UseServerTableReturn<T, F> {
  const initialFilters = cloneFilters(options.initialFilters ?? ({} as F)) as F;
  const initialPage = normalizePositive(options.initialPage, 1);
  const initialPageSize = normalizePositive(options.initialPageSize, 10);

  const page = ref(initialPage);
  const pageSize = ref(initialPageSize);
  const sorting = ref<DataTableSort[]>(options.initialSorting ?? []);
  const filters = ref<F>(cloneFilters(initialFilters)) as Ref<F>;
  const rows = shallowRef<T[]>([]) as Ref<T[]>;
  const total = ref(0);
  const loading = ref(false);
  const error = ref<Error | string | null>(null);

  const query = computed<ServerTableQuery<F>>(() => ({
    page: page.value,
    pageSize: pageSize.value,
    sorting: sorting.value.map((rule) => ({ ...rule })),
    filters: cloneFilters(filters.value),
  }));

  // 与 useRequest 共用同一份竞态闸门：只保留最后一次请求，取消旧请求。
  const gate = createRequestGate();

  async function fetchNow(): Promise<void> {
    const lease = gate.begin();
    loading.value = true;
    error.value = null;
    try {
      const result = await options.fetcher(query.value, { signal: lease.signal });
      if (!gate.isCurrent(lease.id)) return;
      rows.value = Array.isArray(result.rows) ? result.rows : [];
      const nextTotal = Number(result.total);
      total.value = Number.isFinite(nextTotal) && nextTotal >= 0 ? nextTotal : 0;
    } catch (caught) {
      if (!gate.isCurrent(lease.id)) return;
      if (lease.signal.aborted) return;
      error.value = normalizeError(caught);
    } finally {
      if (gate.isCurrent(lease.id)) loading.value = false;
    }
  }

  let scheduled = false;
  const waiters: Array<() => void> = [];

  /** 合并同一微任务内的多次变更，只发起一次请求。 */
  function schedule(): Promise<void> {
    return new Promise<void>((resolve) => {
      waiters.push(resolve);
      if (scheduled) return;
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        // 本批次只对应这一轮取数；期间新触发的变更走下一轮，不能被本轮结果提前结算。
        const batch = waiters.splice(0);
        void fetchNow().finally(() => {
          for (const done of batch) done();
        });
      });
    });
  }

  watch(page, () => void schedule(), { flush: "sync" });
  watch(
    pageSize,
    () => {
      if (page.value !== 1) page.value = 1;
      void schedule();
    },
    { flush: "sync" },
  );
  watch(sorting, () => void schedule(), { deep: true, flush: "sync" });

  function applyFilters(next: F): Promise<void> {
    filters.value = cloneFilters(next);
    if (page.value !== 1) page.value = 1;
    return schedule();
  }

  function resetFilters(): Promise<void> {
    return applyFilters(cloneFilters(initialFilters));
  }

  function reload(): Promise<void> {
    if (scheduled) return schedule();
    return fetchNow();
  }

  function reset(): Promise<void> {
    filters.value = cloneFilters(initialFilters);
    if (sorting.value.length) sorting.value = [];
    if (pageSize.value !== initialPageSize) pageSize.value = initialPageSize;
    if (page.value !== initialPage) page.value = initialPage;
    return schedule();
  }

  if (options.immediate !== false) void schedule();

  return {
    page,
    pageSize,
    sorting,
    filters,
    rows,
    total,
    loading,
    error,
    query,
    applyFilters,
    resetFilters,
    reload,
    reset,
  };
}
