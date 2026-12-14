import { ref, type Ref } from "vue";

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

/** 缓存条目。 */
export interface RequestCacheEntry<T> {
  data: T;
  time: number;
}

/**
 * 带 TTL 与容量上限的请求缓存。
 *
 * <p>独立于组件，便于单测，也可被宿主在提交后手动 `delete` 失效。
 */
export class RequestCache {
  private readonly map = new Map<string, RequestCacheEntry<unknown>>();
  private readonly max: number;

  constructor(max = 100) {
    this.max = Math.max(1, max);
  }

  get<T>(key: string, ttl: number, now = Date.now()): T | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    if (ttl <= 0 || now - entry.time > ttl) {
      this.map.delete(key);
      return undefined;
    }
    return entry.data as T;
  }

  set<T>(key: string, data: T, now = Date.now()): void {
    if (!this.map.has(key) && this.map.size >= this.max) {
      const oldest = [...this.map.entries()].reduce<string | null>((acc, [k, v]) => {
        if (acc === null) return k;
        const accTime = this.map.get(acc)?.time ?? Number.POSITIVE_INFINITY;
        return v.time < accTime ? k : acc;
      }, null);
      if (oldest !== null) this.map.delete(oldest);
    }
    this.map.set(key, { data, time: now });
  }

  has(key: string): boolean {
    return this.map.has(key);
  }

  delete(key: string): boolean {
    return this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
  }

  get size(): number {
    return this.map.size;
  }
}

/** 全局共享的请求缓存。 */
export const requestCache = new RequestCache();

/** 清空全局请求缓存。 */
export function clearRequestCache(): void {
  requestCache.clear();
}

/** 依据 fetcher 名与参数生成默认缓存键。 */
export function defaultRequestKey(
  fetcher: RequestFetcher<unknown, unknown>,
  params: unknown,
): string {
  const name = fetcher.name || "request";
  try {
    return `${name}:${JSON.stringify(params) ?? "undefined"}`;
  } catch {
    return name;
  }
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
  const data = ref(options.initialData) as Ref<T | undefined>;
  const error = ref<unknown>(null);
  const loading = ref(false);
  const params = ref(options.defaultParams) as Ref<P | undefined>;

  let controller: AbortController | null = null;
  let seq = 0;

  const ttl = options.cacheTime ?? 0;

  function keyFor(value: P | undefined): string {
    if (typeof options.cacheKey === "function") return options.cacheKey(value as P);
    if (typeof options.cacheKey === "string") return options.cacheKey;
    return defaultRequestKey(fetcher as RequestFetcher<unknown, unknown>, value);
  }

  async function load(value: P | undefined, useCache: boolean): Promise<T | undefined> {
    params.value = value;
    const id = ++seq;
    controller?.abort();
    const ctrl = new AbortController();
    controller = ctrl;

    const key = keyFor(value);
    if (useCache && ttl > 0) {
      const cached = requestCache.get<T>(key, ttl);
      if (cached !== undefined) {
        data.value = cached;
        error.value = null;
        loading.value = false;
        return cached;
      }
    }

    loading.value = true;
    error.value = null;
    try {
      const result = await fetcher(value as P, { signal: ctrl.signal });
      if (id !== seq) return result;
      data.value = result;
      if (ttl > 0) requestCache.set(key, result);
      options.onSuccess?.(result, value as P);
      return result;
    } catch (err) {
      if (id !== seq) return data.value;
      error.value = err;
      if (options.keepDataOnError === false) data.value = options.initialData;
      options.onError?.(err, value as P);
      return undefined;
    } finally {
      if (id === seq) loading.value = false;
      options.onFinally?.();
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
    seq++;
    controller?.abort();
    controller = null;
    loading.value = false;
  }

  if (options.immediate) void load(params.value, true);

  return { data, error, loading, params, run, refresh, mutate, cancel };
}
