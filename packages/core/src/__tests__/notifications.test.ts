import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import {
  countUnread,
  formatRelativeTime,
  sortNotifications,
  useNotificationStore,
  type NotificationItem,
} from "../notifications";

function make(
  overrides: Partial<NotificationItem> & { id: string; createdAt: number },
): NotificationItem {
  return {
    title: "标题",
    read: false,
    tone: "info",
    category: "system",
    ...overrides,
  };
}

beforeEach(() => {
  setActivePinia(createPinia());
});

describe("通知纯函数", () => {
  it("sortNotifications 按创建时间倒序且不改原数组", () => {
    const list = [make({ id: "a", createdAt: 1 }), make({ id: "b", createdAt: 3 })];
    const sorted = sortNotifications(list);
    expect(sorted.map((item) => item.id)).toEqual(["b", "a"]);
    expect(list.map((item) => item.id)).toEqual(["a", "b"]);
  });

  it("countUnread 仅统计未读", () => {
    const list = [make({ id: "a", createdAt: 1 }), make({ id: "b", createdAt: 2, read: true })];
    expect(countUnread(list)).toBe(1);
  });

  it("formatRelativeTime 覆盖刚刚/分钟/小时/天/日期", () => {
    const now = new Date(2026, 0, 10, 12, 0, 0).getTime();
    const minute = 60_000;
    const hour = 60 * minute;
    const day = 24 * hour;
    expect(formatRelativeTime(now - 30_000, now)).toBe("刚刚");
    expect(formatRelativeTime(now + 5_000, now)).toBe("刚刚");
    expect(formatRelativeTime(now - 5 * minute, now)).toBe("5 分钟前");
    expect(formatRelativeTime(now - 3 * hour, now)).toBe("3 小时前");
    expect(formatRelativeTime(now - 2 * day, now)).toBe("2 天前");
    const old = new Date(2025, 11, 1, 9, 0, 0).getTime();
    expect(formatRelativeTime(old, now)).toBe("2025-12-01");
    expect(formatRelativeTime(Number.NaN, now)).toBe("");
    expect(formatRelativeTime(Number.POSITIVE_INFINITY, now)).toBe("");
    expect(formatRelativeTime(now, Number.NaN)).toBe("");
    expect(formatRelativeTime(-1e20, 0)).toBe("");
  });
});

describe("useNotificationStore", () => {
  it("add 补齐默认值并返回对象", () => {
    const store = useNotificationStore();
    const item = store.add({ title: "新消息" });
    expect(item.id).toMatch(/^n_/);
    expect(item.tone).toBe("info");
    expect(item.category).toBe("system");
    expect(item.read).toBe(false);
    expect(store.items).toHaveLength(1);
    expect(store.unreadCount).toBe(1);
  });

  it("新增后按时间倒序排列", () => {
    const store = useNotificationStore();
    store.add({ title: "旧", createdAt: 100, id: "old" });
    store.add({ title: "新", createdAt: 200, id: "new" });
    expect(store.items.map((item) => item.id)).toEqual(["new", "old"]);
  });

  it("addMany 批量新增与逐条 add 顺序一致且返回值按入参顺序", () => {
    const batch = useNotificationStore();
    batch.addMany([
      { title: "a", createdAt: 100, id: "a" },
      { title: "b", createdAt: 200, id: "b" },
      { title: "c", createdAt: 200, id: "c" },
    ]);
    setActivePinia(createPinia());
    const sequential = useNotificationStore();
    sequential.add({ title: "a", createdAt: 100, id: "a" });
    sequential.add({ title: "b", createdAt: 200, id: "b" });
    sequential.add({ title: "c", createdAt: 200, id: "c" });
    expect(batch.items.map((item) => item.id)).toEqual(sequential.items.map((item) => item.id));
    expect(batch.items.map((item) => item.id)).toEqual(["c", "b", "a"]);
  });

  it("addMany 空数组不改状态", () => {
    const store = useNotificationStore();
    store.add({ title: "已有", id: "x" });
    expect(store.addMany([])).toEqual([]);
    expect(store.items).toHaveLength(1);
  });

  it("markRead / markUnread / markAllRead 驱动未读数", () => {
    const store = useNotificationStore();
    store.addMany([{ title: "a" }, { title: "b" }]);
    const first = store.items[0];
    store.markRead(first.id);
    expect(store.unreadCount).toBe(1);
    store.markUnread(first.id);
    expect(store.unreadCount).toBe(2);
    store.markAllRead();
    expect(store.unreadCount).toBe(0);
  });

  it("unreadByCategory 按分类统计未读", () => {
    const store = useNotificationStore();
    store.addMany([
      { title: "a", category: "message" },
      { title: "b", category: "message" },
      { title: "c", category: "task", read: true },
      { title: "d" },
    ]);
    expect(store.unreadByCategory.message).toBe(2);
    expect(store.unreadByCategory.task).toBe(0);
    expect(store.unreadByCategory.system).toBe(1);
  });

  it("remove / clearRead / clear 维护列表", () => {
    const store = useNotificationStore();
    store.addMany([
      { title: "a", id: "a" },
      { title: "b", id: "b", read: true },
    ]);
    store.remove("a");
    expect(store.items.map((item) => item.id)).toEqual(["b"]);
    store.add({ title: "c", id: "c" });
    store.clearRead();
    expect(store.items.map((item) => item.id)).toEqual(["c"]);
    store.clear();
    expect(store.items).toHaveLength(0);
  });

  it("upsert 覆盖同 id 并保持排序", () => {
    const store = useNotificationStore();
    store.add({ title: "旧标题", id: "x", createdAt: 10 });
    store.upsert({ title: "新标题", id: "x", createdAt: 20 });
    expect(store.items).toHaveLength(1);
    expect(store.items[0].title).toBe("新标题");
  });

  it("setItems 全量替换并排序", () => {
    const store = useNotificationStore();
    store.setItems([make({ id: "a", createdAt: 1 }), make({ id: "b", createdAt: 2 })]);
    expect(store.items.map((item) => item.id)).toEqual(["b", "a"]);
  });
});
