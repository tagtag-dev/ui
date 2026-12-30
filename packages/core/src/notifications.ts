import { computed, ref } from "vue";
import { defineStore } from "pinia";

/** 通知语义色。 */
export type NotificationTone = "info" | "success" | "warning" | "error";

/** 通知分类，用于分组与角标统计。 */
export type NotificationCategory = "system" | "message" | "task" | "alert";

/** 一条通知。 */
export interface NotificationItem {
  id: string;
  title: string;
  description?: string;
  tone?: NotificationTone;
  category?: NotificationCategory;
  icon?: string;
  /** 点击跳转地址。 */
  to?: string;
  read: boolean;
  createdAt: number;
  meta?: Record<string, unknown>;
}

/** 新增通知入参：`id` / `read` / `createdAt` 可省略，由 store 补齐。 */
export interface NotificationInput extends Omit<NotificationItem, "id" | "read" | "createdAt"> {
  id?: string;
  read?: boolean;
  createdAt?: number;
}

/** 按创建时间倒序（纯函数，返回新数组）。 */
export function sortNotifications(items: readonly NotificationItem[]): NotificationItem[] {
  return items.toSorted((a, b) => b.createdAt - a.createdAt);
}

/** 统计未读数量（纯函数）。 */
export function countUnread(items: readonly NotificationItem[]): number {
  return items.reduce((total, item) => total + (item.read ? 0 : 1), 0);
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

/**
 * 相对时间：刚刚 / x 分钟前 / x 小时前 / x 天前，超过 7 天显示 `YYYY-MM-DD`。
 *
 * <p>`now` 可注入，便于单测；未来时间按「刚刚」处理。
 */
export function formatRelativeTime(timestamp: number, now = Date.now()): string {
  if (!Number.isFinite(timestamp) || !Number.isFinite(now)) return "";
  const diff = Math.max(0, now - timestamp);
  if (diff < MINUTE) return "刚刚";
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)} 分钟前`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)} 小时前`;
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)} 天前`;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * 通知中心 Store：列表、未读数、分类统计与读/删操作。
 *
 * <p>不绑定传输层：由宿主把服务端或本地事件转成 `NotificationInput` 后 `add`；
 * 默认内存态，需要持久化时由宿主监听 `items` 自行落盘。
 */
export const useNotificationStore = defineStore("tagtag-notifications", () => {
  const items = ref<NotificationItem[]>([]);
  let cursor = 0;

  const unreadCount = computed(() => countUnread(items.value));

  const unreadByCategory = computed<Record<NotificationCategory, number>>(() => {
    const counts: Record<NotificationCategory, number> = {
      system: 0,
      message: 0,
      task: 0,
      alert: 0,
    };
    for (const item of items.value) {
      if (item.read) continue;
      const category = item.category ?? "system";
      counts[category] += 1;
    }
    return counts;
  });

  // 数据域唯一标识（存 store、用于查找/去重，可持久化）——不要换成 useId：
  // useId 生成的是 SSR 水合安全 id（:rN: 格式），每次会话不同，仅适用于 DOM/aria 关联。
  function nextId(): string {
    cursor += 1;
    return `n_${Date.now().toString(36)}_${cursor}`;
  }

  function normalize(input: NotificationInput): NotificationItem {
    return {
      id: input.id ?? nextId(),
      title: input.title,
      description: input.description,
      tone: input.tone ?? "info",
      category: input.category ?? "system",
      icon: input.icon,
      to: input.to,
      read: input.read ?? false,
      createdAt: input.createdAt ?? Date.now(),
      meta: input.meta,
    };
  }

  /** 新增一条通知，返回补齐后的对象。 */
  function add(input: NotificationInput): NotificationItem {
    const item = normalize(input);
    items.value = sortNotifications([item, ...items.value]);
    return item;
  }

  function addMany(inputs: NotificationInput[]): NotificationItem[] {
    if (inputs.length === 0) return [];
    const created = inputs.map(normalize);
    // 逐条 add 时后加入者排在相同时间戳的最前，逆序拼接以复现该语义。
    const next = [...created].reverse();
    next.push(...items.value);
    items.value = sortNotifications(next);
    return created;
  }

  /** 按 id 新增或覆盖，适合服务端全量同步单条。 */
  function upsert(input: NotificationInput & { id: string }): NotificationItem {
    const item = normalize(input);
    items.value = sortNotifications([
      item,
      ...items.value.filter((existing) => existing.id !== item.id),
    ]);
    return item;
  }

  function markRead(id: string): void {
    const item = items.value.find((entry) => entry.id === id);
    if (item) item.read = true;
  }

  function markUnread(id: string): void {
    const item = items.value.find((entry) => entry.id === id);
    if (item) item.read = false;
  }

  function markAllRead(): void {
    for (const item of items.value) item.read = true;
  }

  function remove(id: string): void {
    items.value = items.value.filter((item) => item.id !== id);
  }

  function clear(): void {
    items.value = [];
  }

  function clearRead(): void {
    items.value = items.value.filter((item) => !item.read);
  }

  /** 全量替换（已按时间倒序）。 */
  function setItems(next: readonly NotificationItem[]): void {
    items.value = sortNotifications(next);
  }

  return {
    items,
    unreadCount,
    unreadByCategory,
    add,
    addMany,
    upsert,
    markRead,
    markUnread,
    markAllRead,
    remove,
    clear,
    clearRead,
    setItems,
  };
});
