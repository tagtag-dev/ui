/**
 * 鉴权适配器：把「登录 / 会话恢复 / 登出 / 资料更新」从鉴权 Store 中剥离。
 *
 * <p>默认实现沿用 `/auth/login`、`/auth/me`、`/auth/logout` 约定；演示模式走
 * 内置演示账号；接入其它后端时在 `createTagTag({ auth })` 传入自定义适配器即可，
 * 无需修改 Store 或 `@tagjs/core` 源码。
 */
import type { HttpClient } from "./http-client";
import type {
  TagTagCredentials,
  TagTagLoginResult,
  TagTagUser,
  TagTagUserProfilePatch,
} from "./auth";

/** 会话信息（不含访问令牌；令牌仅在登录响应中下发）。 */
export interface TagTagAuthSession {
  user: TagTagUser;
  roles: string[];
  permissions: string[];
}

/** 鉴权协议适配器。 */
export interface TagTagAuthAdapter {
  /** 演示适配器在无后端时提供内置账号；远端适配器不设置。 */
  readonly demo?: boolean;
  /** 登录：返回令牌与用户会话。 */
  login(credentials: TagTagCredentials, http: HttpClient): Promise<TagTagLoginResult>;
  /** 刷新页面后恢复会话（令牌已由 HTTP 层注入）。 */
  fetchSession(http: HttpClient): Promise<TagTagAuthSession>;
  /** 登出（可选；本地清态始终由 Store 完成）。 */
  logout?(http: HttpClient): Promise<void>;
  /** 更新资料（可选；未提供时 Store 仅更新内存态）。 */
  updateProfile?(
    patch: TagTagUserProfilePatch,
    http: HttpClient,
  ): Promise<Partial<TagTagUser> | void>;
}

/** 演示账号使用的固定令牌。 */
export const DEMO_TOKEN = "demo-token";

const DEMO_USER: TagTagUser = {
  id: "u-1",
  username: "admin",
  displayName: "系统管理员",
  email: "admin@tagtag.cn",
  phone: "13800138000",
  department: "平台研发",
};

/** 内置演示适配器：任意账号密码均可登录，固定返回管理员会话。 */
export function createDemoAuthAdapter(user: TagTagUser = DEMO_USER): TagTagAuthAdapter {
  const session: TagTagAuthSession = {
    user,
    roles: ["ADMIN"],
    permissions: ["*"],
  };
  return {
    demo: true,
    async login() {
      return { ...session, token: DEMO_TOKEN };
    },
    async fetchSession() {
      return session;
    },
  };
}

/** 默认 HTTP 适配器：`/auth/login`、`/auth/me`、`/auth/logout`。 */
export function httpAuthAdapter(): TagTagAuthAdapter {
  return {
    login(credentials, http) {
      return http<TagTagLoginResult>("/auth/login", { method: "POST", body: credentials });
    },
    fetchSession(http) {
      return http<TagTagAuthSession>("/auth/me");
    },
    async logout(http) {
      await http("/auth/logout", { method: "POST" });
    },
    async updateProfile(patch, http) {
      return http<Partial<TagTagUser>>("/auth/profile", { method: "PATCH", body: patch });
    },
  };
}

/** 依据配置与显式适配器解析当前生效的适配器。 */
export function resolveAuthAdapter(demo: boolean, provided?: TagTagAuthAdapter): TagTagAuthAdapter {
  if (provided) return provided;
  return demo ? createDemoAuthAdapter() : httpAuthAdapter();
}
