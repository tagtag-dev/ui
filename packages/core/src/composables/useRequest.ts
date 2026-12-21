import { ref, type Ref } from "vue";
import { useTagTag } from "../runtime";
import { defaultRequestKey } from "../request-cache";
import { createRequestGate } from "../request-gate";

export { defaultRequestKey, RequestCache, requestCache, clearRequestCache } from "../request-cache";
export type { RequestCacheEntry } from "../request-cache";

/** 请求上下文：把取消信号交给 fetcher，便于接入 ofetch / fetch。 */
export interface RequestContext {
  signal: AbortSignal;
}

/** 通用请求函数。 */
export type RequestFetcher<T, P = void> = (params: P, context: RequestContext) => Promise<T>;

export interface UseRequestOptions<T, P = void> {
  /** 初始数据；请求完成前 `data` 即为此值。 */
  initialData?: T;
  /** 是否在创建时立即执行一次（使用 `defaultParams`）。 */
  immediate?: boolean;
  /** 立即执行 / `run()` / `refresh()` 缺省使用的参数。 */
  defaultParams?: P;
  /** 缓存键；字符串固定键，或按参数生成。缺省用 fetcher 名 + 参数 JSON。 */
  cacheKey?: string | ((params: P) => string);
  /** 缓存存活毫秒，`0` 表示不缓存（默认）。 */
  cacheTime?: number;
  /** 请求失败是否保留旧数据（默认 `true`，stale-while-error）。 */
  keepDataOnError?: boolean;
  onSuccess?: (data: T, params: P) => void;
  onError?: (error: unknown, params: P) => void;
  onFinally?: () => void;
}

export interface UseRequestReturn<T, P = void> {
  data: Ref<T | undefined>;
  error: Ref<unknown>;
  loading: Ref<boolean>;
  /** 最近一次使用的参数。 */
  params: Ref<P | undefined>;
  /** 执行请求；不传参数时复用最近参数。命中缓存则直接返回。 */
  run: (params?: P) => Promise<T | undefined>;
  /** 忽略缓存强制刷新。 */
  refresh: () => Promise<T | undefined>;
  /** 本地更新数据（并写入缓存），支持函数式。 */
  mutate: (value: T | ((prev: T | undefined) => T)) => void;
  /** 取消进行中的请求（不会把 abort 当作错误上报）。 */
  cancel: () => void;
}

/**
 * 数据请求 composable：loading / error / data 生命周期 + TTL 缓存 + 取消。
 *
 * <p>与具体 HTTP 库解耦：`fetcher` 接收参数与 `{ signal }`，内部可用 `http`
 * （ofetch）或原生 `fetch`。缓存按 `cacheKey` 共享，`refresh()` 可绕过缓存。
 */
export function useRequest<T, P = void>(
  fetcher: RequestFetcher<T, P>,
  options: UseRequestOptions<T, P> = {},
): UseRequestReturn<T, P> {
  const { requestCache } = useTagTag();
  const data = ref(options.initialData) as Ref<T | undefined>;
  const error = ref<unknown>(null);
  const loading = ref(false);
  const params = ref(options.defaultParams) as Ref<P | undefined>;

  const gate = createRequestGate();

  const ttl = options.cacheTime ?? 0;

  function keyFor(value: P | undefined): string {
    if (typeof options.cacheKey === "function") return options.cacheKey(value as P);
    if (typeof options.cacheKey === "string") return options.cacheKey;
    return defaultRequestKey(fetcher as RequestFetcher<unknown, unknown>, value);
  }

  async function load(value: P | undefined, useCache: boolean): Promise<T | undefined> {
    params.value = value;
    const lease = gate.begin();
    const id = lease.id;

    const key = keyFor(value);
    if (useCache && ttl > 0) {
      const cached = requestCache.get<T>(key, ttl);
      if (cached !== undefined) {
        data.value = cached;
        error.value = null;
        loading.value = false;
        // 缓存命中与网络返回走同一套生命周期：onSuccess 用于数据派生，onFinally 复位收尾态。
        options.onSuccess?.(cached, value as P);
        options.onFinally?.();
        return cached;
      }
    }

    loading.value = true;
    error.value = null;
    try {
      const result = await fetcher(value as P, { signal: lease.signal });
      if (!gate.isCurrent(id)) return result;
      data.value = result;
      if (ttl > 0) requestCache.set(key, result);
      options.onSuccess?.(result, value as P);
      return result;
    } catch (err) {
      if (!gate.isCurrent(id)) return data.value;
      error.value = err;
      if (options.keepDataOnError === false) data.value = options.initialData;
      options.onError?.(err, value as P);
      return undefined;
    } finally {
      if (gate.isCurrent(id)) {
        loading.value = false;
        options.onFinally?.();
      }
    }
  }

  function run(next?: P): Promise<T | undefined> {
    return load(next === undefined ? params.value : next, true);
  }

  function refresh(): Promise<T | undefined> {
    return load(params.value, false);
  }

  function mutate(value: T | ((prev: T | undefined) => T)): void {
    const next =
      typeof value === "function" ? (value as (prev: T | undefined) => T)(data.value) : value;
    data.value = next;
    if (ttl > 0) requestCache.set(keyFor(params.value), next);
  }

  function cancel(): void {
    gate.cancel();
    loading.value = false;
  }

  if (options.immediate) void load(params.value, true);

  return { data, error, loading, params, run, refresh, mutate, cancel };
}
