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
    this.max = Number.isFinite(max) && max >= 1 ? Math.floor(max) : 100;
  }

  get<T>(key: string, ttl: number, now = Date.now()): T | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    if (!(ttl > 0) || now - entry.time > ttl) {
      this.map.delete(key);
      return undefined;
    }
    return entry.data as T;
  }

  set<T>(key: string, data: T, now = Date.now()): void {
    if (!this.map.has(key) && this.map.size >= this.max) {
      let oldestKey: string | null = null;
      let oldestTime = Number.POSITIVE_INFINITY;
      for (const [k, entry] of this.map) {
        if (entry.time < oldestTime) {
          oldestTime = entry.time;
          oldestKey = k;
        }
      }
      if (oldestKey !== null) this.map.delete(oldestKey);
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

/** 序列化参数：优先 JSON，遇到循环引用 / BigInt 时降级为带环检测的稳定结构。 */
function stringifyParams(value: unknown, seen: WeakSet<object>): string {
  if (value === undefined) return "undefined";
  if (value === null) return "null";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (typeof value === "bigint") return `${value.toString()}n`;
  if (typeof value === "symbol" || typeof value === "function") {
    return JSON.stringify(String(value));
  }
  if (seen.has(value)) return '"[Circular]"';
  seen.add(value);
  try {
    if (value instanceof Date) return JSON.stringify(value.toISOString());
    if (Array.isArray(value)) {
      return `[${value.map((item) => stringifyParams(item, seen)).join(",")}]`;
    }
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .map((key) => `${JSON.stringify(key)}:${stringifyParams(record[key], seen)}`)
      .join(",")}}`;
  } finally {
    seen.delete(value);
  }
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
    // 循环引用 / BigInt 等无法 JSON 化的参数：仍按结构区分，避免不同请求共用缓存。
    return `${name}:${stringifyParams(params, new WeakSet())}`;
  }
}
