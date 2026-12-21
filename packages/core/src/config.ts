/** 侧栏尺寸策略（含折叠后的宽度由 UI 层负责）。 */
export interface TagTagSidebarConfig {
  defaultWidth: number;
  minWidth: number;
  maxWidth: number;
}

/** 框架级配置：应用名、标题、接口地址、存储前缀、演示模式等。 */
export interface TagTagConfig {
  /** 包名前缀，用于 localStorage key，避免与宿主应用冲突。 */
  appName: string;
  /** 页面标题后缀，例如 " · TAGTAG" 。 */
  titleSuffix: string;
  /** 门户壳文案。 */
  portalTitle: string;
  portalSubtitle: string;
  /** 后台壳文案。 */
  adminTitle: string;
  adminSubtitle: string;
  /** 接口基址。 */
  apiBase: string;
  /** localStorage 前缀。 */
  storagePrefix: string;
  /** 演示模式：内置登录态与菜单，不依赖后端即可跑通框架。 */
  demo: boolean;
  /** 默认配色。 */
  colors: { primary: string; neutral: string };
  sidebar: { admin: TagTagSidebarConfig; portal: TagTagSidebarConfig };
  /** 页脚左右文案。 */
  footer: { left: string; right: string };
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends Record<string, unknown> ? DeepPartial<T[K]> : T[K];
};

export const DEFAULTS: TagTagConfig = {
  appName: "tagtag",
  titleSuffix: "TAGTAG",
  portalTitle: "TAGTAG WORKSPACE",
  portalSubtitle: "统一业务工作台",
  adminTitle: "TAGTAG ADMIN",
  adminSubtitle: "企业级管理后台",
  apiBase: "/api",
  storagePrefix: "tagtag",
  demo: true,
  colors: { primary: "indigo", neutral: "slate" },
  sidebar: {
    admin: { defaultWidth: 248, minWidth: 216, maxWidth: 340 },
    portal: { defaultWidth: 240, minWidth: 200, maxWidth: 320 },
  },
  footer: { left: "TagTag Framework", right: "开源 · 可扩展 · 企业级" },
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function merge(target: Record<string, unknown>, source: Record<string, unknown>): void {
  for (const [key, value] of Object.entries(source)) {
    if (value === undefined) continue;
    const current = target[key];
    if (isPlainObject(value) && isPlainObject(current)) {
      merge(current, value);
    } else {
      target[key] = value;
    }
  }
}

/** 把补丁深度合并进目标配置（跳过 `undefined`，普通对象递归合并）。 */
export function mergeTagTagConfig(target: TagTagConfig, patch: DeepPartial<TagTagConfig>): void {
  merge(target as unknown as Record<string, unknown>, patch as Record<string, unknown>);
}

/** 基于默认值生成一份独立配置对象（多实例上下文使用）。 */
export function resolveTagTagConfig(patch?: DeepPartial<TagTagConfig>): TagTagConfig {
  const config: TagTagConfig =
    typeof structuredClone === "function"
      ? structuredClone(DEFAULTS)
      : (JSON.parse(JSON.stringify(DEFAULTS)) as TagTagConfig);
  if (patch) mergeTagTagConfig(config, patch);
  return config;
}
