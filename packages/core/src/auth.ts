import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { useTagTagConfig } from "./config";
import { getToken, http, setToken } from "./http";

export interface TagTagUser {
  id: string;
  username: string;
  displayName: string;
  email?: string;
  phone?: string;
  avatar?: string;
  department?: string;
}

/** 可自行维护的用户资料字段；用户名与角色不在此列。 */
export type TagTagUserProfilePatch = Partial<
  Pick<TagTagUser, "displayName" | "email" | "phone" | "department">
>;

export interface TagTagCredentials {
  username: string;
  password: string;
}

export interface TagTagLoginResult {
  token: string;
  user: TagTagUser;
  roles: string[];
  permissions: string[];
}

const DEMO_USER: TagTagUser = {
  id: "u-1",
  username: "admin",
  displayName: "系统管理员",
  email: "admin@tagtag.cn",
  phone: "13800138000",
  department: "平台研发",
};

const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"];

/**
 * 鉴权 Store。
 *
 * <p>`demo` 模式下内置管理员账号与通配权限，便于无后端跑通框架；
 * 接入真实后端时把 `demo` 置为 false，登录 / 用户信息走 `/auth/*`。
 */
export const useAuthStore = defineStore("tagtag-auth", () => {
  const user = ref<TagTagUser | null>(null);
  const roles = ref<string[]>([]);
  const permissions = ref<string[]>([]);
  const loading = ref(false);
  const ready = ref(false);

  const isAuthenticated = computed(() => Boolean(user.value));
  const canAccessAdmin = computed(
    () => roles.value.some((role) => ADMIN_ROLES.includes(role)) || permissions.value.includes("*"),
  );
  const displayName = computed(() => user.value?.displayName || user.value?.username || "用户");
  const roleLabel = computed(() => (roles.value.length ? roles.value.join(" · ") : "普通用户"));
  const initials = computed(() => displayName.value.trim().charAt(0).toUpperCase());

  function applySession(result: TagTagLoginResult): void {
    setToken(result.token);
    user.value = result.user;
    roles.value = result.roles;
    permissions.value = result.permissions;
    ready.value = true;
  }

  function applyDemo(): void {
    setToken("demo-token");
    user.value = DEMO_USER;
    roles.value = ["ADMIN"];
    permissions.value = ["*"];
    ready.value = true;
  }

  async function login(credentials: TagTagCredentials): Promise<void> {
    loading.value = true;
    try {
      if (useTagTagConfig().demo) {
        applyDemo();
        return;
      }
      const result = await http<TagTagLoginResult>("/auth/login", {
        method: "POST",
        body: credentials,
      });
      applySession(result);
    } finally {
      loading.value = false;
    }
  }

  /** 刷新页面后恢复登录态；已登录时幂等返回。 */
  async function ensureUser(): Promise<void> {
    if (user.value) return;
    if (!useTagTagConfig().demo && !getToken()) return;
    loading.value = true;
    try {
      if (useTagTagConfig().demo) {
        applyDemo();
        return;
      }
      const result = await http<{ user: TagTagUser; roles: string[]; permissions: string[] }>(
        "/auth/me",
      );
      user.value = result.user;
      roles.value = result.roles;
      permissions.value = result.permissions;
      ready.value = true;
    } catch {
      // 由 HTTP 层的 401 处理器统一清态，这里不重复处理
    } finally {
      loading.value = false;
    }
  }

  function hasPermission(code: string): boolean {
    return permissions.value.includes("*") || permissions.value.includes(code);
  }

  function hasRole(role: string): boolean {
    return roles.value.includes(role);
  }

  /** 更新当前用户资料；真实后端接入时由调用方替换为接口请求。 */
  function updateProfile(patch: TagTagUserProfilePatch): void {
    if (!user.value) return;
    user.value = { ...user.value, ...patch };
  }

  function reset(): void {
    user.value = null;
    roles.value = [];
    permissions.value = [];
    ready.value = false;
  }

  async function logout(): Promise<void> {
    try {
      if (!useTagTagConfig().demo) await http("/auth/logout", { method: "POST" });
    } catch {
      // 后端不可用也要能登出本地
    }
    reset();
    setToken(null);
  }

  return {
    user,
    roles,
    permissions,
    loading,
    ready,
    isAuthenticated,
    canAccessAdmin,
    displayName,
    roleLabel,
    initials,
    login,
    ensureUser,
    hasPermission,
    hasRole,
    updateProfile,
    reset,
    logout,
  };
});
