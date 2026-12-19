import { describe, expect, it, vi } from "vite-plus/test";
import {
  DEMO_TOKEN,
  createDemoAuthAdapter,
  httpAuthAdapter,
  resolveAuthAdapter,
  type TagTagAuthAdapter,
} from "../auth-adapter";
import type { HttpClient } from "../http-client";

describe("auth adapter", () => {
  it("演示适配器返回固定管理员会话", async () => {
    const user = { id: "9", username: "demo", displayName: "演示用户" };
    const adapter = createDemoAuthAdapter(user);
    expect(adapter.demo).toBe(true);

    const result = await adapter.login({ username: "any", password: "any" }, vi.fn() as never);
    expect(result).toEqual({
      token: DEMO_TOKEN,
      user,
      roles: ["ADMIN"],
      permissions: ["*"],
    });
    await expect(adapter.fetchSession(vi.fn() as never)).resolves.toEqual({
      user,
      roles: ["ADMIN"],
      permissions: ["*"],
    });
  });

  it("HTTP 适配器按约定调用 /auth 接口", async () => {
    const http = vi.fn(async (path: string, options?: unknown) => ({ path, options }));
    const adapter = httpAuthAdapter();

    await adapter.login({ username: "u", password: "p" }, http as unknown as HttpClient);
    expect(http).toHaveBeenCalledWith("/auth/login", {
      method: "POST",
      body: { username: "u", password: "p" },
    });

    await adapter.fetchSession(http as unknown as HttpClient);
    expect(http).toHaveBeenCalledWith("/auth/me");

    await adapter.logout?.(http as unknown as HttpClient);
    expect(http).toHaveBeenCalledWith("/auth/logout", { method: "POST" });

    await adapter.updateProfile?.({ displayName: "新名字" }, http as unknown as HttpClient);
    expect(http).toHaveBeenCalledWith("/auth/profile", {
      method: "PATCH",
      body: { displayName: "新名字" },
    });
  });

  it("显式适配器优先于 demo 开关", () => {
    const provided: TagTagAuthAdapter = {
      login: async () => ({
        token: "",
        user: { id: "1", username: "u", displayName: "U" },
        roles: [],
        permissions: [],
      }),
      fetchSession: async () => ({
        user: { id: "1", username: "u", displayName: "U" },
        roles: [],
        permissions: [],
      }),
    };
    expect(resolveAuthAdapter(true, provided)).toBe(provided);
    expect(resolveAuthAdapter(true).demo).toBe(true);
    expect(resolveAuthAdapter(false).demo).toBeUndefined();
  });
});
