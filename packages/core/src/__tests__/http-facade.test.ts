import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { resetTagTagConfig } from "../config";
import {
  addErrorInterceptor,
  addRequestInterceptor,
  addResponseInterceptor,
  clearInterceptors,
  getToken,
  http,
  onUnauthorized,
  request,
  setToken,
} from "../http";

let storage: Map<string, string>;

beforeEach(() => {
  storage = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, String(value)),
    removeItem: (key: string) => storage.delete(key),
  });
  vi.stubGlobal("window", {
    matchMedia: () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  });
  vi.stubGlobal("document", {
    documentElement: { style: { setProperty: () => {} }, classList: { toggle: () => {} } },
  });
  resetTagTagConfig();
  clearInterceptors();
  onUnauthorized(null);
  setToken(null);
});

afterEach(() => {
  clearInterceptors();
  onUnauthorized(null);
  vi.unstubAllGlobals();
  resetTagTagConfig();
});

describe("http 门面", () => {
  it("setToken / getToken 读写默认上下文令牌", () => {
    expect(getToken()).toBeNull();
    setToken("abc");
    expect(getToken()).toBe("abc");
    setToken(null);
    expect(getToken()).toBeNull();
  });

  it("请求自动拼接 apiBase、注入令牌并执行请求 / 响应拦截器", async () => {
    const calls: Array<{ url: string; auth: string | null; test: string | null }> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const headers = new Headers(init?.headers as HeadersInit | undefined);
        const url =
          typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        calls.push({
          url,
          auth: headers.get("Authorization"),
          test: headers.get("X-Test"),
        });
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }),
    );

    const requestSpy = vi.fn((context) => {
      context.headers.set("X-Test", "1");
    });
    const responseSpy = vi.fn();
    const requestHandle = addRequestInterceptor(requestSpy);
    addResponseInterceptor(responseSpy);
    setToken("token-1");

    const result = await http.get<{ ok: boolean }>("/ok");
    expect(result.ok).toBe(true);
    expect(calls[0]).toEqual({ url: "/api/ok", auth: "Bearer token-1", test: "1" });
    expect(requestSpy).toHaveBeenCalledTimes(1);
    expect(responseSpy).toHaveBeenCalledWith(
      expect.objectContaining({ path: "/api/ok", method: "GET", status: 200 }),
    );

    requestHandle.eject();
    await http.get("/again");
    expect(requestSpy).toHaveBeenCalledTimes(1);
  });

  it("错误拦截器收到状态码，request 历史入口同样走统一客户端", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ message: "boom" }), { status: 500 })),
    );
    const errorSpy = vi.fn();
    addErrorInterceptor(errorSpy);

    await expect(request("/legacy", { method: "POST" })).rejects.toBeTruthy();
    expect(errorSpy).toHaveBeenCalledWith(expect.objectContaining({ status: 500 }));
    const fetchMock = vi.mocked(fetch);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/legacy");
  });

  it("401 清理令牌并通知订阅者，null 可取消订阅", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 401 })),
    );
    const handler = vi.fn();
    onUnauthorized(handler);
    setToken("token-1");

    await expect(http.post("/secure")).rejects.toBeTruthy();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(getToken()).toBeNull();

    onUnauthorized(null);
    setToken("token-2");
    await expect(http.post("/secure")).rejects.toBeTruthy();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("clearInterceptors 清空三类拦截器", () => {
    addRequestInterceptor(() => {});
    addResponseInterceptor(() => {});
    addErrorInterceptor(() => {});
    expect(http.interceptors.request.size).toBe(1);
    expect(http.interceptors.response.size).toBe(1);
    expect(http.interceptors.error.size).toBe(1);

    clearInterceptors();
    expect(http.interceptors.request.size).toBe(0);
    expect(http.interceptors.response.size).toBe(0);
    expect(http.interceptors.error.size).toBe(0);
  });
});
