/**
 * HTTP Mock 适配器：按「方法 + 路径」拦截请求，经过 ofetch 的响应解析、错误归一化、
 * 拦截器与重试策略，未命中的请求可透传给真实网络或直接报错。
 *
 * <p>只替换底层 `fetch`，因此令牌注入、请求 / 响应 / 错误拦截器、401 处理、
 * `http.get/post/...` 与 `useRequest` 的行为在 Mock 下与真实请求保持一致。
 */
import type { FetchOptions } from "ofetch";

/** 匹配到的请求上下文。 */
export interface MockRequestContext {
  /** 传入 `http` 的原始路径（不含 baseURL）。 */
  path: string;
  /** 大写 HTTP 方法。 */
  method: string;
  /** 查询参数：合并路径 query 与 options.params / options.query。 */
  params: Record<string, unknown>;
  /** 请求体（options.body）。 */
  body: unknown;
  /** 请求头（已包含拦截器注入的 Authorization 等）。 */
  headers: Headers;
  /** 原始请求配置。 */
  options: FetchOptions;
  /** 取消信号；延迟响应期间 abort 会以 AbortError 拒绝。 */
  signal?: AbortSignal;
}

/** 自定义响应描述：用于按请求动态返回状态码 / 响应头 / 延迟。 */
export interface MockResponse<T = unknown> {
  readonly __mockResponse: true;
  data: T;
  status?: number;
  headers?: HeadersInit;
  delay?: number;
}

/** 构造带状态码 / 响应头 / 延迟的 Mock 响应。 */
export function mockResponse<T>(
  data: T,
  init: Omit<MockResponse<T>, "__mockResponse" | "data"> = {},
): MockResponse<T> {
  return { __mockResponse: true, data, ...init };
}

/** 路径匹配：精确字符串、通配符后缀（`/users/*`）、正则或断言函数。 */
export type MockPath = string | RegExp | ((path: string) => boolean);

export type MockHandler<T = unknown> = (
  context: MockRequestContext,
) => T | MockResponse<T> | Promise<T | MockResponse<T>>;

/** 单条 Mock 规则；按添加顺序取第一条命中。 */
export interface MockRule<T = unknown> {
  /** 允许的方法；省略或 `*` 匹配任意方法，支持数组与大小写不敏感。 */
  method?: string | readonly string[];
  /** 匹配路径；省略匹配任意路径。 */
  path?: MockPath;
  /** 返回数据或 `mockResponse(...)`；抛出异常等同网络错误。 */
  handler: MockHandler<T>;
  /** 默认状态码（handler 返回 `mockResponse` 时以其为准），默认 200。 */
  status?: number;
  /** 默认响应头。 */
  headers?: HeadersInit;
  /** 响应延迟（毫秒），默认 0。 */
  delay?: number;
  /** 仅命中一次，命中后自动移除。 */
  once?: boolean;
}

export interface MockAdapterOptions {
  /** 未命中规则时：透传真实网络（默认）或抛错。 */
  onUnhandled?: "passthrough" | "error";
  /** 所有规则的统一延迟（毫秒）；规则自身 `delay` 优先。 */
  delay?: number;
}

export interface MockAdapter {
  /** 当前仍生效的规则（副本）。 */
  readonly rules: readonly MockRule[];
  readonly onUnhandled: "passthrough" | "error";
  /** 追加规则，返回移除函数。 */
  add(rule: MockRule): () => void;
  /** 清空全部规则。 */
  clear(): void;
  /**
   * 解析本次请求：命中则消费 `once` 并返回可调用的 `fetch`；
   * 未命中返回 `undefined`（交由调用方决定透传或报错）。
   */
  resolve(method: string, path: string, options?: FetchOptions): typeof fetch | undefined;
}

function isMockResponse(value: unknown): value is MockResponse {
  return (
    !!value &&
    typeof value === "object" &&
    (value as { __mockResponse?: unknown }).__mockResponse === true
  );
}

function matchesMethod(rule: MockRule, method: string): boolean {
  if (!rule.method) return true;
  const allowed = Array.isArray(rule.method) ? rule.method : [rule.method];
  return allowed.some((item) => {
    const normalized = String(item).toUpperCase();
    return normalized === "*" || normalized === method;
  });
}

function matchesPath(rule: MockRule, path: string): boolean {
  if (rule.path === undefined) return true;
  if (rule.path instanceof RegExp) return rule.path.test(path);
  if (typeof rule.path === "function") return rule.path(path);
  if (rule.path.endsWith("*")) return path.startsWith(rule.path.slice(0, -1));
  return rule.path === path;
}

function parseParams(path: string, options: FetchOptions): Record<string, unknown> {
  const params: Record<string, unknown> = {};
  const queryIndex = path.indexOf("?");
  if (queryIndex >= 0) {
    const search = new URLSearchParams(path.slice(queryIndex + 1));
    for (const [key, value] of search.entries()) params[key] = value;
  }
  const extra = options as {
    params?: Record<string, unknown>;
    query?: Record<string, unknown>;
  };
  for (const source of [extra.params, extra.query]) {
    if (!source || typeof source !== "object") continue;
    for (const [key, value] of Object.entries(source)) params[key] = value;
  }
  return params;
}

function abortError(): Error {
  const error = new Error("请求已取消");
  error.name = "AbortError";
  return error;
}

function wait(delay: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.reject(abortError());
  if (!Number.isFinite(delay) || delay <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, delay);
    function onAbort(): void {
      clearTimeout(timer);
      reject(abortError());
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function buildResponse(
  data: unknown,
  status: number,
  headers: HeadersInit | undefined,
  method: string,
): Response {
  const finalStatus = status >= 100 && status <= 599 ? status : 200;
  const emptyBody = method === "HEAD" || finalStatus === 204 || finalStatus === 304;
  const finalHeaders = new Headers(headers);
  let body: BodyInit | null = null;
  if (!emptyBody && data !== undefined) {
    const contentType = finalHeaders.get("content-type");
    if (typeof data === "string" && contentType && !contentType.includes("json")) {
      body = data;
    } else {
      body = JSON.stringify(data);
      if (!contentType) finalHeaders.set("content-type", "application/json");
    }
  }
  return new Response(body, { status: finalStatus, headers: finalHeaders });
}

/**
 * 创建 Mock 适配器，传给 `createHttpClient({ mock })` 或 `createTagTag({ mock })`。
 *
 * @example
 * ```ts
 * const mock = createMockAdapter([
 *   { method: "GET", path: "/users", handler: () => [{ id: 1, name: "林可" }] },
 *   {
 *     method: "POST",
 *     path: "/users",
 *     status: 201,
 *     handler: ({ body }) => ({ id: 2, ...(body as object) }),
 *   },
 * ]);
 * const tagtag = createTagTag({ mock });
 * const users = await tagtag.http.get("/users");
 * ```
 */
export function createMockAdapter(
  rules: readonly MockRule[] = [],
  options: MockAdapterOptions = {},
): MockAdapter {
  const list: MockRule[] = [...rules];
  const onUnhandled = options.onUnhandled ?? "passthrough";
  const defaultDelay = options.delay ?? 0;

  function resolve(
    method: string,
    path: string,
    requestOptions: FetchOptions = {},
  ): typeof fetch | undefined {
    const normalizedMethod = method.toUpperCase();
    const index = list.findIndex(
      (rule) => matchesMethod(rule, normalizedMethod) && matchesPath(rule, path),
    );
    if (index < 0) return undefined;
    const rule = list[index];
    if (rule.once) list.splice(index, 1);

    const mockFetch = async (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const initSignal = (init as { signal?: AbortSignal | null } | undefined)?.signal ?? undefined;
      const signal = initSignal ?? requestOptions.signal ?? undefined;
      const mergedHeaders = new Headers(
        (init?.headers as HeadersInit | undefined) ??
          (requestOptions.headers as HeadersInit | undefined),
      );
      const body = requestOptions.body !== undefined ? requestOptions.body : init?.body;
      const context: MockRequestContext = {
        path,
        method: normalizedMethod,
        params: parseParams(path, requestOptions),
        body,
        headers: mergedHeaders,
        options: requestOptions,
        signal,
      };
      // 匹配始终基于原始 path；`_input` 仅用于满足 fetch 签名。
      if (signal?.aborted) throw abortError();
      const result = await rule.handler(context);
      const response = isMockResponse(result) ? result : undefined;
      const status = response?.status ?? rule.status ?? 200;
      const headers = response?.headers ?? rule.headers;
      const delay = response?.delay ?? rule.delay ?? defaultDelay;
      await wait(delay, signal);
      return buildResponse(response ? response.data : result, status, headers, normalizedMethod);
    };
    return mockFetch as typeof fetch;
  }

  return {
    get rules() {
      return list.slice();
    },
    onUnhandled,
    add(rule: MockRule) {
      list.push(rule);
      return () => {
        const index = list.indexOf(rule);
        if (index >= 0) list.splice(index, 1);
      };
    },
    clear() {
      list.length = 0;
    },
    resolve,
  };
}
