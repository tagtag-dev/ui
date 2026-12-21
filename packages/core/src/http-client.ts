/**
 * 可注入的 HTTP 客户端工厂。
 *
 * <p>把 baseURL、token、拦截器、401 处理与重试策略全部收进一个实例，
 * 让「多个应用实例 / 多租户 / SSR」与「单元测试」各自拥有独立边界；
 * `@tagjs/core` 的默认 `http` 只是默认上下文里的一个实例。
 *
 * <p>重试策略内聚到实例方法上：`http.get/post/...` 与 `http.request` 走同一套逻辑，
 * 幂等方法（GET/HEAD/OPTIONS）默认按指数退避重试，非幂等方法默认不重试。
 */
import { ofetch, type $Fetch, type FetchOptions } from "ofetch";
import {
  InterceptorManager,
  type HttpErrorContext,
  type HttpRequestContext,
  type HttpResponseContext,
  type Interceptor,
  type InterceptorHandle,
} from "./interceptors";
import type { MockAdapter } from "./mock";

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
  const safeBase = Number.isFinite(base) && base >= 0 ? base : 300;
  const safeMax = Number.isFinite(max) && max >= 0 ? max : 3000;
  const safeAttempt = Number.isFinite(attempt) ? Math.max(0, Math.floor(attempt) - 1) : 0;
  // 指数封顶到 60，避免超大 attempt 让 2 ** n 溢出为 Infinity 后再乘出 NaN。
  const delay = safeBase * 2 ** Math.min(safeAttempt, 60);
  return Math.min(delay, safeMax);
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

/** 等待退避时长，但若 signal 在等待期间取消则立即以取消错误结束。 */
function waitDelay(
  ms: number,
  signal: AbortSignal | undefined,
  sleep: (ms: number) => Promise<void>,
) {
  if (!signal) return sleep(ms);
  if (signal.aborted) return Promise.reject(abortError(signal));
  return new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      signal.removeEventListener("abort", onAbort);
      reject(abortError(signal));
    };
    signal.addEventListener("abort", onAbort, { once: true });
    sleep(ms).then(
      () => {
        signal.removeEventListener("abort", onAbort);
        resolve();
      },
      (error) => {
        signal.removeEventListener("abort", onAbort);
        reject(error);
      },
    );
  });
}

function abortError(signal: AbortSignal): unknown {
  return signal.reason ?? new DOMException("aborted", "AbortError");
}

/** 以指数退避执行任务，失败按策略重试。 */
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
      await waitDelay(delay, context.signal, sleep);
    }
  }
}

export interface RequestExtras {
  /** 覆盖重试策略：`false`/`0` 关闭，数字为次数，或传部分策略。 */
  retryPolicy?: number | false | Partial<RetryOptions>;
  onRetry?: (error: unknown, attempt: number, delay: number) => void;
}

/* ===================== 拦截器组 ===================== */

export interface HttpClientInterceptors {
  request: InterceptorManager<HttpRequestContext>;
  response: InterceptorManager<HttpResponseContext>;
  error: InterceptorManager<HttpErrorContext>;
}

export function createHttpInterceptors(): HttpClientInterceptors {
  return {
    request: new InterceptorManager<HttpRequestContext>(),
    response: new InterceptorManager<HttpResponseContext>(),
    error: new InterceptorManager<HttpErrorContext>(),
  };
}

/* ===================== 客户端 ===================== */

export interface HttpClientOptions {
  /** 解析请求基址（惰性读取，便于配置变更后立即生效）。 */
  baseURL: () => string;
  /** 读取当前访问令牌。 */
  getToken?: () => string | null;
  /** 401 时清除本地令牌。 */
  clearToken?: () => void;
  /** 拦截器组；不传则自建。 */
  interceptors?: HttpClientInterceptors;
  /** 401 时的统一处理（清态 + 跳转由上下文汇总订阅）。 */
  onUnauthorized?: () => void;
  /** 默认重试策略，默认 {@link DEFAULT_RETRY}。 */
  retry?: RetryOptions;
  /** Mock 适配器：命中的请求替换底层 fetch，其余按 `onUnhandled` 策略处理。 */
  mock?: MockAdapter;
}

/** 统一 HTTP 客户端：可直接调用，也可用 `.get/.post/...` 或 `.request`。 */
export interface HttpClient {
  <T = unknown>(path: string, options?: FetchOptions & RequestExtras): Promise<T>;
  request<T = unknown>(path: string, options?: FetchOptions & RequestExtras): Promise<T>;
  get<T = unknown>(path: string, options?: FetchOptions & RequestExtras): Promise<T>;
  post<T = unknown>(path: string, options?: FetchOptions & RequestExtras): Promise<T>;
  put<T = unknown>(path: string, options?: FetchOptions & RequestExtras): Promise<T>;
  patch<T = unknown>(path: string, options?: FetchOptions & RequestExtras): Promise<T>;
  delete<T = unknown>(path: string, options?: FetchOptions & RequestExtras): Promise<T>;
  head<T = unknown>(path: string, options?: FetchOptions & RequestExtras): Promise<T>;
  /** 底层 ofetch 实例（需要绕过重试或读取原始响应时使用）。 */
  raw: $Fetch;
  /** 该实例持有的拦截器组。 */
  interceptors: HttpClientInterceptors;
}

function pathOf(request: string | Request): string {
  return typeof request === "string" ? request : request.url;
}

function methodOf(options: FetchOptions): string {
  return String(options.method ?? "GET").toUpperCase();
}

function resolvePolicy(request: FetchOptions & RequestExtras, base: RetryOptions): RetryOptions {
  const { retryPolicy } = request;
  const policy: RetryOptions = { ...base };
  if (retryPolicy === false || retryPolicy === 0) policy.retries = 0;
  else if (typeof retryPolicy === "number") policy.retries = retryPolicy;
  else if (retryPolicy) Object.assign(policy, retryPolicy);
  // 次数归一化为非负整数；非有限值（如 Infinity / NaN）回退为不重试，避免死循环。
  policy.retries = Number.isFinite(policy.retries) ? Math.max(0, Math.floor(policy.retries)) : 0;
  if (!Array.isArray(policy.methods)) policy.methods = DEFAULT_RETRY.methods;
  if (!Array.isArray(policy.retryStatusCodes))
    policy.retryStatusCodes = DEFAULT_RETRY.retryStatusCodes;
  const method = typeof request.method === "string" ? request.method : "GET";
  if (!isRetryableMethod(method, policy.methods)) policy.retries = 0;
  return policy;
}

/**
 * 创建独立的 HTTP 客户端实例。
 *
 * <p>在请求阶段注入 `baseURL` 与 Bearer token；401 时清空令牌并调用
 * `onUnauthorized`；方法级调用自动按策略重试幂等请求。
 */
export function createHttpClient(options: HttpClientOptions): HttpClient {
  const interceptors = options.interceptors ?? createHttpInterceptors();
  const defaultRetry = options.retry ?? DEFAULT_RETRY;

  const raw = ofetch.create({
    retry: 0,
    async onRequest({ request, options: fetchOptions }) {
      if (fetchOptions.baseURL === undefined) fetchOptions.baseURL = options.baseURL();
      const headers = new Headers(fetchOptions.headers as HeadersInit | undefined);
      const token = options.getToken?.();
      if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
      const context: HttpRequestContext = {
        path: pathOf(request),
        method: methodOf(fetchOptions),
        options: fetchOptions,
        headers,
      };
      await interceptors.request.run(context);
      fetchOptions.headers = context.headers;
    },
    async onResponse({ request, response, options: fetchOptions }) {
      await interceptors.response.run({
        path: pathOf(request),
        method: methodOf(fetchOptions),
        status: response.status,
        data: (response as { _data?: unknown })._data,
        options: fetchOptions,
      });
    },
    async onRequestError({ request, options: fetchOptions, error }) {
      await interceptors.error.run({
        path: pathOf(request),
        method: methodOf(fetchOptions),
        error,
        options: fetchOptions,
      });
    },
    async onResponseError({ request, response, options: fetchOptions, error }) {
      const status = response?.status;
      await interceptors.error.run({
        path: pathOf(request),
        method: methodOf(fetchOptions),
        error,
        status,
        options: fetchOptions,
      });
      if (status !== 401) return;
      notifyUnauthorized();
    },
  });

  const notifyUnauthorized = (): void => {
    options.clearToken?.();
    options.onUnauthorized?.();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("tagtag:unauthorized"));
    }
  };

  async function readMockBody(response: Response): Promise<unknown> {
    if (response.status === 204 || response.status === 205 || response.status === 304) {
      return undefined;
    }
    const text = await response.text();
    if (!text) return undefined;
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("json")) return text;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }

  function mockHttpError(path: string, method: string, response: Response, data: unknown): Error {
    const error = new Error(
      `[${method}] ${JSON.stringify(path)}: ${response.status} ${response.statusText}`,
    ) as Error & Record<string, unknown>;
    error.name = "FetchError";
    error.status = response.status;
    error.statusCode = response.status;
    error.statusText = response.statusText;
    error.data = data;
    error.response = response;
    return error;
  }

  async function executeMock<T>(
    mockFetch: typeof fetch,
    path: string,
    fetchOptions: FetchOptions,
  ): Promise<T> {
    const method = methodOf(fetchOptions);
    const headers = new Headers(fetchOptions.headers as HeadersInit | undefined);
    const token = options.getToken?.();
    if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
    const requestContext: HttpRequestContext = {
      path,
      method,
      options: fetchOptions,
      headers,
    };
    await interceptors.request.run(requestContext);

    let response: Response;
    try {
      response = await mockFetch(path, {
        method,
        headers: requestContext.headers,
        body: fetchOptions.body as BodyInit | undefined,
        signal: fetchOptions.signal ?? undefined,
      } as RequestInit);
    } catch (error) {
      await interceptors.error.run({ path, method, error, options: fetchOptions });
      throw error;
    }

    const data = await readMockBody(response);
    if (!response.ok) {
      const error = mockHttpError(path, method, response, data);
      await interceptors.error.run({
        path,
        method,
        error,
        status: response.status,
        options: fetchOptions,
      });
      if (response.status === 401) notifyUnauthorized();
      throw error;
    }
    await interceptors.response.run({
      path,
      method,
      status: response.status,
      data,
      options: fetchOptions,
    });
    return data as T;
  }

  const request = async <T>(
    path: string,
    requestOptions: FetchOptions & RequestExtras = {},
  ): Promise<T> => {
    const { retryPolicy: _policy, onRetry, ...fetchOptions } = requestOptions;
    const policy = resolvePolicy(requestOptions, defaultRetry);
    const method = methodOf(fetchOptions);
    const mockFetch = options.mock?.resolve(method, path, fetchOptions);
    if (options.mock && !mockFetch && options.mock.onUnhandled === "error") {
      throw new Error(`未匹配到 Mock 规则：${method} ${path}`);
    }
    return withRetry<T>(
      () =>
        mockFetch
          ? executeMock<T>(mockFetch, path, fetchOptions)
          : raw<T>(path, { ...fetchOptions, retry: 0 } as FetchOptions<"json">),
      policy,
      {
        signal: fetchOptions.signal ?? undefined,
        onRetry,
      },
    );
  };

  const withMethod =
    (method: string) =>
    <T>(path: string, requestOptions: FetchOptions & RequestExtras = {}): Promise<T> =>
      request<T>(path, { ...requestOptions, method } as FetchOptions & RequestExtras);

  const client = ((path: string, requestOptions?: FetchOptions & RequestExtras) =>
    request(path, requestOptions)) as HttpClient;
  client.request = request;
  client.get = withMethod("GET");
  client.post = withMethod("POST");
  client.put = withMethod("PUT");
  client.patch = withMethod("PATCH");
  client.delete = withMethod("DELETE");
  client.head = withMethod("HEAD");
  client.raw = raw;
  client.interceptors = interceptors;
  return client;
}

/** 直接注册拦截器到任意拦截器组，返回可卸载句柄。 */
export function addInterceptor<C>(
  manager: InterceptorManager<C>,
  handler: Interceptor<C>,
): InterceptorHandle {
  return manager.use(handler);
}
