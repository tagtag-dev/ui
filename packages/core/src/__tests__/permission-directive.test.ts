import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { TagTagAuthAdapter } from "../auth-adapter";
import { useAuthStore } from "../auth";
import { resetTagTagConfig } from "../config";
import { permissionPlugin, vPermission, type AccessBinding } from "../permission";
import { createTagTag } from "../runtime";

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

function setup(adapter: TagTagAuthAdapter) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const ctx = createTagTag({
    config: { demo: false, storagePrefix: "permission-test" },
    auth: adapter,
    pinia,
  });
  ctx.install({ provide: () => {} } as never);
  return { pinia, ctx, auth: useAuthStore(pinia) };
}

function adapterWith(session: { roles?: string[]; permissions?: string[] }): TagTagAuthAdapter {
  return {
    login: async () => ({
      token: "t",
      user: { id: "1", username: "u", displayName: "用户" },
      roles: session.roles ?? [],
      permissions: session.permissions ?? [],
    }),
    fetchSession: async () => ({
      user: { id: "1", username: "u", displayName: "用户" },
      roles: session.roles ?? [],
      permissions: session.permissions ?? [],
    }),
  };
}

interface DirectiveHooks {
  mounted?: (el: HTMLElement, binding: { value?: AccessBinding; arg?: string }) => void;
  updated?: (el: HTMLElement, binding: { value?: AccessBinding; arg?: string }) => void;
  unmounted?: (el: HTMLElement) => void;
}

const directive = vPermission as unknown as DirectiveHooks;

function element(): HTMLElement {
  return { dataset: {}, style: { display: "inline" } } as unknown as HTMLElement;
}

function mount(el: HTMLElement, value: AccessBinding, arg?: string): void {
  directive.mounted?.(el, { value, arg });
}

beforeEach(() => {
  stubBrowser();
  resetTagTagConfig();
});

afterEach(() => {
  vi.unstubAllGlobals();
  resetTagTagConfig();
});

describe("v-permission", () => {
  it("无权限时隐藏，登录获得权限后恢复原 display", async () => {
    const { auth } = setup(adapterWith({ permissions: ["user:view"] }));
    const el = element();
    mount(el, "user:view");
    expect(el.style.display).toBe("none");

    await auth.login({ username: "u", password: "x" });
    await nextTick();
    expect(el.dataset.permissionDisplay).toBe("inline");
    expect(el.style.display).toBe("inline");

    directive.unmounted?.(el);
  });

  it(":all 修饰要求全部权限命中", async () => {
    const { auth } = setup(adapterWith({ permissions: ["a"] }));
    const el = element();
    mount(el, ["a", "b"], "all");
    expect(el.style.display).toBe("none");

    await auth.login({ username: "u", password: "x" });
    await nextTick();
    expect(el.style.display).toBe("none");

    await auth.login({ username: "u", password: "x" });
    const store = auth;
    store.permissions.push("b");
    await nextTick();
    expect(el.style.display).toBe("inline");

    directive.unmounted?.(el);
  });

  it("对象规则同时校验角色，updated 可切换规则", async () => {
    const { auth } = setup(adapterWith({ roles: ["ADMIN"], permissions: ["a"] }));
    const el = element();
    mount(el, { role: "ADMIN", permission: "a" });
    expect(el.style.display).toBe("none");

    await auth.login({ username: "u", password: "x" });
    await nextTick();
    expect(el.style.display).toBe("inline");

    directive.updated?.(el, { value: "b" });
    expect(el.style.display).toBe("none");

    directive.updated?.(el, { value: "a", arg: "all" });
    expect(el.style.display).toBe("inline");

    directive.unmounted?.(el);
  });

  it("卸载后停止订阅权限变化", async () => {
    const { auth } = setup(adapterWith({ permissions: ["a"] }));
    const el = element();
    mount(el, "a");
    await auth.login({ username: "u", password: "x" });
    await nextTick();
    expect(el.style.display).toBe("inline");

    directive.unmounted?.(el);
    auth.permissions.push("b");
    await nextTick();
    expect(el.style.display).toBe("inline");
  });

  it("updated 遇到未挂载元素时安全返回", () => {
    const el = element();
    expect(() => directive.updated?.(el, { value: "a" })).not.toThrow();
  });

  it("插件注册 permission 指令", () => {
    const app = { directive: vi.fn() };
    permissionPlugin.install?.(app as never);
    expect(app.directive).toHaveBeenCalledWith("permission", vPermission);
  });
});
