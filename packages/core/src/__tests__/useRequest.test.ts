import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  RequestCache,
  clearRequestCache,
  defaultRequestKey,
  useRequest,
} from "../composables/useRequest";

beforeEach(() => {
  clearRequestCache();
});

describe("RequestCache", () => {
  it("命中未过期缓存", () => {
    const cache = new RequestCache();
    cache.set("k", { value: 1 }, 1000);
    expect(cache.get("k", 500, 1200)).toEqual({ value: 1 });
    expect(cache.size).toBe(1);
  });

  it("超过 TTL 失效并移除条目", () => {
    const cache = new RequestCache();
    cache.set("k", 1, 0);
    expect(cache.get("k", 100, 101)).toBeUndefined();
    expect(cache.has("k")).toBe(false);
  });

  it("ttl<=0 视为不读取缓存", () => {
    const cache = new RequestCache();
    cache.set("k", 1, 0);
    expect(cache.get("k", 0, 0)).toBeUndefined();
  });

  it("非法 ttl 视为不命中，非有限容量回退默认上限", () => {
    const cache = new RequestCache(Number.NaN);
    cache.set("k", 1, 0);
    expect(cache.get("k", Number.NaN, 0)).toBeUndefined();
    expect(cache.has("k")).toBe(false);

    for (let index = 0; index < 101; index += 1) cache.set(`key-${index}`, index, index);
    expect(cache.size).toBe(100);
  });

  it("超过容量淘汰最旧条目", () => {
    const cache = new RequestCache(2);
    cache.set("a", 1, 0);
    cache.set("b", 2, 10);
    cache.set("c", 3, 20);
    expect(cache.has("a")).toBe(false);
    expect(cache.has("b")).toBe(true);
    expect(cache.has("c")).toBe(true);
  });
});

describe("defaultRequestKey", () => {
  it("拼接函数名与参数 JSON", () => {
    const named = async (_params: unknown) => null;
    expect(defaultRequestKey(named, { id: 1 })).toBe('named:{"id":1}');
    expect(defaultRequestKey(named, undefined)).toBe("named:undefined");
  });

  it("循环引用参数仍按结构区分，不共用缓存键", () => {
    const named = async (_params: unknown) => null;
    const first: Record<string, unknown> = { id: 1 };
    first.self = first;
    const second: Record<string, unknown> = { id: 2 };
    second.self = second;

    expect(defaultRequestKey(named, first)).toBe(defaultRequestKey(named, first));
    expect(defaultRequestKey(named, first)).not.toBe(defaultRequestKey(named, second));
  });
});

describe("useRequest", () => {
  it("run 驱动 data / loading / error", async () => {
    const req = useRequest<number, string>(async (params) => params.length, { cacheKey: "len" });
    const pending = req.run("abc");
    expect(req.loading.value).toBe(true);
    await pending;
    expect(req.data.value).toBe(3);
    expect(req.loading.value).toBe(false);
    expect(req.error.value).toBeNull();
  });

  it("命中缓存不重复请求，refresh 强制绕过", async () => {
    let calls = 0;
    const req = useRequest<number, void>(
      async () => {
        calls += 1;
        return calls;
      },
      { cacheTime: 1000, cacheKey: "counter" },
    );
    expect(await req.run()).toBe(1);
    expect(await req.run()).toBe(1);
    expect(calls).toBe(1);
    expect(await req.refresh()).toBe(2);
    expect(calls).toBe(2);
  });

  it("缓存命中与网络返回触发同一套 onSuccess / onFinally 生命周期", async () => {
    const onSuccess = vi.fn();
    const onFinally = vi.fn();
    const req = useRequest<number, void>(async () => 42, {
      cacheTime: 1000,
      cacheKey: "lifecycle",
      onSuccess,
      onFinally,
    });

    expect(await req.run()).toBe(42);
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onFinally).toHaveBeenCalledTimes(1);

    // 第二次命中缓存：数据、成功回调与收尾回调都应与网络返回一致
    expect(await req.run()).toBe(42);
    expect(onSuccess).toHaveBeenCalledTimes(2);
    expect(onSuccess).toHaveBeenLastCalledWith(42, undefined);
    expect(onFinally).toHaveBeenCalledTimes(2);
  });

  it("失败时默认保留旧数据", async () => {
    let mode: "ok" | "fail" = "ok";
    const req = useRequest<number, void>(
      async () => {
        if (mode === "fail") throw new Error("boom");
        return 7;
      },
      { initialData: 0, cacheKey: "err" },
    );
    await req.run();
    mode = "fail";
    await req.run();
    expect(req.data.value).toBe(7);
    expect((req.error.value as Error).message).toBe("boom");
  });

  it("keepDataOnError=false 时清空为初始值", async () => {
    const req = useRequest<number, void>(
      async () => {
        throw new Error("boom");
      },
      { initialData: 5, keepDataOnError: false, cacheKey: "reset" },
    );
    await req.run();
    expect(req.data.value).toBe(5);
    expect(req.error.value).toBeInstanceOf(Error);
  });

  it("mutate 支持值更新与函数式更新", () => {
    const req = useRequest<number, void>(async () => 0, { initialData: 1 });
    req.mutate(5);
    expect(req.data.value).toBe(5);
    req.mutate((prev) => (prev ?? 0) + 1);
    expect(req.data.value).toBe(6);
  });

  it("cancel 中止请求且不把 abort 上报为错误", async () => {
    const req = useRequest<number, void>(
      (_params, { signal }) =>
        new Promise<number>((resolve, reject) => {
          signal.addEventListener("abort", () => reject(new Error("aborted")));
          setTimeout(() => resolve(1), 50);
        }),
      { cacheKey: "cancel" },
    );
    const pending = req.run();
    expect(req.loading.value).toBe(true);
    req.cancel();
    await pending;
    expect(req.loading.value).toBe(false);
    expect(req.error.value).toBeNull();
    expect(req.data.value).toBeUndefined();
  });

  it("被新请求取代或取消的旧请求不触发 onFinally", async () => {
    const pending: Array<(value: number) => void> = [];
    const onFinally = vi.fn();
    const req = useRequest<number, void>(
      () =>
        new Promise<number>((resolve) => {
          pending.push(resolve);
        }),
      { onFinally },
    );

    const first = req.run();
    const second = req.run();
    pending[0](1);
    await first;
    expect(onFinally).not.toHaveBeenCalled();
    expect(req.loading.value).toBe(true);

    pending[1](2);
    await second;
    expect(onFinally).toHaveBeenCalledTimes(1);
    expect(req.data.value).toBe(2);
    expect(req.loading.value).toBe(false);

    const third = req.run();
    req.cancel();
    pending[2](3);
    await third;
    expect(onFinally).toHaveBeenCalledTimes(1);
  });

  it("immediate 使用 defaultParams 立即执行", async () => {
    const req = useRequest<number, string>(async (params) => params.length, {
      immediate: true,
      defaultParams: "abcd",
      cacheKey: "immediate",
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(req.data.value).toBe(4);
    expect(req.params.value).toBe("abcd");
  });
});
