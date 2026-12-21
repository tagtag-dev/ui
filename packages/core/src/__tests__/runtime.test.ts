import { createPinia, setActivePinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { createTagTag, patchTagTagConfig, useTagTag } from "../runtime";
import { useAuthStore } from "../auth";
import type { TagTagAuthAdapter } from "../auth-adapter";
import { createPersistedState } from "../persisted";
import { createHttpClient } from "../http-client";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("createTagTag · 实例隔离", () => {
  it("每个上下文拥有独立配置与消息总线", () => {
    const a = createTagTag({ config: { appName: "app-a", storagePrefix: "a" } });
    const b = createTagTag({ config: { appName: "app-b", storagePrefix: "b" } });

    expect(a.config.appName).toBe("app-a");
    expect(b.config.appName).toBe("app-b");

    const driver = { add: vi.fn(), update: vi.fn(), remove: vi.fn(), clear: vi.fn() };
    a.messages.connectDriver(driver);
    a.messages.success("来自 A");
    expect(driver.add).toHaveBeenCalledTimes(1);
    expect(b.messages.active.size).toBe(0);
  });

  it("绑定 Pinia 后 Store 读取对应上下文的配置前缀", async () => {
    const storage = new Map<string, string>();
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
    });
    vi.stubGlobal("document", { documentElement: { style: { setProperty: () => {} } } });

    const pinia = createPinia();
    setActivePinia(pinia);
    const ctx = createTagTag({ config: { demo: true, storagePrefix: "tenant-x" }, pinia });
    ctx.install({ provide: () => {} } as never);
    expect(useTagTag(pinia)).toBe(ctx);

    const auth = useAuthStore(pinia);
    await auth.login({ username: "any", password: "any" });
    expect(auth.isAuthenticated).toBe(true);
    expect(storage.get("tenant-x:token")).toBe("demo-token");
  });

  it("patchTagTagConfig 更新当前上下文且不影响独立实例", () => {
    const isolated = createTagTag({ config: { appName: "ctx-a" } });
    patchTagTagConfig({ adminTitle: "动态标题" });
    expect(useTagTag().config.adminTitle).toBe("动态标题");
    expect(isolated.config.adminTitle).not.toBe("动态标题");
  });

  it("支持注入自定义鉴权适配器", async () => {
    const adapter: TagTagAuthAdapter = {
      login: async () => ({
        token: "custom-token",
        user: { id: "9", username: "custom", displayName: "自定义用户" },
        roles: ["MEMBER"],
        permissions: ["order:view"],
      }),
      fetchSession: async () => ({
        user: { id: "9", username: "custom", displayName: "自定义用户" },
        roles: ["MEMBER"],
        permissions: ["order:view"],
      }),
    };
    const storage = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, String(value)),
      removeItem: (key: string) => storage.delete(key),
    });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {} });
    vi.stubGlobal("document", { documentElement: { style: { setProperty: () => {} } } });
    const pinia = createPinia();
    setActivePinia(pinia);
    const ctx = createTagTag({
      config: { demo: false, storagePrefix: "custom" },
      auth: adapter,
      pinia,
    });
    ctx.install({ provide: () => {} } as never);

    const auth = useAuthStore(pinia);
    await auth.login({ username: "custom", password: "x" });
    expect(auth.displayName).toBe("自定义用户");
    expect(auth.hasPermission("order:view")).toBe(true);
    expect(ctx.getToken()).toBe("custom-token");
  });
});

describe("createHttpClient", () => {
  it("注入 Bearer token 并按幂等方法重试，401 触发统一回调", async () => {
    const calls: Array<{ url: string; auth: string | null }> = [];
    let failures = 1;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers as HeadersInit | undefined);
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      calls.push({ url, auth: headers.get("Authorization") });
      if (failures > 0) {
        failures -= 1;
        return new Response(JSON.stringify({ message: "boom" }), { status: 503 });
      }
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const onUnauthorized = vi.fn();
    const clearToken = vi.fn();
    const client = createHttpClient({
      baseURL: () => "/api",
      getToken: () => "token-1",
      clearToken,
      onUnauthorized,
      retry: { retries: 1, baseDelay: 1, maxDelay: 1, retryStatusCodes: [503], methods: ["GET"] },
    });

    const result = await client<{ ok: boolean }>("/ping");
    expect(result.ok).toBe(true);
    expect(calls.length).toBe(2);
    expect(calls[0]?.url).toBe("/api/ping");
    expect(calls[0]?.auth).toBe("Bearer token-1");
    expect(onUnauthorized).not.toHaveBeenCalled();

    // POST 不重试
    failures = 1;
    await expect(client.post("/write", { body: { a: 1 } })).rejects.toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(3);

    // 401 触发回调
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 401 })),
    );
    await expect(client.get("/secure")).rejects.toBeTruthy();
    expect(clearToken).toHaveBeenCalled();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});

describe("createPersistedState", () => {
  it("持久化、损坏回落与跨标签同步", () => {
    const storage = new Map<string, string>();
    const listeners: Array<(event: StorageEvent) => void> = [];
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, String(value)),
      removeItem: (key: string) => storage.delete(key),
    });
    vi.stubGlobal("window", {
      addEventListener: (_type: string, fn: (event: StorageEvent) => void) => listeners.push(fn),
      removeEventListener: () => {},
    });

    const persisted = createPersistedState<{ mode: string }>({
      key: "demo:prefs",
      defaultValue: () => ({ mode: "system" }),
      parse: (raw, fallback) => {
        const parsed = JSON.parse(raw) as { mode?: string };
        return parsed.mode ? { mode: parsed.mode } : fallback();
      },
      syncTabs: true,
    });

    expect(persisted.state.value.mode).toBe("system");
    persisted.state.value = { mode: "dark" };
    persisted.persist();
    expect(JSON.parse(storage.get("demo:prefs") ?? "{}").mode).toBe("dark");

    listeners[0]?.({
      key: "demo:prefs",
      newValue: JSON.stringify({ mode: "light" }),
    } as StorageEvent);
    expect(persisted.state.value.mode).toBe("light");

    listeners[0]?.({ key: "demo:prefs", newValue: "{broken" } as StorageEvent);
    expect(persisted.state.value.mode).toBe("light");

    listeners[0]?.({ key: "demo:prefs", newValue: null } as StorageEvent);
    expect(persisted.state.value.mode).toBe("system");
    persisted.dispose();
  });

  it("reload 时 parse 返回 undefined 回落到默认值", () => {
    const storage = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, String(value)),
      removeItem: (key: string) => storage.delete(key),
    });

    const persisted = createPersistedState<{ mode: string }>({
      key: "demo:undefined",
      defaultValue: () => ({ mode: "system" }),
      parse: () => undefined as unknown as { mode: string },
    });
    persisted.state.value = { mode: "dark" };
    persisted.reload(JSON.stringify({ mode: "light" }));
    expect(persisted.state.value.mode).toBe("system");
  });
});
