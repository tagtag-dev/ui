import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import Notification from "../../components/feedback/Notification.vue";
import {
  clearNotifications,
  DEFAULT_NOTIFICATION_DURATION,
  dismissNotification,
  MAX_NOTIFICATIONS,
  notifications,
  notify,
  notifyError,
  notifyInfo,
  notifySuccess,
  notifyWarning,
  useNotifications,
} from "../../components/feedback/notification";
import { mountComponent } from "../helpers/mount";

afterEach(() => {
  clearNotifications();
  vi.useRealTimers();
  document.body.innerHTML = "";
});

function itemTexts(): string[] {
  return Array.from(document.body.querySelectorAll('[data-slot="item"]')).map(
    (node) => node.textContent?.trim() ?? "",
  );
}

describe("notification queue", () => {
  it("notify 入队并返回 id，默认值来自配置", () => {
    const id = notify({ title: "保存成功" });
    expect(typeof id).toBe("string");
    expect(notifications.value).toHaveLength(1);
    const record = notifications.value[0]!;
    expect(record.title).toBe("保存成功");
    expect(record.tone).toBe("info");
    expect(record.duration).toBe(DEFAULT_NOTIFICATION_DURATION);
    expect(record.closable).toBe(true);
    expect(record.actions).toEqual([]);
  });

  it("语义化 helper 写入对应色调", () => {
    notifySuccess("成功");
    notifyError("失败");
    notifyWarning("警告");
    notifyInfo("信息");
    expect(notifications.value.map((item) => item.tone)).toEqual([
      "success",
      "error",
      "warning",
      "info",
    ]);
  });

  it("超出上限时丢弃最早的通知", () => {
    for (let index = 0; index < MAX_NOTIFICATIONS + 2; index += 1) {
      notify({ title: `通知 ${index}`, duration: 0 });
    }
    expect(notifications.value).toHaveLength(MAX_NOTIFICATIONS);
    expect(notifications.value[0]!.title).toBe("通知 2");
    expect(notifications.value.at(-1)!.title).toBe("通知 6");
  });

  it("duration 到时自动关闭，duration=0 常驻", () => {
    vi.useFakeTimers();
    notify({ title: "自动关闭", duration: 1000 });
    notify({ title: "常驻", duration: 0 });
    expect(notifications.value).toHaveLength(2);

    vi.advanceTimersByTime(999);
    expect(notifications.value).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(notifications.value.map((item) => item.title)).toEqual(["常驻"]);
  });

  it("dismiss 按 id 移除、clear 清空全部", () => {
    const first = notify({ title: "一", duration: 0 });
    notify({ title: "二", duration: 0 });
    dismissNotification(first);
    expect(notifications.value.map((item) => item.title)).toEqual(["二"]);
    clearNotifications();
    expect(notifications.value).toEqual([]);
  });

  it("useNotifications 暴露队列与全部操作", () => {
    const api = useNotifications();
    expect(api.items).toBe(notifications);
    expect(typeof api.notify).toBe("function");
    expect(typeof api.success).toBe("function");
    expect(typeof api.error).toBe("function");
    expect(typeof api.warning).toBe("function");
    expect(typeof api.info).toBe("function");
    expect(typeof api.dismiss).toBe("function");
    expect(typeof api.clear).toBe("function");
  });
});

describe("Notification", () => {
  it("渲染 Teleport 到 body 的通知卡片", async () => {
    const wrapper = mountComponent(Notification);
    notifySuccess("发布成功", { description: "新版本已上线" });
    await nextTick();

    expect(wrapper.find('[data-slot="item"]').exists()).toBe(false);
    const item = document.body.querySelector('[data-slot="item"]');
    expect(item).not.toBeNull();
    expect(item!.getAttribute("data-tone")).toBe("success");
    expect(item!.textContent).toContain("发布成功");
    expect(item!.textContent).toContain("新版本已上线");
  });

  it("支持自定义图标与色调", async () => {
    mountComponent(Notification);
    notify({ title: "自定义", icon: "i-lucide-rocket", tone: "neutral" });
    await nextTick();
    const item = document.body.querySelector('[data-slot="item"]');
    expect(item!.getAttribute("data-tone")).toBe("neutral");
  });

  it("点击关闭按钮移除通知", async () => {
    mountComponent(Notification);
    notify({ title: "可关闭" });
    await nextTick();
    const close = document.body.querySelector<HTMLButtonElement>('[data-slot="close"]');
    expect(close).not.toBeNull();
    close!.click();
    await nextTick();
    expect(itemTexts()).toHaveLength(0);
  });

  it("closable=false 时不渲染关闭按钮", async () => {
    mountComponent(Notification);
    notify({ title: "常驻", closable: false, duration: 0 });
    await nextTick();
    expect(document.body.querySelector('[data-slot="close"]')).toBeNull();
  });

  it("操作按钮触发回调并默认关闭通知", async () => {
    const onClick = vi.fn();
    mountComponent(Notification);
    notify({ title: "有操作", actions: [{ label: "查看详情", onClick }] });
    await nextTick();

    const action = Array.from(document.body.querySelectorAll("button")).find(
      (button) => button.textContent?.trim() === "查看详情",
    );
    expect(action).toBeTruthy();
    action!.click();
    await nextTick();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(itemTexts()).toHaveLength(0);
  });

  it("closeOnClick=false 时操作后保留通知", async () => {
    mountComponent(Notification);
    notify({
      title: "保留通知",
      actions: [{ label: "知道了", closeOnClick: false }],
    });
    await nextTick();
    const action = Array.from(document.body.querySelectorAll("button")).find(
      (button) => button.textContent?.trim() === "知道了",
    );
    action!.click();
    await nextTick();
    expect(itemTexts()).toHaveLength(1);
  });

  it("按 position 切换堆叠对齐方式", () => {
    const topRight = mountComponent(Notification, { props: { position: "top-right" } });
    const topRightRoot = document.body.querySelector('[data-slot="root"]');
    expect(topRightRoot).not.toBeNull();
    expect(topRightRoot!.classList.contains("items-end")).toBe(true);
    topRight.unmount();

    mountComponent(Notification, { props: { position: "bottom-left" } });
    const bottomLeftRoot = document.body.querySelector('[data-slot="root"]');
    expect(bottomLeftRoot).not.toBeNull();
    expect(bottomLeftRoot!.classList.contains("items-start")).toBe(true);
  });
});
