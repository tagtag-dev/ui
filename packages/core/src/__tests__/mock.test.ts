import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { createHttpClient } from "../http-client";
import { createMockAdapter, mockResponse, type MockRule } from "../mock";
import { createTagTag } from "../runtime";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function makeClient(rules: MockRule[], options: Parameters<typeof createMockAdapter>[1] = {}) {
  const mock = createMockAdapter(rules, options);
  const client = createHttpClient({ baseURL: () => "/api", mock });
  return { mock, client };
}

describe("createMockAdapter", () => {
  it("按方法与路径命中规则，解析 query / params 并返回 JSON 数据", async () => {
    const handler = vi.fn(({ path, method, params }) => ({
      path,
      method,
      page: params.page,
      keyword: params.q,
    }));
    const { client } = makeClient([{ method: "get", path: "/users", handler }]);

    const result = await client.get<{ path: string; method: string; page: number }>("/users", {
      params: { page: 2 },
    });
    expect(result).toMatchObject({ path: "/users", method: "GET", page: 2 });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("POST 请求把原始 body 与状态码交给 handler，支持动态 mockResponse", async () => {
    const handler = vi.fn(({ body }) => body);
    const { client } = makeClient([
      {
        method: "POST",
        path: "/users",
        status: 201,
        handler: () => mockResponse({ id: 9 }, { status: 202, headers: { "x-source": "mock" } }),
      },
      { method: "POST", path: "/echo", handler },
    ]);

    const created = await client.post<{ id: number }>("/users", { body: { name: "林可" } });
    expect(created).toEqual({ id: 9 });

    const echoed = await client.post<{ name: string }>("/echo", { body: { name: "林可" } });
    expect(echoed).toEqual({ name: "林可" });
    expect(handler).toHaveBeenCalledWith(expect.objectContaining({ method: "POST" }));
  });

  it("支持通配符 / 正则 / 函数路径与字符串响应", async () => {
    const { client } = makeClient([
      { method: "GET", path: "/assets/*", handler: () => "ok" },
      { method: "GET", path: /^\/orders\/\d+$/, handler: () => ({ id: 1 }) },
      { method: "GET", path: (path) => path.startsWith("/flag"), handler: () => true },
    ]);

    expect(await client.get("/assets/logo.svg")).toBe("ok");
    expect(await client.get("/orders/42")).toEqual({ id: 1 });
    expect(await client.get("/flag/on")).toBe(true);
  });

  it("支持 only-once、add 移除与 clear 清空规则", async () => {
    const { client, mock } = makeClient([
      { path: "/once", once: true, handler: () => 1 },
      { path: "/temp", handler: () => 2 },
    ]);
    expect(await client.get("/once")).toBe(1);
    expect(mock.rules).toHaveLength(1);

    const remove = mock.add({ path: "/added", handler: () => 3 });
    expect(await client.get("/added")).toBe(3);
    remove();
    expect(mock.rules).toHaveLength(1);

    mock.clear();
    expect(mock.rules).toHaveLength(0);
  });

  it("未命中默认透传真实 fetch；strict 模式直接报错", async () => {
    const realFetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ live: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
    );
    vi.stubGlobal("fetch", realFetch);

    const { client } = makeClient([{ path: "/mock", handler: () => 1 }]);
    expect(await client.get("/live")).toEqual({ live: true });
    expect(realFetch).toHaveBeenCalledTimes(1);

    const strict = createHttpClient({
      baseURL: () => "/api",
      mock: createMockAdapter([], { onUnhandled: "error" }),
    });
    await expect(strict.get("/missing")).rejects.toThrow("未匹配到 Mock 规则：GET /missing");
  });

  it("非 2xx 状态交给 ofetch 抛出，并可被重试与拦截器观测", async () => {
    let calls = 0;
    const { client } = makeClient([
      {
        method: "GET",
        path: "/flaky",
        handler: () => {
          calls += 1;
          return calls === 1 ? mockResponse({ message: "boom" }, { status: 503 }) : { ok: true };
        },
      },
      { method: "POST", path: "/bad", status: 400, handler: () => ({ message: "参数错误" }) },
    ]);

    const onResponse = vi.fn();
    const onError = vi.fn();
    client.interceptors.response.use((context) => {
      onResponse(context);
    });
    client.interceptors.error.use((context) => {
      onError(context);
    });

    const result = await client.get<{ ok: boolean }>("/flaky", {
      retryPolicy: { retries: 1, baseDelay: 1, maxDelay: 1, retryStatusCodes: [503] },
    });
    expect(result).toEqual({ ok: true });
    expect(calls).toBe(2);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onResponse).toHaveBeenCalledTimes(1);

    await expect(client.post("/bad", { body: {} })).rejects.toMatchObject({
      response: { status: 400 },
    });
  });

  it("携带令牌注入与 401 处理，支持 AbortSignal 取消与延迟", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const clearToken = vi.fn();
    const onUnauthorized = vi.fn();
    const mock = createMockAdapter([
      {
        method: "GET",
        path: "/secure",
        delay: 30,
        handler: ({ headers }) => ({ auth: headers.get("Authorization") }),
      },
      { method: "GET", path: "/unauthorized", status: 401, handler: () => ({}) },
    ]);
    const client = createHttpClient({
      baseURL: () => "/api",
      getToken: () => "token-9",
      clearToken,
      onUnauthorized,
      mock,
    });

    const controller = new AbortController();
    const pending = client.get("/secure", { signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });

    const secure = await client.get<{ auth: string }>("/secure");
    expect(secure.auth).toBe("Bearer token-9");
    expect(fetchSpy).not.toHaveBeenCalled();

    await expect(client.get("/unauthorized", { retryPolicy: false })).rejects.toBeTruthy();
    expect(clearToken).toHaveBeenCalled();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it("非有限延迟直接返回，不会挂起", async () => {
    const { client } = makeClient([
      { path: "/infinity", delay: Number.POSITIVE_INFINITY, handler: () => 1 },
      { path: "/nan", delay: Number.NaN, handler: () => 2 },
    ]);

    await expect(client.get("/infinity")).resolves.toBe(1);
    await expect(client.get("/nan")).resolves.toBe(2);
  });

  it("通过 createTagTag 上下文注入 Mock 并驱动 useRequest", async () => {
    const mock = createMockAdapter([{ path: "/profile", handler: () => ({ name: "林可" }) }]);
    const tagtag = createTagTag({ config: { apiBase: "/api" }, mock });
    expect(tagtag.mock).toBe(mock);
    const profile = await tagtag.http.get<{ name: string }>("/profile");
    expect(profile).toEqual({ name: "林可" });
  });
});
