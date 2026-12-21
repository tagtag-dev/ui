/**
 * 运行时上下文容器：把配置、HTTP、拦截器、消息总线、i18n、令牌与 401 订阅
 * 收进一个可独立创建的实例，给应用一个明确的「边界」。
 *
 * <p>`createTagTag()` 适合多实例 / SSR / 测试；Pinia Store 通过 `useTagTag()`
 * 解析：优先取显式传入的 Pinia 绑定的上下文，其次取当前 activePinia 绑定的
 * 上下文、组件注入，最后回落到默认上下文。
 */
import { getCurrentInstance, reactive } from "vue";
import type { App, InjectionKey } from "vue";
import { getActivePinia, type Pinia } from "pinia";
import {
  mergeTagTagConfig,
  resolveTagTagConfig,
  type DeepPartial,
  type TagTagConfig,
} from "./config";
import {
  createHttpClient,
  createHttpInterceptors,
  type HttpClient,
  type HttpClientInterceptors,
  type RetryOptions,
} from "./http-client";
import { createMessageBus, type MessageBus } from "./services/create-message-bus";
import { createI18n, type CreateI18nOptions, type I18n } from "./i18n";
import { RequestCache, requestCache as sharedRequestCache } from "./request-cache";
import { readStorage, removeStorage, writeStorage } from "./storage";
import { storageKey } from "./persisted";
import type { TagTab, TagTabScope } from "./tabs";
import type { TagTagAuthAdapter } from "./auth-adapter";
import type { TagTagMenuAdapter } from "./menu";
import type { MockAdapter } from "./mock";

export interface TagTagOptions {
  /** 配置补丁；合并到默认配置。 */
  config?: DeepPartial<TagTagConfig>;
  /** 与该上下文绑定的 Pinia 实例；绑定后 Store 自动使用本上下文。 */
  pinia?: Pinia;
  /** 自定义鉴权适配器；缺省按 demo 开关选择演示 / HTTP 适配器。 */
  auth?: TagTagAuthAdapter;
  /** 菜单来源适配器；提供后 `useMenuStore().ensureLoaded()` 会拉取菜单树。 */
  menus?: TagTagMenuAdapter;
  /** 各外壳的固定标签（不可关闭、始终存在的锚点页）。 */
  affix?: Partial<Record<TagTabScope, TagTab>>;
  /** i18n 初始配置。 */
  i18n?: CreateI18nOptions;
  /** HTTP 默认重试策略。 */
  retry?: RetryOptions;
  /** HTTP Mock 适配器；设置后命中的请求走 Mock，其余按适配器策略透传或报错。 */
  mock?: MockAdapter;
}

/** 应用运行时上下文。 */
export interface TagTagContext {
  readonly config: TagTagConfig;
  readonly http: HttpClient;
  readonly interceptors: HttpClientInterceptors;
  readonly messages: MessageBus;
  readonly i18n: I18n;
  /** 该实例独立的请求缓存（`useRequest` 的 TTL 缓存）。 */
  readonly requestCache: RequestCache;
  readonly affix: Partial<Record<TagTabScope, TagTab>>;
  /** 401 订阅集合；HTTP 客户端收到 401 时逐个触发。 */
  readonly unauthorized: Set<() => void>;
  /** 当前鉴权适配器（未显式提供时由 Store 按 `config.demo` 解析）。 */
  auth?: TagTagAuthAdapter;
  /** 菜单来源适配器（可选）。 */
  menus?: TagTagMenuAdapter;
  /** 当前上下文的 Mock 适配器（可选）。 */
  readonly mock?: MockAdapter;
  /** 读取访问令牌（按当前 storagePrefix 拼键）。 */
  getToken(): string | null;
  /** 写入 / 清除访问令牌。 */
  setToken(token: string | null): void;
  /** 注册本上下文到 Vue 应用（provide）与 Pinia（若有）。 */
  install(app: App): TagTagContext;
}

/** 上下文注入键；`useTagTag()` 在组件内也能拿到最近安装的上下文。 */
export const TAG_TAG_CONTEXT: InjectionKey<TagTagContext> = Symbol("tagtag-context");

const piniaContexts = new WeakMap<Pinia, TagTagContext>();

let defaultContext: TagTagContext | null = null;

function buildContext(
  config: TagTagConfig,
  options: TagTagOptions,
  requestCache: RequestCache,
): TagTagContext {
  const interceptors = createHttpInterceptors();
  const messages = createMessageBus();
  const i18n = createI18n(options.i18n);
  const unauthorized = new Set<() => void>();
  const affix = reactive<Partial<Record<TagTabScope, TagTab>>>({ ...options.affix });

  const tokenKey = (): string => storageKey(config.storagePrefix, "token");
  const getToken = (): string | null => readStorage(tokenKey());
  const setToken = (token: string | null): void => {
    if (token) writeStorage(tokenKey(), token);
    else removeStorage(tokenKey());
  };

  const http = createHttpClient({
    baseURL: () => config.apiBase,
    getToken,
    clearToken: () => setToken(null),
    interceptors,
    onUnauthorized: () => {
      for (const handler of unauthorized) handler();
    },
    retry: options.retry,
    mock: options.mock,
  });

  const context: TagTagContext = {
    config,
    http,
    interceptors,
    messages,
    i18n,
    requestCache,
    affix,
    unauthorized,
    auth: options.auth,
    menus: options.menus,
    mock: options.mock,
    getToken,
    setToken,
    install(app: App) {
      app.provide(TAG_TAG_CONTEXT, context);
      if (options.pinia) piniaContexts.set(options.pinia, context);
      return context;
    },
  };
  return context;
}

/**
 * 创建一个独立的应用运行时上下文。
 *
 * @example
 * ```ts
 * const tagtag = createTagTag({ config: { appName: "my-app" }, auth: myAuthAdapter });
 * app.use(tagtag); // provide + 绑定 pinia
 * ```
 */
export function createTagTag(options: TagTagOptions = {}): TagTagContext {
  const config = reactive(resolveTagTagConfig(options.config)) as TagTagConfig;
  return buildContext(config, options, new RequestCache());
}

/** 未安装应用上下文时的兜底上下文（SSR / 测试 / 独立调用 composable）。 */
export function getDefaultContext(): TagTagContext {
  if (!defaultContext) {
    defaultContext = buildContext(reactive(resolveTagTagConfig()), {}, sharedRequestCache);
  }
  return defaultContext;
}

/** 把上下文绑定到指定 Pinia 实例（`createTagTagApp` 等装配层使用）。 */
export function bindTagTagContext(pinia: Pinia, context: TagTagContext): void {
  piniaContexts.set(pinia, context);
}

/**
 * 把配置补丁合并进当前生效的应用上下文（组件注入 → 绑定 Pinia → 默认上下文）。
 *
 * <p>运行期修改品牌文案、页脚、标题后缀等动态配置用它；响应式更新会立即反映到
 * 读取 `useTagTag().config` 的组件与 Store。
 */
export function patchTagTagConfig(patch: DeepPartial<TagTagConfig>): void {
  mergeTagTagConfig(useTagTag().config, patch);
}

/**
 * 取当前生效的运行时上下文：显式 Pinia → activePinia → 组件注入 → 默认上下文。
 *
 * <p>在引导脚本、路由中间件等组件外位置可显式传 `pinia`，直接命中 `install`
 * 时绑定的上下文，不依赖 activePinia 副作用。
 */
export function useTagTag(pinia?: Pinia): TagTagContext {
  const explicit = pinia ? piniaContexts.get(pinia) : undefined;
  if (explicit) return explicit;
  // 仅在浏览器 / happy-dom 等 DOM 环境查询 activePinia，避免纯 Node 单测下触发
  // Pinia 的 SSR 诊断告警（此时直接回落默认上下文即可）。
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    const active = getActivePinia();
    if (active) {
      const bound = piniaContexts.get(active);
      if (bound) return bound;
    }
  }
  const instance = getCurrentInstance();
  if (!instance) return getDefaultContext();
  const injected = instance.appContext.provides[TAG_TAG_CONTEXT as symbol] as
    | TagTagContext
    | undefined;
  return injected ?? getDefaultContext();
}
