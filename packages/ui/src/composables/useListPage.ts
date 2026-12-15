/**
 * 列表页组合式：把「服务端表格 + 筛选草稿 / 已应用 + URL 同步 + 首屏取数 + 详情 / 删除选择」
 * 收成一份声明。
 *
 * <p>页面只声明取数函数与初始条件：返回的 `draft` 绑定 `SearchForm` 字段，
 * `page / pageSize / sorting / rows / total / loading / error` 直接交给 `DataTable`，
 * `detail` / `deletion` 供详情抽屉与删除二次确认使用。首屏用 URL 水合出的条件取数，
 * 提交、重置与页面内联动筛选都会同步写回路由查询。
 *
 * @example
 * const {
 *   page, pageSize, sorting, rows, total, loading, error,
 *   draft: filterDraft, dirty: filterDirty, submit: submitFilters, resetFilters, reload,
 *   detail, deletion,
 * } = useListPage<AdminUser, UserFilters>({
 *   fetcher: fetchUsers,
 *   initialPageSize: 5,
 *   initialFilters: { keyword: "", status: "all", department: "all" },
 *   normalize: (filters) => ({ ...filters, keyword: filters.keyword.trim() }),
 * });
 */
import {
  computed,
  getCurrentInstance,
  ref,
  type ComputedRef,
  type Ref,
  type WritableComputedRef,
} from "vue";
import type { RouteLocationNormalizedLoaded, Router } from "vue-router";
import type { DataTableSort } from "../ui";
import {
  useSearchState,
  type SearchStateQuery,
  type SearchStateQueryRaw,
  type SearchStateQueryValue,
} from "./useSearchState";
import {
  useServerTable,
  type ServerTableFetcher,
  type UseServerTableReturn,
} from "./useServerTable";

/** URL 同步的定制映射：默认按 `initialFilters` 的字段名与类型解析 / 序列化。 */
export interface ListPageQuery<F extends object> {
  /** 把 URL 查询解析为筛选条件。 */
  parse?: (raw: SearchStateQueryRaw) => F;
  /** 把筛选条件序列化为 URL 查询（空值与默认值应省略）。 */
  serialize?: (filters: F) => SearchStateQueryValue;
}

export interface UseListPageOptions<T, F extends object> {
  /** 取数函数：接收分页 / 排序 / 筛选条件，返回当前页数据与总数。 */
  fetcher: ServerTableFetcher<T, F>;
  /** 初始筛选条件：同时作为重置基准与 URL 解析的默认值。 */
  initialFilters: F;
  initialPage?: number;
  initialPageSize?: number;
  initialSorting?: DataTableSort[];
  /** 提交前归一化草稿（如去首尾空格）；默认原样提交。 */
  normalize?: (draft: F) => F;
  /**
   * URL 同步配置：缺省使用当前路由（字段名即 query 键）；传 `false` 关闭同步
   * （弹窗内列表或没有路由的测试环境）。
   */
  query?: false | ListPageQuery<F>;
}

/** 抽屉 / 确认框的选中项与开关，避免每页重复写双绑 computed。 */
export interface ListSelection<T> {
  /** 当前选中项；关闭时为 `null`。 */
  selected: Ref<T | null>;
  /** 开关，可直接 `v-model:open`。 */
  open: WritableComputedRef<boolean>;
  /** 选中某项并打开。 */
  show(item: T): void;
}

export interface UseListPageReturn<T, F extends object> extends Omit<
  UseServerTableReturn<T, F>,
  "filters" | "applyFilters" | "resetFilters" | "reset"
> {
  /** 筛选表单草稿，绑定 `SearchForm` 内的字段。 */
  draft: Ref<F>;
  /** 已应用的筛选条件（与表格当前筛选一致）。 */
  applied: Ref<F>;
  /** 草稿与已应用条件是否不一致。 */
  dirty: ComputedRef<boolean>;
  /** 提交草稿：归一化 → 写回 URL → 回到第一页取数。 */
  submit(): Promise<void>;
  /** 应用指定条件（同步草稿 / 已应用并写回 URL），用于页面内部的联动筛选。 */
  applyFilters(next: F): Promise<void>;
  /** 重置草稿、已应用条件与 URL 到初始值并取数。 */
  resetFilters(): Promise<void>;
  /** 详情抽屉选择。 */
  detail: ListSelection<T>;
  /** 删除二次确认选择。 */
  deletion: ListSelection<T>;
}

function createSelection<T>(): ListSelection<T> {
  const selected = ref<T | null>(null) as Ref<T | null>;
  const open = computed<boolean>({
    get: () => Boolean(selected.value),
    set: (value) => {
      if (!value) selected.value = null;
    },
  });
  return {
    selected,
    open,
    show(item: T): void {
      selected.value = item;
    },
  };
}

/**
 * 解析当前组件的路由入口。
 *
 * <p>通过 `globalProperties.$route / $router` 读取（vue-router 以响应式 getter 暴露），
 * 在组件外或无路由环境返回 `undefined`，不产生 inject 警告；Nuxt 与纯 Vue 路由通用。
 */
function resolveRouterAccess():
  | { read: () => SearchStateQueryRaw; write: (query: SearchStateQueryValue) => void }
  | undefined {
  const instance = getCurrentInstance();
  if (!instance) return undefined;
  const globals = instance.appContext.config.globalProperties as {
    $router?: Router;
    readonly $route?: RouteLocationNormalizedLoaded;
  };
  const router = globals.$router;
  if (!router) return undefined;
  return {
    read: () => (globals.$route?.query ?? {}) as SearchStateQueryRaw,
    write: (query) => void router.replace({ query }),
  };
}

/**
 * 创建列表页控制器。
 */
export function useListPage<T, F extends object>(
  options: UseListPageOptions<T, F>,
): UseListPageReturn<T, F> {
  const table = useServerTable<T, F>({
    fetcher: options.fetcher,
    initialPage: options.initialPage,
    initialPageSize: options.initialPageSize,
    initialSorting: options.initialSorting,
    initialFilters: options.initialFilters,
    immediate: false,
  });

  const queryOptions = options.query;
  const access = queryOptions === false ? undefined : resolveRouterAccess();
  const adapter: SearchStateQuery<F> | undefined = access
    ? {
        read: access.read,
        write: access.write,
        ...(typeof queryOptions === "object" ? queryOptions : {}),
      }
    : undefined;

  const search = useSearchState<F>({
    initialFilters: options.initialFilters,
    normalize: options.normalize,
    query: adapter,
  });

  function writeQuery(filters: F): void {
    access?.write(search.toQuery(filters));
  }

  async function applyFilters(next: F): Promise<void> {
    const value = search.apply(next);
    writeQuery(value);
    await table.applyFilters(value);
  }

  async function submit(): Promise<void> {
    await table.applyFilters(search.submit());
  }

  async function resetFilters(): Promise<void> {
    await table.applyFilters(search.reset());
  }

  // 首屏：用 URL 水合出的条件（而非初始默认值）发起第一次查询。
  void table.applyFilters(search.applied.value);

  return {
    ...table,
    draft: search.draft,
    applied: search.applied,
    dirty: search.dirty,
    submit,
    applyFilters,
    resetFilters,
    detail: createSelection<T>(),
    deletion: createSelection<T>(),
  };
}
