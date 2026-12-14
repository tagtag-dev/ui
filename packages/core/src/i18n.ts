/**
 * 轻量国际化（i18n）：纯函数翻译 + 响应式当前语言 + Intl 格式化。
 *
 * <p>保持框架无关：`interpolate` / `format*` 是纯函数可单测；`createI18n` 返回
 * 带 `Ref` 的实例，`useI18n()` 取全局活动实例。宿主启动时可 `setI18n(createI18n({...}))`
 * 注入自有文案；未注入时使用内置 `zh-CN` 默认文案，组件无需担心未初始化。
 */
import { ref, type Ref } from "vue";

/** 默认语言。 */
export const DEFAULT_LOCALE = "zh-CN";

/** 单语言文案表：扁平点分键 → 文案模板。 */
export type LocaleMessages = Record<string, string>;

/** 多语言文案表：语言 → 文案表。 */
export type MessageTable = Record<string, LocaleMessages>;

/** 内置默认文案（通知中心等通用组件使用）。 */
export const DEFAULT_MESSAGES: MessageTable = {
  "zh-CN": {
    "notification.title": "站内消息",
    "notification.markAllRead": "全部已读",
    "notification.empty": "暂无消息",
    "notification.unreadBadge": "站内消息，{count} 条未读",
    "notification.category.all": "全部",
    "notification.category.system": "系统",
    "notification.category.message": "消息",
    "notification.category.task": "任务",
    "notification.category.alert": "告警",
  },
  "en-US": {
    "notification.title": "Notifications",
    "notification.markAllRead": "Mark all as read",
    "notification.empty": "No messages",
    "notification.unreadBadge": "Notifications, {count} unread",
    "notification.category.all": "All",
    "notification.category.system": "System",
    "notification.category.message": "Messages",
    "notification.category.task": "Tasks",
    "notification.category.alert": "Alerts",
  },
};

/** 用 `{name}` 占位符做插值；未知占位符原样保留。 */
export function interpolate(template: string, params?: Record<string, unknown>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  );
}

function mergeTable(target: MessageTable, source: MessageTable): void {
  for (const [locale, messages] of Object.entries(source)) {
    target[locale] = { ...target[locale], ...messages };
  }
}

/** `createI18n` 的可选配置。 */
export interface CreateI18nOptions {
  locale?: string;
  fallbackLocale?: string;
  messages?: MessageTable;
}

/** i18n 实例：响应式 `locale` + `t` + 格式化与语言切换。 */
export interface I18n {
  locale: Ref<string>;
  fallbackLocale: Ref<string>;
  t(key: string, params?: Record<string, unknown>): string;
  setLocale(locale: string): void;
  getLocale(): string;
  has(key: string, locale?: string): boolean;
  mergeMessages(table: MessageTable): void;
  availableLocales(): string[];
}

/** 创建 i18n 实例（默认叠加内置文案，传入的文案覆盖同名键）。 */
export function createI18n(options: CreateI18nOptions = {}): I18n {
  const initial: MessageTable = {};
  mergeTable(initial, DEFAULT_MESSAGES);
  if (options.messages) mergeTable(initial, options.messages);

  const locale = ref(options.locale ?? DEFAULT_LOCALE);
  const fallbackLocale = ref(options.fallbackLocale ?? DEFAULT_LOCALE);
  const messages = ref<MessageTable>(initial);

  function lookup(key: string, at: string): string | undefined {
    return messages.value[at]?.[key];
  }

  function t(key: string, params?: Record<string, unknown>): string {
    const value = lookup(key, locale.value) ?? lookup(key, fallbackLocale.value) ?? key;
    return interpolate(value, params);
  }

  function setLocale(next: string): void {
    locale.value = next;
  }

  function getLocale(): string {
    return locale.value;
  }

  function has(key: string, at = locale.value): boolean {
    return lookup(key, at) !== undefined;
  }

  function mergeMessages(table: MessageTable): void {
    const next: MessageTable = { ...messages.value };
    mergeTable(next, table);
    messages.value = next;
  }

  function availableLocales(): string[] {
    return Object.keys(messages.value);
  }

  return { locale, fallbackLocale, t, setLocale, getLocale, has, mergeMessages, availableLocales };
}

let activeI18n: I18n = createI18n();

/** 取当前全局 i18n 实例（未注入时为内置 zh-CN）。 */
export function useI18n(): I18n {
  return activeI18n;
}

/** 设置全局 i18n 实例（宿主启动时注入自有文案）。 */
export function setI18n(instance: I18n): void {
  activeI18n = instance;
}

/** 重置为内置默认实例（主要供测试与热重载）。 */
export function resetI18n(): void {
  activeI18n = createI18n();
}

/** 数字格式化（Intl，异常时回退字符串）。 */
export function formatNumber(
  value: number,
  locale = DEFAULT_LOCALE,
  options?: Intl.NumberFormatOptions,
): string {
  try {
    return new Intl.NumberFormat(locale, options).format(value);
  } catch {
    return String(value);
  }
}

/** 日期格式化（接受 `Date` / 时间戳 / 可解析字符串）。 */
export function formatDate(
  value: Date | number | string,
  locale = DEFAULT_LOCALE,
  options?: Intl.DateTimeFormatOptions,
): string {
  try {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return String(value);
  }
}

/** 货币格式化（默认人民币 `CNY`）。 */
export function formatCurrency(
  value: number,
  currency = "CNY",
  locale = DEFAULT_LOCALE,
  options?: Intl.NumberFormatOptions,
): string {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency, ...options }).format(value);
  } catch {
    return String(value);
  }
}
