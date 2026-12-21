import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { createMessageBus, type MessageDriver } from "../services/create-message-bus";

function createDriver() {
  return {
    add: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    clear: vi.fn(),
  } satisfies Record<keyof MessageDriver, unknown>;
}

let bus: ReturnType<typeof createMessageBus>;

beforeEach(() => {
  bus = createMessageBus();
});

describe("MessageBus", () => {
  it("便捷方法映射语义色调与默认时长", () => {
    const driver = createDriver();
    bus.connectDriver(driver);

    const success = bus.success("保存成功");
    const info = bus.info("提示");
    const warning = bus.warning("注意");
    const error = bus.error("失败");
    const loading = bus.loading("加载中");

    expect(driver.add).toHaveBeenCalledTimes(5);
    expect(driver.add.mock.calls[0]?.[0]).toMatchObject({
      title: "保存成功",
      tone: "success",
      duration: 3500,
    });
    expect(driver.add.mock.calls[1]?.[0]).toMatchObject({ tone: "info", duration: 3500 });
    expect(driver.add.mock.calls[2]?.[0]).toMatchObject({ tone: "warning", duration: 4500 });
    expect(driver.add.mock.calls[3]?.[0]).toMatchObject({ tone: "error", duration: 5000 });
    expect(driver.add.mock.calls[4]?.[0]).toMatchObject({
      tone: "info",
      duration: 0,
      close: false,
      progress: false,
    });

    success.dismiss();
    info.dismiss();
    warning.dismiss();
    error.dismiss();
    loading.dismiss();
    expect(bus.active.size).toBe(0);
  });

  it("同 key 消息复用并更新，不新增条目", () => {
    const driver = createDriver();
    bus.connectDriver(driver);

    const first = bus.open({ key: "save", title: "保存中", duration: 0 });
    const second = bus.open({ key: "save", title: "已保存", tone: "success" });
    expect(second.id).toBe(first.id);
    expect(driver.add).toHaveBeenCalledTimes(1);
    expect(driver.update).toHaveBeenCalledWith(
      first.id,
      expect.objectContaining({ title: "已保存", tone: "success" }),
    );
    expect(bus.active.size).toBe(1);

    bus.update(first.id, { description: "完成" });
    expect(bus.active.get(first.id)?.description).toBe("完成");
    bus.update("missing", { title: "忽略" });
    expect(driver.update).toHaveBeenCalledTimes(2);
  });

  it("dismiss 清理 key 索引，重复 dismiss 无副作用", () => {
    const driver = createDriver();
    bus.connectDriver(driver);

    const handle = bus.success("完成", { key: "done" });
    expect(bus.active.has(handle.id)).toBe(true);
    handle.dismiss();
    expect(bus.active.has(handle.id)).toBe(false);
    expect(driver.remove).toHaveBeenCalledWith(handle.id);

    handle.dismiss();
    expect(driver.remove).toHaveBeenCalledTimes(1);

    const again = bus.success("再次完成", { key: "done" });
    expect(again.id).not.toBe(handle.id);
  });

  it("clear 清空活跃消息并通知驱动", () => {
    const driver = createDriver();
    bus.connectDriver(driver);
    bus.success("A");
    bus.error("B");

    bus.clear();
    expect(driver.clear).toHaveBeenCalledTimes(1);
    expect(bus.active.size).toBe(0);
  });

  it("promise 将 loading 映射为成功消息", async () => {
    const driver = createDriver();
    bus.connectDriver(driver);

    const task = Promise.resolve("data");
    const returned = bus.promise(task, {
      loading: "提交中",
      success: (value) => `已完成 ${value}`,
    });
    expect(returned).toBe(task);

    await vi.waitFor(() => {
      expect(driver.remove).toHaveBeenCalledTimes(1);
      expect(driver.add).toHaveBeenCalledTimes(2);
    });
    expect(driver.add.mock.calls[0]?.[0]).toMatchObject({ title: "提交中", duration: 0 });
    expect(driver.add.mock.calls[1]?.[0]).toMatchObject({
      title: "已完成 data",
      tone: "success",
    });
  });

  it("promise 失败时显示错误消息", async () => {
    const driver = createDriver();
    bus.connectDriver(driver);

    const failure = Promise.reject(new Error("boom"));
    await expect(bus.promise(failure, { error: "提交失败" })).rejects.toThrow("boom");

    await vi.waitFor(() => expect(driver.add).toHaveBeenCalledTimes(2));
    expect(driver.add.mock.calls[1]?.[0]).toMatchObject({ title: "提交失败", tone: "error" });
  });

  it("promise 的成功回调抛错时不产生 unhandled rejection，且仍关闭 loading", async () => {
    const driver = createDriver();
    bus.connectDriver(driver);
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);

    const returned = bus.promise(Promise.resolve("ok"), {
      loading: "提交中",
      success: () => {
        throw new Error("caller bug");
      },
    });
    await expect(returned).resolves.toBe("ok");
    await vi.waitFor(() => expect(driver.remove).toHaveBeenCalledTimes(1));
    expect(bus.active.size).toBe(0);

    // 给事件循环一轮机会，确认没有逃逸的 rejected promise
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(unhandled).not.toHaveBeenCalled();
    process.off("unhandledRejection", unhandled);
  });

  it("无 success 配置时不追加成功消息，错误默认文案可用", async () => {
    const driver = createDriver();
    bus.connectDriver(driver);

    await bus.promise(Promise.resolve(1), { loading: "加载" });
    await vi.waitFor(() => expect(driver.add).toHaveBeenCalledTimes(1));

    await expect(bus.promise(Promise.reject(new Error("x")))).rejects.toThrow("x");
    await vi.waitFor(() => expect(driver.add).toHaveBeenCalledTimes(3));
    expect(driver.add.mock.calls[2]?.[0]).toMatchObject({ title: "操作失败", tone: "error" });
  });

  it("非法 tone 与 duration 回退默认值", () => {
    const driver = createDriver();
    bus.connectDriver(driver);

    const handle = bus.open({
      title: "异常",
      tone: "unknown" as never,
      duration: Number.NaN,
    });
    expect(bus.active.get(handle.id)).toMatchObject({ tone: "info", duration: 3500 });

    handle.update({ tone: "bogus" as never, duration: -1 });
    expect(bus.active.get(handle.id)).toMatchObject({ tone: "info", duration: 3500 });

    handle.update({ duration: 0 });
    expect(bus.active.get(handle.id)).toMatchObject({ tone: "info", duration: 0 });

    const infinite = bus.open({
      title: "无限",
      tone: "warning",
      duration: Number.POSITIVE_INFINITY,
    });
    expect(bus.active.get(infinite.id)).toMatchObject({ tone: "warning", duration: 4500 });
  });

  it("驱动未接入时缓存命令，接入后补发；卸载后停止接收", () => {
    const first = createDriver();
    const disconnect = bus.connectDriver(first);
    bus.success("在线");
    expect(first.add).toHaveBeenCalledTimes(1);

    disconnect();
    bus.success("离线");
    expect(first.add).toHaveBeenCalledTimes(1);

    const second = createDriver();
    bus.connectDriver(second);
    expect(second.add).toHaveBeenCalledTimes(1);
    expect(second.add.mock.calls[0]?.[0]).toMatchObject({ title: "离线" });
  });
});
