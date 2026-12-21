import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { DEMO_TOKEN, resolveAuthAdapter, type TagTagAuthAdapter } from "./auth-adapter";
import { useTagTag } from "./runtime";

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

/**
 * 鉴权 Store。
 *
 * <p>协议细节交给鉴权适配器：演示模式走内置演示账号，远端模式默认走
 * `/auth/login`、`/auth/me`、`/auth/logout`；Store 自身只维护会话状态。
 * 适配器可在 `createTagTag({ auth })` 注入。
 */
export const useAuthStore = defineStore("tagtag-auth", () => {
  const ctx = useTagTag();
  const user = ref<TagTagUser | null>(null);
  const roles = ref<string[]>([]);
  const permissions = ref<string[]>([]);
  const loading = ref(false);
  const ready = ref(false);

  const isAuthenticated = computed(() => Boolean(user.value));
  const canAccessAdmin = computed(
    () =>
      roles.value.some((role) => role === "ADMIN" || role === "SUPER_ADMIN") ||
      permissions.value.includes("*"),
  );
  const displayName = computed(() => user.value?.displayName || user.value?.username || "用户");
  const roleLabel = computed(() => (roles.value.length ? roles.value.join(" · ") : "普通用户"));
  const initials = computed(() => displayName.value.trim().charAt(0).toUpperCase());

  function adapter(): TagTagAuthAdapter {
    return resolveAuthAdapter(ctx.config.demo, ctx.auth);
  }

  /** 会话恢复的在途 Promise：并发导航守卫共用一次请求，避免重复拉取 /auth/me。 */
  let sessionInFlight: Promise<void> | null = null;
  /**
   * 会话代次：reset / logout 时递增，用于作废此前已在途的会话请求。
   * 否则登出后旧 `/auth/me` 响应仍会写回用户与令牌，出现「登出又被登录」。
   */
  let sessionEpoch = 0;

  function applySession(result: TagTagLoginResult): void {
    if (result.token) ctx.setToken(result.token);
    user.value = result.user;
    roles.value = result.roles;
    permissions.value = result.permissions;
    ready.value = true;
  }

  async function login(credentials: TagTagCredentials): Promise<void> {
    // 开始新登录即进入新代次：作废在途的会话恢复与更早的登录，避免旧响应覆盖新会话
    const epoch = ++sessionEpoch;
    loading.value = true;
    try {
      const result = await adapter().login(credentials, ctx.http);
      // 登录在途期间又发起登录 / 发生 reset / logout：丢弃这份过期响应
      if (epoch !== sessionEpoch) return;
      applySession(result);
    } finally {
      if (epoch === sessionEpoch) loading.value = false;
    }
  }

  /** 刷新页面后恢复登录态；已登录时幂等返回，并发调用共用同一请求。 */
  function ensureUser(): Promise<void> {
    if (user.value || sessionInFlight) return sessionInFlight ?? Promise.resolve();
    const current = adapter();
    if (!current.demo && !ctx.getToken()) return Promise.resolve();
    const epoch = sessionEpoch;
    loading.value = true;
    const task = Promise.resolve()
      .then(() => current.fetchSession(ctx.http))
      .then((session) => {
        // 期间发生 reset / logout：丢弃这份过期会话，不写回状态与令牌
        if (epoch !== sessionEpoch) return;
        user.value = session.user;
        roles.value = session.roles;
        permissions.value = session.permissions;
        ready.value = true;
        if (current.demo) ctx.setToken(DEMO_TOKEN);
      })
      .catch(() => {
        // 由 HTTP 层的 401 处理器统一清态，这里不重复处理
      })
      .finally(() => {
        // 无论代次都清理自己这一代的在途 Promise，避免陈旧 Promise 被后续 ensureUser 复用
        if (sessionInFlight === task) sessionInFlight = null;
        // 只清理自己这一代的 loading，避免覆盖 reset / 新登录后的状态
        if (epoch === sessionEpoch) loading.value = false;
      });
    sessionInFlight = task;
    return task;
  }

  function hasPermission(code: string): boolean {
    return permissions.value.includes("*") || permissions.value.includes(code);
  }

  function hasRole(role: string): boolean {
    return roles.value.includes(role);
  }

  /** 更新当前用户资料；配置了适配器时同步远端，失败静默保持本地更新。 */
  function updateProfile(patch: TagTagUserProfilePatch): void {
    if (!user.value) return;
    user.value = { ...user.value, ...patch };
    const current = adapter();
    if (!current.updateProfile) return;
    const epoch = sessionEpoch;
    void current
      .updateProfile(patch, ctx.http)
      .then((updated) => {
        // 期间登出 / 重新登录：丢弃旧会话的资料响应，避免合并进新用户
        if (!updated || epoch !== sessionEpoch || !user.value) return;
        user.value = { ...user.value, ...updated };
      })
      .catch(() => {
        // 远端失败：保留本地乐观更新
      });
  }

  function reset(): void {
    // 作废旧代次的在途会话：即使其响应稍后到达也不会写回状态与令牌
    sessionEpoch += 1;
    sessionInFlight = null;
    user.value = null;
    roles.value = [];
    permissions.value = [];
    ready.value = false;
    loading.value = false;
  }

  async function logout(): Promise<void> {
    const epoch = sessionEpoch;
    try {
      if (!ctx.config.demo) await adapter().logout?.(ctx.http);
    } catch {
      // 后端不可用也要能登出本地
    }
    // 登出在途期间已重新登录 / 被更新的登出取代：不要清掉当前会话
    if (epoch !== sessionEpoch) return;
    reset();
    ctx.setToken(null);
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
