/**
 * 本地演示鉴权：账号校验与会话恢复都在浏览器完成，不依赖后端。
 *
 * <p>接入真实服务时保持 `demo: false`（框架默认 `demo: true`，不要删掉该项），
 * 删除本文件并在 `main.ts` 移除 `auth` 适配器即可使用默认 HTTP 适配器
 * （`${apiBase}/auth/login`、`${apiBase}/auth/me`、`${apiBase}/auth/logout`），
 * 也可以在 `auth` 传入自定义的 `TagTagAuthAdapter` 适配非标准接口格式。
 */
import {
  useTagTag,
  type TagTagAuthAdapter,
  type TagTagLoginResult,
  type TagTagUser,
} from "@tagjs/core";

interface MockAccount {
  password: string;
  user: TagTagUser;
  roles: string[];
  permissions: string[];
}

const ACCOUNTS: Record<string, MockAccount> = {
  admin: {
    password: "admin123",
    user: {
      id: "u-1",
      username: "admin",
      displayName: "系统管理员",
      email: "admin@tagtag.cn",
      phone: "13800138000",
      department: "平台研发",
    },
    roles: ["ADMIN"],
    permissions: ["*"],
  },
  user: {
    password: "user123",
    user: {
      id: "u-2",
      username: "user",
      displayName: "林一",
      email: "linyi@tagtag.cn",
      department: "前端组",
    },
    roles: ["USER"],
    permissions: ["dashboard:view", "user:view"],
  },
};

/** 令牌里只放用户名：本地演示不需要签名，够用且方便刷新后恢复会话。 */
const TOKEN_PREFIX = "mock-token:";
const LATENCY = 300;

function resolveAccount(username: string): MockAccount | undefined {
  // 只认自有键，避免 `constructor`、`toString` 之类从原型链上取到假账号。
  return Object.hasOwn(ACCOUNTS, username) ? ACCOUNTS[username] : undefined;
}

function createSession(username: string): TagTagLoginResult {
  const account = resolveAccount(username);
  if (!account) throw new Error("账号或密码不正确");
  return {
    token: `${TOKEN_PREFIX}${username}`,
    user: account.user,
    roles: account.roles,
    permissions: account.permissions,
  };
}

export function createMockAuthAdapter(): TagTagAuthAdapter {
  return {
    async login({ username, password }) {
      await new Promise((resolve) => setTimeout(resolve, LATENCY));
      const account = resolveAccount(username.trim());
      if (!account || account.password !== password) {
        throw new Error("账号或密码不正确");
      }
      return createSession(username.trim());
    },
    async fetchSession() {
      const context = useTagTag();
      const token = context.getToken() ?? "";
      const username = token.startsWith(TOKEN_PREFIX) ? token.slice(TOKEN_PREFIX.length) : "";
      const account = resolveAccount(username);
      if (!account) {
        // 令牌失效时顺手清掉，避免路由守卫在登录页与首页之间来回跳。
        context.setToken(null);
        throw new Error("登录状态已失效，请重新登录");
      }
      return { user: account.user, roles: account.roles, permissions: account.permissions };
    },
  };
}
