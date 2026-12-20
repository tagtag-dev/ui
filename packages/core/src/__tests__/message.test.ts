import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  connectMessageDriver,
  defaultMessageBus,
  message,
  open,
  update,
} from "../services/message";
import type { MessageDriver } from "../services/create-message-bus";

function createDriver() {
  return {
    add: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    clear: vi.fn(),
  } satisfies Record<keyof MessageDriver, unknown>;
}

beforeEach(() => {
  defaultMessageBus.clear();
});

afterEach(() => {
  defaultMessageBus.clear();
});

describe("message 门面", () => {
  it("便捷方法映射语义色调与默认时长", () => {
    const driver = createDriver();
    connectMessageDriver(driver);

    const success = message.success("保存成功");
    const info = message.info("提示");
    const warning = message.warning("注意");
    const error = message.error("失败");
    const loading = message.loading("加载中");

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
    expect(defaultMessageBus.active.size).toBe(0);
  });

  it("同 key 消息复用并更新，不新增条目", () => {
    const driver = createDriver();
    connectMessageDriver(driver);

    const first = open({ key: "save", title: "保存中", duration: 0 });
    const second = open({ key: "save", title: "已保存", tone: "success" });
    expect(second.id).toBe(first.id);
    expect(driver.add).toHaveBeenCalledTimes(1);
    expect(driver.update).toHaveBeenCalledWith(
      first.id,
      expect.objectContaining({ title: "已保存", tone: "success" }),
    );
    expect(defaultMessageBus.active.size).toBe(1);

    update(first.id, { description: "完成" });
    expect(defaultMessageBus.active.get(first.id)?.description).toBe("完成");
    update("missing", { title: "忽略" });
    expect(driver.update).toHaveBeenCalledTimes(2);
  });

  it("dismiss 清理 key 索引，重复 dismiss 无副作用", () => {
    const driver = createDriver();
    connectMessageDriver(driver);

    const handle = message.success("完成", { key: "done" });
    expect(defaultMessageBus.active.has(handle.id)).toBe(true);
    handle.dismiss();
    expect(defaultMessageBus.active.has(handle.id)).toBe(false);
    expect(driver.remove).toHaveBeenCalledWith(handle.id);

    handle.dismiss();
    expect(driver.remove).toHaveBeenCalledTimes(1);

    const again = message.success("再次完成", { key: "done" });
    expect(again.id).not.toBe(handle.id);
  });

  it("clear 清空活跃消息并通知驱动", () => {
    const driver = createDriver();
    connectMessageDriver(driver);
    message.success("A");
    message.error("B");

    message.clear();
    expect(driver.clear).toHaveBeenCalledTimes(1);
    expect(defaultMessageBus.active.size).toBe(0);
  });

  it("promise 将 loading 映射为成功消息", async () => {
    const driver = createDriver();
    connectMessageDriver(driver);

    const task = Promise.resolve("data");
    const returned = message.promise(task, {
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
    connectMessageDriver(driver);

    const failure = Promise.reject(new Error("boom"));
    await expect(message.promise(failure, { error: "提交失败" })).rejects.toThrow("boom");

    await vi.waitFor(() => expect(driver.add).toHaveBeenCalledTimes(2));
    expect(driver.add.mock.calls[1]?.[0]).toMatchObject({ title: "提交失败", tone: "error" });
  });

  it("promise 的成功回调抛错时不产生 unhandled rejection，且仍关闭 loading", async () => {
    const driver = createDriver();
    connectMessageDriver(driver);
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);

    const returned = message.promise(Promise.resolve("ok"), {
      loading: "提交中",
      success: () => {
        throw new Error("caller bug");
      },
    });
    await expect(returned).resolves.toBe("ok");
    await vi.waitFor(() => expect(driver.remove).toHaveBeenCalledTimes(1));
    expect(defaultMessageBus.active.size).toBe(0);

    // 给事件循环一轮机会，确认没有逃逸的 rejected promise
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(unhandled).not.toHaveBeenCalled();
    process.off("unhandledRejection", unhandled);
  });

  it("无 success 配置时不追加成功消息，错误默认文案可用", async () => {
    const driver = createDriver();
    connectMessageDriver(driver);

    await message.promise(Promise.resolve(1), { loading: "加载" });
    await vi.waitFor(() => expect(driver.add).toHaveBeenCalledTimes(1));

    await expect(message.promise(Promise.reject(new Error("x")))).rejects.toThrow("x");
    await vi.waitFor(() => expect(driver.add).toHaveBeenCalledTimes(3));
    expect(driver.add.mock.calls[2]?.[0]).toMatchObject({ title: "操作失败", tone: "error" });
  });

  it("驱动未接入时缓存命令，接入后补发；卸载后停止接收", () => {
    const first = createDriver();
    const disconnect = connectMessageDriver(first);
    message.success("在线");
    expect(first.add).toHaveBeenCalledTimes(1);

    disconnect();
    message.success("离线");
    expect(first.add).toHaveBeenCalledTimes(1);

    const second = createDriver();
    connectMessageDriver(second);
    expect(second.add).toHaveBeenCalledTimes(1);
    expect(second.add.mock.calls[0]?.[0]).toMatchObject({ title: "离线" });
  });
});
