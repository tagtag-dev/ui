import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import { useNotificationStore, type NotificationInput } from "@tagtag/core";
import NotificationBell from "../../components/NotificationBell.vue";
import { mountComponent, settle } from "../helpers/mount";

describe("NotificationBell", () => {
  let pinia: ReturnType<typeof createPinia>;

  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
  });

  it("未传 items 时不向全局 store 注入演示数据", async () => {
    mountComponent(NotificationBell, { global: { plugins: [pinia] } });
    await settle(1);

    expect(useNotificationStore().items).toHaveLength(0);
  });

  it("传入 items 时写入 store 并统计未读", async () => {
    const items: NotificationInput[] = [{ id: "task-1", title: "待办提醒", category: "task" }];

    mountComponent(NotificationBell, {
      props: { items },
      global: { plugins: [pinia] },
    });
    await settle(1);

    const store = useNotificationStore();
    expect(store.items).toHaveLength(1);
    expect(store.items[0]?.title).toBe("待办提醒");
    expect(store.unreadCount).toBe(1);
  });
});
