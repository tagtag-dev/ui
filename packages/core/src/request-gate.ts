/**
 * 请求竞态闸门：为「只保留最后一次请求」的异步流程提供统一的序号 + 取消令牌。
 *
 * <p>`useRequest` 与表格取数等组合式共用这一份实现，避免各自手写
 * `seq + AbortController` 的重复逻辑与取消态判断差异。
 */
export interface RequestLease {
  /** 自增序号，用于判断响应是否为最新一次请求。 */
  id: number;
  /** 取消信号：新请求或 cancel() 会中止旧请求。 */
  signal: AbortSignal;
}

export interface RequestGate {
  /** 开启一次新请求：中止上一次未完成的请求并返回本次租约。 */
  begin(): RequestLease;
  /** 某次租约是否仍是最新请求。 */
  isCurrent(id: number): boolean;
  /** 取消当前请求并让所有进行中的租约失效。 */
  cancel(): void;
}

export function createRequestGate(): RequestGate {
  let seq = 0;
  let controller: AbortController | null = null;
  return {
    begin(): RequestLease {
      const id = ++seq;
      controller?.abort();
      controller = new AbortController();
      return { id, signal: controller.signal };
    },
    isCurrent(id: number): boolean {
      return id === seq;
    },
    cancel(): void {
      seq += 1;
      controller?.abort();
      controller = null;
    },
  };
}
