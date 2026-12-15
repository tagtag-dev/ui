/**
 * 请求缓存：带 TTL 与容量上限，独立于组件与 Pinia。
 *
 * <p>默认上下文共享 `requestCache` 单例；`createTagTag()` 会为每个上下文
 * 创建独立缓存，可在提交后手动 `delete` 失效。
 */
export interface RequestCacheEntry<T> {
  data: T;
  time: number;
}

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

/** 默认上下文共享的请求缓存。 */
export const requestCache = new RequestCache();

/** 清空默认请求缓存。 */
export function clearRequestCache(): void {
  requestCache.clear();
}

/** 依据 fetcher 名与参数生成默认缓存键。 */
export function defaultRequestKey(
  fetcher: (params: unknown, context: { signal: AbortSignal }) => Promise<unknown>,
  params: unknown,
): string {
  const name = fetcher.name || "request";
  try {
    return `${name}:${JSON.stringify(params) ?? "undefined"}`;
  } catch {
    return name;
  }
}
