import { ofetch, type FetchOptions } from "ofetch";
import { useTagTagConfig } from "./config";
import { readStorage, removeStorage, writeStorage } from "./storage";
import {
  InterceptorManager,
  type HttpErrorContext,
  type HttpRequestContext,
  type HttpResponseContext,
  type Interceptor,
  type InterceptorHandle,
} from "./interceptors";

const requestInterceptors = new InterceptorManager<HttpRequestContext>();
const responseInterceptors = new InterceptorManager<HttpResponseContext>();
const errorInterceptors = new InterceptorManager<HttpErrorContext>();

/** 注册请求拦截器，对全部 `http` 请求生效；返回可卸载句柄。 */
export function addRequestInterceptor(handler: Interceptor<HttpRequestContext>): InterceptorHandle {
  return requestInterceptors.use(handler);
}

/** 注册响应拦截器（成功响应）。 */
export function addResponseInterceptor(
  handler: Interceptor<HttpResponseContext>,
): InterceptorHandle {
  return responseInterceptors.use(handler);
}

/** 注册错误拦截器（网络错误或非 2xx）。 */
export function addErrorInterceptor(handler: Interceptor<HttpErrorContext>): InterceptorHandle {
  return errorInterceptors.use(handler);
}

/** 清空全部拦截器（主要供测试与热重载使用）。 */
export function clearInterceptors(): void {
  requestInterceptors.clear();
  responseInterceptors.clear();
  errorInterceptors.clear();
}

function pathOf(request: string | Request): string {
  return typeof request === "string" ? request : request.url;
}

function methodOf(options: FetchOptions): string {
  return String(options.method ?? "GET").toUpperCase();
}

let unauthorizedHandler: (() => void) | null = null;

/** 注册 401 处理器（在 app 启动时把「清登录态 + 回登录页」接进来）。 */
export function onUnauthorized(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

function tokenKey(): string {
  return `${useTagTagConfig().storagePrefix}:token`;
}

export function getToken(): string | null {
  return readStorage(tokenKey());
}

export function setToken(token: string | null): void {
  if (token) writeStorage(tokenKey(), token);
  else removeStorage(tokenKey());
}

/**
 * 统一 HTTP 客户端。
 *
 * <p>在请求阶段注入 `apiBase` 与 Bearer token；响应 401 时清空令牌并广播
 * `tagtag:unauthorized`，由宿主决定如何跳转登录。
 */
export const http = ofetch.create({
  retry: 0,
  async onRequest({ request, options }) {
    options.baseURL = useTagTagConfig().apiBase;
    const headers = new Headers(options.headers as HeadersInit | undefined);
    const token = getToken();
    if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
    const context: HttpRequestContext = {
      path: pathOf(request),
      method: methodOf(options),
      options,
      headers,
    };
    await requestInterceptors.run(context);
    options.headers = context.headers;
  },
  async onResponse({ request, response, options }) {
    await responseInterceptors.run({
      path: pathOf(request),
      method: methodOf(options),
      status: response.status,
      data: (response as { _data?: unknown })._data,
      options,
    });
  },
  async onRequestError({ request, options, error }) {
    await errorInterceptors.run({
      path: pathOf(request),
      method: methodOf(options),
      error,
      options,
    });
  },
  async onResponseError({ request, response, options, error }) {
    const status = response?.status;
    await errorInterceptors.run({
      path: pathOf(request),
      method: methodOf(options),
      error,
      status,
      options,
    });
    if (status !== 401) return;
    setToken(null);
    unauthorizedHandler?.();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("tagtag:unauthorized"));
    }
  },
});

/* ===================== 重试策略 ===================== */

/** 重试策略。 */
export interface RetryOptions {
  /** 最大重试次数（不含首次执行）。 */
  retries: number;
  /** 首次退避基线（毫秒），后续指数增长。 */
  baseDelay: number;
  /** 单次退避上限（毫秒）。 */
  maxDelay: number;
  /** 触发重试的 HTTP 状态码。 */
  retryStatusCodes: number[];
  /** 允许重试的方法（幂等）。 */
  methods: string[];
}

/** 默认策略：仅对幂等方法重试，指数退避，覆盖超时 / 限流 / 5xx。 */
export const DEFAULT_RETRY: RetryOptions = {
  retries: 2,
  baseDelay: 300,
  maxDelay: 3000,
  retryStatusCodes: [408, 425, 429, 500, 502, 503, 504],
  methods: ["GET", "HEAD", "OPTIONS"],
};

/** 第 `attempt` 次重试的等待时长（attempt 从 1 起，指数增长并封顶）。 */
export function backoffDelay(attempt: number, base = 300, max = 3000): number {
  return Math.min(base * 2 ** Math.max(0, attempt - 1), max);
}

/** 方法是否允许重试（缺省视为 GET）。 */
export function isRetryableMethod(method: string | undefined, methods: string[]): boolean {
  return methods.includes((method ?? "GET").toUpperCase());
}

/** 从错误中读取 HTTP 状态码（兼容 ofetch 的 `error.response.status`）。 */
export function statusOf(error: unknown): number | undefined {
  if (!error || typeof error !== "object") return undefined;
  const status = (error as { response?: { status?: unknown } }).response?.status;
  return typeof status === "number" ? status : undefined;
}

/** 是否为取消错误（取消不应重试）。 */
export function isAbortError(error: unknown): boolean {
  return (
    !!error && typeof error === "object" && (error as { name?: unknown }).name === "AbortError"
  );
}

/** 依据策略判断某错误是否值得重试：网络错误 / 命中状态码，取消除外。 */
export function shouldRetryError(error: unknown, options: RetryOptions): boolean {
  if (isAbortError(error)) return false;
  const status = statusOf(error);
  if (status === undefined) return true;
  return options.retryStatusCodes.includes(status);
}

export interface WithRetryContext {
  /** 注入 sleep，便于测试。 */
  sleep?: (ms: number) => Promise<void>;
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  onRetry?: (error: unknown, attempt: number, delay: number) => void;
  signal?: AbortSignal;
}

/**
 * 以指数退避执行任务，失败按策略重试。
 *
 * <p>纯函数式（不依赖 DOM / 计时器实现），`sleep` 可注入；`signal` 取消后立即停止。
 */
export async function withRetry<T>(
  task: (attempt: number) => Promise<T>,
  options: RetryOptions = DEFAULT_RETRY,
  context: WithRetryContext = {},
): Promise<T> {
  const sleep =
    context.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  let attempt = 0;
  for (;;) {
    try {
      return await task(attempt);
    } catch (error) {
      attempt += 1;
      const retryable =
        attempt <= options.retries &&
        !context.signal?.aborted &&
        (context.shouldRetry?.(error, attempt) ?? shouldRetryError(error, options));
      if (!retryable) throw error;
      const delay = backoffDelay(attempt, options.baseDelay, options.maxDelay);
      context.onRetry?.(error, attempt, delay);
      await sleep(delay);
    }
  }
}

export interface RequestExtras {
  /** 覆盖重试策略：`false`/`0` 关闭，数字为次数，或传部分策略。 */
  retryPolicy?: number | false | Partial<RetryOptions>;
  onRetry?: (error: unknown, attempt: number, delay: number) => void;
}

/**
 * 带重试的请求入口：在 `http` 之上按策略重试幂等请求。
 *
 * <p>`http` 本身保持 `retry: 0`（避免 POST 重复提交）；需要重试时用本函数，
 * 默认只对 GET / HEAD / OPTIONS 生效，可用 `retryPolicy` 调整。
 */
export async function request<T>(
  path: string,
  options: FetchOptions & RequestExtras = {},
): Promise<T> {
  const { retryPolicy, onRetry, ...rest } = options;
  let policy: RetryOptions = { ...DEFAULT_RETRY };
  if (retryPolicy === false || retryPolicy === 0) policy.retries = 0;
  else if (typeof retryPolicy === "number") policy.retries = retryPolicy;
  else if (retryPolicy) policy = { ...policy, ...retryPolicy };

  const method = typeof rest.method === "string" ? rest.method : "GET";
  if (!isRetryableMethod(method, policy.methods)) policy.retries = 0;

  return withRetry<T>(() => http<T>(path, { ...rest, retry: 0 } as FetchOptions<"json">), policy, {
    signal: rest.signal ?? undefined,
    onRetry,
  });
}
