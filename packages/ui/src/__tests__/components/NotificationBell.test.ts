import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import { useNotificationStore, type NotificationInput } from "@tagjs/core";
import NotificationBell from "../../components/NotificationBell.vue";
import { mountComponent, settle } from "../helpers/mount";

vi.mock("@nuxt/ui/components/Popover.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UPopover",
      setup(_, { slots }) {
        return () => h("div", { "data-popover": "" }, [slots.default?.(), slots.content?.()]);
      },
    }),
  };
});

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

  it("渲染分类筛选、点击分类过滤、点击消息标记已读并可全部已读", async () => {
    const items: NotificationInput[] = [
      {
        id: "sys-1",
        title: "系统通知",
        description: "系统升级完成",
        icon: "i-lucide-shield",
        category: "system",
      },
      { id: "msg-1", title: "私信", description: "有新消息", category: "message" },
      { id: "task-1", title: "任务", category: "task" },
      { id: "alert-1", title: "告警", category: "alert" },
      { id: "read-1", title: "已读消息", category: "alert", read: true },
    ];

    const wrapper = mountComponent(NotificationBell, {
      props: {
        size: "sm",
        grow: true,
        items,
        categoryLabels: { all: "全部", task: "任务" },
      },
      global: { plugins: [pinia] },
    });
    await settle(2);

    expect(wrapper.text()).toContain("全部");
    expect(wrapper.text()).toContain("任务");

    const categoryButtons = wrapper.findAll("button").filter((button) => {
      const text = button.text().trim();
      return ["全部", "系统", "消息", "任务", "告警"].some((label) => text.startsWith(label));
    });
    const taskCategory = categoryButtons.find((button) => button.text().startsWith("任务"));
    await taskCategory?.trigger("click");
    expect(wrapper.text()).toContain("任务");
    expect(wrapper.text()).not.toContain("系统通知");

    const noticeButton = wrapper
      .findAll("button")
      .find((button) => button.text().includes("任务") && button.classes().includes("w-full"));
    await noticeButton?.trigger("click");
    const store = useNotificationStore();
    expect(store.items.find((item) => item.id === "task-1")?.read).toBe(true);

    const markAll = wrapper.findAll("button").find((button) => button.text().includes("全部已读"));
    expect(markAll).toBeTruthy();
    await markAll?.trigger("click");
    expect(store.unreadCount).toBe(0);
  });

  it("未知分类回退系统配色而不产生空样式", async () => {
    const items = [
      { id: "odd-1", title: "未知分类", category: "unknown" },
    ] as unknown as NotificationInput[];

    const wrapper = mountComponent(NotificationBell, {
      props: { items },
      global: { plugins: [pinia] },
    });
    await settle(2);

    const tile = wrapper.find(".accent-tile");
    expect(tile.exists()).toBe(true);
    expect(tile.attributes("style")).toContain("--accent-h: 243");
  });

  it("未读超过 99 显示 99+", async () => {
    const items: NotificationInput[] = Array.from({ length: 101 }, (_, index) => ({
      id: `n-${index}`,
      title: `消息 ${index}`,
      category: "system",
      read: index > 99,
    }));

    const wrapper = mountComponent(NotificationBell, {
      props: { items },
      global: { plugins: [pinia] },
    });
    await settle(2);

    expect(wrapper.text()).toContain("99+");
  });
});
