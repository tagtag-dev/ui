import { describe, expect, it } from "vite-plus/test";
import {
  DEFAULT_RETRY,
  backoffDelay,
  isAbortError,
  isRetryableMethod,
  shouldRetryError,
  statusOf,
  withRetry,
} from "../http-client";

const noSleep = async (): Promise<void> => {};

function httpError(status: number): Error {
  return Object.assign(new Error(`HTTP ${status}`), { response: { status } });
}

describe("重试策略纯函数", () => {
  it("backoffDelay 指数增长并封顶", () => {
    expect(backoffDelay(1, 300, 3000)).toBe(300);
    expect(backoffDelay(2, 300, 3000)).toBe(600);
    expect(backoffDelay(3, 300, 3000)).toBe(1200);
    expect(backoffDelay(10, 300, 3000)).toBe(3000);
  });

  it("backoffDelay 对非有限输入归一化为安全值", () => {
    expect(backoffDelay(Number.NaN, 300, 3000)).toBe(300);
    expect(backoffDelay(2, Number.NaN, 3000)).toBe(600);
    expect(backoffDelay(2, 300, Number.NaN)).toBe(600);
    expect(backoffDelay(Number.POSITIVE_INFINITY, 300, 3000)).toBe(300);
    expect(backoffDelay(10, 0, 3000)).toBe(0);
    expect(Number.isFinite(backoffDelay(1e9, 300, 3000))).toBe(true);
  });

  it("isRetryableMethod 默认 GET，POST 不重试", () => {
    expect(isRetryableMethod(undefined, DEFAULT_RETRY.methods)).toBe(true);
    expect(isRetryableMethod("get", DEFAULT_RETRY.methods)).toBe(true);
    expect(isRetryableMethod("POST", DEFAULT_RETRY.methods)).toBe(false);
  });

  it("statusOf / isAbortError 解析错误形态", () => {
    expect(statusOf(httpError(503))).toBe(503);
    expect(statusOf(new Error("net"))).toBeUndefined();
    expect(statusOf(null)).toBeUndefined();
    expect(isAbortError(new DOMException("aborted", "AbortError"))).toBe(true);
    expect(isAbortError(new Error("x"))).toBe(false);
  });

  it("shouldRetryError：网络/5xx/429 重试，4xx/取消不重试", () => {
    expect(shouldRetryError(new Error("net"), DEFAULT_RETRY)).toBe(true);
    expect(shouldRetryError(httpError(503), DEFAULT_RETRY)).toBe(true);
    expect(shouldRetryError(httpError(429), DEFAULT_RETRY)).toBe(true);
    expect(shouldRetryError(httpError(400), DEFAULT_RETRY)).toBe(false);
    expect(shouldRetryError(new DOMException("a", "AbortError"), DEFAULT_RETRY)).toBe(false);
  });
});

describe("withRetry", () => {
  it("失败后重试直至成功", async () => {
    let calls = 0;
    const result = await withRetry(
      async () => {
        calls += 1;
        if (calls < 3) throw new Error("net");
        return "ok";
      },
      { ...DEFAULT_RETRY, retries: 5 },
      { sleep: noSleep },
    );
    expect(result).toBe("ok");
    expect(calls).toBe(3);
  });

  it("超过最大次数后抛出最后错误", async () => {
    let calls = 0;
    await expect(
      withRetry(
        async () => {
          calls += 1;
          throw httpError(503);
        },
        { ...DEFAULT_RETRY, retries: 2 },
        { sleep: noSleep },
      ),
    ).rejects.toThrow("HTTP 503");
    expect(calls).toBe(3);
  });

  it("自定义 shouldRetry=false 时立即抛出", async () => {
    let calls = 0;
    await expect(
      withRetry(
        async () => {
          calls += 1;
          throw new Error("x");
        },
        { ...DEFAULT_RETRY, retries: 3 },
        { sleep: noSleep, shouldRetry: () => false },
      ),
    ).rejects.toThrow("x");
    expect(calls).toBe(1);
  });

  it("signal 取消后不再重试", async () => {
    const controller = new AbortController();
    let calls = 0;
    await expect(
      withRetry(
        async () => {
          calls += 1;
          controller.abort();
          throw new Error("x");
        },
        { ...DEFAULT_RETRY, retries: 3 },
        { sleep: noSleep, signal: controller.signal },
      ),
    ).rejects.toThrow("x");
    expect(calls).toBe(1);
  });

  it("退避等待期间取消会立即终止且不再重试", async () => {
    const controller = new AbortController();
    let calls = 0;
    let resolveSleep: (() => void) | undefined;
    const pendingSleep = () =>
      new Promise<void>((resolve) => {
        resolveSleep = resolve;
      });
    const run = withRetry(
      async () => {
        calls += 1;
        throw new Error("net");
      },
      { ...DEFAULT_RETRY, retries: 3 },
      { sleep: pendingSleep, signal: controller.signal },
    );
    // 等第一次失败进入退避等待后再取消。
    await Promise.resolve();
    await Promise.resolve();
    controller.abort();
    resolveSleep?.();
    await expect(run).rejects.toBe(controller.signal.reason);
    expect(calls).toBe(1);
  });

  it("onRetry 收到退避时长", async () => {
    const delays: number[] = [];
    let calls = 0;
    await withRetry(
      async () => {
        calls += 1;
        if (calls < 2) throw new Error("x");
        return 9;
      },
      { ...DEFAULT_RETRY, retries: 2 },
      { sleep: noSleep, onRetry: (_error, _attempt, delay) => delays.push(delay) },
    );
    expect(delays).toEqual([300]);
  });

  it("retries=0 时只执行一次", async () => {
    let calls = 0;
    await expect(
      withRetry(
        async () => {
          calls += 1;
          throw new Error("x");
        },
        { ...DEFAULT_RETRY, retries: 0 },
        { sleep: noSleep },
      ),
    ).rejects.toThrow("x");
    expect(calls).toBe(1);
  });
});
