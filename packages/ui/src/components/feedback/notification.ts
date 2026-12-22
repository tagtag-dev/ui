/**
 * 编程式通知队列：与组件解耦的纯状态层。
 *
 * <p>`notify` 只负责入队与自动关闭计时，渲染由 `Notification` 宿主完成；
 * 同一页面挂载一次宿主即可，支持标题、描述、图标、色调、操作按钮与停留时长。
 */
import { readonly, ref } from "vue";
import type { NotificationOptions, NotificationRecord, NotificationTone } from "../../ui";

/** 默认停留时长（毫秒）。 */
export const DEFAULT_NOTIFICATION_DURATION = 4500;

/** 同时保留的最大条数，超出时丢弃最早的一条。 */
export const MAX_NOTIFICATIONS = 5;

/** 通知标题之外的可选参数。 */
export type NotificationExtra = Omit<NotificationOptions, "title" | "tone">;

const items = ref<NotificationRecord[]>([]);
const timers = new Map<string, ReturnType<typeof setTimeout>>();
let seed = 0;

/** 只读通知队列，供宿主组件渲染。 */
export const notifications = readonly(items);

function clearTimer(id: string): void {
  const timer = timers.get(id);
  if (timer === undefined) return;
  clearTimeout(timer);
  timers.delete(id);
}

function schedule(record: NotificationRecord): void {
  if (record.duration <= 0) return;
  const timer = setTimeout(() => {
    timers.delete(record.id);
    remove(record.id);
  }, record.duration);
  timers.set(record.id, timer);
}

function remove(id: string): void {
  clearTimer(id);
  const next = items.value.filter((item) => item.id !== id);
  if (next.length !== items.value.length) items.value = next;
}

function create(options: NotificationOptions): NotificationRecord {
  return {
    id: `tagtag-notification-${++seed}`,
    title: options.title,
    description: options.description ?? "",
    icon: options.icon,
    tone: options.tone ?? "info",
    duration: Math.max(0, options.duration ?? DEFAULT_NOTIFICATION_DURATION),
    closable: options.closable ?? true,
    actions: options.actions ? [...options.actions] : [],
    createdAt: Date.now(),
  };
}

/** 创建一条通知，返回其 id，可用于手动关闭。 */
export function notify(options: NotificationOptions): string {
  const record = create(options);
  const next = [...items.value, record];
  if (next.length > MAX_NOTIFICATIONS) {
    const dropped = next.splice(0, next.length - MAX_NOTIFICATIONS);
    for (const item of dropped) clearTimer(item.id);
  }
  items.value = next;
  schedule(record);
  return record.id;
}

function notifyTone(tone: NotificationTone) {
  return (title: string, extra: NotificationExtra = {}): string =>
    notify({ ...extra, title, tone });
}

/** 成功通知。 */
export const notifySuccess = notifyTone("success");
/** 错误通知。 */
export const notifyError = notifyTone("error");
/** 警告通知。 */
export const notifyWarning = notifyTone("warning");
/** 信息通知。 */
export const notifyInfo = notifyTone("info");

/** 关闭指定通知。 */
export function dismissNotification(id: string): void {
  remove(id);
}

/** 清空全部通知并停止计时。 */
export function clearNotifications(): void {
  for (const id of timers.keys()) clearTimeout(timers.get(id)!);
  timers.clear();
  items.value = [];
}

/** 组合式入口：宿主可一次拿到队列与全部操作。 */
export function useNotifications() {
  return {
    items: notifications,
    notify,
    success: notifySuccess,
    error: notifyError,
    warning: notifyWarning,
    info: notifyInfo,
    dismiss: dismissNotification,
    clear: clearNotifications,
  };
}
