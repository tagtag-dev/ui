/**
 * 统一 HTTP 客户端（默认上下文门面）。
 *
 * <p>实现位于 `http-client.ts`：`http` 的调用与 `.get/.post/...` 方法走同一套
 * 拦截器、令牌注入与重试策略；本模块同时保留历史函数式入口（`request`、
 * `getToken`、`onUnauthorized` 等），全部委托给默认上下文。
 */
import { getDefaultContext } from "./runtime";
import {
  DEFAULT_RETRY,
  backoffDelay,
  isAbortError,
  isRetryableMethod,
  shouldRetryError,
  statusOf,
  withRetry,
  type HttpClient,
  type RetryOptions,
  type WithRetryContext,
} from "./http-client";
import type {
  HttpErrorContext,
  HttpRequestContext,
  HttpResponseContext,
  Interceptor,
  InterceptorHandle,
} from "./interceptors";

export {
  DEFAULT_RETRY,
  backoffDelay,
  isAbortError,
  isRetryableMethod,
  shouldRetryError,
  statusOf,
  withRetry,
};
export type { HttpClient, RetryOptions, WithRetryContext };
export type { RequestExtras } from "./http-client";

/** 默认上下文的 HTTP 客户端（调用即请求；`.get/.post` 等自带重试策略）。 */
export const http: HttpClient = getDefaultContext().http;

/** 注册请求拦截器，对默认上下文的全部请求生效；返回可卸载句柄。 */
export function addRequestInterceptor(handler: Interceptor<HttpRequestContext>): InterceptorHandle {
  return getDefaultContext().interceptors.request.use(handler);
}

/** 注册响应拦截器（成功响应）。 */
export function addResponseInterceptor(
  handler: Interceptor<HttpResponseContext>,
): InterceptorHandle {
  return getDefaultContext().interceptors.response.use(handler);
}

/** 注册错误拦截器（网络错误或非 2xx）。 */
export function addErrorInterceptor(handler: Interceptor<HttpErrorContext>): InterceptorHandle {
  return getDefaultContext().interceptors.error.use(handler);
}

/** 清空默认上下文的全部拦截器（主要供测试与热重载使用）。 */
export function clearInterceptors(): void {
  const { interceptors } = getDefaultContext();
  interceptors.request.clear();
  interceptors.response.clear();
  interceptors.error.clear();
}

/**
 * 注册 401 处理器（在 app 启动时把「清登录态 + 回登录页」接进来）。
 *
 * <p>保持历史「单个处理器」语义：再次调用会替换上一个；传 `null` 取消。
 * 需要多个订阅时使用 `createTagTag()` 上下文的 `unauthorized` 集合。
 */
export function onUnauthorized(handler: (() => void) | null): void {
  const { unauthorized } = getDefaultContext();
  unauthorized.clear();
  if (handler) unauthorized.add(handler);
}

/** 读取默认上下文的访问令牌。 */
export function getToken(): string | null {
  return getDefaultContext().getToken();
}

/** 写入 / 清除默认上下文的访问令牌。 */
export function setToken(token: string | null): void {
  getDefaultContext().setToken(token);
}

/**
 * 带重试的请求入口（历史 API）。
 *
 * @deprecated 直接调用 `http(path, options)` 或 `http.get/post/...` 即可，
 * 它们共用同一套重试策略；保留本函数仅为兼容既有调用。
 */
export function request<T>(path: string, options: Parameters<HttpClient>[1] = {}): Promise<T> {
  return http<T>(path, options);
}
