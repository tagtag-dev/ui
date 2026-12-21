/**
 * 请求 / 响应 / 错误拦截器。
 *
 * <p>与具体 HTTP 实现解耦：核心是泛型 {@link InterceptorManager}，只负责按注册
 * 顺序串行执行处理器；HTTP 层把 ofetch 的钩子适配成 {@link HttpRequestContext}
 * 等上下文再交给它。宿主只需 `addRequestInterceptor(...)` 注册，即可对全部请求
 * 生效，无需依赖业务或具体服务实例。
 */
import type { FetchOptions } from "ofetch";

/** 拦截器返回的卸载句柄。 */
export interface InterceptorHandle {
  /** 移除该拦截器（幂等）。 */
  eject(): void;
}

/** 拦截器处理器：可同步或异步，通过修改传入的上下文生效。 */
export type Interceptor<C> = (context: C) => void | Promise<void>;

/**
 * 通用拦截器管理器。
 *
 * <p>按注册顺序串行执行；处理器抛错会中断后续并向上冒泡，交由调用方决定处理方式。
 */
export class InterceptorManager<C> {
  private handlers = new Map<number, Interceptor<C>>();
  private seq = 0;

  /** 注册拦截器，返回可 `eject()` 的句柄。 */
  use(handler: Interceptor<C>): InterceptorHandle {
    const id = ++this.seq;
    this.handlers.set(id, handler);
    return { eject: () => this.eject(id) };
  }

  /** 按内部 id 移除（通常用句柄的 `eject()`）。 */
  eject(id: number): void {
    this.handlers.delete(id);
  }

  /** 清空全部拦截器。 */
  clear(): void {
    this.handlers.clear();
  }

  /** 当前注册数量。 */
  get size(): number {
    return this.handlers.size;
  }

  /** 依次执行拦截器；运行期间的注册 / 移除不影响本轮。 */
  async run(context: C): Promise<void> {
    for (const handler of Array.from(this.handlers.values())) {
      await handler(context);
    }
  }
}

/** 请求上下文：拦截器可修改 `options` / `headers`。 */
export interface HttpRequestContext {
  /** 请求路径（相对 `apiBase`）。 */
  path: string;
  /** 大写 HTTP 方法。 */
  method: string;
  /** 可变请求选项。 */
  options: FetchOptions;
  /** 可变请求头（运行结束后会写回 `options.headers`）。 */
  headers: Headers;
}

/** 响应上下文（成功响应）。 */
export interface HttpResponseContext {
  path: string;
  method: string;
  status: number;
  /** 已解析的响应体。 */
  data: unknown;
  options: FetchOptions;
}

/** 错误上下文（网络错误或非 2xx 响应）。 */
export interface HttpErrorContext {
  path: string;
  method: string;
  error: unknown;
  /** 有 HTTP 响应时的状态码。 */
  status?: number;
  options?: FetchOptions;
}
