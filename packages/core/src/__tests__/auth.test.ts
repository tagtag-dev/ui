import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { DEMO_TOKEN, type TagTagAuthAdapter } from "../auth-adapter";
import { createTagTag } from "../runtime";
import { useAuthStore, type TagTagLoginResult, type TagTagUser } from "../auth";

const PREFIX = "auth-test";

let storage: Map<string, string>;

function stubBrowser(): void {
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
  });
  vi.stubGlobal("document", {
    documentElement: { style: { setProperty: () => {} }, classList: { toggle: () => {} } },
  });
}

const adminUser: TagTagUser = {
  id: "u-1",
  username: "admin",
  displayName: "系统管理员",
  email: "admin@tagtag.cn",
};

function loginResult(overrides: Partial<TagTagLoginResult> = {}): TagTagLoginResult {
  return {
    token: "token-1",
    user: adminUser,
    roles: ["ADMIN"],
    permissions: ["user:view"],
    ...overrides,
  };
}

function createAdapter(overrides: Partial<TagTagAuthAdapter> = {}): TagTagAuthAdapter {
  return {
    login: vi.fn(async () => loginResult()),
    fetchSession: vi.fn(async () => ({
      user: adminUser,
      roles: ["MEMBER"],
      permissions: [],
    })),
    logout: vi.fn(async () => {}),
    updateProfile: vi.fn(async () => undefined),
    ...overrides,
  };
}

function setup(adapter: TagTagAuthAdapter = createAdapter(), demo = false) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const ctx = createTagTag({
    config: { demo, storagePrefix: PREFIX },
    auth: adapter,
    pinia,
  });
  ctx.install({ provide: () => {} } as never);
  return { pinia, ctx, adapter, store: useAuthStore(pinia) };
}

beforeEach(() => {
  stubBrowser();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useAuthStore · 会话状态", () => {
  it("初始未登录并给出中性文案", () => {
    const { store } = setup();
    expect(store.isAuthenticated).toBe(false);
    expect(store.displayName).toBe("用户");
    expect(store.roleLabel).toBe("普通用户");
    expect(store.initials).toBe("用");
    expect(store.canAccessAdmin).toBe(false);
  });

  it("登录后写入令牌、用户与角色权限", async () => {
    const { store, ctx } = setup();
    await store.login({ username: "admin", password: "x" });

    expect(store.isAuthenticated).toBe(true);
    expect(store.loading).toBe(false);
    expect(store.displayName).toBe("系统管理员");
    expect(store.roleLabel).toBe("ADMIN");
    expect(store.initials).toBe("系");
    expect(store.canAccessAdmin).toBe(true);
    expect(store.hasRole("ADMIN")).toBe(true);
    expect(store.hasPermission("user:view")).toBe(true);
    expect(store.hasPermission("user:delete")).toBe(false);
    expect(ctx.getToken()).toBe("token-1");
  });

  it("通配权限与超级管理员均可进入后台", async () => {
    const wildcard = setup(
      createAdapter({
        login: async () => loginResult({ roles: [], permissions: ["*"] }),
      }),
    );
    await wildcard.store.login({ username: "a", password: "b" });
    expect(wildcard.store.canAccessAdmin).toBe(true);
    expect(wildcard.store.hasPermission("anything")).toBe(true);

    const superAdmin = setup(
      createAdapter({
        login: async () => loginResult({ roles: ["SUPER_ADMIN"], permissions: [] }),
      }),
    );
    await superAdmin.store.login({ username: "a", password: "b" });
    expect(superAdmin.store.canAccessAdmin).toBe(true);
  });

  it("缺少 displayName 时回落到用户名，再回落到「用户」", async () => {
    const byUsername = setup(
      createAdapter({
        login: async () => loginResult({ user: { id: "2", username: "bob", displayName: "" } }),
      }),
    );
    await byUsername.store.login({ username: "bob", password: "x" });
    expect(byUsername.store.displayName).toBe("bob");
    expect(byUsername.store.initials).toBe("B");

    const anonymous = setup(
      createAdapter({
        login: async () => loginResult({ user: { id: "3", username: "", displayName: "" } }),
      }),
    );
    await anonymous.store.login({ username: "", password: "" });
    expect(anonymous.store.displayName).toBe("用户");
    expect(anonymous.store.initials).toBe("用");
  });
});

describe("useAuthStore · 会话恢复", () => {
  it("已登录时 ensureUser 幂等返回", async () => {
    const fetchSession = vi.fn(async () => ({
      user: adminUser,
      roles: ["MEMBER"],
      permissions: [],
    }));
    const { store } = setup(createAdapter({ fetchSession }));
    await store.login({ username: "admin", password: "x" });
    await store.ensureUser();
    expect(fetchSession).not.toHaveBeenCalled();
  });

  it("远端模式无令牌时跳过会话请求", async () => {
    const fetchSession = vi.fn(async () => ({
      user: adminUser,
      roles: ["MEMBER"],
      permissions: [],
    }));
    const { store } = setup(createAdapter({ fetchSession }));
    await store.ensureUser();
    expect(fetchSession).not.toHaveBeenCalled();
    expect(store.ready).toBe(false);
  });

  it("有令牌时恢复会话", async () => {
    const fetchSession = vi.fn(async () => ({
      user: adminUser,
      roles: ["MEMBER"],
      permissions: [],
    }));
    const { store, ctx } = setup(createAdapter({ fetchSession }));
    ctx.setToken("token-1");
    await store.ensureUser();
    expect(fetchSession).toHaveBeenCalledTimes(1);
    expect(store.isAuthenticated).toBe(true);
    expect(store.roles).toEqual(["MEMBER"]);
    expect(store.ready).toBe(true);
    expect(store.loading).toBe(false);
  });

  it("并发 ensureUser 只拉取一次会话", async () => {
    const fetchSession = vi.fn(async () => ({
      user: adminUser,
      roles: ["MEMBER"],
      permissions: [],
    }));
    const { store, ctx } = setup(createAdapter({ fetchSession }));
    ctx.setToken("token-1");
    await Promise.all([store.ensureUser(), store.ensureUser(), store.ensureUser()]);
    expect(fetchSession).toHaveBeenCalledTimes(1);
    expect(store.isAuthenticated).toBe(true);
    expect(store.loading).toBe(false);
  });

  it("登出发生在会话恢复在途时，过期响应不会重新登录或写回令牌", async () => {
    let resolveSession!: (value: {
      user: TagTagUser;
      roles: string[];
      permissions: string[];
    }) => void;
    const fetchSession = vi.fn(
      () =>
        new Promise<{ user: TagTagUser; roles: string[]; permissions: string[] }>((resolve) => {
          resolveSession = resolve;
        }),
    );
    const { store, ctx } = setup(createAdapter({ fetchSession }), true);
    ctx.setToken("token-old");

    const pending = store.ensureUser();
    await store.logout(); // 会话仍在途时登出
    resolveSession({ user: adminUser, roles: ["ADMIN"], permissions: ["*"] });
    await pending;

    expect(fetchSession).toHaveBeenCalledTimes(1);
    expect(store.isAuthenticated).toBe(false);
    expect(store.user).toBeNull();
    expect(store.ready).toBe(false);
    expect(store.loading).toBe(false);
    expect(ctx.getToken()).toBeNull();
  });

  it("会话恢复失败时保持未登录且不抛出", async () => {
    const { store, ctx } = setup(
      createAdapter({ fetchSession: async () => Promise.reject(new Error("401")) }),
    );
    ctx.setToken("bad");
    await expect(store.ensureUser()).resolves.toBeUndefined();
    expect(store.isAuthenticated).toBe(false);
    expect(store.ready).toBe(false);
    expect(store.loading).toBe(false);
  });

  it("演示模式无令牌也会建立会话并写入演示令牌", async () => {
    const adapter = createAdapter({
      demo: true,
      fetchSession: async () => ({
        user: adminUser,
        roles: ["ADMIN"],
        permissions: ["*"],
      }),
    });
    const { store, ctx } = setup(adapter, true);
    await store.ensureUser();
    expect(store.isAuthenticated).toBe(true);
    expect(ctx.getToken()).toBe(DEMO_TOKEN);
  });
});

describe("useAuthStore · 资料与登出", () => {
  it("updateProfile 先本地乐观更新，再合并远端结果", async () => {
    const updateProfile = vi.fn(async (patch: { displayName?: string }) => ({
      displayName: `${patch.displayName ?? ""}!`,
    }));
    const { store } = setup(createAdapter({ updateProfile }));
    await store.login({ username: "admin", password: "x" });

    store.updateProfile({ displayName: "新名字" });
    expect(store.user?.displayName).toBe("新名字");
    expect(updateProfile).toHaveBeenCalledWith({ displayName: "新名字" }, expect.anything());

    await vi.waitFor(() => expect(store.user?.displayName).toBe("新名字!"));
  });

  it("远端资料更新失败时保留本地更新", async () => {
    const updateProfile = vi.fn(async () => Promise.reject(new Error("offline")));
    const { store } = setup(createAdapter({ updateProfile }));
    await store.login({ username: "admin", password: "x" });

    store.updateProfile({ department: "平台研发" });
    expect(store.user?.department).toBe("平台研发");
    await vi.waitFor(() => expect(updateProfile).toHaveBeenCalled());
    expect(store.user?.department).toBe("平台研发");
  });

  it("未登录时 updateProfile 不触发适配器", async () => {
    const updateProfile = vi.fn(async () => undefined);
    const { store } = setup(createAdapter({ updateProfile }));
    store.updateProfile({ displayName: "x" });
    expect(updateProfile).not.toHaveBeenCalled();
  });

  it("logout 清理本地状态与令牌，并容忍远端失败", async () => {
    const { store, ctx } = setup(
      createAdapter({ logout: async () => Promise.reject(new Error("offline")) }),
    );
    await store.login({ username: "admin", password: "x" });
    await store.logout();

    expect(store.isAuthenticated).toBe(false);
    expect(store.user).toBeNull();
    expect(store.roles).toEqual([]);
    expect(store.permissions).toEqual([]);
    expect(store.ready).toBe(false);
    expect(ctx.getToken()).toBeNull();
  });

  it("演示模式登出不调用远端接口", async () => {
    const logout = vi.fn(async () => {});
    const { store } = setup(createAdapter({ demo: true, logout }), true);
    await store.login({ username: "a", password: "b" });
    await store.logout();
    expect(logout).not.toHaveBeenCalled();
  });

  it("登录在途时发生登出，过期响应不会写回会话与令牌", async () => {
    let resolveLogin!: (value: TagTagLoginResult) => void;
    const { store, ctx } = setup(
      createAdapter({
        login: () =>
          new Promise<TagTagLoginResult>((resolve) => {
            resolveLogin = resolve;
          }),
      }),
      true,
    );
    const pending = store.login({ username: "admin", password: "x" });
    expect(store.loading).toBe(true);
    await store.logout();
    resolveLogin(loginResult());
    await pending;

    expect(store.isAuthenticated).toBe(false);
    expect(store.user).toBeNull();
    expect(store.roles).toEqual([]);
    expect(store.loading).toBe(false);
    expect(ctx.getToken()).toBeNull();
  });

  it("reset 清空会话但保留令牌", async () => {
    const { store, ctx } = setup();
    await store.login({ username: "admin", password: "x" });
    store.reset();
    expect(store.isAuthenticated).toBe(false);
    expect(ctx.getToken()).toBe("token-1");
  });
});

describe("useAuthStore · 并发会话", () => {
  it("并发登录时以最后一次登录为准，较早响应被丢弃", async () => {
    const resolvers: Array<(value: TagTagLoginResult) => void> = [];
    const login = vi.fn(
      () =>
        new Promise<TagTagLoginResult>((resolve) => {
          resolvers.push(resolve);
        }),
    );
    const { store, ctx } = setup(createAdapter({ login }), true);

    const first = store.login({ username: "a", password: "1" });
    const second = store.login({ username: "b", password: "2" });

    resolvers[0](
      loginResult({ token: "old-token", user: { ...adminUser, id: "old", username: "old" } }),
    );
    await first;
    resolvers[1](
      loginResult({ token: "new-token", user: { ...adminUser, id: "new", username: "new" } }),
    );
    await second;

    expect(store.user?.id).toBe("new");
    expect(store.user?.username).toBe("new");
    expect(ctx.getToken()).toBe("new-token");
    expect(store.loading).toBe(false);
  });

  it("登出后陈旧会话 Promise 不阻塞后续会话恢复", async () => {
    type Session = { user: TagTagUser; roles: string[]; permissions: string[] };
    const resolvers: Array<(value: Session) => void> = [];
    const fetchSession = vi.fn(
      () =>
        new Promise<Session>((resolve) => {
          resolvers.push(resolve);
        }),
    );
    const { store, ctx } = setup(createAdapter({ fetchSession }), true);
    ctx.setToken("token-1");

    const pending = store.ensureUser();
    await store.logout();
    resolvers[0]({ user: adminUser, roles: ["ADMIN"], permissions: ["*"] });
    await pending;
    expect(store.isAuthenticated).toBe(false);

    ctx.setToken("token-2");
    const again = store.ensureUser();
    await new Promise((resolve) => setTimeout(resolve, 0));
    resolvers[1]({ user: adminUser, roles: ["MEMBER"], permissions: [] });
    await again;

    expect(fetchSession).toHaveBeenCalledTimes(2);
    expect(store.isAuthenticated).toBe(true);
    expect(store.roles).toEqual(["MEMBER"]);
  });

  it("登出在途期间重新登录，登出不再清空新会话", async () => {
    let resolveLogout!: () => void;
    const logout = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveLogout = resolve;
        }),
    );
    const { store, ctx } = setup(createAdapter({ logout }));

    await store.login({ username: "admin", password: "x" });
    const pending = store.logout();
    await store.login({ username: "admin", password: "x" });

    resolveLogout();
    await pending;

    expect(store.isAuthenticated).toBe(true);
    expect(store.user?.id).toBe("u-1");
    expect(ctx.getToken()).toBe("token-1");
  });

  it("重新登录后旧资料响应不会合并进新用户", async () => {
    let resolveProfile!: (value: { displayName: string }) => void;
    const updateProfile = vi.fn(
      () =>
        new Promise<{ displayName: string }>((resolve) => {
          resolveProfile = resolve;
        }),
    );
    const { store } = setup(createAdapter({ updateProfile }));

    await store.login({ username: "admin", password: "x" });
    store.updateProfile({ displayName: "旧名字" });
    await store.login({ username: "admin", password: "x" });

    resolveProfile({ displayName: "远端旧值" });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(store.user?.displayName).toBe("系统管理员");
  });
});
